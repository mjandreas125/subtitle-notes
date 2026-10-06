import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:translated_vlc_mobile/data.dart';
import 'package:translated_vlc_mobile/screens/detail.dart';
import 'package:translated_vlc_mobile/screens/review.dart';

const _session = Session(
  baseUrl: 'https://example.com',
  token: 'test',
  email: 'test@example.com',
);

/// Answers the card's openings in order, the last one for good.
class _CardApi extends SyncApi {
  _CardApi(this.answers) : super(_session);

  final List<StudyDetail> answers;
  int details = 0;
  int rereads = 0;

  @override
  Future<StudyDetail> detail(String id) async =>
      answers[(details++).clamp(0, answers.length - 1)];

  @override
  Future<StudyDetail> reread(String id) async {
    rereads++;
    return answers.last;
  }
}

class _ReviewApi extends SyncApi {
  _ReviewApi(this.queue) : super(_session);

  final List<StudyCard> queue;
  final answers = <String>[];

  @override
  Future<List<StudyCard>> due() async => queue;

  @override
  Future<void> reviewed(String id, String result) async => answers.add(result);
}

Map<String, dynamic> _card({Map<String, dynamic> extra = const {}}) => {
  'id': 'record-card',
  'media_title': 'Netflix',
  'selected_text': 'record',
  'translation': 'судимость',
  'focus_word': 'record',
  'focus_translation': 'судимость',
  'context': 'No one wants a record.',
  'examples': [
    {
      'text': 'He was hired despite his record.',
      'translation': 'Его наняли, несмотря на судимость.',
    },
  ],
  ...extra,
};

const _real = {
  'id': 11522941,
  'text': 'He has a clean record.',
  'translation': 'У него нет судимостей.',
};

