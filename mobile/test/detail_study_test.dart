import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:translated_vlc_mobile/data.dart';
import 'package:translated_vlc_mobile/screens/detail.dart';

/// Answers like the server: [first] until the card is read, then [read].
class _StudyApi extends SyncApi {
  _StudyApi(this.first, [this.read])
    : super(
        const Session(
          baseUrl: 'https://example.com',
          token: 'test',
          email: 'test@example.com',
        ),
      );

  final StudyDetail first;
  final StudyDetail? read;
  int details = 0;
  int rereads = 0;

  @override
  Future<StudyDetail> detail(String id) async {
    details++;
    return first;
  }

  @override
  Future<StudyDetail> reread(String id) async {
    rereads++;
    return read ?? first;
  }
}

Map<String, dynamic> _sentence() => {
  'id': 'study-card',
  'media_title': 'YouTube',
  'selected_text': "can't believe my husband and I live in",
  'translation': 'не могу поверить, что мы с мужем живём в',
  'focus_word': 'believe',
  'focus_phrase': 'believe',
  'focus_translation': 'не могу поверить',
  'synonyms': ['не верится', 'трудно представить'],
  'explain': 'Говорящая удивлена собственной удаче.',
  'context':
      "can't believe my husband and I live in the loft I've dreamt of my whole life",
  'context_translation':
      'не могу поверить, что мы с мужем живём в лофте моей мечты',
  'examples': [
    {
      'text': "I can't believe you did that.",
      'translation': 'Не могу поверить, что ты так поступил.',
    },
  ],
};

Future<void> _open(WidgetTester tester, SyncApi api, StudyDetail card) async {
  await tester.pumpWidget(
    MaterialApp(
      home: DetailPage(api: api, card: card),
    ),
  );
  await tester.pump();
}

Future<void> _scrollTo(WidgetTester tester, String text) =>
    tester.scrollUntilVisible(
      find.text(text),
      200,
      scrollable: find.byType(Scrollable).first,
    );

void main() {
  testWidgets('real sentences lead the examples; other senses stand apart', (
    tester,
  ) async {
    final json = {
      ..._sentence(),
      'life': {
        'same': [
          {
            'id': 11522941,
            'text': 'He has a clean record.',
            'translation': 'У него нет судимостей.',
          },
          // The model wrote the same sentence: it is shown once.
          {
            'id': 7,
            'text': "I can't believe you did that!",
            'translation': 'Не могу поверить, что ты так поступил.',
          },
        ],
        'other': [
          {
            'id': 6364329,
            'text': 'Change the record.',
            'translation': 'Смени пластинку.',
            'sense': 'пластинка',
          },
          // A sentence without a translation is never shown.
          {'id': 1, 'text': 'Broken.', 'translation': ''},
        ],
      },
    };
    final card = StudyDetail.fromJson(json);
    // Real first, the model's duplicate dropped, at most three in all.
    expect(card.shownExamples.map((e) => e.text), [
      'He has a clean record.',
      "I can't believe you did that!",
    ]);
    expect(card.shownExamples.first.source, isNotNull);
    expect(card.lifeOther, hasLength(1));
    await _open(tester, _StudyApi(card), card);
    await tester.pumpAndSettle();
    await _scrollTo(tester, 'Change the record.');
    expect(find.text('Examples'), findsOneWidget);
    expect(find.text('He has a clean record.'), findsOneWidget);
    expect(find.text('Used differently'), findsOneWidget);
    expect(find.text('пластинка'), findsOneWidget);
    expect(find.text('Broken.'), findsNothing);
    expect(find.text('Real sentences'), findsNothing);
  });

  testWidgets('without real sentences the model examples stand alone', (
    tester,
  ) async {
    final card = StudyDetail.fromJson(_sentence());
    expect(card.lifeSame, isEmpty);
    expect(card.shownExamples.single.source, isNull);
    await _open(tester, _StudyApi(card), card);
    await tester.pumpAndSettle();
    expect(find.text('Used differently'), findsNothing);
  });

  testWidgets(
    'a sentence card shows its key word, synonyms, why and the scene',
    (tester) async {
      final card = StudyDetail.fromJson(_sentence());
      await _open(tester, _StudyApi(card), card);
      await tester.pumpAndSettle();
      expect(find.text('Key word'), findsOneWidget);
      expect(find.text('не могу поверить'), findsOneWidget);
      await _scrollTo(tester, 'трудно представить');
      await _scrollTo(tester, 'Говорящая удивлена собственной удаче.');
      expect(find.text('Why it means this here'), findsOneWidget);
      await _scrollTo(tester, 'Не могу поверить, что ты так поступил.');
      await _scrollTo(
        tester,
        'не могу поверить, что мы с мужем живём в лофте моей мечты',
      );
    },
  );

  testWidgets('a phrase chosen word by word has no separate key word', (
    tester,
  ) async {
    final card = StudyDetail.fromJson({
      'id': 'phrase-card',
      'media_title': 'YouTube',
      'selected_text': 'Trigger, behavior, reward',
      'translation': 'Стимул, поведение, награда',
      'focus_word': 'Trigger',
      'focus_phrase': 'Trigger, behavior, reward',
      'focus_translation': 'Стимул, поведение, награда',
    });
    await _open(tester, _StudyApi(card), card);
    await tester.pumpAndSettle();
    expect(find.text('Key word'), findsNothing);
    expect(find.text('Trigger'), findsNothing);
  });

  testWidgets('an unread card waits for the background, then is read once', (
    tester,
  ) async {
    final unread = StudyDetail.fromJson({
      ..._sentence(),
      'explain': null,
      'context_translation': null,
      'refining': true,
    });
    final read = StudyDetail.fromJson(_sentence());
    final api = _StudyApi(unread, read);
    await _open(tester, api, unread);
    // Looks again every 6 s and never asks for the reading early: the
    // background pass gets until the 42nd second.
    for (var second = 6; second <= 36; second += 6) {
      await tester.pump(const Duration(seconds: 6));
      expect(api.rereads, 0, reason: 'asked for a reading after $second s');
    }
    await tester.pump(const Duration(seconds: 6));
    await tester.pumpAndSettle();
    expect(api.rereads, 1);
    await _scrollTo(tester, 'Говорящая удивлена собственной удаче.');
    // And not again, however long the card stays open.
    await tester.pump(const Duration(seconds: 60));
    expect(api.rereads, 1);
  });
}
