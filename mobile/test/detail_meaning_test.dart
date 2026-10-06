import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:translated_vlc_mobile/data.dart';
import 'package:translated_vlc_mobile/screens/detail.dart';

class _DetailApi extends SyncApi {
  _DetailApi(this.answer)
    : super(
        const Session(
          baseUrl: 'https://example.com',
          token: 'test',
          email: 'test@example.com',
        ),
      );

  final StudyDetail answer;

  @override
  Future<StudyDetail> detail(String id) async => answer;
}

Map<String, dynamic> _card({String? phrase}) => {
  'id': 'test-card',
  'media_title': 'YouTube',
  'selected_text': 'I did not give up when it became difficult',
  'translation': 'Я не сдался, когда стало трудно',
  'focus_word': 'give',
  'focus_phrase': phrase,
  'focus_translation': 'сдаться',
  'examples': [
    {'text': 'Never give up.', 'translation': 'Никогда не сдавайся.'},
  ],
};

void main() {
  testWidgets('useful expression shows its meaning and saved examples', (
    tester,
  ) async {
    final detail = StudyDetail.fromJson(_card(phrase: 'give up'));
    await tester.pumpWidget(
      MaterialApp(
        home: DetailPage(api: _DetailApi(detail), card: detail),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('Useful expression'), findsOneWidget);
    expect(find.text('give up'), findsOneWidget);
    expect(find.text('сдаться'), findsOneWidget);
    // "give" alone has no meaning of its own here - "сдаться" is the
    // expression's - so it is not shown as a bare, untranslated key word.
    expect(find.text('Key word'), findsNothing);
    await tester.scrollUntilVisible(
      find.text('Never give up.'),
      200,
      scrollable: find.byType(Scrollable).first,
    );
    expect(find.text('Никогда не сдавайся.'), findsOneWidget);
  });

  testWidgets('keyword shows its meaning when there is no expression', (
    tester,
  ) async {
    final detail = StudyDetail.fromJson(_card());
    await tester.pumpWidget(
      MaterialApp(
        home: DetailPage(api: _DetailApi(detail), card: detail),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('Key word'), findsOneWidget);
    expect(find.text('give'), findsOneWidget);
    expect(find.text('сдаться'), findsOneWidget);
  });

  testWidgets('a stand-in for a stop word is not shown without a meaning', (
    tester,
  ) async {
    final detail = StudyDetail.fromJson({..._card(), 'focus_word': 'and'});
    await tester.pumpWidget(
      MaterialApp(
        home: DetailPage(api: _DetailApi(detail), card: detail),
      ),
    );
    await tester.pumpAndSettle();
    // The word chosen in place of "and" never had a meaning read for it:
    // neither the glue word's meaning nor a bare word is shown.
    expect(find.text('Key word'), findsNothing);
    expect(find.text('сдаться'), findsNothing);
  });

  testWidgets('a key word that only repeats the card meaning is left out', (
    tester,
  ) async {
    final detail = StudyDetail.fromJson({
      ..._card(),
      'selected_text': 'the cane',
      'translation': 'трость',
      'focus_word': 'cane',
      'focus_translation': 'трость',
    });
    await tester.pumpWidget(
      MaterialApp(
        home: DetailPage(api: _DetailApi(detail), card: detail),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('Key word'), findsNothing);
  });
}