void main() {
  group('expressionSpan', () {
    test('finds the expression as written, ignoring case', () {
      expect(expressionSpan('No one wants a Record.', 'record'), (15, 21));
    });
    test('finds an inflected phrase by the beginnings of its words', () {
      const line = 'He finally spilled the beans about it.';
      final span = expressionSpan(line, 'spill the beans')!;
      expect(line.substring(span.$1, span.$2), 'spilled the beans');
    });
    test('does not find a word inside another word or a changed stem', () {
      expect(expressionSpan('The recorder broke.', 'cord'), isNull);
      expect(expressionSpan('She got over him.', 'get over'), isNull);
      expect(expressionSpan('the cat sat', 'at'), isNull);
      // ...including one letter into the line.
      expect(expressionSpan('xcord', 'cord'), isNull);
      expect(expressionSpan('cord', 'cord'), (0, 4));
    });
    test('needs every word, in order, close together', () {
      expect(expressionSpan('beans were spilled', 'spill the beans'), isNull);
      expect(
        expressionSpan(
          'spill it all now, then later on the beans',
          'spill the beans',
        ),
        isNull,
      );
    });
  });

  group('practice sentence', () {
    StudyCard card(int step, [List<Map<String, Object>> practice = const []]) =>
        StudyCard.fromJson(
          _card(extra: {'review_step': step, 'practice': practice}),
        );

    test('a new or missed card is practised in its scene', () {
      expect(card(0, [_real]).practiceSentence, isNull);
    });
    test('a remembered card moves to a new sentence, another each time', () {
      final second = {..._real, 'id': 2, 'text': 'Keep your record clean.'};
      expect(card(1, [_real, second]).practiceSentence!.id, 11522941);
      expect(card(2, [_real, second]).practiceSentence!.id, 2);
      expect(card(3, [_real, second]).practiceSentence!.id, 11522941);
    });
    test('without real sentences there is only the scene', () {
      expect(card(4).practiceSentence, isNull);
    });
    test('a detail keeps the card practice fields', () {
      final detail = StudyDetail.fromJson(
        _card(
          extra: {
            'review_step': 1,
            'practice': [_real],
          },
        ),
      );
      expect(detail.practiceSentence!.id, 11522941);
    });
    test('practice survives the offline copy of the library', () {
      final copy = StudyCard.fromJson(card(2, [_real]).toJson());
      expect(copy.reviewStep, 2);
      expect(copy.practice.single.text, 'He has a clean record.');
    });
  });

  testWidgets(
    'real sentences fill in on their own; the card is never read again',
    (tester) async {
      final waiting = StudyDetail.fromJson(
        _card(extra: {'examples_pending': true}),
      );
      final filled = StudyDetail.fromJson(
        _card(
          extra: {
            'life': {
              'same': [_real],
              'other': [],
            },
          },
        ),
      );
      final api = _CardApi([waiting, waiting, filled]);
      await tester.pumpWidget(
        MaterialApp(
          home: DetailPage(api: api, card: waiting),
        ),
      );
      await tester.pump();
      await tester.pump();
      expect(find.text('Looking for sentences people wrote…'), findsOneWidget);
      expect(find.text('He was hired despite his record.'), findsOneWidget);
      await tester.pump(const Duration(seconds: 4));
      await tester.pump(const Duration(seconds: 4));
      await tester.pumpAndSettle();
      expect(api.details, 3);
      expect(api.rereads, 0);
      expect(find.text('Looking for sentences people wrote…'), findsNothing);
      expect(find.text('He has a clean record.'), findsOneWidget);
      expect(find.text('Written by people · Tatoeba'), findsOneWidget);
      // Done: it stops looking.
      await tester.pump(const Duration(seconds: 30));
      expect(api.details, 3);
    },
  );

  testWidgets('a sorting that never lands stops being waited for', (
    tester,
  ) async {
    final waiting = StudyDetail.fromJson(
      _card(extra: {'examples_pending': true}),
    );
    final api = _CardApi([waiting]);
    await tester.pumpWidget(
      MaterialApp(
        home: DetailPage(api: api, card: waiting),
      ),
    );
    await tester.pump();
    for (var i = 0; i < 10; i++) {
      await tester.pump(const Duration(seconds: 4));
    }
    await tester.pumpAndSettle();
    expect(api.details, 7, reason: 'the opening and six looks');
    expect(api.rereads, 0);
    expect(find.text('Looking for sentences people wrote…'), findsNothing);
  });

  testWidgets(
    'practice shows a remembered card in a new sentence, a missed one in its scene',
    (tester) async {
      final card = StudyCard.fromJson(
        _card(
          extra: {
            'review_step': 1,
            'practice': [_real],
          },
        ),
      );
      final api = _ReviewApi([card]);
      await tester.pumpWidget(MaterialApp(home: ReviewPage(api: api)));
      await tester.pumpAndSettle();
      expect(find.text('In a sentence you have not seen'), findsOneWidget);
      expect(
        find.textContaining('He has a clean record.', findRichText: true),
        findsOneWidget,
      );
      // The scene is part of the answer: there, but not shown before it.
      final scene = find.textContaining(
        'No one wants a record.',
        findRichText: true,
      );
      final answer = find.ancestor(
        of: scene,
        matching: find.byType(AnimatedOpacity),
      );
      expect(tester.widget<AnimatedOpacity>(answer).opacity, 0);

      await tester.tap(find.text('Show the meaning'));
      await tester.pumpAndSettle();
      expect(find.text('У него нет судимостей.'), findsOneWidget);
      expect(find.text('In your scene'), findsOneWidget);
      expect(
        find.textContaining('No one wants a record.', findRichText: true),
        findsOneWidget,
      );

      await tester.tap(find.text('Again'));
      await tester.pumpAndSettle();
      expect(api.answers, ['again']);
      // Back at the end of the queue, and now in its own scene.
      expect(find.text('In a sentence you have not seen'), findsNothing);
      expect(
        find.textContaining('No one wants a record.', findRichText: true),
        findsOneWidget,
      );
    },
  );
}
