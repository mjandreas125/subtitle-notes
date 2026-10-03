import 'package:flutter_test/flutter_test.dart';
import 'package:translated_vlc_mobile/data.dart';

StudyCard card({
  required String selected,
  required String translation,
  required String focus,
  required String focusMeaning,
  String? context,
}) => StudyCard.fromJson({
  'id': 'example',
  'media_title': 'YouTube',
  'selected_text': selected,
  'translation': translation,
  'focus_word': focus,
  'focus_phrase': focus,
  'focus_translation': focusMeaning,
  'context': context,
});

void main() {
  test('a full subtitle never becomes an unrelated headword', () {
    final saved = card(
      selected: "Remember what you're eating and where you found it",
      translation: 'Помни, что ты ешь и где это нашёл.',
      focus: 'Remember',
      focusMeaning: 'остерегайся незнакомой еды',
    );
    expect(saved.learningLabel, saved.selectedText);
    expect(saved.primaryMeaning, saved.translation);
    expect(saved.contextLine, isNull);
  });

  test('English glue is never shown as a keyword', () {
    final saved = card(
      selected: 'and basically goes like this',
      translation: 'И, в общем, так.',
      focus: 'and',
      focusMeaning: 'в общем',
    );
    expect(saved.learningLabel, saved.selectedText);
    expect(saved.usefulKeyword, 'basically');
  });

  test('multiword non-Latin subtitles retain their full translation', () {
    final saved = card(
      selected: 'Привет мой друг',
      translation: 'Hello my friend',
      focus: 'Привет',
      focusMeaning: 'Hello',
    );
    expect(saved.isSentenceSelection, isTrue);
    expect(saved.learningLabel, saved.selectedText);
    expect(saved.primaryMeaning, saved.translation);
  });

  test('a repeated sentence is not presented as a key word', () {
    final saved = card(
      selected: 'This is the subtitle that was selected',
      translation: 'Это выбранный субтитр',
      focus: 'This is the subtitle that was selected',
      focusMeaning: 'Это выбранный субтитр',
    );
    expect(saved.usefulKeyword, isNull);
    expect(saved.learningLabel, saved.selectedText);
  });
}
