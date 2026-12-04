import 'dart:ui' show PlatformDispatcher;

import 'package:flutter/widgets.dart';

/// The fourteen languages supported by cards are also the languages in which
/// the app can speak to its reader. `auto` follows Android/Windows, while a
/// person who mixes device languages can pin a choice in Settings.
const interfaceLanguages = <String, String>{
  'auto': 'System language',
  'en': 'English',
  'ru': 'Русский',
  'et': 'Eesti',
  'de': 'Deutsch',
  'fr': 'Français',
  'es': 'Español',
  'it': 'Italiano',
  'pt': 'Português',
  'pl': 'Polski',
  'uk': 'Українська',
  'nl': 'Nederlands',
  'tr': 'Türkçe',
  'sv': 'Svenska',
  'fi': 'Suomi',
};

String resolvedInterfaceLanguage(String stored) {
  if (stored != 'auto' && interfaceLanguages.containsKey(stored)) return stored;
  final code = PlatformDispatcher.instance.locale.languageCode.toLowerCase();
  return interfaceLanguages.containsKey(code) && code != 'auto' ? code : 'en';
}

/// Deliberately keyed by the English source phrase. Widgets can translate
/// their labels at the point they render them, which also keeps shared buttons
/// and empty states from drifting into different translations over time.
class AppI18n {
  static String text(BuildContext context, String english) {
    final code = Localizations.localeOf(context).languageCode.toLowerCase();
    return _values[code]?[english] ?? english;
  }

  /// A line that has numbers in it. The key is the source line exactly as it
  /// is written in the code, placeholders and all, so pass it as a raw string
  /// and say what each placeholder stands for:
  ///
  ///   context.tf(r'\$count words to revisit', {r'\$count': count})
  ///
  /// Interpolating first and translating afterwards can never match anything,
  /// which is how these lines stayed English in every language.
  static String filled(
    BuildContext context,
    String template,
    Map<String, Object> parts,
  ) {
    var line = text(context, template);
    parts.forEach((name, value) => line = line.replaceAll(name, '$value'));
    return line;
  }

  static const _values = <String, Map<String, String>>{
    // English readers cannot be shown an English line answered in
    // English - nothing is being translated in front of them. Theirs
    // is a French line whose word-for-word reading is exactly the kind
    // of answer this exists to replace.
    'en': {
      'No one wants a record.': 'Il n\'est pas dans son assiette.',
      'record': 'assiette',
      'No one wants a best-ever score.': 'He is not in his plate.',
      'No one wants a criminal record.': 'He is not feeling well.',
    },
    'de': {
      'Why it means this here': 'Warum es hier das bedeutet',
      'Ask me next time': 'Nächstes Mal wieder fragen',
      'Ask before deleting': 'Vor dem Löschen fragen',
      'When off, swiping a card left deletes it straight away.':
          'Wenn aus, löscht ein Wischen nach links die Karte sofort.',
      'In portrait, hold the middle of the top edge by the camera to translate text in any app. You can turn this off in Settings.':
          'Im Hochformat hältst du die Mitte des oberen Rands bei der Kamera, um Text in jeder App zu übersetzen. Das lässt sich in den Einstellungen abschalten.',
      'To pause some players without their buttons showing, Subtitle Notes may tap the paused video once - the tap you would make yourself. It does not tap anything else.':
          'Um manche Player ohne eingeblendete Steuerung zu pausieren, tippt Subtitle Notes eventuell einmal auf das pausierte Video – so wie du selbst tippen würdest. Auf nichts anderes wird getippt.',
      'Upright, the middle of the top edge by the camera works the same - in any app.':
          'Im Hochformat funktioniert die Mitte des oberen Rands bei der Kamera genauso – in jeder App.',
      'Top of the screen, in any app': 'Oben am Bildschirm, in jeder App',
      'Hold the middle of the top edge, by the camera, and pick words in any app held upright. TikTok and YouTube pause by themselves; elsewhere, pause first.':
          'Halte die Mitte des oberen Rands bei der Kamera gedrückt und wähle in jeder App im Hochformat Wörter aus. TikTok und YouTube pausieren von selbst, anderswo pausiere vorher.',
      'The whole subtitle line is translated as soon as the picture stops. You can still pick words with a second finger.':
          'Die ganze Untertitelzeile wird übersetzt, sobald das Bild steht. Mit einem zweiten Finger kannst du trotzdem Wörter wählen.',
      'Run another finger over the words you want.':
          'Fahr mit einem anderen Finger über die gewünschten Wörter.',
      'Appearance and library': 'Darstellung und Sammlung',
      'Whole line': 'Ganze Zeile',
      'Pick words': 'Wörter wählen',
      'When you hold the edge': 'Wenn du den Rand hältst',
      'Translation': 'Übersetzung',
      'Gesture': 'Geste',
      'Not set up': 'Nicht eingerichtet',
      'Off': 'Aus',
      'On': 'An',
      'More': 'Mehr',
      'Account and devices': 'Konto und Geräte',
      'Languages': 'Sprachen',
      'Saved': 'Gespeichert',
      'Why screen access is needed': 'Warum Bildschirmzugriff nötig ist',
      'When you hold the left edge over a video, or the top edge by the camera in portrait, Subtitle Notes uses Accessibility access to read visible text or take a screenshot and recognise the words on your phone. It also checks which app is open, on the phone only, so the edge works only where it should.':
          'Wenn du den linken Rand über einem Video oder im Hochformat den oberen Rand bei der Kamera gedrückt hältst, nutzt Subtitle Notes den Bedienungshilfen-Zugriff, um sichtbaren Text zu lesen oder einen Screenshot aufzunehmen und die Wörter auf dem Handy zu erkennen. Außerdem prüft es nur auf dem Handy, welche App geöffnet ist, damit der Rand nur dort funktioniert, wo er soll.',
      'To translate, the words you select are sent from your phone to Google Translate and to the Subtitle Notes server. Careful mode also sends the surrounding subtitle line to the server for context. On the server, other translation providers may process this text. The screenshot itself stays on your phone.':
          'Für die Übersetzung werden die ausgewählten Wörter von deinem Handy an Google Übersetzer und an den Subtitle-Notes-Server gesendet. Im sorgfältigen Modus geht auch die umgebende Untertitelzeile als Kontext an den Server. Dort können weitere Übersetzungsanbieter diesen Text verarbeiten. Der Screenshot selbst bleibt auf deinem Handy.',
      'If you save a selection, its text, subtitle context, translation and source app name are stored in your account. You can review before saving or save automatically.':
          'Wenn du eine Auswahl speicherst, werden ihr Text, der Untertitelkontext, die Übersetzung und der Name der Quell-App in deinem Konto gespeichert. Du kannst vor dem Speichern prüfen oder automatisch speichern.',
      'This screen access is not used for ads or analytics. You can decline and still use your library.':
          'Dieser Bildschirmzugriff wird nicht für Werbung oder Analysen verwendet. Du kannst ablehnen und deine Bibliothek weiter nutzen.',
      'I agree - continue': 'Ich stimme zu - weiter',
      'Select subtitles over a video. See how screen access works before turning it on.':
          'Wähle Untertitel über einem Video aus. Sieh dir vor dem Einschalten an, wie der Bildschirmzugriff funktioniert.',
      'Translation mode': 'Übersetzungsmodus',
      'Translation appearance': 'Darstellung der Übersetzung',
      'Card': 'Karte',
      'Minimal': 'Minimal',
      'Only the translation is shown.': 'Es wird nur die Übersetzung gezeigt.',
      'Shows the selected text, translation and saving action.':
          'Zeigt ausgewählten Text, Übersetzung und Speichern.',
      'Careful': 'Sorgfältig',
      'Fast': 'Schnell',
      'Careful waits for the whole subtitle and then shows one context-aware translation.':
          'Sorgfältig wartet auf die ganze Untertitelzeile und zeigt dann eine kontextbezogene Übersetzung.',
      'Fast shows one immediate translation of the selected words.':
          'Schnell zeigt sofort eine Übersetzung der ausgewählten Wörter.',
      '@\$handle blocked. Their words are now hidden.':
          '@\$handle ist blockiert. Die Wörter sind jetzt ausgeblendet.',
      'A learning space that grows with you': 'Ein Lernort, der mit dir wächst',
      'Accept & share': 'Zustimmen und teilen',
      'Block @\$handle': '@\$handle blockieren',
      'Block @\$handle?': '@\$handle blockieren?',
      'Block user': 'Blockieren',
      'Blocked people': 'Blockierte Personen',
      'Choose from calendar': 'Im Kalender wählen',
      'Copy link': 'Link kopieren',
      'Could not open the link.': 'Der Link ließ sich nicht öffnen.',
      'Delete “\$word”?': '„\$word“ löschen?',
      'Hide each other’s profiles and shared words.':
          'Ihr seht die Profile und geteilten Wörter des anderen nicht mehr.',
      'Keep access': 'Zugriff behalten',
      'Link copied.': 'Link kopiert.',
      'Manage blocked people': 'Blockierte Personen verwalten',
      'New words will be explained in \$language.':
          'Neue Wörter werden auf \$language erklärt.',
      'Next slide': 'Nächste Folie',
      'Open link': 'Link öffnen',
      'Previous slide': 'Vorherige Folie',
      'Read again: “\$meaning”': 'Neu gelesen: „\$meaning“',
      'Safety options': 'Sicherheit',
      'Share safely': 'Sicher teilen',
      'Tell us what is wrong. We review safety reports.':
          'Sag uns, was nicht stimmt. Wir prüfen Sicherheitsmeldungen.',
      'Thanks. Your report about @\$handle was sent.':
          'Danke. Deine Meldung über @\$handle wurde gesendet.',
      'What is happening?': 'Was ist los?',
      'Two devices already': 'Schon zwei Geräte',
      'A free account can be signed in on two devices at once. Disconnect the one used longest ago and continue here? Your words stay in the account. With Director’s Cut there is no limit.':
          'Ein kostenloses Konto kann auf zwei Geräten gleichzeitig angemeldet sein. Das am längsten nicht benutzte trennen und hier weitermachen? Deine Wörter bleiben im Konto. Mit Director’s Cut gibt es kein Limit.',
      'Disconnect it': 'Trennen',
      'Director’s Cut: any number of devices.': 'Director’s Cut: beliebig viele Geräte.',
      'In use: \$used of \$limit. Director’s Cut has no limit.':
          'Belegt: \$used von \$limit. Director’s Cut hat kein Limit.',
      'this device': 'dieses Gerät',
      'A free account can be signed in on two devices at once; Director’s Cut, on any number.':
          'Ein kostenloses Konto kann auf zwei Geräten gleichzeitig angemeldet sein, Director’s Cut auf beliebig vielen.',
      'What language should new cards use?':
          'In welcher Sprache sollen neue Karten erklärt werden?',
      'This is saved to your Google account and follows you to the browser and computer.':
          'Das wird in deinem Konto gespeichert und gilt auch im Browser und auf dem Computer.',
      'Double tap on the edge rewinds by':
          'Doppeltippen am Rand spult zurück um',
      'Silent pause and rewind need notification access. Subtitle Notes does not read or store your notifications.':
          'Für eine unauffällige Pause und das Zurückspulen braucht Subtitle Notes Zugriff auf Benachrichtigungen. Deine Benachrichtigungen werden weder gelesen noch gespeichert.',
      'Allow playback control': 'Wiedergabesteuerung erlauben',
      'Subtitle size': 'Untertitelgröße',
      'Caption size is player-specific. In YouTube: Profile > Settings > Captions > Caption size and style. Other players may use Android caption settings; websites set their own.':
          'Die Untertitelgröße stellst du im jeweiligen Player ein. In YouTube: Profilbild > Einstellungen > Untertitel > Untertitelgröße und -stil. Andere Player können die Android-Untertiteleinstellungen nutzen; Websites haben eigene Optionen.',
      'Translate in any player': 'Übersetzen in jedem Player',
      'Let it run in the background': 'Im Hintergrund laufen lassen',
      'Your phone puts apps to sleep in the background, and then the edge stops working. Allow Subtitle Notes to keep running.':
          'Dein Handy schickt Apps im Hintergrund schlafen, und dann funktioniert der Rand nicht mehr. Erlaube Subtitle Notes, weiterzulaufen.',
      'Open Settings, then Accessibility, and turn on Subtitle Notes.':
          'Öffne Einstellungen → Bedienungshilfen und schalte Subtitle Notes ein.',
      'While a video plays in landscape, hold the left edge of the screen: the frame stops. Run another finger over the subtitle to see its translation. Let go and the video carries on.':
          'Während ein Video im Querformat läuft, halte den linken Bildschirmrand: Das Bild bleibt stehen. Fahre mit einem anderen Finger über den Untertitel, um die Übersetzung zu sehen. Loslassen – und das Video läuft weiter.',
      'On. Works in YouTube, VLC, browsers and most players; not in Netflix and other apps that block screenshots.':
          'An. Funktioniert in YouTube, VLC, Browsern und den meisten Playern; nicht in Netflix und anderen Apps, die Bildschirmfotos sperren.',
      'Width of the edge': 'Breite des Rands',
      'Narrow': 'Schmal',
      'Normal': 'Normal',
      'Wide': 'Breit',
      'Turn off': 'Ausschalten',
      'Turn on': 'Einschalten',
      'Level': 'Stufe',
      'Free': 'Kostenlos',
      'Works until': 'Gültig bis',
      'Used differently': 'In anderem Sinn',
      'Open on Tatoeba': 'Auf Tatoeba öffnen',
      'Written by people · Tatoeba': 'Von Menschen geschrieben · Tatoeba',
      'Looking for sentences people wrote…': 'Suche nach Sätzen, die Menschen geschrieben haben…',
      'In a sentence you have not seen': 'In einem Satz, den Sie noch nicht gesehen haben',
      'In your scene': 'In Ihrer Szene',
      'Sentences from Tatoeba, CC BY 2.0 FR. Tap one to see it there.': 'Sätze von Tatoeba, CC BY 2.0 FR. Tippen Sie auf einen, um ihn dort zu sehen.',
      'Welcome to Director’s Cut': 'Willkommen bei Director’s Cut',
      'Director’s Cut is on for this whole account: the phone, the browser and the computer.': 'Director’s Cut gilt für das ganze Konto: auf dem Handy, im Browser und am Computer.',
      'No daily limit on careful translations': 'Keine Tagesgrenze für genaue Lesungen',
      'Any number of devices at once': 'Beliebig viele Geräte gleichzeitig',
      'The same Director’s Cut in the browser and on the computer': 'Derselbe Director’s Cut im Browser und am Computer',
      'Monthly': 'Monatlich',
      'Yearly': 'Jährlich',
      'a month': 'pro Monat',
      'a year': 'pro Jahr',
      'Get Director’s Cut': 'Director’s Cut holen',
      'Renews automatically until you cancel. Cancel any time in Google Play.': 'Verlängert sich automatisch, bis du kündigst. Kündigen kannst du jederzeit in Google Play.',
      'Restore purchase': 'Kauf wiederherstellen',
      'Manage subscription': 'Abo verwalten',
      'The payment is being processed. Director’s Cut turns on as soon as Google confirms it.': 'Die Zahlung wird bearbeitet. Director’s Cut wird aktiv, sobald Google sie bestätigt.',
      'The purchase did not go through.': 'Der Kauf hat nicht geklappt.',
      'No subscription was found on this Google account.': 'Auf diesem Google-Konto wurde kein Abo gefunden.',
      'No daily limit. Every word gets the careful reading, however many you save in a day.':
          'Keine Tagesgrenze. Jedes Wort bekommt die genaue Lesung, wie viele du an einem Tag auch speicherst.',
      'You are reading on your own key, so nothing here is counted.':
          'Du liest mit deinem eigenen Schlüssel, hier wird also nichts gezählt.',
      'Ten readings a day are free. Words still save after that - the meaning comes from the dictionary instead of a reading of the whole line.':
          'Zehn Lesungen pro Tag sind kostenlos. Wörter werden auch danach gespeichert - die Bedeutung kommt dann aus dem Wörterbuch statt aus dem Lesen der ganzen Zeile.',
      'Read today': 'Heute gelesen',
      'Your own key': 'Dein eigener Schlüssel',
      'A key of your own lifts the ceiling. It is sealed on the server the moment it arrives and is never shown again - not here, not anywhere.':
          'Ein eigener Schlüssel hebt die Grenze auf. Er wird auf dem Server verschlüsselt, sobald er ankommt, und nie wieder angezeigt - weder hier noch anderswo.',
      'Use my own key': 'Eigenen Schlüssel verwenden',
      'Replace the key': 'Schlüssel ersetzen',
      'Remove the key': 'Schlüssel entfernen',
      'Paste the key': 'Schlüssel einfügen',
      'The key is in place.': 'Der Schlüssel sitzt.',
      'The key is gone.': 'Der Schlüssel ist entfernt.',
      'Connect your phone': 'Verbinde dein Telefon',
      'Settings': 'Einstellungen',
      'Sources': 'Quellen',
      'System language': 'Systemsprache',
      'Not the word - what it means here':
          'Nicht das Wort, sondern die Bedeutung',
      'A dictionary translates the word by itself. Here the whole sentence is read, so the word gets the meaning it has in it.':
          'Ein Wörterbuch übersetzt das Wort für sich. Hier wird der ganze Satz gelesen, also bekommt das Wort die Bedeutung, die es darin hat.',
      'Saving a word is one movement':
          'Ein Wort zu speichern ist eine Bewegung',
      'In the browser and on the computer: hold the key and drag across a word in the subtitles. On the phone: select any text and pick Subtitle Notes from the menu.':
          'Im Browser und am Computer: Taste halten und im Untertitel über ein Wort ziehen. Am Telefon: beliebigen Text markieren und im Menü Subtitle Notes wählen.',
      'One library on every device': 'Eine Sammlung auf allen Geräten',
      'One Google sign-in. A word saved in the browser is here on the phone straight away.':
          'Einmal mit Google anmelden. Ein im Browser gespeichertes Wort ist sofort hier auf dem Telefon.',
      'Words come back until they stay': 'Wörter kommen wieder, bis sie sitzen',
      'First after a day, then after three, then after a week. What you forget is shown more often.':
          'Zuerst nach einem Tag, dann nach drei, dann nach einer Woche. Was du vergisst, kommt häufiger.',
      'days between repeats': 'Tage zwischen den Wiederholungen',
      'Begin': 'Los geht es',
      'How it works': 'Wie es funktioniert',
      'The four screens shown the first time, in case you went past them.':
          'Die vier Bildschirme vom ersten Start - falls du sie übersprungen hast.',
      'Show again': 'Noch einmal zeigen',
      'Skip': 'Überspringen',
      'Next': 'Weiter',
      'No one wants a criminal record.': 'niemand will eine Vorstrafe',
      'No one wants a best-ever score.': 'niemand will einen Rekord',
      'A dictionary': 'Ein Wörterbuch',
      'Browser': 'Browser',
      'Computer': 'Computer',
      'One library': 'Eine Sammlung',
      'Save your first word': 'Das erste Wort speichern',
      'Move a word to Learned': 'Ein Wort nach Gelernt verschieben',
      'Keep': 'Behalten',
      'The card is removed from every device. This cannot be undone.':
          'Die Karte verschwindet von allen Geräten. Das lässt sich nicht rückgängig machen.',
      'Back to the library': 'Zurück in die Sammlung',
      'saved': 'gespeichert',
      'sources': 'Quellen',
      'learned': 'gelernt',
      'turns': 'Züge',
      'words revisited. The ones you knew will come back later than the ones you did not.':
          'Wörter wiederholt. Die gewussten kommen später wieder als die anderen.',
      'The games are built from your own library. With %d words there is enough to play.':
          'Die Spiele entstehen aus Ihrer eigenen Sammlung. Ab %d Wörtern gibt es genug zu spielen.',
      'Collector': 'Sammler',
      'Channel surfer': 'Serienjunkie',
      'Wide net': 'Weites Netz',
      'Deep dive': 'Tiefer Tauchgang',
      'Phrasebook': 'Sprachführer',
      'Retired': 'Ausgemustert',
      'Save %d words in total': 'Insgesamt %d Wörter speichern',
      'Save a word from a series': 'Ein Wort aus einer Serie speichern',
      'Take words from %d different series':
          'Wörter aus %d verschiedenen Serien nehmen',
      'Catch words in %d different videos':
          'Wörter in %d verschiedenen Videos fangen',
      'Pick up words in %d episodes of one series':
          'Wörter in %d Folgen einer Serie aufschnappen',
      'Save %d expressions, not single words':
          '%d Ausdrücke speichern, keine einzelnen Wörter',
      'Move %d words to Learned': '%d Wörter nach Gelernt verschieben',
      'Everything unlocked.': 'Alles freigeschaltet.',
      'Open a film': 'Film öffnen',
      'Open a film and drag across a word in the subtitle. Ctrl+Alt+S saves selected text from any other program.':
          'Öffnen Sie einen Film und ziehen Sie über ein Wort im Untertitel. Ctrl+Alt+S speichert markierten Text aus jedem anderen Programm.',
      'Google refused this build': 'Google hat diese Version abgelehnt',
      'Keep what space read': 'Behalten, was die Leertaste liest',
      'Deleted': 'Gelöscht',
      'Offline': 'Offline',
      'No connection - try again later.':
          'Keine Verbindung - versuchen Sie es später noch einmal.',
      'No connection - the language was not changed.':
          'Keine Verbindung - die Sprache wurde nicht geändert.',
      'Saved on this phone - reconnect to refresh it.':
          'Auf diesem Telefon gespeichert - verbinden Sie sich neu, um es zu aktualisieren.',
      'Subtitles': 'Untertitel',
      'Subtitle Notes could not reach the cloud library.':
          'Subtitle Notes konnte die Sammlung in der Cloud nicht erreichen.',
      'Nothing saved here yet': 'Hier ist noch nichts gespeichert',
      'No matches': 'Keine Treffer',
      'Select a subtitle line in VLC and it appears here.':
          'Markieren Sie eine Untertitelzeile in VLC, dann erscheint sie hier.',
      'Try a different word.': 'Versuchen Sie ein anderes Wort.',
      'All words': 'Alle Wörter',
      'Other meanings': 'Andere Bedeutungen',
      'words': 'Wörter',
      'Switch theme': 'Design wechseln',
      'Refresh': 'Aktualisieren',
      'Disconnect': 'Trennen',
      'Disconnect this computer?': 'Diesen Computer trennen?',
      'Stay connected': 'Verbunden bleiben',
      'VLC will stop sending selections until you pair again. Nothing already saved is removed.':
          'VLC sendet nichts mehr, bis Sie sich wieder verbinden. Nichts bereits Gespeichertes wird gelöscht.',
      'Update': 'Aktualisieren',
      'Connect this computer': 'Diesen Computer verbinden',
      'A browser window opens for the sign-in.':
          'Zum Anmelden öffnet sich ein Browserfenster.',
      'or': 'oder',
      'Or approve the code in the phone app':
          'Oder den Code in der Telefon-App bestätigen',
      'Copy code': 'Code kopieren',
      'Code copied': 'Code kopiert',
      'Waiting for the phone…': 'Warte auf das Telefon…',
      'Creating a code…': 'Code wird erstellt…',
      'Waiting to be sent': 'Wartet auf den Versand',
      'Words you select in VLC land in the same library as the ones you save on your phone.':
          'Wörter, die Sie in VLC markieren, landen in derselben Sammlung wie die auf dem Telefon gespeicherten.',
      'Films in VLC': 'Filme in VLC',
      'Applies when a film is opened with Subtitle Notes.':
          'Gilt, wenn ein Film mit Subtitle Notes geöffnet wird.',
      'Sound': 'Ton',
      'Answer stays': 'Antwort bleibt',
      'Arrows jump': 'Pfeiltasten springen',
      'Space reads the line': 'Leertaste liest die Zeile',
      'until the next one': 'bis zur nächsten',
      'As in the file': 'Wie in der Datei',
      'on': 'ja',
      'off': 'nein',
      'A film without the chosen language plays with its own first track.':
          'Ein Film ohne die gewählte Sprache läuft mit seiner ersten Spur.',
      'Sync with the app': 'Mit der App synchronisieren',
      'One account for phone, computer and browser.':
          'Ein Konto für Telefon, Computer und Browser.',
      'What does it mean here?': 'Was bedeutet es hier?',
      'Your wording': 'Ihre Fassung',
      'My wording': 'Eigene Fassung',
      'Saved. If others write the same, it becomes the default.':
          'Gespeichert. Schreiben andere dasselbe, wird es zur Vorgabe.',
      'Saved - enough people agree, so this is the default now.':
          'Gespeichert - genug Leute sind derselben Meinung, das ist jetzt die Vorgabe.',
      '\$_correct of \${_queue.length}': '\$_correct von \${_queue.length}',
      '\$_total words revisited. The ones you knew will come back later than the ones you did not.':
          '\$_total Wörter überarbeitet. Diejenigen, von denen Sie wussten, dass sie später zurückkommen als diejenigen, von denen Sie es nicht wussten.',
      '\$count words to revisit': '\$count Wörter zum Wiederholen',
      '\$line  _____': '\$line _____',
      '\${person.handle} added. Their words appear in your feed.':
          '\${person.handle} hinzugefügt. Ihre Wörter erscheinen in Ihrem Feed.',
      '\${person.handle} removed.': '\${person.handle} entfernt.',
      '\${person.wordCount} words saved':
          '\${person.wordCount} Wörter gespeichert',
      '\${stats.unlocked} unlocked': '\${stats.unlocked} freigeschaltet',
      '\${widget.profile!.friendCount} friends · \${widget.profile!.followerCount} added you':
          '\${widget.profile!.friendCount} Freunde · \${widget.profile!.followerCount} hat dich hinzugefügt',
      '1 word saved': '1 Wort gespeichert',
      '1 word to revisit': '1 Wort zum Wiederholen',
      'A card on your home screen that rotates through your saved words. Tap it to open the full explanation.':
          'Eine Karte auf Ihrem Startbildschirm, die durch Ihre gespeicherten Wörter rotiert. Tippen Sie darauf, um die vollständige Erklärung zu öffnen.',
      'A line from something you watched, with one word missing. Pick the one that belongs.':
          'Ein Satz aus etwas, das Sie gesehen haben, mit einem fehlenden Wort. Wählen Sie das passende Wort.',
      'A preview opens first so you can edit the phrase and its source.':
          'Zunächst wird eine Vorschau geöffnet, sodass Sie die Phrase und ihre Quelle bearbeiten können.',
      'Achievements': 'Erfolge',
      'Add': 'Hinzufügen',
      'Add to home screen': 'Zum Startbildschirm hinzufügen',
      'Added': 'Hinzugefügt',
      'Again': 'Nochmal',
      'All \$saved saved \${saved == 1 ? ':
          'Alle \$saved gespeichert \${saved == 1 ?',
      'All \${stats.unlocked} levels. Keep saving what you like.':
          'Alle \${stats.unlocked}-Level. Speichern Sie weiterhin, was Ihnen gefällt.',
      'All meanings': 'Alle Bedeutungen',
      'All of them': 'Alle von ihnen',
      'Allow the camera in Android settings, or go back and type the eight-character code instead.':
          'Erlauben Sie die Kamera in den Android-Einstellungen oder gehen Sie zurück und geben Sie stattdessen den achtstelligen Code ein.',
      'Already signed in elsewhere? Use a code':
          'Schon woanders angemeldet? Verwenden Sie einen Code',
      'Android selection': 'Android-Auswahl',
      'Appearance': 'Aussehen',
      'At least 3 characters': 'Mindestens 3 Zeichen',
      'At most 20 characters': 'Maximal 20 Zeichen',
      'Auto': 'Automatisch',
      'Back': 'Zurück',
      'Back to practice': 'Zurück zur Praxis',
      'CLOSEST ACHIEVEMENT': 'NÄCHSTER ERFOLG',
      'Cancel': 'Abbrechen',
      'Cards': 'Karten',
      'Change nickname': 'Spitznamen ändern',
      'Change your nickname': 'Ändern Sie Ihren Spitznamen',
      'Clear search': 'Suche löschen',
      'Close': 'Schließen',
      'Close practice': 'Übung schließen',
      'Close the scanner': 'Schließen Sie den Scanner',
      'Code \${widget.code} came from a Subtitle Notes window. It can then send words into your library.':
          'Der Code \${widget.code} stammt aus einem Fenster mit Subtitle Notes. Anschließend können Wörter in Ihre Bibliothek gesendet werden.',
      'Compact cards': 'Kompakte Karten',
      'Computer connected': 'Computer angeschlossen',
      'Confirm the placement on your home screen.':
          'Bestätigen Sie die Platzierung auf Ihrem Startbildschirm.',
      'Connect': 'Verbinden',
      'Connect a device': 'Schließen Sie ein Gerät an',
      'Connect securely': 'Sicher verbinden',
      'Connect this computer?': 'Diesen Computer anschließen?',
      'Connected devices': 'Angeschlossene Geräte',
      'Continue': 'Weiter',
      'Continue with Google': 'Weiter mit Google',
      'Could not add the widget.':
          'Das Widget konnte nicht hinzugefügt werden.',
      'Could not change the lock screen.':
          'Der Sperrbildschirm konnte nicht geändert werden.',
      'Dark': 'Dunkel',
      'Delete': 'Löschen',
      'Delete account': 'Konto löschen',
      'Delete for good': 'Endgültig löschen',
      'Delete this word': 'Löschen Sie dieses Wort',
      'Delete this word?': 'Dieses Wort löschen?',
      'Delete your account?': 'Konto löschen?',
      'Delete “\${card.learningLabel}”?': '„\${card.learningLabel}“ löschen?',
      'Deleting erases your words from the server. Signing out leaves them there.':
          'Beim Löschen werden Ihre Wörter vom Server gelöscht. Durch das Abmelden bleiben sie dort.',
      'Details unavailable': 'Details nicht verfügbar',
      'Device connected to your library':
          'Mit Ihrer Bibliothek verbundenes Gerät',
      'Dismiss this hint': 'Verwerfen Sie diesen Hinweis',
      'Done': 'Fertig',
      'Easy': 'Einfach',
      'Every level unlocked': 'Jedes Level freigeschaltet',
      'Every line filled correctly.': 'Jede Zeile wurde korrekt ausgefüllt.',
      'Every word you stop to look up, kept in one place and translated where you found it.':
          'Alle Wörter, deren Bedeutung Sie nachschlagen, bleiben an einem Ort und werden im passenden Kontext übersetzt.',
      'Everything unlocked': 'Alles freigeschaltet',
      'Examples': 'Beispiele',
      'Fill the line': 'Füllen Sie die Zeile',
      'Film, series or source': 'Film, Serie oder Quelle',
      'Find someone by nickname':
          'Finden Sie jemanden anhand seines Spitznamens',
      'Fit more words on one screen.':
          'Platzieren Sie mehr Wörter auf einem Bildschirm.',
      'Follow your phone, or choose the language Subtitle Notes uses.':
          'Folgen Sie Ihrem Telefon oder wählen Sie die Sprache aus, die Subtitle Notes verwendet.',
      'Found in \$_moves turns.': 'Gefunden in \$_moves Runden.',
      'Friends': 'Freunde',
      'Friends find you as @\${widget.profile!.nickname}.':
          'Freunde finden dich als @\${widget.profile!.nickname}.',
      'Full translation': 'Vollständige Übersetzung',
      'Google did not return an identity token.':
          'Google hat kein Identitätstoken zurückgegeben.',
      'Google refused this build (\${error.code.name}). Use "Use a code" below instead.':
          'Google hat diesen Build abgelehnt (\${error.code.name}). Verwenden Sie stattdessen unten „Code verwenden“.',
      'Google sign-in is not supported on this device.':
          'Die Google-Anmeldung wird auf diesem Gerät nicht unterstützt.',
      'Hidden card': 'Versteckte Karte',
      'Home-screen widget': 'Widget für den Startbildschirm',
      'I know this': 'Kann ich schon',
      'In the browser': 'Im Browser',
      'Interface': 'Schnittstelle',
      'Interface language': 'Schnittstellensprache',
      'It is removed from every device signed in to your account.':
          'Es wird von jedem Gerät entfernt, das bei Ihrem Konto angemeldet ist.',
      'Just your words and a search box. Hides practice, friends and the achievement panel.':
          'Nur Ihre Worte und ein Suchfeld. Versteckt Übung, Freunde und das Leistungsfenster.',
      'Keep it': 'Behalte es',
      'Keep my account': 'Behalte mein Konto',
      'Keep only the words, or open up practice and friends too.':
          'Behalten Sie nur die Worte oder öffnen Sie auch die Praxis und Freunde.',
      'Keeps the scene around each meaning.':
          'Hält die Szene rund um jede Bedeutung.',
      'Key word': 'Schlüsselwort',
      'Knew it': 'Gewusst',
      'Language of the cards': 'Sprache der Karten',
      'Learned': 'Gelernt',
      'Letters, numbers, dots and underscores only':
          'Nur Buchstaben, Zahlen, Punkte und Unterstriche',
      'Library': 'Bibliothek',
      'Light': 'Licht',
      'Like this word': 'Dieses Wort gefällt mir',
      'List': 'Liste',
      'Lock screen': 'Bildschirm sperren',
      'Lock screen updated with your latest word.':
          'Sperrbildschirm mit Ihrem neuesten Wort aktualisiert.',
      'Match the pairs': 'Ordne die Paare zu',
      'Needs a few more words saved from a subtitle line.':
          'Es müssen noch ein paar Wörter aus einer Untertitelzeile eingespart werden.',
      'New words are explained in this language. Ones already saved keep the language they were written in.':
          'Neue Wörter werden in dieser Sprache erklärt. Bereits gespeicherte Texte behalten die Sprache, in der sie geschrieben wurden.',
      'New words will be explained in \${cardLanguages[code]}.':
          'Neue Wörter werden in \${cardLanguages[code]} erklärt.',
      'No camera access': 'Kein Kamerazugriff',
      'No connection': 'Keine Verbindung',
      'No connection. The account was not deleted.':
          'Keine Verbindung. Das Konto wurde nicht gelöscht.',
      'Nobody found': 'Niemand gefunden',
      'Not a single wrong turn.': 'Keine einzige falsche Wendung.',
      'Not now': 'Nicht jetzt',
      'Nothing due right now': 'Im Moment ist nichts fällig',
      'Nothing here expires. Every level is a running total of what you have already saved.':
          'Hier läuft nichts ab. Jedes Level ist eine laufende Summe dessen, was Sie bereits gespeichert haben.',
      'Nothing matches': 'Nichts passt zusammen',
      'Nothing retired yet': 'Noch ist nichts im Ruhestand',
      'Off keeps your library private; you can still see theirs.':
          'Aus hält Ihre Bibliothek privat; Sie können ihre immer noch sehen.',
      'On Windows or in Chrome press Connect. The eight-character code expires in ten minutes and works only once.':
          'Drücken Sie unter Windows oder in Chrome auf „Verbinden“. Der achtstellige Code läuft in zehn Minuten ab und funktioniert nur einmal.',
      'On a computer': 'Auf einem Computer',
      'On this phone': 'Auf diesem Telefon',
      'One account connects your phone, computer and browser. No password to remember.':
          'Ein Konto verbindet Ihr Telefon, Ihren Computer und Ihren Browser. Kein Passwort zum Merken.',
      'People are found by nickname. Ask your friend which one they picked in Subtitle Notes.':
          'Menschen werden anhand ihres Spitznamens gefunden. Fragen Sie Ihren Freund, welches er in den Subtitle Notes ausgewählt hat.',
      'Phone': 'Telefon',
      'Pick a nickname': 'Wählen Sie einen Spitznamen',
      'Pick a nickname so friends can find you.':
          'Wählen Sie einen Spitznamen, damit Freunde Sie finden können.',
      'Play': 'Spielen',
      'Play again': 'Spielen Sie noch einmal',
      'Point at the code on your computer':
          'Zeigen Sie auf den Code auf Ihrem Computer',
      'Practice': 'Üben',
      'Practice needs the library. Try again in a moment.':
          'Die Praxis braucht die Bibliothek. Versuchen Sie es gleich noch einmal.',
      'Pull down once you are back online.':
          'Sobald Sie wieder online sind, ziehen Sie nach unten.',
      'Read again: “\${fresh.primaryMeaning}”':
          'Lesen Sie noch einmal: „\${fresh.primaryMeaning}“',
      'Reading the line again…': 'Lies die Zeile noch einmal ...',
      'Remove like': 'Like entfernen',
      'Retry': 'Versuchen Sie es noch einmal',
      'Return \${card.learningLabel} to the library':
          'Geben Sie \${card.learningLabel} an die Bibliothek zurück',
      'Review': 'Wiederholen',
      'Round complete': 'Runde abgeschlossen',
      'SAVED WORD': 'GESPEICHERTES WORT',
      'Same in other words': 'Das Gleiche mit anderen Worten',
      'Save': 'Speichern',
      'Save a few more words': 'Sparen Sie sich noch ein paar Worte',
      'Save a word first.': 'Speichern Sie zuerst ein Wort.',
      'Save now': 'Jetzt speichern',
      'Save selected subtitles': 'Ausgewählte Untertitel speichern',
      'Save this selection': 'Speichern Sie diese Auswahl',
      'Saved and translated instantly, without an extra tap.':
          'Sofort gespeichert und übersetzt, ohne zusätzliches Tippen.',
      'Saving to your library': 'Speichern in Ihrer Bibliothek',
      'Scan the QR code instead': 'Scannen Sie stattdessen den QR-Code',
      'Scene context': 'Szenenkontext',
      'Search a nickname above to add someone. Words you both save show up here, and you can like them.':
          'Suchen Sie oben nach einem Spitznamen, um jemanden hinzuzufügen. Hier werden Wörter angezeigt, die Sie beide gespeichert haben, und Sie können sie mit „Gefällt mir“ markieren.',
      'Search your words': 'Suchen Sie nach Ihren Worten',
      'Select text anywhere, then pick Subtitle Notes from the menu.':
          'Wählen Sie an einer beliebigen Stelle Text aus und wählen Sie dann „Subtitle Notes“ aus dem Menü aus.',
      'Select text in any app, tap Share, then Subtitle Notes.':
          'Wählen Sie Text in einer beliebigen App aus, tippen Sie auf „Teilen“ und dann auf „Subtitle Notes“.',
      'Selected subtitle': 'Ausgewählter Untertitel',
      'Selected text': 'Ausgewählter Text',
      'Show my words to friends': 'Zeige meine Worte Freunden',
      'Show the meaning': 'Zeigen Sie die Bedeutung',
      'Show the original line': 'Zeigt die Originalzeile an',
      'Sign out': 'Abmelden',
      'Sign out on this phone': 'Melden Sie sich auf diesem Telefon ab',
      'Sign out on this phone?': 'Auf diesem Telefon abmelden?',
      'Sign-in cancelled.': 'Anmeldung abgebrochen.',
      'Sign-in failed: \$error': 'Anmeldung fehlgeschlagen: \$error',
      'Signed in': 'Angemeldet',
      'Simple interface': 'Einfache Schnittstelle',
      'Start': 'Starten',
      'Stay signed in': 'Bleiben Sie angemeldet',
      'Subtitle Notes': 'Subtitle Notes',
      'Subtitle\nNotes': 'Subtitle\nNotes',
      'Subtitles in VLC and text in PDFs, through the Windows program.':
          'Untertitel in VLC und Text in PDFs über das Windows-Programm.',
      'Swipe a card right when a word feels familiar. It moves here and stops crowding your library.':
          'Wischen Sie eine Karte nach rechts, wenn Ihnen ein Wort bekannt vorkommt. Es bewegt sich hierher und überfüllt Ihre Bibliothek nicht mehr.',
      'Switch to grid layout': 'Wechseln Sie zum Rasterlayout',
      'Switch to list layout': 'Wechseln Sie zum Listenlayout',
      'That is all of them': 'Das sind sie alle',
      'The code expired. Ask for a new one.':
          'Der Code ist abgelaufen. Fordern Sie ein neues an.',
      'The computer and the browser are connected from You → Connected devices.':
          'Der Computer und der Browser werden über Sie → Verbundene Geräte verbunden.',
      'The computer and the browser can sign in with the same Google account themselves. Approving a code here is the other way in: scan or type the eight characters they show.':
          'Der Computer und der Browser können sich jeweils mit demselben Google-Konto anmelden. Die Genehmigung eines Codes erfolgt hier umgekehrt: Scannen oder tippen Sie die acht angezeigten Zeichen ein.',
      'The extension makes web subtitles clickable and saves anything you highlight.':
          'Die Erweiterung macht Web-Untertitel anklickbar und speichert alles, was Sie hervorheben.',
      'The games are built from your own library. With \$_minimumPairs words there is enough to play.':
          'Die Spiele werden aus Ihrer eigenen Bibliothek erstellt. Mit \$_minimumPairs Wörtern gibt es genug zum Spielen.',
      'The ones you missed are still in your library.':
          'Diejenigen, die Sie verpasst haben, befinden sich noch in Ihrer Bibliothek.',
      'The word is saved. Its examples need a connection.':
          'Das Wort ist gerettet. Seine Beispiele brauchen eine Verbindung.',
      'This is how friends find you. Your e-mail is never shown to anyone.':
          'So finden dich Freunde. Ihre E-Mail-Adresse wird niemandem angezeigt.',
      'This removes it from every device signed in to your account. To retire a word you already know, swipe right instead.':
          'Dadurch wird es von jedem Gerät entfernt, das bei Ihrem Konto angemeldet ist. Um ein Wort, das Sie bereits kennen, zu entfernen, wischen Sie stattdessen nach rechts.',
      'Translate and save': 'Übersetzen und speichern',
      'Try again': 'Versuchen Sie es erneut',
      'Try part of the word, its meaning, or the name of what you were watching.':
          'Versuchen Sie es mit einem Teil des Wortes, seiner Bedeutung oder dem Namen dessen, was Sie gesehen haben.',
      'Turn over two cards and keep them if the word matches its meaning.':
          'Drehen Sie zwei Karten um und behalten Sie sie, wenn das Wort mit seiner Bedeutung übereinstimmt.',
      'Turn your latest saved word into a wallpaper. The image is drawn on the phone; nothing is uploaded.':
          'Verwandeln Sie Ihr zuletzt gespeichertes Wort in ein Hintergrundbild. Das Bild wird auf dem Telefon gezeichnet; Es wird nichts hochgeladen.',
      'Two minutes now beats reading the list again.':
          'Zwei Minuten sind jetzt besser, als die Liste noch einmal zu lesen.',
      'Type the code from your computer':
          'Geben Sie den Code auf Ihrem Computer ein',
      'Type the code instead': 'Geben Sie stattdessen den Code ein',
      'Type this code on a device that is already signed in: Settings → Connected devices.':
          'Geben Sie diesen Code auf einem bereits angemeldeten Gerät ein: Einstellungen → Verbundene Geräte.',
      'Use latest word': 'Verwenden Sie das neueste Wort',
      'Useful expression': 'Nützlicher Ausdruck',
      'Waiting for confirmation…': 'Warten auf Bestätigung…',
      'When you share text': 'Wenn Sie Text teilen',
      'Where it comes from': 'Woher es kommt',
      'Words come back a day after you save them, then less and less often as you get them right.':
          'Einen Tag nachdem Sie sie gespeichert haben, kommen die Wörter wieder, und wenn Sie sie richtig verstanden haben, werden sie immer seltener.',
      'Words land here from anywhere you are signed in with the same Google account.':
          'Wörter landen hier von überall aus, wo Sie mit demselben Google-Konto angemeldet sind.',
      'Words you select in VLC now land in this library.':
          'Wörter, die Sie in VLC auswählen, landen jetzt in dieser Bibliothek.',
      'Wrong translation?': 'Falsche Übersetzung?',
      'You': 'Profil',
      'Your account, and anything saved under it, is erased from the server for good. This cannot be undone.':
          'Ihr Konto und alle darauf gespeicherten Daten werden endgültig vom Server gelöscht. Dies kann nicht rückgängig gemacht werden.',
      'Your feed is empty': 'Ihr Feed ist leer',
      'Your launcher cannot add it directly. Long-press the home screen, choose Widgets, then Subtitle Notes.':
          'Ihr Launcher kann es nicht direkt hinzufügen. Drücken Sie lange auf den Startbildschirm, wählen Sie „Widgets“ und dann „Subtitle Notes“.',
      'Your library is safe in the cloud. Pull down or try again once you are back online.':
          'Ihre Bibliothek ist sicher in der Cloud. Rufen Sie die Seite auf oder versuchen Sie es erneut, sobald Sie wieder online sind.',
      'Your library starts empty': 'Ihre Bibliothek beginnt leer',
      'Your words stay in the cloud. Signing back in restores them.':
          'Deine Worte bleiben in der Wolke. Wenn Sie sich erneut anmelden, werden sie wiederhergestellt.',
      'about to': 'kurz davor',
      'afraid to': 'Angst davor',
      'asking about': 'nachfragen',
      'asking for': 'darum bitten',
      'backing off': 'zurückweichen',
      'busy with': 'beschäftigt mit',
      'calling off': 'absagen',
      'catching up': 'aufholen',
      'certain about': 'sicher darüber',
      'counting on': 'darauf zählen',
      'dealing with': 'Umgang mit',
      'done with': 'fertig mit',
      'eager to': 'begierig darauf',
      'ending up': 'am Ende',
      'figuring out': 'herausfinden',
      'finding out': 'herausfinden',
      'fine with': 'gut mit',
      'free to': 'frei zu',
      'giving in': 'nachgeben',
      'giving up': 'aufgeben',
      'going on': 'geht weiter',
      'happy with': 'zufrieden mit',
      'hiding from': 'sich verstecken vor',
      'holding on': 'festhalten',
      'holding up': 'durchhalten',
      'hoping for': 'hoffend auf',
      'in library': 'in der Bibliothek',
      'insisting on': 'darauf bestehen',
      'joining in': 'mitmachen',
      'joking about': 'darüber scherzen',
      'keeping from': 'abhalten',
      'looking for': 'suchen',
      'making up': 'ausmachen',
      'moving on': 'weitermachen',
      'pointing out': 'darauf hinweisen',
      'putting off': 'aufschieben',
      'quick to': 'schnell',
      'ready for': 'bereit für',
      'ready to': 'bereit dazu',
      'running from': 'davonlaufen',
      'running out': 'läuft aus',
      'showing off': 'Angeberei',
      'showing up': 'auftauchen',
      'sorry for': 'Entschuldigung',
      'sorting out': 'aussortieren',
      'stepping in': 'eintreten',
      'stuck with': 'blieb dabei',
      'suffering from': 'leiden unter',
      'sure to': 'sicher',
      'taking in': 'aufnehmen',
      'taking off': 'abheben',
      'talking about': 'darüber reden',
      'thinking about': 'darüber nachdenken',
      'waiting for': 'warten auf',
      'willing to': 'bereit dazu',
      'working out': 'trainieren',
      'worried about': 'besorgt',
      '}, your likes and your friends are erased from the server for good. This cannot be undone.':
          '}, werden Ihre „Gefällt mir“-Angaben und Ihre Freunde endgültig vom Server gelöscht. Dies kann nicht rückgängig gemacht werden.',
      '“\${card.learningLabel}” deleted': '„\${card.learningLabel}“ gelöscht',
      '“\${card.learningLabel}” is back in your library':
          '„\${card.learningLabel}“ ist wieder in Ihrer Bibliothek',
      '“\${card.learningLabel}” marked as learned':
          '„\${card.learningLabel}“ als gelernt markiert',
    },
    'es': {
      'Why it means this here': 'Por qué significa esto aquí',
      'Ask me next time': 'Preguntar la próxima vez',
      'Ask before deleting': 'Preguntar antes de borrar',
      'When off, swiping a card left deletes it straight away.':
          'Si está desactivado, deslizar una tarjeta a la izquierda la borra al instante.',
      'In portrait, hold the middle of the top edge by the camera to translate text in any app. You can turn this off in Settings.':
          'En vertical, mantén pulsado el centro del borde superior, junto a la cámara, para traducir texto en cualquier app. Puedes desactivarlo en Ajustes.',
      'To pause some players without their buttons showing, Subtitle Notes may tap the paused video once - the tap you would make yourself. It does not tap anything else.':
          'Para pausar algunos reproductores sin que aparezcan sus botones, Subtitle Notes puede tocar una vez el vídeo pausado, como lo harías tú. No toca nada más.',
      'Upright, the middle of the top edge by the camera works the same - in any app.':
          'En vertical, el centro del borde superior, junto a la cámara, funciona igual, en cualquier app.',
      'Top of the screen, in any app':
          'Arriba en la pantalla, en cualquier app',
      'Hold the middle of the top edge, by the camera, and pick words in any app held upright. TikTok and YouTube pause by themselves; elsewhere, pause first.':
          'Mantén pulsado el centro del borde superior, junto a la cámara, y elige palabras en cualquier app en vertical. TikTok y YouTube se pausan solos; en otras, pausa antes.',
      'The whole subtitle line is translated as soon as the picture stops. You can still pick words with a second finger.':
          'Toda la línea del subtítulo se traduce en cuanto se detiene la imagen. Aun así puedes elegir palabras con otro dedo.',
      'Run another finger over the words you want.':
          'Pasa otro dedo por las palabras que quieras.',
      'Appearance and library': 'Apariencia y biblioteca',
      'Whole line': 'Línea entera',
      'Pick words': 'Elegir palabras',
      'When you hold the edge': 'Al mantener pulsado el borde',
      'Translation': 'Traducción',
      'Gesture': 'Gesto',
      'Not set up': 'Sin configurar',
      'Off': 'Desactivado',
      'On': 'Activado',
      'More': 'Más',
      'Account and devices': 'Cuenta y dispositivos',
      'Languages': 'Idiomas',
      'Saved': 'Guardado',
      'Why screen access is needed': 'Por qué se necesita acceso a la pantalla',
      'When you hold the left edge over a video, or the top edge by the camera in portrait, Subtitle Notes uses Accessibility access to read visible text or take a screenshot and recognise the words on your phone. It also checks which app is open, on the phone only, so the edge works only where it should.':
          'Al mantener pulsado el borde izquierdo sobre un vídeo, o en vertical el borde superior junto a la cámara, Subtitle Notes usa el acceso de accesibilidad para leer el texto visible o hacer una captura y reconocer las palabras en tu teléfono. También comprueba qué app está abierta, solo en el teléfono, para que el borde funcione únicamente donde debe.',
      'To translate, the words you select are sent from your phone to Google Translate and to the Subtitle Notes server. Careful mode also sends the surrounding subtitle line to the server for context. On the server, other translation providers may process this text. The screenshot itself stays on your phone.':
          'Para traducir, las palabras que seleccionas se envían desde tu teléfono a Google Traductor y al servidor de Subtitle Notes. El modo preciso también envía al servidor la línea de subtítulos circundante como contexto. Allí, otros proveedores de traducción pueden procesar este texto. La captura permanece en tu teléfono.',
      'If you save a selection, its text, subtitle context, translation and source app name are stored in your account. You can review before saving or save automatically.':
          'Si guardas una selección, su texto, el contexto del subtítulo, la traducción y el nombre de la aplicación de origen se almacenan en tu cuenta. Puedes revisarla antes de guardarla o guardarla automáticamente.',
      'This screen access is not used for ads or analytics. You can decline and still use your library.':
          'El acceso a la pantalla no se usa para anuncios ni análisis. Puedes rechazarlo y seguir usando tu biblioteca.',
      'I agree - continue': 'Acepto - continuar',
      'Select subtitles over a video. See how screen access works before turning it on.':
          'Selecciona subtítulos sobre un vídeo. Descubre cómo funciona el acceso a la pantalla antes de activarlo.',
      'Translation mode': 'Modo de traducción',
      'Translation appearance': 'Aspecto de la traducción',
      'Card': 'Tarjeta',
      'Minimal': 'Minimal',
      'Only the translation is shown.': 'Solo se muestra la traducción.',
      'Shows the selected text, translation and saving action.':
          'Muestra el texto seleccionado, la traducción y la acción de guardar.',
      'Careful': 'Detallado',
      'Fast': 'Rápido',
      'Careful waits for the whole subtitle and then shows one context-aware translation.':
          'El modo detallado espera el subtítulo completo y luego muestra una traducción con contexto.',
      'Fast shows one immediate translation of the selected words.':
          'El modo rápido muestra al instante una traducción de las palabras seleccionadas.',
      '@\$handle blocked. Their words are now hidden.':
          '@\$handle está bloqueado. Sus palabras ya no se muestran.',
      'A learning space that grows with you':
          'Un espacio de aprendizaje que crece contigo',
      'Accept & share': 'Aceptar y compartir',
      'Block @\$handle': 'Bloquear a @\$handle',
      'Block @\$handle?': '¿Bloquear a @\$handle?',
      'Block user': 'Bloquear',
      'Blocked people': 'Personas bloqueadas',
      'Choose from calendar': 'Elegir en el calendario',
      'Copy link': 'Copiar enlace',
      'Could not open the link.': 'No se pudo abrir el enlace.',
      'Delete “\$word”?': '¿Eliminar «\$word»?',
      'Hide each other’s profiles and shared words.':
          'Dejaréis de ver vuestros perfiles y palabras compartidas.',
      'Keep access': 'Mantener el acceso',
      'Link copied.': 'Enlace copiado.',
      'Manage blocked people': 'Gestionar personas bloqueadas',
      'New words will be explained in \$language.':
          'Las palabras nuevas se explicarán en: \$language.',
      'Next slide': 'Diapositiva siguiente',
      'Open link': 'Abrir enlace',
      'Previous slide': 'Diapositiva anterior',
      'Read again: “\$meaning”': 'Releído: «\$meaning»',
      'Safety options': 'Seguridad',
      'Share safely': 'Compartir con seguridad',
      'Tell us what is wrong. We review safety reports.':
          'Cuéntanos qué pasa. Revisamos las denuncias.',
      'Thanks. Your report about @\$handle was sent.':
          'Gracias. Tu denuncia sobre @\$handle se ha enviado.',
      'What is happening?': '¿Qué está pasando?',
      'Two devices already': 'Ya hay dos dispositivos',
      'A free account can be signed in on two devices at once. Disconnect the one used longest ago and continue here? Your words stay in the account. With Director’s Cut there is no limit.':
          'Una cuenta gratuita puede tener la sesión iniciada en dos dispositivos a la vez. ¿Desconectar el que lleva más tiempo sin usarse y continuar aquí? Tus palabras siguen en la cuenta. Con Director’s Cut no hay límite.',
      'Disconnect it': 'Desconectarlo',
      'Director’s Cut: any number of devices.': 'Director’s Cut: cualquier número de dispositivos.',
      'In use: \$used of \$limit. Director’s Cut has no limit.':
          'En uso: \$used de \$limit. Director’s Cut no tiene límite.',
      'this device': 'este dispositivo',
      'A free account can be signed in on two devices at once; Director’s Cut, on any number.':
          'Una cuenta gratuita puede usarse en dos dispositivos a la vez; Director’s Cut, en cualquier número.',
      'What language should new cards use?':
          '¿En qué idioma se explican las tarjetas nuevas?',
      'This is saved to your Google account and follows you to the browser and computer.':
          'Se guarda en tu cuenta y te acompaña en el navegador y el ordenador.',
      'Double tap on the edge rewinds by': 'Doble toque en el borde retrocede',
      'Silent pause and rewind need notification access. Subtitle Notes does not read or store your notifications.':
          'Para pausar sin mostrar los controles y retroceder, Subtitle Notes necesita acceso a las notificaciones. No lee ni guarda tus notificaciones.',
      'Allow playback control': 'Permitir controlar la reproducción',
      'Subtitle size': 'Tamaño de subtítulos',
      'Caption size is player-specific. In YouTube: Profile > Settings > Captions > Caption size and style. Other players may use Android caption settings; websites set their own.':
          'El tamaño depende del reproductor. En YouTube: Perfil > Ajustes > Subtítulos > Tamaño y estilo de los subtítulos. Otros reproductores pueden usar los ajustes de Android; las webs tienen los suyos.',
      'Translate in any player': 'Traducir en cualquier reproductor',
      'Let it run in the background': 'Dejar que funcione en segundo plano',
      'Your phone puts apps to sleep in the background, and then the edge stops working. Allow Subtitle Notes to keep running.':
          'Tu teléfono duerme las apps en segundo plano y entonces el borde deja de funcionar. Permite que Subtitle Notes siga funcionando.',
      'Open Settings, then Accessibility, and turn on Subtitle Notes.':
          'Abre Ajustes → Accesibilidad y activa Subtitle Notes.',
      'While a video plays in landscape, hold the left edge of the screen: the frame stops. Run another finger over the subtitle to see its translation. Let go and the video carries on.':
          'Mientras un vídeo se reproduce en horizontal, mantén pulsado el borde izquierdo de la pantalla: la imagen se detiene. Pasa otro dedo por el subtítulo para ver la traducción. Suelta y el vídeo continúa.',
      'On. Works in YouTube, VLC, browsers and most players; not in Netflix and other apps that block screenshots.':
          'Activado. Funciona en YouTube, VLC, navegadores y la mayoría de reproductores; no en Netflix ni en otras apps que bloquean las capturas.',
      'Width of the edge': 'Ancho del borde',
      'Narrow': 'Estrecho',
      'Normal': 'Normal',
      'Wide': 'Ancho',
      'Turn off': 'Desactivar',
      'Turn on': 'Activar',
      'Level': 'Nivel',
      'Free': 'Gratis',
      'Works until': 'Válido hasta',
      'Used differently': 'Con otro sentido',
      'Open on Tatoeba': 'Abrir en Tatoeba',
      'Written by people · Tatoeba': 'Escrita por personas · Tatoeba',
      'Looking for sentences people wrote…': 'Buscando frases escritas por personas…',
      'In a sentence you have not seen': 'En una frase que no has visto',
      'In your scene': 'En tu escena',
      'Sentences from Tatoeba, CC BY 2.0 FR. Tap one to see it there.': 'Frases de Tatoeba, CC BY 2.0 FR. Toca una para verla allí.',
      'Welcome to Director’s Cut': 'Te damos la bienvenida al Director’s Cut',
      'Director’s Cut is on for this whole account: the phone, the browser and the computer.': 'Director’s Cut está activo en toda la cuenta: en el móvil, en el navegador y en el ordenador.',
      'No daily limit on careful translations': 'Lecturas atentas sin límite diario',
      'Any number of devices at once': 'Todos los dispositivos que quieras a la vez',
      'The same Director’s Cut in the browser and on the computer': 'El mismo Director’s Cut en el navegador y en el ordenador',
      'Monthly': 'Mensual',
      'Yearly': 'Anual',
      'a month': 'al mes',
      'a year': 'al año',
      'Get Director’s Cut': 'Pásate al Director’s Cut',
      'Renews automatically until you cancel. Cancel any time in Google Play.': 'Se renueva automáticamente hasta que canceles. Puedes cancelar cuando quieras en Google Play.',
      'Restore purchase': 'Restaurar compra',
      'Manage subscription': 'Gestionar suscripción',
      'The payment is being processed. Director’s Cut turns on as soon as Google confirms it.': 'El pago se está procesando. Director’s Cut se activará en cuanto Google lo confirme.',
      'The purchase did not go through.': 'La compra no se completó.',
      'No subscription was found on this Google account.': 'No se encontró ninguna suscripción en esta cuenta de Google.',
      'No daily limit. Every word gets the careful reading, however many you save in a day.':
          'Sin límite diario. Cada palabra recibe la lectura atenta, por muchas que guardes en un día.',
      'You are reading on your own key, so nothing here is counted.':
          'Estás leyendo con tu propia clave, así que aquí no se cuenta nada.',
      'Ten readings a day are free. Words still save after that - the meaning comes from the dictionary instead of a reading of the whole line.':
          'Diez lecturas al día son gratis. Las palabras se siguen guardando después - el significado viene del diccionario en lugar de una lectura de toda la línea.',
      'Read today': 'Leídas hoy',
      'Your own key': 'Tu propia clave',
      'A key of your own lifts the ceiling. It is sealed on the server the moment it arrives and is never shown again - not here, not anywhere.':
          'Una clave tuya quita el límite. Se cifra en el servidor en cuanto llega y no se vuelve a mostrar - ni aquí ni en ningún otro sitio.',
      'Use my own key': 'Usar mi propia clave',
      'Replace the key': 'Cambiar la clave',
      'Remove the key': 'Quitar la clave',
      'Paste the key': 'Pega la clave',
      'The key is in place.': 'La clave está puesta.',
      'The key is gone.': 'La clave se ha quitado.',
      'As in the file': 'Como en el archivo',
      'Connect your phone': 'Conecta tu teléfono',
      'Settings': 'Ajustes',
      'Sources': 'Fuentes',
      'System language': 'Idioma del sistema',
      'Not the word - what it means here': 'No la palabra, sino su sentido',
      'A dictionary translates the word by itself. Here the whole sentence is read, so the word gets the meaning it has in it.':
          'Un diccionario traduce la palabra sola. Aquí se lee la frase entera, así que la palabra recibe el sentido que tiene en ella.',
      'Saving a word is one movement': 'Guardar una palabra es un solo gesto',
      'In the browser and on the computer: hold the key and drag across a word in the subtitles. On the phone: select any text and pick Subtitle Notes from the menu.':
          'En el navegador y en el ordenador: mantén la tecla y arrastra sobre una palabra del subtítulo. En el teléfono: selecciona cualquier texto y elige Subtitle Notes en el menú.',
      'One library on every device': 'Una biblioteca en todos los dispositivos',
      'One Google sign-in. A word saved in the browser is here on the phone straight away.':
          'Un inicio de sesión con Google. Una palabra guardada en el navegador está aquí, en el teléfono, al momento.',
      'Words come back until they stay':
          'Las palabras vuelven hasta que se quedan',
      'First after a day, then after three, then after a week. What you forget is shown more often.':
          'Primero al día siguiente, luego a los tres, luego a la semana. Lo que se olvida aparece más a menudo.',
      'days between repeats': 'días entre repasos',
      'Begin': 'Empezar',
      'How it works': 'Cómo funciona',
      'The four screens shown the first time, in case you went past them.':
          'Las cuatro pantallas del primer inicio, por si las pasaste de largo.',
      'Show again': 'Ver otra vez',
      'Skip': 'Saltar',
      'Next': 'Siguiente',
      'No one wants a criminal record.': 'nadie quiere antecedentes penales',
      'No one wants a best-ever score.': 'nadie quiere un récord',
      'A dictionary': 'Un diccionario',
      'Browser': 'Navegador',
      'Computer': 'Ordenador',
      'One library': 'Una biblioteca',
      'Save your first word': 'Guarda tu primera palabra',
      'Move a word to Learned': 'Pasa una palabra a Aprendidas',
      'Keep': 'Conservar',
      'The card is removed from every device. This cannot be undone.':
          'La tarjeta desaparece de todos los dispositivos. No se puede deshacer.',
      'Back to the library': 'De vuelta a la biblioteca',
      'saved': 'guardadas',
      'sources': 'fuentes',
      'learned': 'aprendidas',
      'turns': 'intentos',
      'words revisited. The ones you knew will come back later than the ones you did not.':
          'palabras repasadas. Las que sabías volverán más tarde que las demás.',
      'The games are built from your own library. With %d words there is enough to play.':
          'Los juegos se construyen con tu propia biblioteca. Con %d palabras ya hay para jugar.',
      'Collector': 'Coleccionista',
      'Channel surfer': 'Zapeador',
      'Wide net': 'Red amplia',
      'Deep dive': 'Inmersión',
      'Phrasebook': 'Libro de frases',
      'Retired': 'Jubiladas',
      'Save %d words in total': 'Guardar %d palabras en total',
      'Save a word from a series': 'Guardar una palabra de una serie',
      'Take words from %d different series':
          'Tomar palabras de %d series distintas',
      'Catch words in %d different videos':
          'Cazar palabras en %d vídeos distintos',
      'Pick up words in %d episodes of one series':
          'Recoger palabras en %d episodios de una serie',
      'Save %d expressions, not single words':
          'Guardar %d expresiones, no palabras sueltas',
      'Move %d words to Learned': 'Pasar %d palabras a Aprendidas',
      'Everything unlocked.': 'Todo desbloqueado.',
      'Open a film': 'Abrir una película',
      'Open a film and drag across a word in the subtitle. Ctrl+Alt+S saves selected text from any other program.':
          'Abre una película y arrastra sobre una palabra del subtítulo. Ctrl+Alt+S guarda el texto seleccionado en cualquier otro programa.',
      'Google refused this build': 'Google rechazó esta versión',
      'Keep what space read': 'Guardar lo que lee el espacio',
      'Deleted': 'Eliminado',
      'No connection - try again later.':
          'Sin conexión: inténtalo de nuevo más tarde.',
      'No connection - the language was not changed.':
          'Sin conexión: el idioma no se cambió.',
      'Saved on this phone - reconnect to refresh it.':
          'Guardado en este teléfono: vuelve a conectarte para actualizarlo.',
      'Sound': 'Sonido',
      'Subtitles': 'Subtítulos',
      'Answer stays': 'La respuesta permanece',
      'Arrows jump': 'Las flechas saltan',
      'Space reads the line': 'El espacio lee la línea',
      'until the next one': 'hasta la siguiente',
      'on': 'sí',
      'off': 'no',
      'Applies when a film is opened with Subtitle Notes.':
          'Se aplica cuando se abre una película con Subtitle Notes.',
      'A film without the chosen language plays with its own first track.':
          'Una película sin el idioma elegido se reproduce con su primera pista.',
      'Subtitle Notes could not reach the cloud library.':
          'Subtitle Notes no pudo conectarse a la biblioteca en la nube.',
      'Nothing saved here yet': 'Aquí todavía no hay nada guardado',
      'No matches': 'Sin coincidencias',
      'Select a subtitle line in VLC and it appears here.':
          'Selecciona una línea de subtítulos en VLC y aparecerá aquí.',
      'Try a different word.': 'Prueba con otra palabra.',
      'All words': 'Todas las palabras',
      'Other meanings': 'Otros significados',
      'words': 'palabras',
      'Switch theme': 'Cambiar el tema',
      'Refresh': 'Actualizar',
      'Films in VLC': 'Películas en VLC',
      'Disconnect': 'Desconectar',
      'Disconnect this computer?': '¿Desconectar este ordenador?',
      'Stay connected': 'Seguir conectado',
      'VLC will stop sending selections until you pair again. Nothing already saved is removed.':
          'VLC dejará de enviar selecciones hasta que vuelvas a conectarte. Nada de lo guardado se borra.',
      'Update': 'Actualizar',
      'Connect this computer': 'Conectar este ordenador',
      'A browser window opens for the sign-in.':
          'Se abrirá una ventana del navegador para iniciar sesión.',
      'or': 'o',
      'Or approve the code in the phone app':
          'O aprueba el código en la app del teléfono',
      'Copy code': 'Copiar código',
      'Code copied': 'Código copiado',
      'Waiting for the phone…': 'Esperando al teléfono…',
      'Creating a code…': 'Creando un código…',
      'Waiting to be sent': 'Pendiente de enviar',
      'Words you select in VLC land in the same library as the ones you save on your phone.':
          'Las palabras que selecciones en VLC van a la misma biblioteca que las que guardas en el teléfono.',
      'Sync with the app': 'Sincronizar con la aplicación',
      'One account for phone, computer and browser.':
          'Una cuenta para teléfono, ordenador y navegador.',
      'What does it mean here?': '¿Qué significa aquí?',
      'Your wording': 'Tu versión',
      'My wording': 'Mi versión',
      'Saved. If others write the same, it becomes the default.':
          'Guardado. Si otros escriben lo mismo, será la versión por defecto.',
      'Saved - enough people agree, so this is the default now.':
          'Guardado: bastantes personas coinciden, ahora es la versión por defecto.',
      '\$_correct of \${_queue.length}': '\$_correct de \${_queue.length}',
      '\$_total words revisited. The ones you knew will come back later than the ones you did not.':
          '\$_total palabras revisadas. Los que conocías volverán más tarde que los que no conocías.',
      '\$count words to revisit': '\$count palabras para volver a visitar',
      '\$line  _____': '\$line _____',
      '\${person.handle} added. Their words appear in your feed.':
          '\${person.handle} añadido. Sus palabras aparecen en tu feed.',
      '\${person.handle} removed.': '\${person.handle} eliminado.',
      '\${person.wordCount} words saved':
          '\${person.wordCount} palabras guardadas',
      '\${stats.unlocked} unlocked': '\${stats.unlocked} desbloqueado',
      '\${widget.profile!.friendCount} friends · \${widget.profile!.followerCount} added you':
          '\${widget.profile!.friendCount} amigos · \${widget.profile!.followerCount} te agregó',
      '1 word saved': '1 palabra guardada',
      '1 word to revisit': '1 palabra para revisar',
      'A card on your home screen that rotates through your saved words. Tap it to open the full explanation.':
          'Una tarjeta en tu pantalla de inicio que gira a través de tus palabras guardadas. Tócalo para abrir la explicación completa.',
      'A line from something you watched, with one word missing. Pick the one that belongs.':
          'Una frase de algo que viste, con una palabra que falta. Elige la palabra que corresponde.',
      'A preview opens first so you can edit the phrase and its source.':
          'Primero se abre una vista previa para que puedas editar la frase y su fuente.',
      'Achievements': 'Logros',
      'Add': 'Añadir',
      'Add to home screen': 'Agregar a la pantalla de inicio',
      'Added': 'Añadido',
      'Again': 'otra vez',
      'All \$saved saved \${saved == 1 ? ':
          '¿Todos los \$saved guardados \${saved == 1?',
      'All \${stats.unlocked} levels. Keep saving what you like.':
          'Todos los niveles \${stats.unlocked}. Sigue guardando lo que quieras.',
      'All meanings': 'Todos los significados',
      'All of them': 'todos ellos',
      'Allow the camera in Android settings, or go back and type the eight-character code instead.':
          'Permita la cámara en la configuración de Android o regrese y escriba el código de ocho caracteres.',
      'Already signed in elsewhere? Use a code':
          '¿Ya has iniciado sesión en otro lugar? Usa un código',
      'Android selection': 'selección de Android',
      'Appearance': 'Apariencia',
      'At least 3 characters': 'Al menos 3 caracteres',
      'At most 20 characters': 'Como máximo 20 caracteres',
      'Auto': 'Automático',
      'Back': 'Atrás',
      'Back to practice': 'Volver a la practica',
      'CLOSEST ACHIEVEMENT': 'LOGRO MÁS CERCANO',
      'Cancel': 'Cancelar',
      'Cards': 'Tarjetas',
      'Change nickname': 'Cambiar apodo',
      'Change your nickname': 'Cambia tu apodo',
      'Clear search': 'Borrar búsqueda',
      'Close': 'Cerrar',
      'Close practice': 'Cerrar la práctica',
      'Close the scanner': 'Cerrar el escáner',
      'Code \${widget.code} came from a Subtitle Notes window. It can then send words into your library.':
          'El código \${widget.code} proviene de una ventana de Subtitle Notes. Luego puede enviar palabras a su biblioteca.',
      'Compact cards': 'Tarjetas compactas',
      'Computer connected': 'Computadora conectada',
      'Confirm the placement on your home screen.':
          'Confirme la ubicación en su pantalla de inicio.',
      'Connect': 'Conectar',
      'Connect a device': 'Conectar un dispositivo',
      'Connect securely': 'Conéctese de forma segura',
      'Connect this computer?': '¿Conectar esta computadora?',
      'Connected devices': 'Dispositivos conectados',
      'Continue': 'Continuar',
      'Continue with Google': 'Continuar con Google',
      'Could not add the widget.': 'No se pudo agregar el widget.',
      'Could not change the lock screen.':
          'No se pudo cambiar la pantalla de bloqueo.',
      'Dark': 'oscuro',
      'Delete': 'Eliminar',
      'Delete account': 'Eliminar cuenta',
      'Delete for good': 'Eliminar para siempre',
      'Delete this word': 'Eliminar esta palabra',
      'Delete this word?': '¿Eliminar esta palabra?',
      'Delete your account?': '¿Eliminar tu cuenta?',
      'Delete “\${card.learningLabel}”?': '¿Eliminar “\${card.learningLabel}”?',
      'Deleting erases your words from the server. Signing out leaves them there.':
          'Al eliminar se borran tus palabras del servidor. Cerrar sesión los deja allí.',
      'Details unavailable': 'Detalles no disponibles',
      'Device connected to your library':
          'Dispositivo conectado a su biblioteca',
      'Dismiss this hint': 'Descartar esta pista',
      'Done': 'hecho',
      'Easy': 'fácil',
      'Every level unlocked': 'Cada nivel desbloqueado',
      'Every line filled correctly.': 'Cada línea se llenó correctamente.',
      'Every word you stop to look up, kept in one place and translated where you found it.':
          'Cada palabra cuyo significado buscas se guarda en un solo lugar y se traduce según el contexto donde la encontraste.',
      'Everything unlocked': 'Todo desbloqueado',
      'Examples': 'Ejemplos',
      'Fill the line': 'Llene la línea',
      'Film, series or source': 'Película, serie o fuente',
      'Find someone by nickname': 'Encuentra a alguien por apodo',
      'Fit more words on one screen.': 'Coloque más palabras en una pantalla.',
      'Follow your phone, or choose the language Subtitle Notes uses.':
          'Siga su teléfono o elija el idioma que utiliza Subtitle Notes.',
      'Found in \$_moves turns.': 'Encontrado en \$_moves turnos.',
      'Friends': 'Amigos',
      'Friends find you as @\${widget.profile!.nickname}.':
          'Los amigos te encuentran como @\${widget.profile!.nickname}.',
      'Full translation': 'Traducción completa',
      'Google did not return an identity token.':
          'Google no devolvió un token de identidad.',
      'Google refused this build (\${error.code.name}). Use "Use a code" below instead.':
          'Google rechazó esta compilación (\${error.code.name}). En su lugar, utilice "Usar un código" a continuación.',
      'Google sign-in is not supported on this device.':
          'El inicio de sesión de Google no es compatible con este dispositivo.',
      'Hidden card': 'tarjeta oculta',
      'Home-screen widget': 'Widget de pantalla de inicio',
      'I know this': 'Yo se esto',
      'In the browser': 'en el navegador',
      'Interface': 'Interfaz',
      'Interface language': 'Idioma de la interfaz',
      'It is removed from every device signed in to your account.':
          'Se elimina de todos los dispositivos que hayan iniciado sesión en su cuenta.',
      'Just your words and a search box. Hides practice, friends and the achievement panel.':
          'Sólo tus palabras y un cuadro de búsqueda. Oculta la práctica, los amigos y el panel de logros.',
      'Keep it': 'Guárdalo',
      'Keep my account': 'mantener mi cuenta',
      'Keep only the words, or open up practice and friends too.':
          'Quédate solo con las palabras o abre la práctica y también a los amigos.',
      'Keeps the scene around each meaning.':
          'Mantiene la escena en torno a cada significado.',
      'Key word': 'palabra clave',
      'Knew it': 'lo sabia',
      'Language of the cards': 'Idioma de las cartas',
      'Learned': 'aprendido',
      'Letters, numbers, dots and underscores only':
          'Sólo letras, números, puntos y guiones bajos',
      'Library': 'Biblioteca',
      'Light': 'Luz',
      'Like this word': 'Me gusta esta palabra',
      'List': 'Lista',
      'Lock screen': 'Pantalla de bloqueo',
      'Lock screen updated with your latest word.':
          'Pantalla de bloqueo actualizada con su última palabra.',
      'Match the pairs': 'une las parejas',
      'Needs a few more words saved from a subtitle line.':
          'Necesita algunas palabras más guardadas de una línea de subtítulo.',
      'New words are explained in this language. Ones already saved keep the language they were written in.':
          'Las palabras nuevas se explican en este idioma. Los que ya son salvos conservan el idioma en el que fueron escritos.',
      'New words will be explained in \${cardLanguages[code]}.':
          'Las palabras nuevas se explicarán en \${cardLanguages[code]}.',
      'No camera access': 'Sin acceso a la cámara',
      'No connection': 'Sin conexión',
      'No connection. The account was not deleted.':
          'Sin conexión. La cuenta no fue eliminada.',
      'Nobody found': 'nadie encontrado',
      'Not a single wrong turn.': 'Ni un solo giro equivocado.',
      'Not now': 'Ahora no',
      'Nothing due right now': 'No hay nada pendiente ahora',
      'Nothing here expires. Every level is a running total of what you have already saved.':
          'Aquí nada caduca. Cada nivel es un total acumulado de lo que ya has guardado.',
      'Nothing matches': 'Nada coincide',
      'Nothing retired yet': 'Nada retirado todavía',
      'Off keeps your library private; you can still see theirs.':
          'Off mantiene la privacidad de su biblioteca; todavía puedes ver el de ellos.',
      'Offline': 'Sin conexión',
      'On Windows or in Chrome press Connect. The eight-character code expires in ten minutes and works only once.':
          'En Windows o Chrome, presione Conectar. El código de ocho caracteres caduca en diez minutos y funciona sólo una vez.',
      'On a computer': 'en una computadora',
      'On this phone': 'en este teléfono',
      'One account connects your phone, computer and browser. No password to remember.':
          'Una cuenta conecta su teléfono, computadora y navegador. No hay contraseña para recordar.',
      'People are found by nickname. Ask your friend which one they picked in Subtitle Notes.':
          'Las personas se encuentran por apodo. Pregúntale a tu amigo cuál eligió en Subtitle Notes.',
      'Phone': 'Teléfono',
      'Pick a nickname': 'Elige un apodo',
      'Pick a nickname so friends can find you.':
          'Elige un apodo para que tus amigos puedan encontrarte.',
      'Play': 'Jugar',
      'Play again': 'jugar de nuevo',
      'Point at the code on your computer':
          'Apunta al código en tu computadora',
      'Practice': 'Practica',
      'Practice needs the library. Try again in a moment.':
          'La práctica necesita la biblioteca. Inténtalo de nuevo en un momento.',
      'Pull down once you are back online.':
          'Desplácese hacia abajo una vez que vuelva a estar en línea.',
      'Read again: “\${fresh.primaryMeaning}”':
          'Leer de nuevo: “\${fresh.primaryMeaning}”',
      'Reading the line again…': 'Leyendo la línea de nuevo...',
      'Remove like': 'Quitar me gusta',
      'Retry': 'Reintentar',
      'Return \${card.learningLabel} to the library':
          'Devuelve \${card.learningLabel} a la biblioteca',
      'Review': 'Revisión',
      'Round complete': 'Ronda completa',
      'SAVED WORD': 'PALABRA GUARDADA',
      'Same in other words': 'Lo mismo en otras palabras',
      'Save': 'Guardar',
      'Save a few more words': 'Guarda algunas palabras más',
      'Save a word first.': 'Primero guarde una palabra.',
      'Save now': 'Guardar ahora',
      'Save selected subtitles': 'Guardar subtítulos seleccionados',
      'Save this selection': 'Guardar esta selección',
      'Saved and translated instantly, without an extra tap.':
          'Guardado y traducido al instante, sin un toque adicional.',
      'Saving to your library': 'Guardar en tu biblioteca',
      'Scan the QR code instead': 'Escanee el código QR en su lugar',
      'Scene context': 'Contexto de la escena',
      'Search a nickname above to add someone. Words you both save show up here, and you can like them.':
          'Busque un apodo arriba para agregar a alguien. Las palabras que ambos guardan aparecen aquí y les pueden gustar.',
      'Search your words': 'Busca tus palabras',
      'Select text anywhere, then pick Subtitle Notes from the menu.':
          'Seleccione texto en cualquier lugar, luego elija Subtitle Notes en el menú.',
      'Select text in any app, tap Share, then Subtitle Notes.':
          'Seleccione texto en cualquier aplicación, toque Compartir y luego Subtitle Notes.',
      'Selected subtitle': 'Subtítulo seleccionado',
      'Selected text': 'Texto seleccionado',
      'Show my words to friends': 'mostrar mis palabras a los amigos',
      'Show the meaning': 'mostrar el significado',
      'Show the original line': 'Mostrar la línea original',
      'Sign out': 'Cerrar sesión',
      'Sign out on this phone': 'Cerrar sesión en este teléfono',
      'Sign out on this phone?': '¿Cerrar sesión en este teléfono?',
      'Sign-in cancelled.': 'Inicio de sesión cancelado.',
      'Sign-in failed: \$error': 'Error al iniciar sesión: \$error',
      'Signed in': 'Iniciado sesión',
      'Simple interface': 'Interfaz sencilla',
      'Start': 'Empezar',
      'Stay signed in': 'Permanecer registrado',
      'Subtitle Notes': 'Subtitle Notes',
      'Subtitle\nNotes': 'Subtitle\nNotes',
      'Subtitles in VLC and text in PDFs, through the Windows program.':
          'Subtítulos en VLC y texto en PDF, a través del programa Windows.',
      'Swipe a card right when a word feels familiar. It moves here and stops crowding your library.':
          'Desliza una tarjeta hacia la derecha cuando una palabra te resulte familiar. Se mueve aquí y deja de saturar tu biblioteca.',
      'Switch to grid layout': 'Cambiar al diseño de cuadrícula',
      'Switch to list layout': 'Cambiar al diseño de lista',
      'That is all of them': 'Esos son todos ellos',
      'The code expired. Ask for a new one.':
          'El código expiró. Pide uno nuevo.',
      'The computer and the browser are connected from You → Connected devices.':
          'La computadora y el navegador están conectados desde Usted → Dispositivos conectados.',
      'The computer and the browser can sign in with the same Google account themselves. Approving a code here is the other way in: scan or type the eight characters they show.':
          'La computadora y el navegador pueden iniciar sesión con la misma cuenta de Google. Aprobar un código aquí es al revés: escanea o escribe los ocho caracteres que muestran.',
      'The extension makes web subtitles clickable and saves anything you highlight.':
          'La extensión permite hacer clic en los subtítulos web y guarda todo lo que resaltas.',
      'The games are built from your own library. With \$_minimumPairs words there is enough to play.':
          'Los juegos se crean a partir de tu propia biblioteca. Con \$_minimumPairs palabras hay suficiente para jugar.',
      'The ones you missed are still in your library.':
          'Los que te perdiste todavía están en tu biblioteca.',
      'The word is saved. Its examples need a connection.':
          'La palabra se salva. Sus ejemplos necesitan una conexión.',
      'This is how friends find you. Your e-mail is never shown to anyone.':
          'Así te encuentran los amigos. Su correo electrónico nunca se muestra a nadie.',
      'This removes it from every device signed in to your account. To retire a word you already know, swipe right instead.':
          'Esto lo elimina de todos los dispositivos que hayan iniciado sesión en su cuenta. Para eliminar una palabra que ya conoces, deslízate hacia la derecha.',
      'Translate and save': 'Traducir y guardar',
      'Try again': 'Inténtalo de nuevo',
      'Try part of the word, its meaning, or the name of what you were watching.':
          'Prueba parte de la palabra, su significado o el nombre de lo que estabas viendo.',
      'Turn over two cards and keep them if the word matches its meaning.':
          'Voltee dos tarjetas y guárdelas si la palabra coincide con su significado.',
      'Turn your latest saved word into a wallpaper. The image is drawn on the phone; nothing is uploaded.':
          'Convierte tu última palabra guardada en un fondo de pantalla. La imagen está dibujada en el teléfono; no se sube nada.',
      'Two minutes now beats reading the list again.':
          'Ahora dos minutos son mejores que volver a leer la lista.',
      'Type the code from your computer':
          'Escribe el código desde tu computadora',
      'Type the code instead': 'Escribe el código en su lugar',
      'Type this code on a device that is already signed in: Settings → Connected devices.':
          'Escriba este código en un dispositivo que ya haya iniciado sesión: Configuración → Dispositivos conectados.',
      'Use latest word': 'Usar la última palabra',
      'Useful expression': 'Expresión útil',
      'Waiting for confirmation…': 'Esperando confirmación…',
      'When you share text': 'Cuando compartes texto',
      'Where it comes from': 'de donde viene',
      'Words come back a day after you save them, then less and less often as you get them right.':
          'Las palabras vuelven un día después de guardarlas y cada vez con menos frecuencia a medida que las haces bien.',
      'Words land here from anywhere you are signed in with the same Google account.':
          'Las palabras llegan aquí desde cualquier lugar donde haya iniciado sesión con la misma cuenta de Google.',
      'Words you select in VLC now land in this library.':
          'Las palabras que seleccionas en VLC ahora llegan a esta biblioteca.',
      'Wrong translation?': '¿Traducción incorrecta?',
      'You': 'tu',
      'Your account, and anything saved under it, is erased from the server for good. This cannot be undone.':
          'Su cuenta y todo lo guardado en ella se borra del servidor para siempre. Esto no se puede deshacer.',
      'Your feed is empty': 'Tu feed está vacío',
      'Your launcher cannot add it directly. Long-press the home screen, choose Widgets, then Subtitle Notes.':
          'Su lanzador no puede agregarlo directamente. Mantenga presionada la pantalla de inicio, elija Widgets y luego Subtitle Notes.',
      'Your library is safe in the cloud. Pull down or try again once you are back online.':
          'Tu biblioteca está segura en la nube. Baja o vuelve a intentarlo una vez que vuelvas a estar en línea.',
      'Your library starts empty': 'Tu biblioteca comienza vacía',
      'Your words stay in the cloud. Signing back in restores them.':
          'Tus palabras se quedan en la nube. Volver a iniciar sesión los restaura.',
      'about to': 'a punto de',
      'afraid to': 'miedo a',
      'asking about': 'preguntando sobre',
      'asking for': 'pidiendo',
      'backing off': 'retrocediendo',
      'busy with': 'ocupado con',
      'calling off': 'cancelar',
      'catching up': 'poniéndose al día',
      'certain about': 'seguro acerca de',
      'counting on': 'contando con',
      'dealing with': 'tratando con',
      'done with': 'hecho con',
      'eager to': 'ansioso por',
      'ending up': 'terminando',
      'figuring out': 'averiguando',
      'finding out': 'descubriendo',
      'fine with': 'bien con',
      'free to': 'libre para',
      'giving in': 'ceder',
      'giving up': 'rendirse',
      'going on': 'pasando',
      'happy with': 'feliz con',
      'hiding from': 'escondiéndose de',
      'holding on': 'aguantando',
      'holding up': 'sosteniendo',
      'hoping for': 'esperando',
      'in library': 'en la biblioteca',
      'insisting on': 'insistiendo en',
      'joining in': 'uniéndose a',
      'joking about': 'bromeando sobre',
      'keeping from': 'evitando',
      'looking for': 'buscando',
      'making up': 'maquillando',
      'moving on': 'siguiendo adelante',
      'pointing out': 'señalando',
      'putting off': 'posponiendo',
      'quick to': 'rápido para',
      'ready for': 'listo para',
      'ready to': 'listo para',
      'running from': 'huyendo de',
      'running out': 'corriendo',
      'showing off': 'mostrando',
      'showing up': 'apareciendo',
      'sorry for': 'lo siento por',
      'sorting out': 'clasificando',
      'stepping in': 'interviniendo',
      'stuck with': 'atrapado con',
      'suffering from': 'sufriendo de',
      'sure to': 'seguro que',
      'taking in': 'tomando en',
      'taking off': 'despegando',
      'talking about': 'hablando de',
      'thinking about': 'pensando en',
      'waiting for': 'esperando',
      'willing to': 'dispuesto a',
      'working out': 'haciendo ejercicio',
      'worried about': 'preocupado por',
      '}, your likes and your friends are erased from the server for good. This cannot be undone.':
          '}, tus Me gusta y tus amigos se borran del servidor para siempre. Esto no se puede deshacer.',
      '“\${card.learningLabel}” deleted': '“\${card.learningLabel}” eliminado',
      '“\${card.learningLabel}” is back in your library':
          '“\${card.learningLabel}” está de vuelta en tu biblioteca',
      '“\${card.learningLabel}” marked as learned':
          '“\${card.learningLabel}” marcado como aprendido',
    },
    'et': {
      'Why it means this here': 'Miks see siin nii tähendab',
      'Ask me next time': 'Küsi järgmisel korral uuesti',
      'Ask before deleting': 'Küsi enne kustutamist',
      'When off, swiping a card left deletes it straight away.':
          'Kui see on väljas, kustutab kaardi vasakule pühkimine selle kohe.',
      'In portrait, hold the middle of the top edge by the camera to translate text in any app. You can turn this off in Settings.':
          'Püstasendis hoia ülaserva keskosa kaamera juures, et tõlkida teksti igas rakenduses. Seadetes saab selle välja lülitada.',
      'To pause some players without their buttons showing, Subtitle Notes may tap the paused video once - the tap you would make yourself. It does not tap anything else.':
          'Mõne mängija peatamiseks ilma selle nuppudeta võib Subtitle Notes puudutada korra peatatud videot – samamoodi, nagu puudutaksid ise. Muud see ei puuduta.',
      'Upright, the middle of the top edge by the camera works the same - in any app.':
          'Püstasendis töötab samamoodi ülaserva keskosa kaamera juures – igas rakenduses.',
      'Top of the screen, in any app': 'Ekraani ülaosas, igas rakenduses',
      'Hold the middle of the top edge, by the camera, and pick words in any app held upright. TikTok and YouTube pause by themselves; elsewhere, pause first.':
          'Hoia ülaserva keskosa kaamera juures ja vali sõnu igas püstiasendis rakenduses. TikTok ja YouTube peatuvad ise, mujal peata enne.',
      'The whole subtitle line is translated as soon as the picture stops. You can still pick words with a second finger.':
          'Kogu subtiitririda tõlgitakse kohe, kui pilt peatub. Teise sõrmega saad ikka sõnu valida.',
      'Run another finger over the words you want.':
          'Libista teise sõrmega üle soovitud sõnade.',
      'Appearance and library': 'Välimus ja kogu',
      'Whole line': 'Terve rida',
      'Pick words': 'Vali sõnad',
      'When you hold the edge': 'Kui hoiad serva',
      'Translation': 'Tõlge',
      'Gesture': 'Žest',
      'Not set up': 'Seadistamata',
      'Off': 'Väljas',
      'On': 'Sees',
      'More': 'Veel',
      'Account and devices': 'Konto ja seadmed',
      'Languages': 'Keeled',
      'Saved': 'Salvestatud',
      'Why screen access is needed': 'Miks on vaja juurdepääsu ekraanile',
      'When you hold the left edge over a video, or the top edge by the camera in portrait, Subtitle Notes uses Accessibility access to read visible text or take a screenshot and recognise the words on your phone. It also checks which app is open, on the phone only, so the edge works only where it should.':
          'Kui hoiad video kohal vasakut serva või püstasendis ülaserva kaamera juures, kasutab Subtitle Notes juurdepääsetavusteenust nähtava teksti lugemiseks või ekraanipildi tegemiseks ja sõnade tuvastamiseks telefonis. Samuti kontrollib see ainult telefonis, milline rakendus on avatud, et serv töötaks ainult seal, kus peab.',
      'To translate, the words you select are sent from your phone to Google Translate and to the Subtitle Notes server. Careful mode also sends the surrounding subtitle line to the server for context. On the server, other translation providers may process this text. The screenshot itself stays on your phone.':
          'Tõlkimiseks saadetakse valitud sõnad sinu telefonist Google’i tõlkesse ja Subtitle Notesi serverisse. Täpne režiim saadab serverisse konteksti jaoks ka ümbritseva subtiitrirea. Serveris võivad seda teksti töödelda ka teised tõlketeenuse pakkujad. Ekraanipilt ise jääb sinu telefoni.',
      'If you save a selection, its text, subtitle context, translation and source app name are stored in your account. You can review before saving or save automatically.':
          'Kui salvestad valiku, talletatakse selle tekst, subtiitri kontekst, tõlge ja lähterakenduse nimi sinu kontol. Saad valiku enne salvestamist üle vaadata või selle automaatselt salvestada.',
      'This screen access is not used for ads or analytics. You can decline and still use your library.':
          'Ekraanijuurdepääsu ei kasutata reklaamideks ega analüütikaks. Võid keelduda ja oma kogu edasi kasutada.',
      'I agree - continue': 'Nõustun - jätka',
      'Select subtitles over a video. See how screen access works before turning it on.':
          'Vali video kohal subtiitreid. Enne sisselülitamist vaata, kuidas ekraanijuurdepääs toimib.',
      'Translation mode': 'Tõlkerežiim',
      'Translation appearance': 'Tõlke välimus',
      'Card': 'Kaart',
      'Minimal': 'Minimaalne',
      'Only the translation is shown.': 'Kuvatakse ainult tõlge.',
      'Shows the selected text, translation and saving action.':
          'Kuvab valitud teksti, tõlke ja salvestamise.',
      'Careful': 'Täpne',
      'Fast': 'Kiire',
      'Careful waits for the whole subtitle and then shows one context-aware translation.':
          'Täpne režiim ootab kogu subtiitri ära ja näitab seejärel üht konteksti arvestavat tõlget.',
      'Fast shows one immediate translation of the selected words.':
          'Kiire režiim näitab valitud sõnade tõlget kohe.',
      '@\$handle blocked. Their words are now hidden.':
          '@\$handle on blokeeritud. Tema sõnad on nüüd peidetud.',
      'A learning space that grows with you': 'Õpiruum, mis kasvab koos sinuga',
      'Accept & share': 'Nõustu ja jaga',
      'Block @\$handle': 'Blokeeri @\$handle',
      'Block @\$handle?': 'Kas blokeerida @\$handle?',
      'Block user': 'Blokeeri',
      'Blocked people': 'Blokeeritud inimesed',
      'Choose from calendar': 'Vali kalendrist',
      'Copy link': 'Kopeeri link',
      'Could not open the link.': 'Linki ei õnnestunud avada.',
      'Delete “\$word”?': 'Kas kustutada „\$word“?',
      'Hide each other’s profiles and shared words.':
          'Te ei näe enam teineteise profiile ega jagatud sõnu.',
      'Keep access': 'Jäta juurdepääs',
      'Link copied.': 'Link kopeeritud.',
      'Manage blocked people': 'Halda blokeeritud inimesi',
      'New words will be explained in \$language.':
          'Uusi sõnu seletatakse keeles: \$language.',
      'Next slide': 'Järgmine slaid',
      'Open link': 'Ava link',
      'Previous slide': 'Eelmine slaid',
      'Read again: “\$meaning”': 'Uuesti loetud: „\$meaning“',
      'Safety options': 'Turvalisus',
      'Share safely': 'Jaga turvaliselt',
      'Tell us what is wrong. We review safety reports.':
          'Kirjuta, mis on valesti. Vaatame turvateated läbi.',
      'Thanks. Your report about @\$handle was sent.':
          'Aitäh. Sinu teade kasutaja @\$handle kohta on saadetud.',
      'What is happening?': 'Mis toimub?',
      'Two devices already': 'Juba kaks seadet',
      'A free account can be signed in on two devices at once. Disconnect the one used longest ago and continue here? Your words stay in the account. With Director’s Cut there is no limit.':
          'Tasuta konto võib olla korraga sisse logitud kahes seadmes. Kas ühendada lahti kõige kauem kasutamata seade ja jätkata siin? Sõnad jäävad kontole. Director’s Cut’i puhul piirangut pole.',
      'Disconnect it': 'Ühenda lahti',
      'Director’s Cut: any number of devices.': 'Director’s Cut: ükskõik mitu seadet.',
      'In use: \$used of \$limit. Director’s Cut has no limit.':
          'Kasutusel: \$used / \$limit. Director’s Cut’i puhul piirangut pole.',
      'this device': 'see seade',
      'A free account can be signed in on two devices at once; Director’s Cut, on any number.':
          'Tasuta konto võib olla korraga sisse logitud kahes seadmes, Director’s Cut ükskõik mitmes.',
      'What language should new cards use?': 'Mis keeles uusi kaarte seletada?',
      'This is saved to your Google account and follows you to the browser and computer.':
          'Valik salvestatakse kontole ja jõuab ka brauserisse ja arvutisse.',
      'Double tap on the edge rewinds by': 'Topeltpuudutus serval kerib tagasi',
      'Silent pause and rewind need notification access. Subtitle Notes does not read or store your notifications.':
          'Märkamatuks peatamiseks ja tagasikerimiseks vajab Subtitle Notes juurdepääsu märguannetele. Sinu märguandeid ei loeta ega salvestata.',
      'Allow playback control': 'Luba taasesituse juhtimine',
      'Subtitle size': 'Subtiitrite suurus',
      'Caption size is player-specific. In YouTube: Profile > Settings > Captions > Caption size and style. Other players may use Android caption settings; websites set their own.':
          'Subtiitrite suurus sõltub pleierist. YouTube’is: profiil > seaded > subtiitrid > subtiitrite suurus ja stiil. Teised pleierid võivad kasutada Androidi subtiitrite seadeid; veebilehtedel on omad seaded.',
      'Translate in any player': 'Tõlge igas pleieris',
      'Let it run in the background': 'Luba taustal töötada',
      'Your phone puts apps to sleep in the background, and then the edge stops working. Allow Subtitle Notes to keep running.':
          'Telefon uinutab taustal olevad rakendused ja siis serv enam ei tööta. Luba Subtitle Notesil pidevalt töötada.',
      'Open Settings, then Accessibility, and turn on Subtitle Notes.':
          'Ava Seaded → Juurdepääsetavus ja lülita Subtitle Notes sisse.',
      'While a video plays in landscape, hold the left edge of the screen: the frame stops. Run another finger over the subtitle to see its translation. Let go and the video carries on.':
          'Kui video mängib rõhtsalt, hoia ekraani vasakut serva – kaader peatub. Libista teise sõrmega üle subtiitri ja näed tõlget. Lase lahti ja video jätkub.',
      'On. Works in YouTube, VLC, browsers and most players; not in Netflix and other apps that block screenshots.':
          'Sees. Töötab YouTube’is, VLC-s, brauserites ja enamikus pleierites; ei tööta Netflixis ega teistes rakendustes, mis keelavad ekraanipildid.',
      'Width of the edge': 'Serva laius',
      'Narrow': 'Kitsas',
      'Normal': 'Tavaline',
      'Wide': 'Lai',
      'Turn off': 'Lülita välja',
      'Turn on': 'Lülita sisse',
      'Level': 'Tase',
      'Free': 'Tasuta',
      'Works until': 'Kehtib kuni',
      'Used differently': 'Teises tähenduses',
      'Open on Tatoeba': 'Ava Tatoebas',
      'Written by people · Tatoeba': 'Inimeste kirjutatud · Tatoeba',
      'Looking for sentences people wrote…': 'Otsin inimeste kirjutatud lauseid…',
      'In a sentence you have not seen': 'Lauses, mida sa pole varem näinud',
      'In your scene': 'Sinu stseenis',
      'Sentences from Tatoeba, CC BY 2.0 FR. Tap one to see it there.': 'Laused Tatoebast, CC BY 2.0 FR. Puuduta lauset, et seda seal näha.',
      'Welcome to Director’s Cut': 'Tere tulemast Director’s Cut’i',
      'Director’s Cut is on for this whole account: the phone, the browser and the computer.': 'Director’s Cut kehtib kogu kontol: telefonis, brauseris ja arvutis.',
      'No daily limit on careful translations': 'Hoolikad lugemised ilma päevalimiidita',
      'Any number of devices at once': 'Ükskõik kui palju seadmeid korraga',
      'The same Director’s Cut in the browser and on the computer': 'Sama Director’s Cut brauseris ja arvutis',
      'Monthly': 'Kuu kaupa',
      'Yearly': 'Aasta kaupa',
      'a month': 'kuus',
      'a year': 'aastas',
      'Get Director’s Cut': 'Võta Director’s Cut',
      'Renews automatically until you cancel. Cancel any time in Google Play.': 'Uueneb automaatselt, kuni tühistad. Tühistada saad igal ajal Google Plays.',
      'Restore purchase': 'Taasta ost',
      'Manage subscription': 'Halda tellimust',
      'The payment is being processed. Director’s Cut turns on as soon as Google confirms it.': 'Makset töödeldakse. Director’s Cut lülitub sisse kohe, kui Google selle kinnitab.',
      'The purchase did not go through.': 'Ost ei õnnestunud.',
      'No subscription was found on this Google account.': 'Sellel Google’i kontol tellimust ei leitud.',
      'No daily limit. Every word gets the careful reading, however many you save in a day.':
          'Päevalimiiti pole. Iga sõna loetakse hoolikalt, ükskõik mitu neid päevas salvestad.',
      'You are reading on your own key, so nothing here is counted.':
          'Loed oma võtmega, nii et siin ei loeta midagi kokku.',
      'Ten readings a day are free. Words still save after that - the meaning comes from the dictionary instead of a reading of the whole line.':
          'Kümme lugemist päevas on tasuta. Sõnad salvestuvad ka pärast seda - tähendus tuleb siis sõnastikust, mitte terve rea lugemisest.',
      'Read today': 'Täna loetud',
      'Your own key': 'Sinu oma võti',
      'A key of your own lifts the ceiling. It is sealed on the server the moment it arrives and is never shown again - not here, not anywhere.':
          'Oma võti võtab lae maha. See krüpteeritakse serveris kohe saabudes ja seda ei näidata enam kunagi - ei siin ega mujal.',
      'Use my own key': 'Kasuta oma võtit',
      'Replace the key': 'Vaheta võti',
      'Remove the key': 'Eemalda võti',
      'Paste the key': 'Kleebi võti',
      'The key is in place.': 'Võti on paigas.',
      'The key is gone.': 'Võti on eemaldatud.',
      'Connect your phone': 'Ühenda telefon',
      'Not the word - what it means here': 'Ei tõlgita sõna, vaid tähendust',
      'A dictionary translates the word by itself. Here the whole sentence is read, so the word gets the meaning it has in it.':
          'Sõnaraamat tõlgib sõna eraldi. Siin loetakse kogu lauset, nii et sõna saab selle tähenduse, mis tal seal on.',
      'Saving a word is one movement': 'Sõna salvestamine on üks liigutus',
      'In the browser and on the computer: hold the key and drag across a word in the subtitles. On the phone: select any text and pick Subtitle Notes from the menu.':
          'Brauseris ja arvutis: hoia klahvi all ja tõmba subtiitris üle sõna. Telefonis: vali mis tahes tekst ja vali menüüst Subtitle Notes.',
      'One library on every device': 'Üks kogu kõigis seadmetes',
      'One Google sign-in. A word saved in the browser is here on the phone straight away.':
          'Üks Google\'i sisselogimine. Brauseris salvestatud sõna on kohe siin, telefonis.',
      'Words come back until they stay':
          'Sõnad tulevad tagasi, kuni jäävad meelde',
      'First after a day, then after three, then after a week. What you forget is shown more often.':
          'Kõigepealt päeva pärast, siis kolme, siis nädala pärast. Mis ununeb, seda näidatakse sagedamini.',
      'days between repeats': 'päeva korduste vahel',
      'Begin': 'Alustame',
      'How it works': 'Kuidas see töötab',
      'The four screens shown the first time, in case you went past them.':
          'Neli ekraani, mida näidatakse esimesel korral - juhuks kui sa need mööda lasid.',
      'Show again': 'Näita uuesti',
      'Skip': 'Jäta vahele',
      'Next': 'Edasi',
      'No one wants a criminal record.':
          'kellelgi pole vaja karistusregistri kannet',
      'No one wants a best-ever score.': 'keegi ei taha rekordit',
      'A dictionary': 'Sõnaraamat',
      'Browser': 'Brauser',
      'Computer': 'Arvuti',
      'One library': 'Üks kogu',
      'Save your first word': 'Salvesta oma esimene sõna',
      'Move a word to Learned': 'Vii üks sõna Õpitute hulka',
      'Keep': 'Jäta alles',
      'The card is removed from every device. This cannot be undone.':
          'Kaart kaob kõigist seadmetest. Seda ei saa tagasi võtta.',
      'Back to the library': 'Tagasi kogusse',
      'saved': 'salvestatud',
      'sources': 'allikat',
      'learned': 'õpitud',
      'turns': 'käiku',
      'words revisited. The ones you knew will come back later than the ones you did not.':
          'sõna korratud. Need, mida teadsid, tulevad hiljem tagasi kui ülejäänud.',
      'The games are built from your own library. With %d words there is enough to play.':
          'Mängud tehakse sinu enda kogust. %d sõnaga on juba millega mängida.',
      'Collector': 'Koguja',
      'Channel surfer': 'Sarjasõber',
      'Wide net': 'Lai võrk',
      'Deep dive': 'Sügav sukeldumine',
      'Phrasebook': 'Vestmik',
      'Retired': 'Pensionile',
      'Save %d words in total': 'Salvesta kokku %d sõna',
      'Save a word from a series': 'Salvesta sõna sarjast',
      'Take words from %d different series': 'Võta sõnu %d eri sarjast',
      'Catch words in %d different videos': 'Püüa sõnu %d eri videost',
      'Pick up words in %d episodes of one series':
          'Korja sõnu ühe sarja %d osast',
      'Save %d expressions, not single words':
          'Salvesta %d väljendit, mitte üksikuid sõnu',
      'Move %d words to Learned': 'Vii %d sõna Õpitute hulka',
      'Everything unlocked.': 'Kõik avatud.',
      'Open a film': 'Ava film',
      'Open a film and drag across a word in the subtitle. Ctrl+Alt+S saves selected text from any other program.':
          'Ava film ja tõmba subtiitris üle sõna. Ctrl+Alt+S salvestab valitud teksti mis tahes muust programmist.',
      'Google refused this build': 'Google keeldus sellest versioonist',
      'Keep what space read': 'Salvesta see, mida tühik luges',
      'Deleted': 'Kustutatud',
      'No connection - try again later.':
          'Ühendust ei ole - proovi hiljem uuesti.',
      'No connection - the language was not changed.':
          'Ühendust ei ole - keelt ei muudetud.',
      'Saved on this phone - reconnect to refresh it.':
          'Salvestatud sellesse telefoni - värskendamiseks ühenda uuesti.',
      'Subtitles': 'Subtiitrid',
      'Subtitle Notes could not reach the cloud library.':
          'Subtitle Notes ei saanud pilvekoguga ühendust.',
      'Select a subtitle line in VLC and it appears here.':
          'Vali VLC-s subtiitririda ja see ilmub siia.',
      'Try a different word.': 'Proovi mõnda teist sõna.',
      'Other meanings': 'Muud tähendused',
      'words': 'sõna',
      'Switch theme': 'Vaheta kujundust',
      'Disconnect this computer?': 'Kas ühendada see arvuti lahti?',
      'Stay connected': 'Jää ühendatuks',
      'VLC will stop sending selections until you pair again. Nothing already saved is removed.':
          'VLC lõpetab valikute saatmise, kuni uuesti ühendad. Juba salvestatust ei kustutata midagi.',
      'Update': 'Uuenda',
      'Connect this computer': 'Ühenda see arvuti',
      'A browser window opens for the sign-in.':
          'Sisselogimiseks avaneb brauseriaken.',
      'or': 'või',
      'Or approve the code in the phone app':
          'Või kinnita kood telefonirakenduses',
      'Code copied': 'Kood kopeeritud',
      'Waiting for the phone…': 'Ootan telefoni…',
      'Creating a code…': 'Loon koodi…',
      'Waiting to be sent': 'Ootab saatmist',
      'Words you select in VLC land in the same library as the ones you save on your phone.':
          'Sõnad, mille VLC-s valid, jõuavad samasse kogusse kui need, mille telefonis salvestad.',
      'Films in VLC': 'Filmid VLC-s',
      'Applies when a film is opened with Subtitle Notes.':
          'Kehtib, kui film avatakse Subtitle Notesiga.',
      'Sound': 'Heli',
      'Answer stays': 'Vastus jääb ekraanile',
      'Arrows jump': 'Nooled hüppavad',
      'Space reads the line': 'Tühik loeb rea',
      'until the next one': 'kuni järgmiseni',
      'As in the file': 'Nagu failis',
      'on': 'jah',
      'off': 'ei',
      'A film without the chosen language plays with its own first track.':
          'Valitud keeleta film mängib oma esimese rajaga.',
      'Sync with the app': 'Sünkroonimine rakendusega',
      'One account for phone, computer and browser.':
          'Üks konto telefonile, arvutile ja brauserile.',
      'What does it mean here?': 'Mida see siin tähendab?',
      'Your wording': 'Sinu sõnastus',
      'My wording': 'Oma sõnastus',
      'Saved. If others write the same, it becomes the default.':
          'Salvestatud. Kui teised kirjutavad sama, saab sellest üldine vastus.',
      'Saved - enough people agree, so this is the default now.':
          'Salvestatud - piisavalt inimesi nõustub, see on nüüd üldine vastus.',
      '\$_correct of \${_queue.length}': '\$_correct \${_queue.length}-st',
      '\$_total words revisited. The ones you knew will come back later than the ones you did not.':
          '\$_total sõnad on uuesti läbi vaadatud. Need, keda teadsite, tulevad hiljem tagasi kui need, mida te ei teadnud.',
      '\$count words to revisit': '\$count sõnad, mida uuesti vaadata',
      '\$line  _____': '\$line _____',
      '\${person.handle} added. Their words appear in your feed.':
          '\${person.handle} lisatud. Nende sõnad ilmuvad teie voos.',
      '\${person.handle} removed.': '\${person.handle} eemaldati.',
      '\${person.wordCount} words saved':
          '\${person.wordCount} sõnad salvestatud',
      '\${stats.unlocked} unlocked': '\${stats.unlocked} lukustamata',
      '\${widget.profile!.friendCount} friends · \${widget.profile!.followerCount} added you':
          '\${widget.profile!.friendCount} sõbrad · \${widget.profile!.followerCount} lisas teid',
      '1 word saved': '1 sõna on salvestatud',
      '1 word to revisit': '1 sõna, mida uuesti vaadata',
      'A card on your home screen that rotates through your saved words. Tap it to open the full explanation.':
          'Kaart teie avakuval, mis pöörleb läbi teie salvestatud sõnade. Puudutage seda täieliku selgituse avamiseks.',
      'A line from something you watched, with one word missing. Pick the one that belongs.':
          'Rida millestki, mida vaatasid, kus üks sõna puudub. Vali sobiv sõna.',
      'A preview opens first so you can edit the phrase and its source.':
          'Esmalt avaneb eelvaade, et saaksite fraasi ja selle allikat redigeerida.',
      'Achievements': 'Saavutused',
      'Add': 'Lisa',
      'Add to home screen': 'Lisa avakuvale',
      'Added': 'Lisatud',
      'Again': 'Uuesti',
      'All \$saved saved \${saved == 1 ? ':
          'Kõik \$saved salvestatud \${saved == 1 ?',
      'All \${stats.unlocked} levels. Keep saving what you like.':
          'Kõik \${stats.unlocked} tasemed. Jätkake selle salvestamist, mis teile meeldib.',
      'All meanings': 'Kõik tähendused',
      'All of them': 'Kõik need',
      'All words': 'Kõik sõnad',
      'Allow the camera in Android settings, or go back and type the eight-character code instead.':
          'Lubage kaamera Androidi seadetes või minge tagasi ja sisestage selle asemel kaheksakohaline kood.',
      'Already signed in elsewhere? Use a code':
          'Kas olete juba mujal sisse logitud? Kasutage koodi',
      'Android selection': 'Androidi valik',
      'Appearance': 'Välimus',
      'At least 3 characters': 'Vähemalt 3 tähemärki',
      'At most 20 characters': 'Maksimaalselt 20 tähemärki',
      'Auto': 'Süsteemne',
      'Back': 'Tagasi',
      'Back to practice': 'Tagasi praktika juurde',
      'CLOSEST ACHIEVEMENT': 'LÄHIM SAAVUTUS',
      'Cancel': 'Tühista',
      'Cards': 'Kaardid',
      'Change nickname': 'Muuda hüüdnime',
      'Change your nickname': 'Muutke oma hüüdnime',
      'Clear search': 'Tühjenda otsing',
      'Close': 'Sulge',
      'Close practice': 'Sulge harjutamine',
      'Close the scanner': 'Sulgege skanner',
      'Code \${widget.code} came from a Subtitle Notes window. It can then send words into your library.':
          'Kood \${widget.code} tuli Subtitle Notes aknast. Seejärel saab see teie teeki sõnu saata.',
      'Compact cards': 'Kompaktsed kaardid',
      'Computer connected': 'Arvuti ühendatud',
      'Confirm the placement on your home screen.':
          'Kinnitage paigutus oma avakuval.',
      'Connect': 'Ühendage',
      'Connect a device': 'Ühendage seade',
      'Connect securely': 'Ühenda turvaliselt',
      'Connect this computer?': 'Kas ühendada see arvuti?',
      'Connected devices': 'Ühendatud seadmed',
      'Continue': 'Jätka',
      'Continue with Google': 'Jätka Google’iga',
      'Copy code': 'Kopeeri kood',
      'Could not add the widget.': 'Vidinat ei saanud lisada.',
      'Could not change the lock screen.': 'Lukustuskuva ei saanud muuta.',
      'Dark': 'Tume',
      'Delete': 'Kustuta',
      'Delete account': 'Kustuta konto',
      'Delete for good': 'Kustuta lõplikult',
      'Delete this word': 'Kustuta see sõna',
      'Delete this word?': 'Kas kustutada see sõna?',
      'Delete your account?': 'Kas kustutada oma konto?',
      'Delete “\${card.learningLabel}”?':
          'Kas kustutada „\${card.learningLabel}”?',
      'Deleting erases your words from the server. Signing out leaves them there.':
          'Kustutamine kustutab teie sõnad serverist. Väljalogimine jätab nad sinna.',
      'Details unavailable': 'Üksikasjad pole saadaval',
      'Device connected to your library': 'Seade on teie koguga ühendatud',
      'Disconnect': 'Katkesta ühendus',
      'Dismiss this hint': 'Loobu sellest vihjest',
      'Done': 'Valmis',
      'Easy': 'Lihtne',
      'Every level unlocked': 'Iga tase on lukustamata',
      'Every line filled correctly.': 'Iga rida on õigesti täidetud.',
      'Every word you stop to look up, kept in one place and translated where you found it.':
          'Kõik sõnad, mille tähendust otsid, on ühes kohas ja tõlgitakse leitud kontekstis.',
      'Everything unlocked': 'Kõik lukustamata',
      'Examples': 'Näited',
      'Fill the line': 'Täitke rida',
      'Film, series or source': 'Film, sari või allikas',
      'Find someone by nickname': 'Otsige kedagi hüüdnime järgi',
      'Fit more words on one screen.': 'Mahutage ühele ekraanile rohkem sõnu.',
      'Follow your phone, or choose the language Subtitle Notes uses.':
          'Kasuta süsteemi keelt või vali Subtitle Notes keel.',
      'Found in \$_moves turns.': 'Leitud \$_moves pööretega.',
      'Friends': 'Sõbrad',
      'Friends find you as @\${widget.profile!.nickname}.':
          'Sõbrad leiavad teid kui @\${widget.profile!.nickname}.',
      'Full translation': 'Täielik tõlge',
      'Google did not return an identity token.':
          'Google ei tagastanud identiteediluba.',
      'Google refused this build (\${error.code.name}). Use "Use a code" below instead.':
          'Google keeldus sellest järgust (\${error.code.name}). Kasutage selle asemel allolevat valikut "Kasuta koodi".',
      'Google sign-in is not supported on this device.':
          'Selles seadmes ei toetata Google\'i sisselogimist.',
      'Hidden card': 'Peidetud kaart',
      'Home-screen widget': 'Avakuva vidin',
      'I know this': 'Oskan juba',
      'In the browser': 'Brauseris',
      'Interface': 'Liides',
      'Interface language': 'Liidese keel',
      'It is removed from every device signed in to your account.':
          'See eemaldatakse igast teie kontole sisse logitud seadmest.',
      'Just your words and a search box. Hides practice, friends and the achievement panel.':
          'Ainult teie sõnad ja otsingukast. Peidab praktika, sõbrad ja saavutuste paneeli.',
      'Keep it': 'Hoidke seda',
      'Keep my account': 'Hoia mu konto alles',
      'Keep only the words, or open up practice and friends too.':
          'Hoidke ainult sõnu või avage ka praktika ja sõbrad.',
      'Keeps the scene around each meaning.':
          'Hoiab stseeni iga tähenduse ümber.',
      'Key word': 'Võtmesõna',
      'Knew it': 'Teadsin',
      'Language of the cards': 'Kaartide keel',
      'Learned': 'Õpitud',
      'Letters, numbers, dots and underscores only':
          'Ainult tähed, numbrid, punktid ja allkriipsud',
      'Library': 'Kogu',
      'Light': 'Hele',
      'Like this word': 'Mulle meeldib see sõna',
      'List': 'Loend',
      'Lock screen': 'Lukusta ekraan',
      'Lock screen updated with your latest word.':
          'Lukustuskuva värskendati teie uusima sõnaga.',
      'Match the pairs': 'Sobitage paarid',
      'Needs a few more words saved from a subtitle line.':
          'Vajab veel paar sõna subtiitrite realt salvestada.',
      'New words are explained in this language. Ones already saved keep the language they were written in.':
          'Selles keeles selgitatakse uusi sõnu. Need, mis on juba salvestatud, säilitavad keele, milles need on kirjutatud.',
      'New words will be explained in \${cardLanguages[code]}.':
          'Uusi sõnu selgitatakse \${cardLanguages[code]}.',
      'No camera access': 'Kaamerale pole juurdepääsu',
      'No connection': 'Ühendus puudub',
      'No connection. The account was not deleted.':
          'Ühendust pole. Kontot ei kustutatud.',
      'No matches': 'Vasteid pole',
      'Nobody found': 'Kedagi ei leitud',
      'Not a single wrong turn.': 'Mitte ühtegi vale pööret.',
      'Not now': 'Mitte praegu',
      'Nothing due right now': 'Hetkel ei tasu midagi',
      'Nothing here expires. Every level is a running total of what you have already saved.':
          'Siin ei aegu miski. Iga tase on jooksev kogusumma, mida olete juba salvestanud.',
      'Nothing matches': 'Mitte miski ei ühti',
      'Nothing retired yet': 'Midagi pole veel pensionil',
      'Nothing saved here yet': 'Siin pole veel midagi',
      'Off keeps your library private; you can still see theirs.':
          'Väljas hoiab teie raamatukogu privaatsena; sa näed ikka nende omasid.',
      'Offline': 'Võrguühenduseta',
      'On Windows or in Chrome press Connect. The eight-character code expires in ten minutes and works only once.':
          'Windowsis või Chrome\'is vajutage nuppu Ühenda. Kaheksakohaline kood aegub kümne minuti pärast ja töötab vaid korra.',
      'On a computer': 'Arvutis',
      'On this phone': 'Sellel telefonil',
      'One account connects your phone, computer and browser. No password to remember.':
          'Üks konto ühendab teie telefoni, arvuti ja brauseri. Parooli pole meeles pidada.',
      'People are found by nickname. Ask your friend which one they picked in Subtitle Notes.':
          'Inimesi leitakse hüüdnime järgi. Küsi sõbralt, millise hüüdnime ta Subtitle Notesis valis.',
      'Phone': 'Telefon',
      'Pick a nickname': 'Valige hüüdnimi',
      'Pick a nickname so friends can find you.':
          'Valige hüüdnimi, et sõbrad teid leiaksid.',
      'Play': 'Mängi',
      'Play again': 'Mängi uuesti',
      'Point at the code on your computer': 'Osutage arvutis olevale koodile',
      'Practice': 'Harjutamine',
      'Practice needs the library. Try again in a moment.':
          'Praktika vajab raamatukogu. Proovige hetke pärast uuesti.',
      'Pull down once you are back online.':
          'Tõmmake alla, kui olete uuesti võrgus.',
      'Read again: “\${fresh.primaryMeaning}”':
          'Lugege uuesti: "\${fresh.primaryMeaning}"',
      'Reading the line again…': 'Loen rida uuesti…',
      'Refresh': 'Värskenda',
      'Remove like': 'Eemalda meeldimine',
      'Retry': 'Proovi uuesti',
      'Return \${card.learningLabel} to the library':
          'Tagasi \${card.learningLabel} teeki',
      'Review': 'Korda',
      'Round complete': 'Ring läbi',
      'SAVED WORD': 'SALVESTATUD SÕNA',
      'Same in other words': 'Sama teiste sõnadega',
      'Save': 'Salvesta',
      'Save a few more words': 'Salvestage veel paar sõna',
      'Save a word first.': 'Salvestage kõigepealt sõna.',
      'Save now': 'Salvesta',
      'Save selected subtitles': 'Salvesta valitud subtiitrid',
      'Save this selection': 'Salvestage see valik',
      'Saved and translated instantly, without an extra tap.':
          'Salvestatud ja tõlgitud koheselt, ilma täiendava puudutuseta.',
      'Saving to your library': 'Salvestatakse teie kogusse',
      'Scan the QR code instead': 'Skanni QR-kood',
      'Scene context': 'Stseeni kontekst',
      'Search a nickname above to add someone. Words you both save show up here, and you can like them.':
          'Kellegi lisamiseks otsige ülalolevast hüüdnimest. Siin kuvatakse teie mõlema salvestatud sõnad ja need võivad teile meeldida.',
      'Search your words': 'Otsi sõnu',
      'Select text anywhere, then pick Subtitle Notes from the menu.':
          'Vali tekst ükskõik kus ja seejärel vali menüüst Subtitle Notes.',
      'Select text in any app, tap Share, then Subtitle Notes.':
          'Vali tekst mis tahes rakenduses, puuduta Jaga ja seejärel Subtitle Notes.',
      'Selected subtitle': 'Valitud alapealkiri',
      'Selected text': 'Valitud tekst',
      'Settings': 'Seaded',
      'Show my words to friends': 'Näita mu sõnu sõpradele',
      'Show the meaning': 'Näidake tähendust',
      'Show the original line': 'Näita algset rida',
      'Sign out': 'Logi välja',
      'Sign out on this phone': 'Logige sellest telefonist välja',
      'Sign out on this phone?': 'Logige sellest telefonist välja?',
      'Sign-in cancelled.': 'Sisselogimine tühistati.',
      'Sign-in failed: \$error': 'Sisselogimine ebaõnnestus: \$error',
      'Signed in': 'Sisse logitud',
      'Simple interface': 'Lihtne liides',
      'Sources': 'ALLIKAD',
      'Start': 'Alusta',
      'Stay signed in': 'Jääge sisselogituks',
      'Subtitle Notes': 'Subtitle Notes',
      'Subtitle\nNotes': 'Subtitle\nNotes',
      'Subtitles in VLC and text in PDFs, through the Windows program.':
          'Subtiitrid VLC-s ja tekst PDF-is Windowsi programmi kaudu.',
      'Swipe a card right when a word feels familiar. It moves here and stops crowding your library.':
          'Pühkige kaarti paremale, kui mõni sõna tundub tuttav. See liigub siia ja lõpetab teie raamatukogu tunglemise.',
      'Switch to grid layout': 'Lülitu ruudustiku paigutusele',
      'Switch to list layout': 'Lülitu loendi paigutusele',
      'System language': 'Süsteemi keel',
      'That is all of them': 'See on kõik',
      'The code expired. Ask for a new one.': 'Kood aegus. Küsi uut.',
      'The computer and the browser are connected from You → Connected devices.':
          'Arvuti ja brauser on ühendatud menüüst Sina → Ühendatud seadmed.',
      'The computer and the browser can sign in with the same Google account themselves. Approving a code here is the other way in: scan or type the eight characters they show.':
          'Arvuti ja brauser saavad ise sama Google\'i kontoga sisse logida. Koodi kinnitamine on siin teine ​​võimalus: skannige või tippige kaheksa nendes kuvatavat tähemärki.',
      'The extension makes web subtitles clickable and saves anything you highlight.':
          'Laiendus muudab veebisubtiitrid klõpsatavaks ja salvestab kõik, mida esile tõstate.',
      'The games are built from your own library. With \$_minimumPairs words there is enough to play.':
          'Mängud on loodud teie enda raamatukogust. \$_minimumPairs sõnadega on mängimiseks piisavalt.',
      'The ones you missed are still in your library.':
          'Need, millest ilma jäite, on endiselt teie raamatukogus.',
      'The word is saved. Its examples need a connection.':
          'Sõna on salvestatud. Selle näited vajavad ühendust.',
      'This is how friends find you. Your e-mail is never shown to anyone.':
          'Nii leiavad sõbrad su üles. Teie e-posti ei näidata kunagi kellelegi.',
      'This removes it from every device signed in to your account. To retire a word you already know, swipe right instead.':
          'See eemaldab selle kõigist teie kontole sisse logitud seadmetest. Juba tuttava sõna tühistamiseks pühkige selle asemel paremale.',
      'Translate and save': 'Tõlgi ja salvesta',
      'Try again': 'Proovi uuesti',
      'Try part of the word, its meaning, or the name of what you were watching.':
          'Proovige osa sõnast, selle tähendust või vaadatu nime.',
      'Turn over two cards and keep them if the word matches its meaning.':
          'Pöörake kaks kaarti ümber ja hoidke need alles, kui sõna vastab selle tähendusele.',
      'Turn your latest saved word into a wallpaper. The image is drawn on the phone; nothing is uploaded.':
          'Muutke oma viimane salvestatud sõna taustapildiks. Pilt joonistatakse telefoni; midagi pole üles laaditud.',
      'Two minutes now beats reading the list again.':
          'Kaks minutit ületab nüüd nimekirja uuesti lugemise.',
      'Type the code from your computer': 'Sisestage kood arvutist',
      'Type the code instead': 'Tippige selle asemel kood',
      'Type this code on a device that is already signed in: Settings → Connected devices.':
          'Sisestage see kood seadmesse, mis on juba sisse logitud: Seaded → Ühendatud seadmed.',
      'Use latest word': 'Kasutage viimast sõna',
      'Useful expression': 'Kasulik väljend',
      'Waiting for confirmation…': 'Kinnituse ootel…',
      'When you share text': 'Kui jagate teksti',
      'Where it comes from': 'Kust see tuleb',
      'Words come back a day after you save them, then less and less often as you get them right.':
          'Sõnad tulevad tagasi päev pärast nende salvestamist, seejärel aina harvemini, kui neid õigesti mõistate.',
      'Words land here from anywhere you are signed in with the same Google account.':
          'Sõnad jõuavad siia kõikjalt, kus olete sama Google\'i kontoga sisse logitud.',
      'Words you select in VLC now land in this library.':
          'VLC-s valitud sõnad jõuavad nüüd sellesse teeki.',
      'Wrong translation?': 'Vale tõlge?',
      'You': 'Sina',
      'Your account, and anything saved under it, is erased from the server for good. This cannot be undone.':
          'Teie konto ja kõik selle alla salvestatud kustutatakse serverist lõplikult. Seda ei saa tagasi võtta.',
      'Your feed is empty': 'Teie voog on tühi',
      'Your launcher cannot add it directly. Long-press the home screen, choose Widgets, then Subtitle Notes.':
          'Sinu käivitaja ei saa seda otse lisada. Vajuta avakuval pikalt, vali Vidinad ja seejärel Subtitle Notes.',
      'Your library is safe in the cloud. Pull down or try again once you are back online.':
          'Teie kogu on pilves turvaliselt kaitstud. Tõmmake alla või proovige uuesti, kui olete uuesti võrgus.',
      'Your library starts empty': 'Teie raamatukogu hakkab tühjaks saama',
      'Your words stay in the cloud. Signing back in restores them.':
          'Sinu sõnad jäävad pilve. Uuesti sisselogimine taastab need.',
      'about to': 'umbes',
      'afraid to': 'kardad',
      'asking about': 'kohta küsides',
      'asking for': 'küsides',
      'backing off': 'taganema',
      'busy with': 'hõivatud',
      'calling off': 'ära kutsudes',
      'catching up': 'järele jõudmas',
      'certain about': 'kindel',
      'counting on': 'lootes',
      'dealing with': 'tegelevad',
      'done with': 'tehtud',
      'eager to': 'innukas',
      'ending up': 'lõpetades',
      'figuring out': 'nuputamine',
      'finding out': 'teada saada',
      'fine with': 'hästi',
      'free to': 'tasuta',
      'giving in': 'järele andmas',
      'giving up': 'loobudes',
      'going on': 'toimub',
      'happy with': 'rahul',
      'hiding from': 'eest peidus',
      'holding on': 'kinni hoides',
      'holding up': 'vastu pidama',
      'hoping for': 'lootes',
      'in library': 'raamatukogus',
      'insisting on': 'nõudes',
      'joining in': 'liitudes',
      'joking about': 'naljatades',
      'keeping from': 'eemale hoides',
      'looking for': 'otsin',
      'making up': 'mekkimine',
      'moving on': 'edasi liikudes',
      'pointing out': 'osutades',
      'putting off': 'edasi lükkamine',
      'quick to': 'kiiresti',
      'ready for': 'valmis',
      'ready to': 'valmis selleks',
      'running from': 'alates',
      'running out': 'otsa saama',
      'showing off': 'eputamine',
      'showing up': 'ilmumas',
      'sorry for': 'vabandust',
      'sorting out': 'sorteerimine',
      'stepping in': 'sisse astudes',
      'stuck with': 'külge jäänud',
      'suffering from': 'kannatavad',
      'sure to': 'kindlasti',
      'taking in': 'sisse võtmine',
      'taking off': 'õhkutõusmine',
      'talking about': 'juttu',
      'thinking about': 'mõeldes',
      'waiting for': 'ootab',
      'willing to': 'nõus',
      'working out': 'treenima',
      'worried about': 'mures',
      '}, your likes and your friends are erased from the server for good. This cannot be undone.':
          '}, teie meeldimised ja sõbrad kustutatakse serverist lõplikult. Seda ei saa tagasi võtta.',
      '“\${card.learningLabel}” deleted':
          '„\${card.learningLabel}” on kustutatud',
      '“\${card.learningLabel}” is back in your library':
          '„\${card.learningLabel}” on tagasi teie kogus',
      '“\${card.learningLabel}” marked as learned':
          '„\${card.learningLabel}” on märgitud õpituks',
    },
    'fi': {
      'Why it means this here': 'Miksi se tarkoittaa tässä tätä',
      'Ask me next time': 'Kysy ensi kerralla',
      'Ask before deleting': 'Kysy ennen poistamista',
      'When off, swiping a card left deletes it straight away.':
          'Kun tämä on pois päältä, kortti poistuu heti, kun pyyhkäiset sitä vasemmalle.',
      'In portrait, hold the middle of the top edge by the camera to translate text in any app. You can turn this off in Settings.':
          'Pystyasennossa pidä yläreunan keskikohtaa kameran kohdalla kääntääksesi tekstiä missä tahansa sovelluksessa. Voit poistaa tämän käytöstä asetuksista.',
      'To pause some players without their buttons showing, Subtitle Notes may tap the paused video once - the tap you would make yourself. It does not tap anything else.':
          'Pysäyttääkseen joitakin soittimia ilman niiden painikkeita Subtitle Notes voi napauttaa pysäytettyä videota kerran – kuten itse napauttaisit. Se ei napauta mitään muuta.',
      'Upright, the middle of the top edge by the camera works the same - in any app.':
          'Pystyasennossa yläreunan keskikohta kameran kohdalla toimii samoin – missä tahansa sovelluksessa.',
      'Top of the screen, in any app':
          'Näytön yläreunassa, missä tahansa sovelluksessa',
      'Hold the middle of the top edge, by the camera, and pick words in any app held upright. TikTok and YouTube pause by themselves; elsewhere, pause first.':
          'Pidä yläreunan keskikohtaa kameran kohdalla ja valitse sanoja missä tahansa pystyssä pidetyssä sovelluksessa. TikTok ja YouTube pysähtyvät itse, muualla pysäytä ensin.',
      'The whole subtitle line is translated as soon as the picture stops. You can still pick words with a second finger.':
          'Koko tekstitysrivi käännetään heti, kun kuva pysähtyy. Toisella sormella voit silti valita sanoja.',
      'Run another finger over the words you want.':
          'Vedä toisella sormella haluamiesi sanojen yli.',
      'Appearance and library': 'Ulkoasu ja kirjasto',
      'Whole line': 'Koko rivi',
      'Pick words': 'Valitse sanat',
      'When you hold the edge': 'Kun pidät reunaa',
      'Translation': 'Käännös',
      'Gesture': 'Ele',
      'Not set up': 'Ei käyttöönotettu',
      'Off': 'Pois',
      'On': 'Päällä',
      'More': 'Lisää',
      'Account and devices': 'Tili ja laitteet',
      'Languages': 'Kielet',
      'Saved': 'Tallennettu',
      'Why screen access is needed': 'Miksi näytön käyttöoikeutta tarvitaan',
      'When you hold the left edge over a video, or the top edge by the camera in portrait, Subtitle Notes uses Accessibility access to read visible text or take a screenshot and recognise the words on your phone. It also checks which app is open, on the phone only, so the edge works only where it should.':
          'Kun pidät videon päällä vasenta reunaa tai pystyasennossa yläreunaa kameran kohdalla painettuna, Subtitle Notes käyttää esteettömyyspalvelua näkyvän tekstin lukemiseen tai kuvakaappauksen ottamiseen ja sanojen tunnistamiseen puhelimessa. Lisäksi se tarkistaa vain puhelimessa, mikä sovellus on auki, jotta reuna toimii vain siellä, missä pitää.',
      'To translate, the words you select are sent from your phone to Google Translate and to the Subtitle Notes server. Careful mode also sends the surrounding subtitle line to the server for context. On the server, other translation providers may process this text. The screenshot itself stays on your phone.':
          'Kääntämistä varten valitut sanat lähetetään puhelimestasi Google Kääntäjään ja Subtitle Notesin palvelimelle. Tarkka tila lähettää palvelimelle myös ympäröivän tekstitysrivin asiayhteydeksi. Palvelimella muut käännöspalvelut voivat käsitellä tätä tekstiä. Kuvakaappaus pysyy puhelimessasi.',
      'If you save a selection, its text, subtitle context, translation and source app name are stored in your account. You can review before saving or save automatically.':
          'Jos tallennat valinnan, sen teksti, tekstityksen asiayhteys, käännös ja lähdesovelluksen nimi tallennetaan tilillesi. Voit tarkistaa valinnan ennen tallennusta tai tallentaa automaattisesti.',
      'This screen access is not used for ads or analytics. You can decline and still use your library.':
          'Näytön käyttöoikeutta ei käytetä mainontaan tai analytiikkaan. Voit kieltäytyä ja käyttää kirjastoasi edelleen.',
      'I agree - continue': 'Hyväksyn - jatka',
      'Select subtitles over a video. See how screen access works before turning it on.':
          'Valitse tekstitystä videon päältä. Katso ennen käyttöönottoa, miten näytön käyttöoikeus toimii.',
      'Translation mode': 'Käännöstila',
      'Translation appearance': 'Käännöksen ulkoasu',
      'Card': 'Kortti',
      'Minimal': 'Pelkistetty',
      'Only the translation is shown.': 'Vain käännös näytetään.',
      'Shows the selected text, translation and saving action.':
          'Näyttää valitun tekstin, käännöksen ja tallennuksen.',
      'Careful': 'Tarkka',
      'Fast': 'Nopea',
      'Careful waits for the whole subtitle and then shows one context-aware translation.':
          'Tarkka tila odottaa koko tekstityksen ja näyttää sitten yhden asiayhteyteen perustuvan käännöksen.',
      'Fast shows one immediate translation of the selected words.':
          'Nopea tila näyttää valittujen sanojen käännöksen heti.',
      '@\$handle blocked. Their words are now hidden.':
          '@\$handle on estetty. Hänen sanansa ovat nyt piilossa.',
      'A learning space that grows with you':
          'Oppimisen tila, joka kasvaa kanssasi',
      'Accept & share': 'Hyväksy ja jaa',
      'Block @\$handle': 'Estä @\$handle',
      'Block @\$handle?': 'Estetäänkö @\$handle?',
      'Block user': 'Estä',
      'Blocked people': 'Estetyt henkilöt',
      'Choose from calendar': 'Valitse kalenterista',
      'Copy link': 'Kopioi linkki',
      'Could not open the link.': 'Linkkiä ei voitu avata.',
      'Delete “\$word”?': 'Poistetaanko ”\$word”?',
      'Hide each other’s profiles and shared words.':
          'Ette enää näe toistenne profiileja ettekä jaettuja sanoja.',
      'Keep access': 'Säilytä pääsy',
      'Link copied.': 'Linkki kopioitu.',
      'Manage blocked people': 'Hallitse estettyjä',
      'New words will be explained in \$language.':
          'Uudet sanat selitetään kielellä: \$language.',
      'Next slide': 'Seuraava dia',
      'Open link': 'Avaa linkki',
      'Previous slide': 'Edellinen dia',
      'Read again: “\$meaning”': 'Luettu uudelleen: ”\$meaning”',
      'Safety options': 'Turvallisuus',
      'Share safely': 'Jaa turvallisesti',
      'Tell us what is wrong. We review safety reports.':
          'Kerro, mikä on vialla. Käymme ilmoitukset läpi.',
      'Thanks. Your report about @\$handle was sent.':
          'Kiitos. Ilmoituksesi käyttäjästä @\$handle lähetettiin.',
      'What is happening?': 'Mitä tapahtuu?',
      'Two devices already': 'Jo kaksi laitetta',
      'A free account can be signed in on two devices at once. Disconnect the one used longest ago and continue here? Your words stay in the account. With Director’s Cut there is no limit.':
          'Ilmainen tili voi olla kirjautuneena kahdella laitteella kerrallaan. Poistetaanko pisimpään käyttämätön laite ja jatketaan tässä? Sanasi pysyvät tilillä. Director’s Cut -tilillä rajaa ei ole.',
      'Disconnect it': 'Poista se',
      'Director’s Cut: any number of devices.': 'Director’s Cut: rajaton määrä laitteita.',
      'In use: \$used of \$limit. Director’s Cut has no limit.':
          'Käytössä: \$used / \$limit. Director’s Cut -tilillä rajaa ei ole.',
      'this device': 'tämä laite',
      'A free account can be signed in on two devices at once; Director’s Cut, on any number.':
          'Ilmainen tili voi olla kirjautuneena kahdella laitteella kerrallaan, Director’s Cut rajattomalla määrällä.',
      'What language should new cards use?':
          'Millä kielellä uudet kortit selitetään?',
      'This is saved to your Google account and follows you to the browser and computer.':
          'Valinta tallennetaan tiliisi ja on käytössä myös selaimessa ja tietokoneella.',
      'Double tap on the edge rewinds by':
          'Kaksoisnapautus reunaan kelaa taaksepäin',
      'Silent pause and rewind need notification access. Subtitle Notes does not read or store your notifications.':
          'Huomaamaton tauotus ja kelaus vaativat ilmoitusten käyttöoikeuden. Subtitle Notes ei lue eikä tallenna ilmoituksiasi.',
      'Allow playback control': 'Salli toiston ohjaus',
      'Subtitle size': 'Tekstityksen koko',
      'Caption size is player-specific. In YouTube: Profile > Settings > Captions > Caption size and style. Other players may use Android caption settings; websites set their own.':
          'Tekstityksen koko määräytyy soittimen mukaan. YouTubessa: profiili > asetukset > tekstitykset > tekstityksen koko ja tyyli. Muut soittimet voivat käyttää Androidin asetuksia; verkkosivuilla on omat asetuksensa.',
      'Translate in any player': 'Käännös missä tahansa soittimessa',
      'Let it run in the background': 'Salli toiminta taustalla',
      'Your phone puts apps to sleep in the background, and then the edge stops working. Allow Subtitle Notes to keep running.':
          'Puhelin nukuttaa taustasovellukset, ja silloin reuna lakkaa toimimasta. Salli Subtitle Notesin toimia jatkuvasti.',
      'Open Settings, then Accessibility, and turn on Subtitle Notes.':
          'Avaa Asetukset → Saavutettavuus ja ota Subtitle Notes käyttöön.',
      'While a video plays in landscape, hold the left edge of the screen: the frame stops. Run another finger over the subtitle to see its translation. Let go and the video carries on.':
          'Kun video toistuu vaakatilassa, pidä näytön vasenta reunaa: kuva pysähtyy. Liu’uta toisella sormella tekstityksen yli nähdäksesi käännöksen. Päästä irti, niin video jatkuu.',
      'On. Works in YouTube, VLC, browsers and most players; not in Netflix and other apps that block screenshots.':
          'Päällä. Toimii YouTubessa, VLC:ssä, selaimissa ja useimmissa soittimissa; ei Netflixissä eikä muissa sovelluksissa, jotka estävät näyttökuvat.',
      'Width of the edge': 'Reunan leveys',
      'Narrow': 'Kapea',
      'Normal': 'Normaali',
      'Wide': 'Leveä',
      'Turn off': 'Poista käytöstä',
      'Turn on': 'Ota käyttöön',
      'Ten readings a day are free. Words still save after that - the meaning comes from the dictionary instead of a reading of the whole line.':
          'Kymmenen luentaa päivässä on ilmaista. Sanat tallentuvat senkin jälkeen - merkitys tulee silloin sanakirjasta eikä koko rivin luennosta.',
      'Level': 'Taso',
      'Free': 'Ilmainen',
      'Works until': 'Voimassa',
      'Used differently': 'Toisessa merkityksessä',
      'Open on Tatoeba': 'Avaa Tatoebassa',
      'Written by people · Tatoeba': 'Ihmisten kirjoittama · Tatoeba',
      'Looking for sentences people wrote…': 'Etsitään ihmisten kirjoittamia lauseita…',
      'In a sentence you have not seen': 'Lauseessa, jota et ole nähnyt',
      'In your scene': 'Omassa kohtauksessasi',
      'Sentences from Tatoeba, CC BY 2.0 FR. Tap one to see it there.': 'Lauseet Tatoebasta, CC BY 2.0 FR. Napauta lausetta nähdäksesi sen siellä.',
      'Welcome to Director’s Cut': 'Tervetuloa Director’s Cut -käyttäjäksi',
      'Director’s Cut is on for this whole account: the phone, the browser and the computer.': 'Director’s Cut on käytössä koko tilillä: puhelimessa, selaimessa ja tietokoneella.',
      'No daily limit on careful translations': 'Huolelliset luennat ilman päivärajaa',
      'Any number of devices at once': 'Kuinka monta laitetta tahansa yhtä aikaa',
      'The same Director’s Cut in the browser and on the computer': 'Sama Director’s Cut selaimessa ja tietokoneella',
      'Monthly': 'Kuukausittain',
      'Yearly': 'Vuosittain',
      'a month': 'kuukaudessa',
      'a year': 'vuodessa',
      'Get Director’s Cut': 'Hanki Director’s Cut',
      'Renews automatically until you cancel. Cancel any time in Google Play.': 'Uusiutuu automaattisesti, kunnes peruutat. Voit peruuttaa milloin tahansa Google Playssa.',
      'Restore purchase': 'Palauta osto',
      'Manage subscription': 'Hallinnoi tilausta',
      'The payment is being processed. Director’s Cut turns on as soon as Google confirms it.': 'Maksua käsitellään. Director’s Cut otetaan käyttöön heti, kun Google vahvistaa sen.',
      'The purchase did not go through.': 'Osto ei onnistunut.',
      'No subscription was found on this Google account.': 'Tällä Google-tilillä ei löytynyt tilausta.',
      'No daily limit. Every word gets the careful reading, however many you save in a day.':
          'Ei päivärajaa. Jokainen sana luetaan huolellisesti, montako niitä päivässä tallennatkin.',
      'You are reading on your own key, so nothing here is counted.':
          'Luet omalla avaimellasi, joten täällä ei lasketa mitään.',
      'Read today': 'Luettu tänään',
      'Your own key': 'Oma avaimesi',
      'A key of your own lifts the ceiling. It is sealed on the server the moment it arrives and is never shown again - not here, not anywhere.':
          'Oma avain poistaa katon. Se salataan palvelimella heti sen saapuessa eikä sitä näytetä enää koskaan - ei täällä eikä muualla.',
      'Use my own key': 'Käytä omaa avainta',
      'Replace the key': 'Vaihda avain',
      'Remove the key': 'Poista avain',
      'Paste the key': 'Liitä avain',
      'The key is in place.': 'Avain on paikallaan.',
      'The key is gone.': 'Avain on poistettu.',
      'As in the file': 'Kuten tiedostossa',
      'Auto': 'Automaattinen',
      'Connect your phone': 'Yhdistä puhelimesi',
      'Settings': 'Asetukset',
      'Sources': 'Lähteet',
      'System language': 'Järjestelmän kieli',
      'Not the word - what it means here': 'Ei sanaa, vaan merkitys',
      'A dictionary translates the word by itself. Here the whole sentence is read, so the word gets the meaning it has in it.':
          'Sanakirja kääntää sanan yksinään. Täällä luetaan koko lause, joten sana saa sen merkityksen, joka sillä siinä on.',
      'Saving a word is one movement': 'Sanan tallentaminen on yksi liike',
      'In the browser and on the computer: hold the key and drag across a word in the subtitles. On the phone: select any text and pick Subtitle Notes from the menu.':
          'Selaimessa ja tietokoneella: pidä näppäintä pohjassa ja vedä tekstityksen sanan yli. Puhelimessa: valitse mikä tahansa teksti ja valitse valikosta Subtitle Notes.',
      'One library on every device': 'Yksi kirjasto kaikilla laitteilla',
      'One Google sign-in. A word saved in the browser is here on the phone straight away.':
          'Yksi Google-kirjautuminen. Selaimessa tallennettu sana on heti täällä puhelimessa.',
      'Words come back until they stay':
          'Sanat palaavat, kunnes ne jäävät mieleen',
      'First after a day, then after three, then after a week. What you forget is shown more often.':
          'Ensin päivän päästä, sitten kolmen, sitten viikon. Se mikä unohtuu, näytetään useammin.',
      'days between repeats': 'päivää toistojen välillä',
      'Begin': 'Aloita',
      'How it works': 'Miten tämä toimii',
      'The four screens shown the first time, in case you went past them.':
          'Neljä ensimmäisellä kerralla näytettävää ruutua, jos ohitit ne.',
      'Show again': 'Näytä uudelleen',
      'Skip': 'Ohita',
      'Next': 'Seuraava',
      'No one wants a criminal record.': 'kukaan ei halua rikosrekisteriä',
      'No one wants a best-ever score.': 'kukaan ei halua ennätystä',
      'A dictionary': 'Sanakirja',
      'Browser': 'Selain',
      'Computer': 'Tietokone',
      'One library': 'Yksi kirjasto',
      'Save your first word': 'Tallenna ensimmäinen sanasi',
      'Move a word to Learned': 'Siirrä yksi sana Opittuihin',
      'Keep': 'Säilytä',
      'The card is removed from every device. This cannot be undone.':
          'Kortti poistuu kaikista laitteista. Tätä ei voi perua.',
      'Back to the library': 'Takaisin kirjastoon',
      'saved': 'tallennettu',
      'sources': 'lähdettä',
      'learned': 'opittu',
      'turns': 'siirtoa',
      'words revisited. The ones you knew will come back later than the ones you did not.':
          'sanaa kerrattu. Osaamasi palaavat myöhemmin kuin muut.',
      'The games are built from your own library. With %d words there is enough to play.':
          'Pelit rakentuvat omasta kirjastostasi. %d sanalla on jo mitä pelata.',
      'Collector': 'Keräilijä',
      'Channel surfer': 'Sarjojen ystävä',
      'Wide net': 'Laaja verkko',
      'Deep dive': 'Syväsukellus',
      'Phrasebook': 'Fraasisanakirja',
      'Retired': 'Eläkkeellä',
      'Save %d words in total': 'Tallenna yhteensä %d sanaa',
      'Save a word from a series': 'Tallenna sana sarjasta',
      'Take words from %d different series': 'Poimi sanoja %d eri sarjasta',
      'Catch words in %d different videos': 'Nappaa sanoja %d eri videosta',
      'Pick up words in %d episodes of one series':
          'Poimi sanoja yhden sarjan %d jaksosta',
      'Save %d expressions, not single words':
          'Tallenna %d sanontaa, ei yksittäisiä sanoja',
      'Move %d words to Learned': 'Siirrä %d sanaa Opittuihin',
      'Everything unlocked.': 'Kaikki avattu.',
      'Open a film': 'Avaa elokuva',
      'Open a film and drag across a word in the subtitle. Ctrl+Alt+S saves selected text from any other program.':
          'Avaa elokuva ja vedä tekstityksessä sanan yli. Ctrl+Alt+S tallentaa valitun tekstin mistä tahansa muusta ohjelmasta.',
      'Google refused this build': 'Google hylkäsi tämän version',
      'Keep what space read': 'Tallenna se, minkä väli lukee',
      'Deleted': 'Poistettu',
      'No connection - try again later.':
          'Ei yhteyttä - yritä myöhemmin uudelleen.',
      'No connection - the language was not changed.':
          'Ei yhteyttä - kieltä ei vaihdettu.',
      'Saved on this phone - reconnect to refresh it.':
          'Tallennettu tähän puhelimeen - yhdistä uudelleen päivittääksesi.',
      'Sound': 'Ääni',
      'Subtitles': 'Tekstitys',
      'Answer stays': 'Vastaus näkyy',
      'Arrows jump': 'Nuolet hyppäävät',
      'Space reads the line': 'Väli lukee rivin',
      'until the next one': 'seuraavaan asti',
      'on': 'kyllä',
      'off': 'ei',
      'Applies when a film is opened with Subtitle Notes.':
          'Koskee elokuvia, jotka avataan Subtitle Notesin kautta.',
      'A film without the chosen language plays with its own first track.':
          'Elokuva, jossa valittua kieltä ei ole, soi omalla ensimmäisellä raidallaan.',
      'Subtitle Notes could not reach the cloud library.':
          'Subtitle Notes ei saanut yhteyttä pilvikirjastoon.',
      'Nothing saved here yet': 'Täällä ei ole vielä mitään',
      'No matches': 'Ei osumia',
      'Select a subtitle line in VLC and it appears here.':
          'Valitse tekstitysrivi VLC:ssä, niin se ilmestyy tänne.',
      'Try a different word.': 'Kokeile toista sanaa.',
      'All words': 'Kaikki sanat',
      'Other meanings': 'Muut merkitykset',
      'words': 'sanaa',
      'Switch theme': 'Vaihda teemaa',
      'Refresh': 'Päivitä',
      'Films in VLC': 'Elokuvat VLC:ssä',
      'Disconnect': 'Katkaise yhteys',
      'Disconnect this computer?': 'Katkaistaanko tämän tietokoneen yhteys?',
      'Stay connected': 'Pysy yhdistettynä',
      'VLC will stop sending selections until you pair again. Nothing already saved is removed.':
          'VLC lakkaa lähettämästä valintoja, kunnes yhdistät uudelleen. Mitään tallennettua ei poisteta.',
      'Update': 'Päivitä',
      'Connect this computer': 'Yhdistä tämä tietokone',
      'A browser window opens for the sign-in.':
          'Kirjautumista varten avautuu selainikkuna.',
      'or': 'tai',
      'Or approve the code in the phone app':
          'Tai hyväksy koodi puhelinsovelluksessa',
      'Copy code': 'Kopioi koodi',
      'Code copied': 'Koodi kopioitu',
      'Waiting for the phone…': 'Odotetaan puhelinta…',
      'Creating a code…': 'Luodaan koodia…',
      'Waiting to be sent': 'Odottaa lähetystä',
      'Words you select in VLC land in the same library as the ones you save on your phone.':
          'VLC:ssä valitsemasi sanat päätyvät samaan kirjastoon kuin puhelimeen tallentamasi.',
      'Sync with the app': 'Synkronoi sovelluksen kanssa',
      'One account for phone, computer and browser.':
          'Yksi tili puhelimelle, tietokoneelle ja selaimelle.',
      'What does it mean here?': 'Mitä se tarkoittaa tässä?',
      'Your wording': 'Oma käännöksesi',
      'My wording': 'Oma käännös',
      'Saved. If others write the same, it becomes the default.':
          'Tallennettu. Jos muutkin kirjoittavat saman, siitä tulee oletus.',
      'Saved - enough people agree, so this is the default now.':
          'Tallennettu - tarpeeksi moni on samaa mieltä, tämä on nyt oletus.',
      '\$_correct of \${_queue.length}': '\$_correct / \${_queue.length}',
      '\$_total words revisited. The ones you knew will come back later than the ones you did not.':
          '\$_total sanat käyty uudelleen. Ne, jotka tiesit, tulevat takaisin myöhemmin kuin ne, joita et tuntenut.',
      '\$count words to revisit': '\$count sanoja, joihin voit palata',
      '\$line  _____': '\$line _____',
      '\${person.handle} added. Their words appear in your feed.':
          '\${person.handle} lisätty. Heidän sanansa näkyvät syötteessäsi.',
      '\${person.handle} removed.': '\${person.handle} poistettu.',
      '\${person.wordCount} words saved':
          '\${person.wordCount} sanat tallennettu',
      '\${stats.unlocked} unlocked': '\${stats.unlocked} lukitus avattu',
      '\${widget.profile!.friendCount} friends · \${widget.profile!.followerCount} added you':
          '\${widget.profile!.friendCount} ystävät · \${widget.profile!.followerCount} lisäsi sinut',
      '1 word saved': '1 sana tallennettu',
      '1 word to revisit': '1 sana uudelleen',
      'A card on your home screen that rotates through your saved words. Tap it to open the full explanation.':
          'Aloitusnäytölläsi oleva kortti, joka kiertää tallennettuja sanojasi. Napauta sitä avataksesi täydellisen selityksen.',
      'A line from something you watched, with one word missing. Pick the one that belongs.':
          'Lause jostakin katsomastasi, josta puuttuu yksi sana. Valitse sopiva sana.',
      'A preview opens first so you can edit the phrase and its source.':
          'Esikatselu avautuu ensin, jotta voit muokata lausetta ja sen lähdettä.',
      'Achievements': 'Saavutukset',
      'Add': 'Lisää',
      'Add to home screen': 'Lisää aloitusnäyttöön',
      'Added': 'Lisätty',
      'Again': 'Taas',
      'All \$saved saved \${saved == 1 ? ':
          'Kaikki \$saved tallennettu \${saved == 1 ?',
      'All \${stats.unlocked} levels. Keep saving what you like.':
          'Kaikki \${stats.unlocked} tasot. Jatka sen tallentamista, mistä pidät.',
      'All meanings': 'Kaikki merkitykset',
      'All of them': 'ne kaikki',
      'Allow the camera in Android settings, or go back and type the eight-character code instead.':
          'Salli kamera Android-asetuksissa tai palaa takaisin ja kirjoita sen sijaan kahdeksanmerkkinen koodi.',
      'Already signed in elsewhere? Use a code':
          'Oletko jo kirjautunut muualle? Käytä koodia',
      'Android selection': 'Android valinta',
      'Appearance': 'Ulkonäkö',
      'At least 3 characters': 'Vähintään 3 merkkiä',
      'At most 20 characters': 'Enintään 20 merkkiä',
      'Back': 'Takaisin',
      'Back to practice': 'Takaisin harjoituksiin',
      'CLOSEST ACHIEVEMENT': 'LÄHIIN SAAVUTUS',
      'Cancel': 'Peruuta',
      'Cards': 'Kortit',
      'Change nickname': 'Vaihda lempinimi',
      'Change your nickname': 'Vaihda lempinimesi',
      'Clear search': 'Tyhjennä haku',
      'Close': 'Sulje',
      'Close practice': 'Sulje harjoitus',
      'Close the scanner': 'Sulje skanneri',
      'Code \${widget.code} came from a Subtitle Notes window. It can then send words into your library.':
          'Koodi \${widget.code} tuli Subtitle Notes -ikkunasta. Se voi sitten lähettää sanoja kirjastoosi.',
      'Compact cards': 'Kompaktit kortit',
      'Computer connected': 'Tietokone kytketty',
      'Confirm the placement on your home screen.':
          'Vahvista sijainti aloitusnäytölläsi.',
      'Connect': 'Yhdistä',
      'Connect a device': 'Yhdistä laite',
      'Connect securely': 'Yhdistä turvallisesti',
      'Connect this computer?': 'Yhdistetäänkö tämä tietokone?',
      'Connected devices': 'Yhdistetyt laitteet',
      'Continue': 'Jatka',
      'Continue with Google': 'Jatka Googlella',
      'Could not add the widget.': 'Widgetiä ei voitu lisätä.',
      'Could not change the lock screen.': 'Lukitusnäyttöä ei voitu vaihtaa.',
      'Dark': 'Tumma',
      'Delete': 'Poista',
      'Delete account': 'Poista tili',
      'Delete for good': 'Poista lopullisesti',
      'Delete this word': 'Poista tämä sana',
      'Delete this word?': 'Poistetaanko tämä sana?',
      'Delete your account?': 'Poistetaanko tilisi?',
      'Delete “\${card.learningLabel}”?':
          'Poistetaanko "\${card.learningLabel}"?',
      'Deleting erases your words from the server. Signing out leaves them there.':
          'Poistaminen poistaa sanasi palvelimelta. Uloskirjautuminen jättää ne sinne.',
      'Details unavailable': 'Yksityiskohtia ei ole saatavilla',
      'Device connected to your library': 'Laite yhdistetty kirjastoosi',
      'Dismiss this hint': 'Hylkää tämä vihje',
      'Done': 'Valmis',
      'Easy': 'Helppoa',
      'Every level unlocked': 'Jokainen taso avattu',
      'Every line filled correctly.': 'Jokainen rivi täytetty oikein.',
      'Every word you stop to look up, kept in one place and translated where you found it.':
          'Jokainen sana, jonka merkitystä etsit, säilyy yhdessä paikassa ja käännetään löytökontekstissa.',
      'Everything unlocked': 'Kaikki avattu',
      'Examples': 'Esimerkkejä',
      'Fill the line': 'Täytä rivi',
      'Film, series or source': 'Elokuva, sarja tai lähde',
      'Find someone by nickname': 'Etsi joku lempinimellä',
      'Fit more words on one screen.':
          'Sovita enemmän sanoja yhdelle näytölle.',
      'Follow your phone, or choose the language Subtitle Notes uses.':
          'Käytä järjestelmän kieltä tai valitse Subtitle Notesin kieli.',
      'Found in \$_moves turns.': 'Löytyy \$_moves käännöksistä.',
      'Friends': 'Ystävät',
      'Friends find you as @\${widget.profile!.nickname}.':
          'Ystävät löytävät sinut nimellä @\${widget.profile!.nickname}.',
      'Full translation': 'Täysi käännös',
      'Google did not return an identity token.':
          'Google ei palauttanut henkilöllisyystunnusta.',
      'Google refused this build (\${error.code.name}). Use "Use a code" below instead.':
          'Google hylkäsi tämän koontiversion (\${error.code.name}). Käytä sen sijaan "Käytä koodia" alla.',
      'Google sign-in is not supported on this device.':
          'Tämä laite ei tue Google-sisäänkirjautumista.',
      'Hidden card': 'Piilotettu kortti',
      'Home-screen widget': 'Aloitusnäytön widget',
      'I know this': 'Tiedän tämän',
      'In the browser': 'selaimessa',
      'Interface': 'Käyttöliittymä',
      'Interface language': 'Käyttöliittymän kieli',
      'It is removed from every device signed in to your account.':
          'Se poistetaan jokaiselta tilillesi kirjautuneelta laitteelta.',
      'Just your words and a search box. Hides practice, friends and the achievement panel.':
          'Vain sanasi ja hakukenttä. Piilottaa harjoituksen, ystävät ja saavutuspaneelin.',
      'Keep it': 'Pidä se',
      'Keep my account': 'Pidä tilini',
      'Keep only the words, or open up practice and friends too.':
          'Pidä vain sanat tai avaa harjoitukset ja ystävät myös.',
      'Keeps the scene around each meaning.':
          'Pitää kohtauksen jokaisen merkityksen ympärillä.',
      'Key word': 'Avainsana',
      'Knew it': 'Tiesi sen',
      'Language of the cards': 'Korttien kieli',
      'Learned': 'Oppinut',
      'Letters, numbers, dots and underscores only':
          'Vain kirjaimet, numerot, pisteet ja alaviivat',
      'Library': 'Kirjasto',
      'Light': 'Kevyt',
      'Like this word': 'Tykkään tästä sanasta',
      'List': 'Luettelo',
      'Lock screen': 'Lukitusnäyttö',
      'Lock screen updated with your latest word.':
          'Lukitusnäyttö päivitetty uusimmalla sanallasi.',
      'Match the pairs': 'Yhdistä parit',
      'Needs a few more words saved from a subtitle line.':
          'Tarvitsee muutaman sanan lisää tekstitysriviltä.',
      'New words are explained in this language. Ones already saved keep the language they were written in.':
          'Uudet sanat selitetään tällä kielellä. Jo tallennetut säilyttävät kielen, jolla ne on kirjoitettu.',
      'New words will be explained in \${cardLanguages[code]}.':
          'Uudet sanat selitetään \${cardLanguages[code]}:lla.',
      'No camera access': 'Ei pääsyä kameraan',
      'No connection': 'Ei yhteyttä',
      'No connection. The account was not deleted.':
          'Ei yhteyttä. Tiliä ei poistettu.',
      'Nobody found': 'Ketää ei löytynyt',
      'Not a single wrong turn.': 'Ei ainuttakaan väärää käännettä.',
      'Not now': 'Ei nyt',
      'Nothing due right now': 'Ei juuri nyt mitään',
      'Nothing here expires. Every level is a running total of what you have already saved.':
          'Mikään tässä ei vanhene. Jokainen taso on jo tallentamasi kokonaissumma.',
      'Nothing matches': 'Mikään ei vastaa',
      'Nothing retired yet': 'Mikään ei ole vielä eläkkeellä',
      'Off keeps your library private; you can still see theirs.':
          'Pois päältä pitää kirjastosi yksityisenä; voit silti nähdä heidän.',
      'Offline': 'Offline-tilassa',
      'On Windows or in Chrome press Connect. The eight-character code expires in ten minutes and works only once.':
          'Paina Windowsissa tai Chromessa Yhdistä. Kahdeksanmerkkinen koodi vanhenee kymmenen minuutin kuluttua ja toimii vain kerran.',
      'On a computer': 'tietokoneella',
      'On this phone': 'Tässä puhelimessa',
      'One account connects your phone, computer and browser. No password to remember.':
          'Yksi tili yhdistää puhelimen, tietokoneen ja selaimen. Salasanaa ei muisteta.',
      'People are found by nickname. Ask your friend which one they picked in Subtitle Notes.':
          'Ihmiset löytyvät lempinimen perusteella. Kysy ystävältäsi, minkä lempinimen hän valitsi Subtitle Notesissa.',
      'Phone': 'Puhelin',
      'Pick a nickname': 'Valitse lempinimi',
      'Pick a nickname so friends can find you.':
          'Valitse lempinimi, jotta ystäväsi löytävät sinut.',
      'Play': 'Pelaa',
      'Play again': 'Pelaa uudelleen',
      'Point at the code on your computer':
          'Osoita tietokoneellasi olevaa koodia',
      'Practice': 'Harjoittele',
      'Practice needs the library. Try again in a moment.':
          'Harjoittelu vaatii kirjastoa. Yritä hetken kuluttua uudelleen.',
      'Pull down once you are back online.':
          'Vedä alas, kun olet taas online-tilassa.',
      'Read again: “\${fresh.primaryMeaning}”':
          'Lue uudelleen: "\${fresh.primaryMeaning}"',
      'Reading the line again…': 'Lukee rivi uudestaan...',
      'Remove like': 'Poista tykkäys',
      'Retry': 'Yritä uudelleen',
      'Return \${card.learningLabel} to the library':
          'Palauta \${card.learningLabel} kirjastoon',
      'Review': 'Tarkista',
      'Round complete': 'Kierros valmis',
      'SAVED WORD': 'TALLENNETTU SANA',
      'Same in other words': 'Sama toisin sanoen',
      'Save': 'Tallenna',
      'Save a few more words': 'Säästä vielä muutama sana',
      'Save a word first.': 'Tallenna sana ensin.',
      'Save now': 'Tallenna nyt',
      'Save selected subtitles': 'Tallenna valitut tekstitykset',
      'Save this selection': 'Tallenna tämä valinta',
      'Saved and translated instantly, without an extra tap.':
          'Tallennetaan ja käännetään välittömästi ilman ylimääräistä napautusta.',
      'Saving to your library': 'Tallennetaan kirjastoosi',
      'Scan the QR code instead': 'Skannaa sen sijaan QR-koodi',
      'Scene context': 'Kohtauksen konteksti',
      'Search a nickname above to add someone. Words you both save show up here, and you can like them.':
          'Hae yllä olevaa lempinimeä lisätäksesi henkilön. Molempien tallentamasi sanat näkyvät täällä, ja voit pitää niistä.',
      'Search your words': 'Etsi sanojasi',
      'Select text anywhere, then pick Subtitle Notes from the menu.':
          'Valitse teksti missä tahansa ja valitse sitten valikosta Subtitle Notes.',
      'Select text in any app, tap Share, then Subtitle Notes.':
          'Valitse teksti missä tahansa sovelluksessa, napauta Jaa ja sitten Subtitle Notes.',
      'Selected subtitle': 'Valittu tekstitys',
      'Selected text': 'Valittu teksti',
      'Show my words to friends': 'Näytä sanani ystäville',
      'Show the meaning': 'Näytä merkitys',
      'Show the original line': 'Näytä alkuperäinen rivi',
      'Sign out': 'Kirjaudu ulos',
      'Sign out on this phone': 'Kirjaudu ulos tästä puhelimesta',
      'Sign out on this phone?': 'Kirjaudu ulos tästä puhelimesta?',
      'Sign-in cancelled.': 'Kirjautuminen peruttu.',
      'Sign-in failed: \$error': 'Kirjautuminen epäonnistui: \$error',
      'Signed in': 'Kirjautunut sisään',
      'Simple interface': 'Yksinkertainen käyttöliittymä',
      'Start': 'Aloita',
      'Stay signed in': 'Pysy kirjautuneena',
      'Subtitle Notes': 'Subtitle Notes',
      'Subtitle\nNotes': 'Subtitle\nNotes',
      'Subtitles in VLC and text in PDFs, through the Windows program.':
          'Tekstitykset VLC-muodossa ja teksti PDF-tiedostoina Windows-ohjelman kautta.',
      'Swipe a card right when a word feels familiar. It moves here and stops crowding your library.':
          'Pyyhkäise korttia oikealle, kun sana tuntuu tutulta. Se siirtyy tänne ja lakkaa täyttämästä kirjastoasi.',
      'Switch to grid layout': 'Vaihda ruudukkoasetteluun',
      'Switch to list layout': 'Vaihda luetteloasetteluun',
      'That is all of them': 'Siinä ne kaikki',
      'The code expired. Ask for a new one.':
          'Koodi on vanhentunut. Pyydä uusi.',
      'The computer and the browser are connected from You → Connected devices.':
          'Tietokone ja selain yhdistetään kohdasta Sinä → Yhdistetyt laitteet.',
      'The computer and the browser can sign in with the same Google account themselves. Approving a code here is the other way in: scan or type the eight characters they show.':
          'Tietokone ja selain voivat kirjautua sisään samalla Google-tilillä. Koodin hyväksyminen tässä on toinen tapa: skannaa tai kirjoita niissä näkyvät kahdeksan merkkiä.',
      'The extension makes web subtitles clickable and saves anything you highlight.':
          'Laajennus tekee verkkotekstityksistä napsautettavat ja tallentaa kaiken korostamasi.',
      'The games are built from your own library. With \$_minimumPairs words there is enough to play.':
          'Pelit on rakennettu omasta kirjastostasi. \$_minimumPairs-sanoilla pelaamista riittää.',
      'The ones you missed are still in your library.':
          'Ne, jotka jäit paitsi, ovat edelleen kirjastossasi.',
      'The word is saved. Its examples need a connection.':
          'Sana on pelastettu. Sen esimerkit tarvitsevat yhteyden.',
      'This is how friends find you. Your e-mail is never shown to anyone.':
          'Näin ystävät löytävät sinut. Sähköpostiasi ei koskaan näytetä kenellekään.',
      'This removes it from every device signed in to your account. To retire a word you already know, swipe right instead.':
          'Tämä poistaa sen kaikilta tilillesi kirjautuneilta laitteilta. Jos haluat poistaa jo tuntemasi sanan, pyyhkäise oikealle.',
      'Translate and save': 'Käännä ja tallenna',
      'Try again': 'Yritä uudelleen',
      'Try part of the word, its meaning, or the name of what you were watching.':
          'Kokeile osaa sanasta, sen merkitystä tai katsomasi kohteen nimeä.',
      'Turn over two cards and keep them if the word matches its meaning.':
          'Käännä kaksi korttia ja pidä ne, jos sana vastaa sen merkitystä.',
      'Turn your latest saved word into a wallpaper. The image is drawn on the phone; nothing is uploaded.':
          'Muuta viimeisin tallennettu sana taustakuvaksi. Kuva on piirretty puhelimeen; mitään ei ole ladattu.',
      'Two minutes now beats reading the list again.':
          'Nyt kaksi minuuttia ohittaa luettelon lukemisen uudelleen.',
      'Type the code from your computer': 'Kirjoita koodi tietokoneeltasi',
      'Type the code instead': 'Kirjoita koodi sen sijaan',
      'Type this code on a device that is already signed in: Settings → Connected devices.':
          'Kirjoita tämä koodi laitteeseen, joka on jo kirjautunut sisään: Asetukset → Yhdistetyt laitteet.',
      'Use latest word': 'Käytä viimeisintä sanaa',
      'Useful expression': 'Hyödyllinen ilmaisu',
      'Waiting for confirmation…': 'Vahvistusta odotellessa…',
      'When you share text': 'Kun jaat tekstiä',
      'Where it comes from': 'Mistä se tulee',
      'Words come back a day after you save them, then less and less often as you get them right.':
          'Sanat tulevat takaisin päivä sen jälkeen, kun olet tallentanut ne, sitten yhä harvemmin, kun saat ne oikein.',
      'Words land here from anywhere you are signed in with the same Google account.':
          'Sanat saapuvat tänne mistä tahansa, kun olet kirjautunut sisään samalla Google-tilillä.',
      'Words you select in VLC now land in this library.':
          'VLC:ssä valitsemasi sanat päätyvät nyt tähän kirjastoon.',
      'Wrong translation?': 'Väärä käännös?',
      'You': 'sinä',
      'Your account, and anything saved under it, is erased from the server for good. This cannot be undone.':
          'Tilisi ja kaikki sen alle tallennetut tiedot poistetaan palvelimelta lopullisesti. Tätä ei voi kumota.',
      'Your feed is empty': 'Syötteesi on tyhjä',
      'Your launcher cannot add it directly. Long-press the home screen, choose Widgets, then Subtitle Notes.':
          'Käynnistysohjelmasi ei voi lisätä sitä suoraan. Paina aloitusnäyttöä pitkään, valitse Widgetit ja sitten Subtitle Notes.',
      'Your library is safe in the cloud. Pull down or try again once you are back online.':
          'Kirjastosi on turvassa pilvessä. Vedä alas tai yritä uudelleen, kun olet taas online-tilassa.',
      'Your library starts empty': 'Kirjastosi alkaa tyhjä',
      'Your words stay in the cloud. Signing back in restores them.':
          'Sanasi pysyvät pilvessä. Kirjautuminen takaisin sisään palauttaa ne.',
      'about to': 'aikeissa',
      'afraid to': 'pelkää',
      'asking about': 'kyselee',
      'asking for': 'pyytää',
      'backing off': 'perääntymässä',
      'busy with': 'kiireinen kanssa',
      'calling off': 'soittaa pois',
      'catching up': 'saada kiinni',
      'certain about': 'varma siitä',
      'counting on': 'laskemalla',
      'dealing with': 'tekemisissä',
      'done with': 'tehty kanssa',
      'eager to': 'innokas',
      'ending up': 'päätyä',
      'figuring out': 'selvittää',
      'finding out': 'ottaa selvää',
      'fine with': 'hyvin kanssa',
      'free to': 'ilmaiseksi',
      'giving in': 'antaa periksi',
      'giving up': 'luovuttaa',
      'going on': 'menossa',
      'happy with': 'tyytyväinen',
      'hiding from': 'piiloutumassa',
      'holding on': 'pitäen kiinni',
      'holding up': 'pitää pystyssä',
      'hoping for': 'toivoen',
      'in library': 'kirjastossa',
      'insisting on': 'vaatimalla',
      'joining in': 'liittyä mukaan',
      'joking about': 'vitsailemalla',
      'keeping from': 'pitäen pois',
      'looking for': 'etsimässä',
      'making up': 'keksiminen',
      'moving on': 'eteenpäin',
      'pointing out': 'huomauttaa',
      'putting off': 'lykkääminen',
      'quick to': 'nopeasti',
      'ready for': 'valmiina',
      'ready to': 'valmiina',
      'running from': 'juoksemassa',
      'running out': 'loppumassa',
      'showing off': 'näyttäytymässä',
      'showing up': 'ilmestymässä',
      'sorry for': 'anteeksi',
      'sorting out': 'selvittämässä',
      'stepping in': 'astumassa sisään',
      'stuck with': 'jumissa kanssa',
      'suffering from': 'kärsii',
      'sure to': 'varmasti',
      'taking in': 'ottaa sisään',
      'taking off': 'nousussa',
      'talking about': 'puhutaan',
      'thinking about': 'miettien',
      'waiting for': 'odottaa',
      'willing to': 'halukas',
      'working out': 'treenata',
      'worried about': 'huolissaan',
      '}, your likes and your friends are erased from the server for good. This cannot be undone.':
          '}, tykkäyksesi ja ystäväsi poistetaan palvelimelta lopullisesti. Tätä ei voi kumota.',
      '“\${card.learningLabel}” deleted': '"\${card.learningLabel}" poistettu',
      '“\${card.learningLabel}” is back in your library':
          '"\${card.learningLabel}" on palannut kirjastoosi',
      '“\${card.learningLabel}” marked as learned':
          '"\${card.learningLabel}" merkitty opituksi',
    },
    'fr': {
      'Why it means this here': 'Pourquoi ce sens ici',
      'Ask me next time': 'Demander la prochaine fois',
      'Ask before deleting': 'Demander avant de supprimer',
      'When off, swiping a card left deletes it straight away.':
          'Désactivé, glisser une carte vers la gauche la supprime aussitôt.',
      'In portrait, hold the middle of the top edge by the camera to translate text in any app. You can turn this off in Settings.':
          'En portrait, maintenez le milieu du bord supérieur, près de la caméra, pour traduire du texte dans n’importe quelle appli. Vous pouvez le désactiver dans les réglages.',
      'To pause some players without their buttons showing, Subtitle Notes may tap the paused video once - the tap you would make yourself. It does not tap anything else.':
          'Pour mettre certains lecteurs en pause sans afficher leurs commandes, Subtitle Notes peut toucher une fois la vidéo en pause, comme vous le feriez. Il ne touche rien d’autre.',
      'Upright, the middle of the top edge by the camera works the same - in any app.':
          'En portrait, le milieu du bord supérieur, près de la caméra, fonctionne de la même façon, dans toute appli.',
      'Top of the screen, in any app': 'En haut de l’écran, dans toute appli',
      'Hold the middle of the top edge, by the camera, and pick words in any app held upright. TikTok and YouTube pause by themselves; elsewhere, pause first.':
          'Maintenez le milieu du bord supérieur, près de la caméra, et choisissez des mots dans n’importe quelle appli en mode portrait. TikTok et YouTube se mettent en pause d’eux-mêmes ; ailleurs, mettez en pause d’abord.',
      'The whole subtitle line is translated as soon as the picture stops. You can still pick words with a second finger.':
          'Toute la ligne de sous-titre est traduite dès que l’image se fige. Vous pouvez toujours choisir des mots avec un second doigt.',
      'Run another finger over the words you want.':
          'Glissez un autre doigt sur les mots voulus.',
      'Appearance and library': 'Apparence et bibliothèque',
      'Whole line': 'Ligne entière',
      'Pick words': 'Choisir des mots',
      'When you hold the edge': 'Quand vous maintenez le bord',
      'Translation': 'Traduction',
      'Gesture': 'Geste',
      'Not set up': 'Non configuré',
      'Off': 'Désactivé',
      'On': 'Activé',
      'More': 'Plus',
      'Account and devices': 'Compte et appareils',
      'Languages': 'Langues',
      'Saved': 'Enregistré',
      'Why screen access is needed': 'Pourquoi accéder à l’écran',
      'When you hold the left edge over a video, or the top edge by the camera in portrait, Subtitle Notes uses Accessibility access to read visible text or take a screenshot and recognise the words on your phone. It also checks which app is open, on the phone only, so the edge works only where it should.':
          'Quand vous maintenez le bord gauche sur une vidéo, ou en portrait le bord supérieur près de la caméra, Subtitle Notes utilise le service d’accessibilité pour lire le texte visible ou faire une capture d’écran et reconnaître les mots sur votre téléphone. Il vérifie aussi quelle application est ouverte, uniquement sur le téléphone, pour que le bord ne fonctionne que là où il doit.',
      'To translate, the words you select are sent from your phone to Google Translate and to the Subtitle Notes server. Careful mode also sends the surrounding subtitle line to the server for context. On the server, other translation providers may process this text. The screenshot itself stays on your phone.':
          'Pour traduire, les mots sélectionnés sont envoyés depuis votre téléphone à Google Traduction et au serveur Subtitle Notes. Le mode précis envoie aussi au serveur la ligne de sous-titre autour comme contexte. Sur le serveur, d’autres fournisseurs de traduction peuvent traiter ce texte. La capture d’écran reste sur votre téléphone.',
      'If you save a selection, its text, subtitle context, translation and source app name are stored in your account. You can review before saving or save automatically.':
          'Si vous enregistrez une sélection, son texte, le contexte du sous-titre, la traduction et le nom de l’application source sont stockés dans votre compte. Vous pouvez vérifier avant d’enregistrer ou enregistrer automatiquement.',
      'This screen access is not used for ads or analytics. You can decline and still use your library.':
          'Cet accès à l’écran n’est utilisé ni pour la publicité ni pour l’analyse. Vous pouvez refuser et continuer à utiliser votre bibliothèque.',
      'I agree - continue': 'J’accepte - continuer',
      'Select subtitles over a video. See how screen access works before turning it on.':
          'Sélectionnez des sous-titres sur une vidéo. Voyez comment fonctionne l’accès à l’écran avant de l’activer.',
      'Translation mode': 'Mode de traduction',
      'Translation appearance': 'Apparence de la traduction',
      'Card': 'Carte',
      'Minimal': 'Minimal',
      'Only the translation is shown.': 'Seule la traduction est affichée.',
      'Shows the selected text, translation and saving action.':
          'Affiche le texte sélectionné, la traduction et l’action d’enregistrer.',
      'Careful': 'Précis',
      'Fast': 'Rapide',
      'Careful waits for the whole subtitle and then shows one context-aware translation.':
          'Le mode précis attend le sous-titre entier puis affiche une seule traduction tenant compte du contexte.',
      'Fast shows one immediate translation of the selected words.':
          'Le mode rapide affiche immédiatement une traduction des mots sélectionnés.',
      '@\$handle blocked. Their words are now hidden.':
          '@\$handle est bloqué. Ses mots sont désormais masqués.',
      'A learning space that grows with you':
          'Un espace d’apprentissage qui grandit avec vous',
      'Accept & share': 'Accepter et partager',
      'Block @\$handle': 'Bloquer @\$handle',
      'Block @\$handle?': 'Bloquer @\$handle ?',
      'Block user': 'Bloquer',
      'Blocked people': 'Personnes bloquées',
      'Choose from calendar': 'Choisir dans le calendrier',
      'Copy link': 'Copier le lien',
      'Could not open the link.': 'Impossible d’ouvrir le lien.',
      'Delete “\$word”?': 'Supprimer « \$word » ?',
      'Hide each other’s profiles and shared words.':
          'Vous ne verrez plus vos profils ni vos mots partagés.',
      'Keep access': 'Garder l’accès',
      'Link copied.': 'Lien copié.',
      'Manage blocked people': 'Gérer les personnes bloquées',
      'New words will be explained in \$language.':
          'Les nouveaux mots seront expliqués en : \$language.',
      'Next slide': 'Diapositive suivante',
      'Open link': 'Ouvrir le lien',
      'Previous slide': 'Diapositive précédente',
      'Read again: “\$meaning”': 'Relu : « \$meaning »',
      'Safety options': 'Sécurité',
      'Share safely': 'Partager en sécurité',
      'Tell us what is wrong. We review safety reports.':
          'Dites-nous ce qui ne va pas. Nous examinons les signalements.',
      'Thanks. Your report about @\$handle was sent.':
          'Merci. Votre signalement concernant @\$handle a été envoyé.',
      'What is happening?': 'Que se passe-t-il ?',
      'Two devices already': 'Déjà deux appareils',
      'A free account can be signed in on two devices at once. Disconnect the one used longest ago and continue here? Your words stay in the account. With Director’s Cut there is no limit.':
          'Un compte gratuit peut être connecté sur deux appareils à la fois. Déconnecter celui utilisé il y a le plus longtemps et continuer ici ? Vos mots restent dans le compte. Avec Director’s Cut, aucune limite.',
      'Disconnect it': 'Le déconnecter',
      'Director’s Cut: any number of devices.':
          'Director’s Cut : autant d’appareils que vous voulez.',
      'In use: \$used of \$limit. Director’s Cut has no limit.':
          'Utilisés : \$used sur \$limit. Director’s Cut n’a pas de limite.',
      'this device': 'cet appareil',
      'A free account can be signed in on two devices at once; Director’s Cut, on any number.':
          'Un compte gratuit peut être connecté sur deux appareils à la fois ; Director’s Cut, sur autant que vous voulez.',
      'What language should new cards use?':
          'Dans quelle langue expliquer les nouvelles cartes ?',
      'This is saved to your Google account and follows you to the browser and computer.':
          'Ce choix est enregistré dans votre compte et vous suit dans le navigateur et sur l’ordinateur.',
      'Double tap on the edge rewinds by':
          'Un double appui sur le bord recule de',
      'Silent pause and rewind need notification access. Subtitle Notes does not read or store your notifications.':
          'La pause discrète et le retour en arrière nécessitent l’accès aux notifications. Subtitle Notes ne lit ni ne conserve vos notifications.',
      'Allow playback control': 'Autoriser le contrôle de la lecture',
      'Subtitle size': 'Taille des sous-titres',
      'Caption size is player-specific. In YouTube: Profile > Settings > Captions > Caption size and style. Other players may use Android caption settings; websites set their own.':
          'La taille dépend du lecteur. Dans YouTube : Profil > Paramètres > Sous-titres > Taille et style des sous-titres. Les autres lecteurs peuvent utiliser les réglages Android ; les sites ont les leurs.',
      'Translate in any player': 'Traduire dans n’importe quel lecteur',
      'Let it run in the background': 'Laisser fonctionner en arrière-plan',
      'Your phone puts apps to sleep in the background, and then the edge stops working. Allow Subtitle Notes to keep running.':
          'Votre téléphone endort les applis en arrière-plan, et le bord cesse alors de fonctionner. Autorisez Subtitle Notes à rester actif.',
      'Open Settings, then Accessibility, and turn on Subtitle Notes.':
          'Ouvrez Paramètres → Accessibilité et activez Subtitle Notes.',
      'While a video plays in landscape, hold the left edge of the screen: the frame stops. Run another finger over the subtitle to see its translation. Let go and the video carries on.':
          'Pendant qu’une vidéo est lue à l’horizontale, maintenez le bord gauche de l’écran : l’image se fige. Passez un autre doigt sur le sous-titre pour voir sa traduction. Relâchez et la vidéo reprend.',
      'On. Works in YouTube, VLC, browsers and most players; not in Netflix and other apps that block screenshots.':
          'Activé. Fonctionne dans YouTube, VLC, les navigateurs et la plupart des lecteurs ; pas dans Netflix ni les autres applis qui bloquent les captures d’écran.',
      'Width of the edge': 'Largeur du bord',
      'Narrow': 'Étroit',
      'Normal': 'Normal',
      'Wide': 'Large',
      'Turn off': 'Désactiver',
      'Turn on': 'Activer',
      'Level': 'Niveau',
      'Free': 'Gratuit',
      'Works until': 'Valable jusqu\'au',
      'Used differently': 'Dans un autre sens',
      'Open on Tatoeba': 'Ouvrir sur Tatoeba',
      'Written by people · Tatoeba': 'Écrite par des personnes · Tatoeba',
      'Looking for sentences people wrote…': 'Recherche de phrases écrites par des personnes…',
      'In a sentence you have not seen': 'Dans une phrase que vous n’avez jamais vue',
      'In your scene': 'Dans votre scène',
      'Sentences from Tatoeba, CC BY 2.0 FR. Tap one to see it there.': 'Phrases de Tatoeba, CC BY 2.0 FR. Touchez-en une pour la voir là-bas.',
      'Welcome to Director’s Cut': 'Bienvenue dans Director’s Cut',
      'Director’s Cut is on for this whole account: the phone, the browser and the computer.': 'Director’s Cut est actif sur tout le compte : le téléphone, le navigateur et l’ordinateur.',
      'No daily limit on careful translations': 'Lectures attentives sans limite quotidienne',
      'Any number of devices at once': 'Autant d’appareils que vous voulez en même temps',
      'The same Director’s Cut in the browser and on the computer': 'Le même Director’s Cut dans le navigateur et sur l’ordinateur',
      'Monthly': 'Mensuel',
      'Yearly': 'Annuel',
      'a month': 'par mois',
      'a year': 'par an',
      'Get Director’s Cut': 'Passer au Director’s Cut',
      'Renews automatically until you cancel. Cancel any time in Google Play.': 'Renouvellement automatique jusqu’à résiliation. Résiliez à tout moment dans Google Play.',
      'Restore purchase': 'Restaurer l’achat',
      'Manage subscription': 'Gérer l’abonnement',
      'The payment is being processed. Director’s Cut turns on as soon as Google confirms it.': 'Le paiement est en cours de traitement. Director’s Cut s’activera dès que Google l’aura confirmé.',
      'The purchase did not go through.': 'L’achat n’a pas abouti.',
      'No subscription was found on this Google account.': 'Aucun abonnement n’a été trouvé sur ce compte Google.',
      'No daily limit. Every word gets the careful reading, however many you save in a day.':
          'Aucune limite quotidienne. Chaque mot reçoit la lecture attentive, quel qu\'en soit le nombre dans la journée.',
      'You are reading on your own key, so nothing here is counted.':
          'Vous lisez avec votre propre clé, rien n\'est compté ici.',
      'Ten readings a day are free. Words still save after that - the meaning comes from the dictionary instead of a reading of the whole line.':
          'Dix lectures par jour sont gratuites. Les mots continuent d\'être enregistrés ensuite - le sens vient alors du dictionnaire plutôt que d\'une lecture de toute la ligne.',
      'Read today': 'Lu aujourd\'hui',
      'Your own key': 'Votre propre clé',
      'A key of your own lifts the ceiling. It is sealed on the server the moment it arrives and is never shown again - not here, not anywhere.':
          'Une clé à vous lève le plafond. Elle est chiffrée sur le serveur dès son arrivée et n\'est plus jamais affichée - ni ici, ni ailleurs.',
      'Use my own key': 'Utiliser ma propre clé',
      'Replace the key': 'Remplacer la clé',
      'Remove the key': 'Retirer la clé',
      'Paste the key': 'Collez la clé',
      'The key is in place.': 'La clé est en place.',
      'The key is gone.': 'La clé est retirée.',
      'Connect your phone': 'Connectez votre téléphone',
      'Settings': 'Paramètres',
      'Sources': 'Sources',
      'System language': 'Langue du système',
      'Not the word - what it means here': 'Pas le mot, mais le sens',
      'A dictionary translates the word by itself. Here the whole sentence is read, so the word gets the meaning it has in it.':
          'Un dictionnaire traduit le mot tout seul. Ici toute la phrase est lue, et le mot reçoit le sens qu\'il a dedans.',
      'Saving a word is one movement': 'Garder un mot tient en un geste',
      'In the browser and on the computer: hold the key and drag across a word in the subtitles. On the phone: select any text and pick Subtitle Notes from the menu.':
          'Dans le navigateur et sur l\'ordinateur : maintenez la touche et glissez sur un mot du sous-titre. Sur le téléphone : sélectionnez un texte et choisissez Subtitle Notes dans le menu.',
      'One library on every device': 'Une bibliothèque sur tous les appareils',
      'One Google sign-in. A word saved in the browser is here on the phone straight away.':
          'Une connexion Google. Un mot gardé dans le navigateur est aussitôt ici, sur le téléphone.',
      'Words come back until they stay':
          'Les mots reviennent jusqu\'à ce qu\'ils restent',
      'First after a day, then after three, then after a week. What you forget is shown more often.':
          'D\'abord après un jour, puis trois, puis une semaine. Ce que vous oubliez revient plus souvent.',
      'days between repeats': 'jours entre deux révisions',
      'Begin': 'Commencer',
      'How it works': 'Comment ça marche',
      'The four screens shown the first time, in case you went past them.':
          'Les quatre écrans du premier lancement, au cas où vous les auriez passés.',
      'Show again': 'Revoir',
      'Skip': 'Passer',
      'Next': 'Suivant',
      'No one wants a criminal record.':
          'personne ne veut de casier judiciaire',
      'No one wants a best-ever score.': 'personne ne veut un record',
      'A dictionary': 'Un dictionnaire',
      'Browser': 'Navigateur',
      'Computer': 'Ordinateur',
      'One library': 'Une bibliothèque',
      'Save your first word': 'Enregistrer votre premier mot',
      'Move a word to Learned': 'Déplacer un mot vers Appris',
      'Keep': 'Garder',
      'The card is removed from every device. This cannot be undone.':
          'La fiche disparaît de tous les appareils. C’est irréversible.',
      'Back to the library': 'De retour dans la bibliothèque',
      'saved': 'enregistrés',
      'sources': 'sources',
      'learned': 'apprises',
      'turns': 'coups',
      'words revisited. The ones you knew will come back later than the ones you did not.':
          'mots revus. Ceux que vous saviez reviendront plus tard que les autres.',
      'The games are built from your own library. With %d words there is enough to play.':
          'Les jeux sont faits de votre propre bibliothèque. Avec %d mots il y a de quoi jouer.',
      'Collector': 'Collectionneur',
      'Channel surfer': 'Zappeur',
      'Wide net': 'Large filet',
      'Deep dive': 'Plongée',
      'Phrasebook': 'Guide de conversation',
      'Retired': 'À la retraite',
      'Save %d words in total': 'Enregistrer %d mots en tout',
      'Save a word from a series': 'Enregistrer un mot d’une série',
      'Take words from %d different series':
          'Prendre des mots dans %d séries différentes',
      'Catch words in %d different videos':
          'Attraper des mots dans %d vidéos différentes',
      'Pick up words in %d episodes of one series':
          'Relever des mots dans %d épisodes d’une même série',
      'Save %d expressions, not single words':
          'Enregistrer %d expressions, pas des mots isolés',
      'Move %d words to Learned': 'Déplacer %d mots vers Appris',
      'Everything unlocked.': 'Tout est débloqué.',
      'Open a film': 'Ouvrir un film',
      'Open a film and drag across a word in the subtitle. Ctrl+Alt+S saves selected text from any other program.':
          'Ouvrez un film et glissez sur un mot du sous-titre. Ctrl+Alt+S enregistre le texte sélectionné dans n’importe quel autre programme.',
      'Google refused this build': 'Google a refusé cette version',
      'Keep what space read': 'Garder ce que la barre d’espace lit',
      'Deleted': 'Supprimé',
      'Interface': 'Interface',
      'No connection - try again later.':
          'Pas de connexion - réessayez plus tard.',
      'No connection - the language was not changed.':
          'Pas de connexion - la langue n’a pas été changée.',
      'Saved on this phone - reconnect to refresh it.':
          'Enregistré sur ce téléphone - reconnectez-vous pour l’actualiser.',
      'Subtitles': 'Sous-titres',
      'Subtitle Notes could not reach the cloud library.':
          'Subtitle Notes n’a pas pu joindre la bibliothèque en ligne.',
      'Nothing saved here yet': 'Rien d’enregistré ici pour l’instant',
      'No matches': 'Aucun résultat',
      'Select a subtitle line in VLC and it appears here.':
          'Sélectionnez une ligne de sous-titres dans VLC et elle apparaîtra ici.',
      'Try a different word.': 'Essayez un autre mot.',
      'All words': 'Tous les mots',
      'Other meanings': 'Autres sens',
      'words': 'mots',
      'Switch theme': 'Changer de thème',
      'Refresh': 'Actualiser',
      'Disconnect': 'Déconnecter',
      'Disconnect this computer?': 'Déconnecter cet ordinateur ?',
      'Stay connected': 'Rester connecté',
      'VLC will stop sending selections until you pair again. Nothing already saved is removed.':
          'VLC cessera d’envoyer les sélections jusqu’à la prochaine connexion. Rien de ce qui est enregistré n’est supprimé.',
      'Update': 'Mettre à jour',
      'Connect this computer': 'Connecter cet ordinateur',
      'A browser window opens for the sign-in.':
          'Une fenêtre du navigateur s’ouvrira pour la connexion.',
      'or': 'ou',
      'Or approve the code in the phone app':
          'Ou validez le code dans l’application du téléphone',
      'Copy code': 'Copier le code',
      'Code copied': 'Code copié',
      'Waiting for the phone…': 'En attente du téléphone…',
      'Creating a code…': 'Création du code…',
      'Waiting to be sent': 'En attente d’envoi',
      'Words you select in VLC land in the same library as the ones you save on your phone.':
          'Les mots que vous sélectionnez dans VLC rejoignent la même bibliothèque que ceux enregistrés sur le téléphone.',
      'Films in VLC': 'Films dans VLC',
      'Applies when a film is opened with Subtitle Notes.':
          'S’applique quand un film est ouvert avec Subtitle Notes.',
      'Sound': 'Son',
      'Answer stays': 'La réponse reste',
      'Arrows jump': 'Les flèches sautent',
      'Space reads the line': 'Espace lit la réplique',
      'until the next one': 'jusqu’à la suivante',
      'As in the file': 'Comme dans le fichier',
      'on': 'oui',
      'off': 'non',
      'A film without the chosen language plays with its own first track.':
          'Un film sans la langue choisie utilise sa première piste.',
      'Sync with the app': 'Synchroniser avec l’application',
      'One account for phone, computer and browser.':
          'Un compte pour le téléphone, l’ordinateur et le navigateur.',
      'What does it mean here?': 'Que veut dire ceci ici ?',
      'Your wording': 'Votre version',
      'My wording': 'Ma version',
      'Saved. If others write the same, it becomes the default.':
          'Enregistré. Si d’autres écrivent la même chose, cela deviendra la version par défaut.',
      'Saved - enough people agree, so this is the default now.':
          'Enregistré - assez de personnes sont d’accord, c’est désormais la version par défaut.',
      '\$_correct of \${_queue.length}': '\$_correct sur \${_queue.length}',
      '\$_total words revisited. The ones you knew will come back later than the ones you did not.':
          '\$_total mots revisités. Ceux que vous avez connus reviendront plus tard que ceux que vous n’avez pas connus.',
      '\$count words to revisit': '\$count mots à revisiter',
      '\$line  _____': '\$line _____',
      '\${person.handle} added. Their words appear in your feed.':
          '\${person.handle} ajouté. Leurs mots apparaissent dans votre flux.',
      '\${person.handle} removed.': '\${person.handle} supprimé.',
      '\${person.wordCount} words saved':
          '\${person.wordCount} mots enregistrés',
      '\${stats.unlocked} unlocked': '\${stats.unlocked} débloqué',
      '\${widget.profile!.friendCount} friends · \${widget.profile!.followerCount} added you':
          '\${widget.profile!.friendCount} amis · \${widget.profile!.followerCount} vous a ajouté',
      '1 word saved': '1 mot enregistré',
      '1 word to revisit': '1 mot à revisiter',
      'A card on your home screen that rotates through your saved words. Tap it to open the full explanation.':
          'Une carte sur votre écran d\'accueil qui tourne à travers vos mots enregistrés. Appuyez dessus pour ouvrir l\'explication complète.',
      'A line from something you watched, with one word missing. Pick the one that belongs.':
          'Une phrase de ce que vous avez regardé, avec un mot manquant. Choisissez le mot qui convient.',
      'A preview opens first so you can edit the phrase and its source.':
          'Un aperçu s\'ouvre d\'abord afin que vous puissiez modifier la phrase et sa source.',
      'Achievements': 'Réalisations',
      'Add': 'Ajouter',
      'Add to home screen': 'Ajouter à l\'écran d\'accueil',
      'Added': 'Ajouté',
      'Again': 'À revoir',
      'All \$saved saved \${saved == 1 ? ':
          'Tous les \$saved ont économisé \${saved == 1 ?',
      'All \${stats.unlocked} levels. Keep saving what you like.':
          'Tous les niveaux \${stats.unlocked}. Continuez à sauvegarder ce que vous aimez.',
      'All meanings': 'Toutes les significations',
      'All of them': 'Tous',
      'Allow the camera in Android settings, or go back and type the eight-character code instead.':
          'Autorisez l\'appareil photo dans les paramètres Android ou revenez en arrière et saisissez le code à huit caractères à la place.',
      'Already signed in elsewhere? Use a code':
          'Déjà connecté ailleurs ? Utiliser un code',
      'Android selection': 'Sélection Android',
      'Appearance': 'Apparence',
      'At least 3 characters': 'Au moins 3 caractères',
      'At most 20 characters': 'Au maximum 20 caractères',
      'Auto': 'Automatique',
      'Back': 'Retour',
      'Back to practice': 'Retour à la pratique',
      'CLOSEST ACHIEVEMENT': 'RÉALISATION LA PLUS PROCHE',
      'Cancel': 'Annuler',
      'Cards': 'Cartes',
      'Change nickname': 'Changer de pseudo',
      'Change your nickname': 'Change ton pseudo',
      'Clear search': 'Effacer la recherche',
      'Close': 'Fermer',
      'Close practice': 'Fermer l\'exercice',
      'Close the scanner': 'Fermez le scanner',
      'Code \${widget.code} came from a Subtitle Notes window. It can then send words into your library.':
          'Le code \${widget.code} vient d\'une fenêtre Subtitle Notes. Il permet ensuite d\'envoyer des mots dans votre bibliothèque.',
      'Compact cards': 'Cartes compactes',
      'Computer connected': 'Ordinateur connecté',
      'Confirm the placement on your home screen.':
          'Confirmez l\'emplacement sur votre écran d\'accueil.',
      'Connect': 'Se connecter',
      'Connect a device': 'Connecter un appareil',
      'Connect securely': 'Connectez-vous en toute sécurité',
      'Connect this computer?': 'Connecter cet ordinateur ?',
      'Connected devices': 'Appareils connectés',
      'Continue': 'Continuer',
      'Continue with Google': 'Continuer avec Google',
      'Could not add the widget.': 'Impossible d\'ajouter le widget.',
      'Could not change the lock screen.':
          'Impossible de modifier l\'écran de verrouillage.',
      'Dark': 'Sombre',
      'Delete': 'Supprimer',
      'Delete account': 'Supprimer le compte',
      'Delete for good': 'Supprimer définitivement',
      'Delete this word': 'Supprimer ce mot',
      'Delete this word?': 'Supprimer ce mot ?',
      'Delete your account?': 'Supprimer votre compte ?',
      'Delete “\${card.learningLabel}”?':
          'Supprimer « \${card.learningLabel} » ?',
      'Deleting erases your words from the server. Signing out leaves them there.':
          'La suppression efface vos mots du serveur. La déconnexion les laisse là.',
      'Details unavailable': 'Détails indisponibles',
      'Device connected to your library':
          'Appareil connecté à votre bibliothèque',
      'Dismiss this hint': 'Ignorer cet indice',
      'Done': 'Terminé',
      'Easy': 'Facile',
      'Every level unlocked': 'Chaque niveau débloqué',
      'Every line filled correctly.': 'Chaque ligne est remplie correctement.',
      'Every word you stop to look up, kept in one place and translated where you found it.':
          'Chaque mot dont vous cherchez le sens reste au même endroit et est traduit dans son contexte.',
      'Everything unlocked': 'Tout débloqué',
      'Examples': 'Exemples',
      'Fill the line': 'Remplissez la ligne',
      'Film, series or source': 'Film, série ou source',
      'Find someone by nickname': 'Trouver quelqu\'un par pseudo',
      'Fit more words on one screen.': 'Placez plus de mots sur un seul écran.',
      'Follow your phone, or choose the language Subtitle Notes uses.':
          'Suivez votre téléphone ou choisissez la langue utilisée par Subtitle Notes.',
      'Found in \$_moves turns.': 'Trouvé dans \$_moves tours.',
      'Friends': 'Amis',
      'Friends find you as @\${widget.profile!.nickname}.':
          'Vos amis vous trouvent sous le nom @\${widget.profile!.nickname}.',
      'Full translation': 'Traduction complète',
      'Google did not return an identity token.':
          'Google n\'a pas renvoyé de jeton d\'identité.',
      'Google refused this build (\${error.code.name}). Use "Use a code" below instead.':
          'Google a refusé cette build (\${error.code.name}). Utilisez plutôt « Utiliser un code » ci-dessous.',
      'Google sign-in is not supported on this device.':
          'La connexion à Google n\'est pas prise en charge sur cet appareil.',
      'Hidden card': 'Carte cachée',
      'Home-screen widget': 'Widget de l\'écran d\'accueil',
      'I know this': 'Je le sais déjà',
      'In the browser': 'Dans le navigateur',
      'Interface language': 'Langue de l\'interface',
      'It is removed from every device signed in to your account.':
          'Il est supprimé de chaque appareil connecté à votre compte.',
      'Just your words and a search box. Hides practice, friends and the achievement panel.':
          'Juste vos mots et un champ de recherche. Masque la pratique, les amis et le panneau de réussite.',
      'Keep it': 'Gardez-le',
      'Keep my account': 'Garder mon compte',
      'Keep only the words, or open up practice and friends too.':
          'Gardez uniquement les mots, ou ouvrez également la pratique et les amis.',
      'Keeps the scene around each meaning.':
          'Conserve la scène autour de chaque signification.',
      'Key word': 'Mot clé',
      'Knew it': 'Je savais',
      'Language of the cards': 'Langue des cartes',
      'Learned': 'Appris',
      'Letters, numbers, dots and underscores only':
          'Lettres, chiffres, points et traits de soulignement uniquement',
      'Library': 'Bibliothèque',
      'Light': 'Lumière',
      'Like this word': 'J\'aime ce mot',
      'List': 'Liste',
      'Lock screen': 'Écran de verrouillage',
      'Lock screen updated with your latest word.':
          'Écran de verrouillage mis à jour avec votre dernier mot.',
      'Match the pairs': 'Associez les paires',
      'Needs a few more words saved from a subtitle line.':
          'A besoin de quelques mots supplémentaires enregistrés à partir d\'une ligne de sous-titre.',
      'New words are explained in this language. Ones already saved keep the language they were written in.':
          'De nouveaux mots sont expliqués dans cette langue. Ceux déjà enregistrés conservent la langue dans laquelle ils ont été écrits.',
      'New words will be explained in \${cardLanguages[code]}.':
          'Les nouveaux mots seront expliqués dans \${cardLanguages[code]}.',
      'No camera access': 'Pas d\'accès à la caméra',
      'No connection': 'Aucune connexion',
      'No connection. The account was not deleted.':
          'Aucune connexion. Le compte n\'a pas été supprimé.',
      'Nobody found': 'Personne trouvé',
      'Not a single wrong turn.': 'Pas un seul mauvais virage.',
      'Not now': 'Pas maintenant',
      'Nothing due right now': 'Rien à payer pour le moment',
      'Nothing here expires. Every level is a running total of what you have already saved.':
          'Rien ici n\'expire. Chaque niveau est un total cumulé de ce que vous avez déjà enregistré.',
      'Nothing matches': 'Rien ne correspond',
      'Nothing retired yet': 'Rien de retiré pour l\'instant',
      'Off keeps your library private; you can still see theirs.':
          'Désactivé garde votre bibliothèque privée ; vous pouvez toujours voir le leur.',
      'Offline': 'Hors ligne',
      'On Windows or in Chrome press Connect. The eight-character code expires in ten minutes and works only once.':
          'Sous Windows ou Chrome, appuyez sur Connecter. Le code à huit caractères expire au bout de dix minutes et ne fonctionne qu\'une seule fois.',
      'On a computer': 'Sur un ordinateur',
      'On this phone': 'Sur ce téléphone',
      'One account connects your phone, computer and browser. No password to remember.':
          'Un compte connecte votre téléphone, votre ordinateur et votre navigateur. Aucun mot de passe à retenir.',
      'People are found by nickname. Ask your friend which one they picked in Subtitle Notes.':
          'Les personnes sont trouvées par surnom. Demandez à votre ami quel surnom il a choisi dans Subtitle Notes.',
      'Phone': 'Téléphone',
      'Pick a nickname': 'Choisissez un surnom',
      'Pick a nickname so friends can find you.':
          'Choisissez un surnom pour que vos amis puissent vous trouver.',
      'Play': 'Jouer',
      'Play again': 'Rejouer',
      'Point at the code on your computer':
          'Pointez le code sur votre ordinateur',
      'Practice': 'Pratique',
      'Practice needs the library. Try again in a moment.':
          'La pratique a besoin de la bibliothèque. Réessayez dans un instant.',
      'Pull down once you are back online.':
          'Déroulez-le une fois que vous êtes de nouveau en ligne.',
      'Read again: “\${fresh.primaryMeaning}”':
          'Relisez : « \${fresh.primaryMeaning} »',
      'Reading the line again…': 'Relire la ligne…',
      'Remove like': 'Supprimer j\'aime',
      'Retry': 'Réessayer',
      'Return \${card.learningLabel} to the library':
          'Renvoyez \${card.learningLabel} à la bibliothèque',
      'Review': 'Révision',
      'Round complete': 'Tour terminé',
      'SAVED WORD': 'MOT ENREGISTRÉ',
      'Same in other words': 'Pareil en d\'autres termes',
      'Save': 'Enregistrer',
      'Save a few more words': 'Enregistrez quelques mots supplémentaires',
      'Save a word first.': 'Enregistrez d\'abord un mot.',
      'Save now': 'Enregistrer maintenant',
      'Save selected subtitles': 'Enregistrer les sous-titres sélectionnés',
      'Save this selection': 'Enregistrez cette sélection',
      'Saved and translated instantly, without an extra tap.':
          'Enregistré et traduit instantanément, sans appui supplémentaire.',
      'Saving to your library': 'Sauvegarder dans votre bibliothèque',
      'Scan the QR code instead': 'Scannez plutôt le code QR',
      'Scene context': 'Contexte de la scène',
      'Search a nickname above to add someone. Words you both save show up here, and you can like them.':
          'Recherchez un pseudo ci-dessus pour ajouter quelqu\'un. Les mots que vous enregistrez tous les deux apparaissent ici et vous pouvez les aimer.',
      'Search your words': 'Recherchez vos mots',
      'Select text anywhere, then pick Subtitle Notes from the menu.':
          'Sélectionnez du texte n\'importe où, puis choisissez Subtitle Notes dans le menu.',
      'Select text in any app, tap Share, then Subtitle Notes.':
          'Sélectionnez du texte dans n\'importe quelle application, appuyez sur Partager, puis sur Subtitle Notes.',
      'Selected subtitle': 'Sous-titre sélectionné',
      'Selected text': 'Texte sélectionné',
      'Show my words to friends': 'Montre mes mots à mes amis',
      'Show the meaning': 'Montrer le sens',
      'Show the original line': 'Afficher la ligne d\'origine',
      'Sign out': 'Se déconnecter',
      'Sign out on this phone': 'Se déconnecter sur ce téléphone',
      'Sign out on this phone?': 'Se déconnecter sur ce téléphone ?',
      'Sign-in cancelled.': 'Connexion annulée.',
      'Sign-in failed: \$error': 'Échec de la connexion : \$error',
      'Signed in': 'Connecté',
      'Simple interface': 'Interface simple',
      'Start': 'Commencer',
      'Stay signed in': 'Restez connecté',
      'Subtitle Notes': 'Subtitle Notes',
      'Subtitle\nNotes': 'Subtitle\nNotes',
      'Subtitles in VLC and text in PDFs, through the Windows program.':
          'Sous-titres en VLC et texte en PDF, via le programme Windows.',
      'Swipe a card right when a word feels familiar. It moves here and stops crowding your library.':
          'Glissez une carte dès qu\'un mot vous semble familier. Il se déplace ici et cesse d\'encombrer votre bibliothèque.',
      'Switch to grid layout': 'Passer à la disposition en grille',
      'Switch to list layout': 'Passer à la présentation en liste',
      'That is all of them': 'C\'est tous',
      'The code expired. Ask for a new one.':
          'Le code a expiré. Demandez-en un nouveau.',
      'The computer and the browser are connected from You → Connected devices.':
          'L\'ordinateur et le navigateur sont connectés depuis Vous → Appareils connectés.',
      'The computer and the browser can sign in with the same Google account themselves. Approving a code here is the other way in: scan or type the eight characters they show.':
          'L\'ordinateur et le navigateur peuvent eux-mêmes se connecter avec le même compte Google. Approuver un code ici est l’inverse : scannez ou tapez les huit caractères qu’ils affichent.',
      'The extension makes web subtitles clickable and saves anything you highlight.':
          'L\'extension rend les sous-titres Web cliquables et enregistre tout ce que vous mettez en surbrillance.',
      'The games are built from your own library. With \$_minimumPairs words there is enough to play.':
          'Les jeux sont construits à partir de votre propre bibliothèque. Avec \$_minimumPairs mots, il y a de quoi jouer.',
      'The ones you missed are still in your library.':
          'Ceux que vous avez manqués sont toujours dans votre bibliothèque.',
      'The word is saved. Its examples need a connection.':
          'Le mot est sauvegardé. Ses exemples ont besoin d’une connexion.',
      'This is how friends find you. Your e-mail is never shown to anyone.':
          'C\'est ainsi que vos amis vous trouvent. Votre e-mail n\'est jamais montré à personne.',
      'This removes it from every device signed in to your account. To retire a word you already know, swipe right instead.':
          'Cela le supprime de tous les appareils connectés à votre compte. Pour retirer un mot que vous connaissez déjà, faites plutôt glisser votre doigt vers la droite.',
      'Translate and save': 'Traduire et enregistrer',
      'Try again': 'Réessayez',
      'Try part of the word, its meaning, or the name of what you were watching.':
          'Essayez une partie du mot, sa signification ou le nom de ce que vous regardiez.',
      'Turn over two cards and keep them if the word matches its meaning.':
          'Retournez deux cartes et conservez-les si le mot correspond à sa signification.',
      'Turn your latest saved word into a wallpaper. The image is drawn on the phone; nothing is uploaded.':
          'Transformez votre dernier mot enregistré en fond d\'écran. L\'image est dessinée au téléphone ; rien n\'est téléchargé.',
      'Two minutes now beats reading the list again.':
          'Il vaut désormais deux minutes de relire la liste.',
      'Type the code from your computer':
          'Tapez le code depuis votre ordinateur',
      'Type the code instead': 'Tapez plutôt le code',
      'Type this code on a device that is already signed in: Settings → Connected devices.':
          'Tapez ce code sur un appareil déjà connecté : Paramètres → Appareils connectés.',
      'Use latest word': 'Utiliser le dernier mot',
      'Useful expression': 'Expression utile',
      'Waiting for confirmation…': 'En attente de confirmation…',
      'When you share text': 'Lorsque vous partagez du texte',
      'Where it comes from': 'D\'où ça vient',
      'Words come back a day after you save them, then less and less often as you get them right.':
          'Les mots reviennent un jour après les avoir sauvegardés, puis de moins en moins souvent à mesure que vous les parvenez correctement.',
      'Words land here from anywhere you are signed in with the same Google account.':
          'Les mots arrivent ici depuis n\'importe quel endroit où vous êtes connecté avec le même compte Google.',
      'Words you select in VLC now land in this library.':
          'Les mots que vous sélectionnez dans VLC atterrissent désormais dans cette bibliothèque.',
      'Wrong translation?': 'Mauvaise traduction ?',
      'You': 'Profil',
      'Your account, and anything saved under it, is erased from the server for good. This cannot be undone.':
          'Votre compte, et tout ce qui y est enregistré, est définitivement effacé du serveur. Cela ne peut pas être annulé.',
      'Your feed is empty': 'Votre flux est vide',
      'Your launcher cannot add it directly. Long-press the home screen, choose Widgets, then Subtitle Notes.':
          'Votre lanceur ne peut pas l\'ajouter directement. Appuyez longuement sur l\'écran d\'accueil, choisissez Widgets, puis Subtitle Notes.',
      'Your library is safe in the cloud. Pull down or try again once you are back online.':
          'Votre bibliothèque est en sécurité dans le cloud. Déroulez ou réessayez une fois que vous êtes de nouveau en ligne.',
      'Your library starts empty': 'Votre bibliothèque commence vide',
      'Your words stay in the cloud. Signing back in restores them.':
          'Vos mots restent dans le cloud. Se reconnecter les restaure.',
      'about to': 'sur le point de',
      'afraid to': 'peur de',
      'asking about': 'poser des questions sur',
      'asking for': 'demander',
      'backing off': 'reculer',
      'busy with': 'occupé avec',
      'calling off': 'appeler',
      'catching up': 'rattraper son retard',
      'certain about': 'certain de',
      'counting on': 'compter sur',
      'dealing with': 'traiter avec',
      'done with': 'fini avec',
      'eager to': 'désireux de',
      'ending up': 'finir',
      'figuring out': 'comprendre',
      'finding out': 'découvrir',
      'fine with': 'bien avec',
      'free to': 'libre de',
      'giving in': 'céder',
      'giving up': 'abandonner',
      'going on': 'en cours',
      'happy with': 'content de',
      'hiding from': 'se cacher de',
      'holding on': 'tenir le coup',
      'holding up': 'tenir le coup',
      'hoping for': 'en espérant',
      'in library': 'en bibliothèque',
      'insisting on': 'insistant sur',
      'joining in': 'se joindre à',
      'joking about': 'plaisanter sur',
      'keeping from': 'garder de',
      'looking for': 'je cherche',
      'making up': 'maquillage',
      'moving on': 'passer à autre chose',
      'pointing out': 'soulignant',
      'putting off': 'remettre à plus tard',
      'quick to': 'rapide à',
      'ready for': 'prêt pour',
      'ready to': 'prêt à',
      'running from': 'fuyant',
      'running out': 's\'épuiser',
      'showing off': 'se montrer',
      'showing up': 'se présenter',
      'sorry for': 'désolé pour',
      'sorting out': 'faire le tri',
      'stepping in': 'intervenir',
      'stuck with': 'coincé avec',
      'suffering from': 'souffrant de',
      'sure to': 'sûr de',
      'taking in': 'prendre en compte',
      'taking off': 'décoller',
      'talking about': 'parler de',
      'thinking about': 'en pensant à',
      'waiting for': 'en attendant',
      'willing to': 'prêt à',
      'working out': 's\'entraîner',
      'worried about': 'inquiet',
      '}, your likes and your friends are erased from the server for good. This cannot be undone.':
          '}, vos likes et vos amis sont définitivement effacés du serveur. Cela ne peut pas être annulé.',
      '“\${card.learningLabel}” deleted': '« \${card.learningLabel} » supprimé',
      '“\${card.learningLabel}” is back in your library':
          '« \${card.learningLabel} » est de retour dans votre bibliothèque',
      '“\${card.learningLabel}” marked as learned':
          '« \${card.learningLabel} » marqué comme appris',
    },
    'it': {
      'Why it means this here': 'Perché qui significa questo',
      'Ask me next time': 'Chiedi la prossima volta',
      'Ask before deleting': 'Chiedi prima di eliminare',
      'When off, swiping a card left deletes it straight away.':
          'Se disattivato, scorrere una carta verso sinistra la elimina subito.',
      'In portrait, hold the middle of the top edge by the camera to translate text in any app. You can turn this off in Settings.':
          'In verticale, tieni premuto il centro del bordo superiore, vicino alla fotocamera, per tradurre il testo in qualsiasi app. Puoi disattivarlo nelle impostazioni.',
      'To pause some players without their buttons showing, Subtitle Notes may tap the paused video once - the tap you would make yourself. It does not tap anything else.':
          'Per mettere in pausa alcuni player senza mostrarne i comandi, Subtitle Notes può toccare una volta il video in pausa, come faresti tu. Non tocca nient’altro.',
      'Upright, the middle of the top edge by the camera works the same - in any app.':
          'In verticale, il centro del bordo superiore vicino alla fotocamera funziona allo stesso modo, in ogni app.',
      'Top of the screen, in any app': 'In alto sullo schermo, in ogni app',
      'Hold the middle of the top edge, by the camera, and pick words in any app held upright. TikTok and YouTube pause by themselves; elsewhere, pause first.':
          'Tieni premuto il centro del bordo superiore, vicino alla fotocamera, e scegli le parole in qualsiasi app in verticale. TikTok e YouTube si mettono in pausa da soli; altrove, metti in pausa prima.',
      'The whole subtitle line is translated as soon as the picture stops. You can still pick words with a second finger.':
          'L’intera riga del sottotitolo viene tradotta appena l’immagine si ferma. Puoi comunque scegliere parole con un secondo dito.',
      'Run another finger over the words you want.':
          'Passa un altro dito sulle parole che vuoi.',
      'Appearance and library': 'Aspetto e raccolta',
      'Whole line': 'Riga intera',
      'Pick words': 'Scegli parole',
      'When you hold the edge': 'Quando tieni premuto il bordo',
      'Translation': 'Traduzione',
      'Gesture': 'Gesto',
      'Not set up': 'Non configurato',
      'Off': 'Disattivo',
      'On': 'Attivo',
      'More': 'Altro',
      'Account and devices': 'Account e dispositivi',
      'Languages': 'Lingue',
      'Saved': 'Salvato',
      'Why screen access is needed': 'Perché serve l’accesso allo schermo',
      'When you hold the left edge over a video, or the top edge by the camera in portrait, Subtitle Notes uses Accessibility access to read visible text or take a screenshot and recognise the words on your phone. It also checks which app is open, on the phone only, so the edge works only where it should.':
          'Quando tieni premuto il bordo sinistro su un video, o in verticale il bordo superiore vicino alla fotocamera, Subtitle Notes usa il servizio di accessibilità per leggere il testo visibile o fare uno screenshot e riconoscere le parole sul telefono. Controlla anche quale app è aperta, solo sul telefono, così il bordo funziona solo dove deve.',
      'To translate, the words you select are sent from your phone to Google Translate and to the Subtitle Notes server. Careful mode also sends the surrounding subtitle line to the server for context. On the server, other translation providers may process this text. The screenshot itself stays on your phone.':
          'Per tradurre, le parole selezionate vengono inviate dal telefono a Google Traduttore e al server di Subtitle Notes. La modalità accurata invia al server anche la riga di sottotitoli circostante come contesto. Sul server, altri fornitori di traduzione possono elaborare questo testo. Lo screenshot rimane sul telefono.',
      'If you save a selection, its text, subtitle context, translation and source app name are stored in your account. You can review before saving or save automatically.':
          'Se salvi una selezione, il testo, il contesto dei sottotitoli, la traduzione e il nome dell’app di origine vengono memorizzati nel tuo account. Puoi controllare prima di salvare o salvare automaticamente.',
      'This screen access is not used for ads or analytics. You can decline and still use your library.':
          'L’accesso allo schermo non viene usato per pubblicità o analisi. Puoi rifiutare e continuare a usare la tua libreria.',
      'I agree - continue': 'Accetto - continua',
      'Select subtitles over a video. See how screen access works before turning it on.':
          'Seleziona i sottotitoli sopra un video. Scopri come funziona l’accesso allo schermo prima di attivarlo.',
      'Translation mode': 'Modalità di traduzione',
      'Translation appearance': 'Aspetto della traduzione',
      'Card': 'Scheda',
      'Minimal': 'Minimo',
      'Only the translation is shown.': 'Viene mostrata solo la traduzione.',
      'Shows the selected text, translation and saving action.':
          'Mostra il testo selezionato, la traduzione e l’azione di salvataggio.',
      'Careful': 'Accurata',
      'Fast': 'Rapida',
      'Careful waits for the whole subtitle and then shows one context-aware translation.':
          'La modalità accurata attende l’intero sottotitolo e poi mostra una sola traduzione basata sul contesto.',
      'Fast shows one immediate translation of the selected words.':
          'La modalità rapida mostra subito una traduzione delle parole selezionate.',
      '@\$handle blocked. Their words are now hidden.':
          '@\$handle è bloccato. Le sue parole ora sono nascoste.',
      'A learning space that grows with you':
          'Uno spazio di studio che cresce con te',
      'Accept & share': 'Accetta e condividi',
      'Block @\$handle': 'Blocca @\$handle',
      'Block @\$handle?': 'Bloccare @\$handle?',
      'Block user': 'Blocca',
      'Blocked people': 'Persone bloccate',
      'Choose from calendar': 'Scegli dal calendario',
      'Copy link': 'Copia link',
      'Could not open the link.': 'Impossibile aprire il link.',
      'Delete “\$word”?': 'Eliminare «\$word»?',
      'Hide each other’s profiles and shared words.':
          'Non vedrete più i profili e le parole condivise l’uno dell’altro.',
      'Keep access': 'Mantieni l’accesso',
      'Link copied.': 'Link copiato.',
      'Manage blocked people': 'Gestisci persone bloccate',
      'New words will be explained in \$language.':
          'Le nuove parole saranno spiegate in: \$language.',
      'Next slide': 'Diapositiva successiva',
      'Open link': 'Apri link',
      'Previous slide': 'Diapositiva precedente',
      'Read again: “\$meaning”': 'Riletto: «\$meaning»',
      'Safety options': 'Sicurezza',
      'Share safely': 'Condividi in sicurezza',
      'Tell us what is wrong. We review safety reports.':
          'Dicci cosa non va. Esaminiamo le segnalazioni.',
      'Thanks. Your report about @\$handle was sent.':
          'Grazie. La tua segnalazione su @\$handle è stata inviata.',
      'What is happening?': 'Cosa succede?',
      'Two devices already': 'Già due dispositivi',
      'A free account can be signed in on two devices at once. Disconnect the one used longest ago and continue here? Your words stay in the account. With Director’s Cut there is no limit.':
          'Un account gratuito può essere connesso su due dispositivi alla volta. Scollegare quello usato meno di recente e continuare qui? Le tue parole restano nell’account. Con Director’s Cut non ci sono limiti.',
      'Disconnect it': 'Scollegalo',
      'Director’s Cut: any number of devices.': 'Director’s Cut: dispositivi illimitati.',
      'In use: \$used of \$limit. Director’s Cut has no limit.':
          'In uso: \$used su \$limit. Director’s Cut non ha limiti.',
      'this device': 'questo dispositivo',
      'A free account can be signed in on two devices at once; Director’s Cut, on any number.':
          'Un account gratuito può essere connesso su due dispositivi alla volta; Director’s Cut, su quanti vuoi.',
      'What language should new cards use?':
          'In che lingua spiegare le nuove schede?',
      'This is saved to your Google account and follows you to the browser and computer.':
          'La scelta viene salvata nel tuo account e ti segue nel browser e sul computer.',
      'Double tap on the edge rewinds by':
          'Il doppio tocco sul bordo torna indietro di',
      'Silent pause and rewind need notification access. Subtitle Notes does not read or store your notifications.':
          'La pausa discreta e il riavvolgimento richiedono l’accesso alle notifiche. Subtitle Notes non legge né conserva le tue notifiche.',
      'Allow playback control': 'Consenti il controllo della riproduzione',
      'Subtitle size': 'Dimensione sottotitoli',
      'Caption size is player-specific. In YouTube: Profile > Settings > Captions > Caption size and style. Other players may use Android caption settings; websites set their own.':
          'La dimensione dipende dal lettore. In YouTube: Profilo > Impostazioni > Sottotitoli > Dimensione e stile dei sottotitoli. Altri lettori possono usare le impostazioni Android; i siti hanno le proprie.',
      'Translate in any player': 'Traduci in qualsiasi lettore',
      'Let it run in the background': 'Lascia funzionare in background',
      'Your phone puts apps to sleep in the background, and then the edge stops working. Allow Subtitle Notes to keep running.':
          'Il telefono addormenta le app in background e il bordo smette di funzionare. Consenti a Subtitle Notes di restare attivo.',
      'Open Settings, then Accessibility, and turn on Subtitle Notes.':
          'Apri Impostazioni → Accessibilità e attiva Subtitle Notes.',
      'While a video plays in landscape, hold the left edge of the screen: the frame stops. Run another finger over the subtitle to see its translation. Let go and the video carries on.':
          'Mentre un video è in riproduzione in orizzontale, tieni premuto il bordo sinistro dello schermo: l’immagine si ferma. Passa un altro dito sul sottotitolo per vedere la traduzione. Rilascia e il video riprende.',
      'On. Works in YouTube, VLC, browsers and most players; not in Netflix and other apps that block screenshots.':
          'Attivo. Funziona su YouTube, VLC, browser e nella maggior parte dei lettori; non su Netflix e altre app che bloccano gli screenshot.',
      'Width of the edge': 'Larghezza del bordo',
      'Narrow': 'Stretto',
      'Normal': 'Normale',
      'Wide': 'Largo',
      'Turn off': 'Disattiva',
      'Turn on': 'Attiva',
      'Level': 'Livello',
      'Free': 'Gratis',
      'Works until': 'Valido fino al',
      'Used differently': 'In un altro senso',
      'Open on Tatoeba': 'Apri su Tatoeba',
      'Written by people · Tatoeba': 'Scritta da persone · Tatoeba',
      'Looking for sentences people wrote…': 'Cerco frasi scritte da persone…',
      'In a sentence you have not seen': 'In una frase che non hai mai visto',
      'In your scene': 'Nella tua scena',
      'Sentences from Tatoeba, CC BY 2.0 FR. Tap one to see it there.': 'Frasi da Tatoeba, CC BY 2.0 FR. Tocca una frase per vederla lì.',
      'Welcome to Director’s Cut': 'Ti diamo il benvenuto in Director’s Cut',
      'Director’s Cut is on for this whole account: the phone, the browser and the computer.': 'Director’s Cut è attivo su tutto l’account: sul telefono, nel browser e sul computer.',
      'No daily limit on careful translations': 'Letture attente senza limite giornaliero',
      'Any number of devices at once': 'Tutti i dispositivi che vuoi insieme',
      'The same Director’s Cut in the browser and on the computer': 'Lo stesso Director’s Cut nel browser e sul computer',
      'Monthly': 'Mensile',
      'Yearly': 'Annuale',
      'a month': 'al mese',
      'a year': 'all’anno',
      'Get Director’s Cut': 'Passa al Director’s Cut',
      'Renews automatically until you cancel. Cancel any time in Google Play.': 'Si rinnova automaticamente finché non annulli. Puoi annullare quando vuoi su Google Play.',
      'Restore purchase': 'Ripristina acquisto',
      'Manage subscription': 'Gestisci abbonamento',
      'The payment is being processed. Director’s Cut turns on as soon as Google confirms it.': 'Il pagamento è in elaborazione. Director’s Cut si attiva non appena Google lo conferma.',
      'The purchase did not go through.': 'L’acquisto non è andato a buon fine.',
      'No subscription was found on this Google account.': 'Nessun abbonamento trovato su questo account Google.',
      'No daily limit. Every word gets the careful reading, however many you save in a day.':
          'Nessun limite giornaliero. Ogni parola riceve la lettura attenta, per quante ne salvi in un giorno.',
      'You are reading on your own key, so nothing here is counted.':
          'Stai leggendo con la tua chiave, quindi qui non si conta nulla.',
      'Ten readings a day are free. Words still save after that - the meaning comes from the dictionary instead of a reading of the whole line.':
          'Dieci letture al giorno sono gratuite. Le parole continuano a salvarsi anche dopo - il significato viene dal dizionario invece che da una lettura dell\'intera riga.',
      'Read today': 'Lette oggi',
      'Your own key': 'La tua chiave',
      'A key of your own lifts the ceiling. It is sealed on the server the moment it arrives and is never shown again - not here, not anywhere.':
          'Una chiave tua toglie il tetto. Viene cifrata sul server appena arriva e non viene più mostrata - né qui né altrove.',
      'Use my own key': 'Usa la mia chiave',
      'Replace the key': 'Sostituisci la chiave',
      'Remove the key': 'Rimuovi la chiave',
      'Paste the key': 'Incolla la chiave',
      'The key is in place.': 'La chiave è a posto.',
      'The key is gone.': 'La chiave è stata rimossa.',
      'Connect your phone': 'Collega il telefono',
      'Settings': 'Impostazioni',
      'Sources': 'Fonti',
      'System language': 'Lingua di sistema',
      'Not the word - what it means here': 'Non la parola, ma il senso',
      'A dictionary translates the word by itself. Here the whole sentence is read, so the word gets the meaning it has in it.':
          'Un dizionario traduce la parola da sola. Qui viene letta tutta la frase, così la parola prende il senso che ha lì dentro.',
      'Saving a word is one movement': 'Salvare una parola è un gesto solo',
      'In the browser and on the computer: hold the key and drag across a word in the subtitles. On the phone: select any text and pick Subtitle Notes from the menu.':
          'Nel browser e sul computer: tieni premuto il tasto e trascina su una parola del sottotitolo. Sul telefono: seleziona un testo qualsiasi e scegli Subtitle Notes dal menu.',
      'One library on every device': 'Una raccolta su tutti i dispositivi',
      'One Google sign-in. A word saved in the browser is here on the phone straight away.':
          'Un accesso con Google. Una parola salvata nel browser è subito qui, sul telefono.',
      'Words come back until they stay': 'Le parole tornano finché non restano',
      'First after a day, then after three, then after a week. What you forget is shown more often.':
          'Prima dopo un giorno, poi dopo tre, poi dopo una settimana. Quello che dimentichi torna più spesso.',
      'days between repeats': 'giorni tra un ripasso e l\'altro',
      'Begin': 'Cominciamo',
      'How it works': 'Come funziona',
      'The four screens shown the first time, in case you went past them.':
          'Le quattro schermate del primo avvio, se le hai saltate.',
      'Show again': 'Mostra di nuovo',
      'Skip': 'Salta',
      'Next': 'Avanti',
      'No one wants a criminal record.': 'nessuno vuole precedenti penali',
      'No one wants a best-ever score.': 'nessuno vuole un record',
      'A dictionary': 'Un dizionario',
      'Browser': 'Browser',
      'Computer': 'Computer',
      'One library': 'Una raccolta',
      'Save your first word': 'Salva la tua prima parola',
      'Move a word to Learned': 'Sposta una parola in Imparate',
      'Keep': 'Tieni',
      'The card is removed from every device. This cannot be undone.':
          'La scheda sparisce da tutti i dispositivi. Non si può annullare.',
      'Back to the library': 'Di nuovo nella raccolta',
      'saved': 'salvate',
      'sources': 'fonti',
      'learned': 'imparate',
      'turns': 'mosse',
      'words revisited. The ones you knew will come back later than the ones you did not.':
          'parole ripassate. Quelle che sapevi torneranno più tardi delle altre.',
      'The games are built from your own library. With %d words there is enough to play.':
          'I giochi nascono dalla tua raccolta. Con %d parole c’è già di che giocare.',
      'Collector': 'Collezionista',
      'Channel surfer': 'Zapping',
      'Wide net': 'Rete ampia',
      'Deep dive': 'Immersione',
      'Phrasebook': 'Frasario',
      'Retired': 'In pensione',
      'Save %d words in total': 'Salvare %d parole in tutto',
      'Save a word from a series': 'Salvare una parola da una serie',
      'Take words from %d different series':
          'Prendere parole da %d serie diverse',
      'Catch words in %d different videos':
          'Catturare parole in %d video diversi',
      'Pick up words in %d episodes of one series':
          'Raccogliere parole in %d episodi di una serie',
      'Save %d expressions, not single words':
          'Salvare %d espressioni, non parole singole',
      'Move %d words to Learned': 'Spostare %d parole in Imparate',
      'Everything unlocked.': 'Tutto sbloccato.',
      'Open a film': 'Apri un film',
      'Open a film and drag across a word in the subtitle. Ctrl+Alt+S saves selected text from any other program.':
          'Apri un film e trascina su una parola nel sottotitolo. Ctrl+Alt+S salva il testo selezionato da qualsiasi altro programma.',
      'Google refused this build': 'Google ha rifiutato questa versione',
      'Keep what space read': 'Conserva ciò che legge la barra spaziatrice',
      'Deleted': 'Eliminato',
      'No connection - try again later.':
          'Nessuna connessione - riprova più tardi.',
      'No connection - the language was not changed.':
          'Nessuna connessione - la lingua non è stata cambiata.',
      'Saved on this phone - reconnect to refresh it.':
          'Salvato su questo telefono - ricollegati per aggiornarlo.',
      'Subtitles': 'Sottotitoli',
      'Subtitle Notes could not reach the cloud library.':
          'Subtitle Notes non è riuscito a raggiungere la raccolta nel cloud.',
      'Nothing saved here yet': 'Qui non c’è ancora niente',
      'No matches': 'Nessun risultato',
      'Select a subtitle line in VLC and it appears here.':
          'Seleziona una riga di sottotitoli in VLC e comparirà qui.',
      'Try a different word.': 'Prova con un’altra parola.',
      'All words': 'Tutte le parole',
      'Other meanings': 'Altri significati',
      'words': 'parole',
      'Switch theme': 'Cambia tema',
      'Refresh': 'Aggiorna',
      'Disconnect': 'Scollega',
      'Disconnect this computer?': 'Scollegare questo computer?',
      'Stay connected': 'Resta collegato',
      'VLC will stop sending selections until you pair again. Nothing already saved is removed.':
          'VLC smetterà di inviare le selezioni finché non ti ricolleghi. Nulla di già salvato viene rimosso.',
      'Update': 'Aggiorna',
      'Connect this computer': 'Collega questo computer',
      'A browser window opens for the sign-in.':
          'Per l’accesso si apre una finestra del browser.',
      'or': 'oppure',
      'Or approve the code in the phone app':
          'Oppure approva il codice nell’app del telefono',
      'Copy code': 'Copia il codice',
      'Code copied': 'Codice copiato',
      'Waiting for the phone…': 'In attesa del telefono…',
      'Creating a code…': 'Creazione del codice…',
      'Waiting to be sent': 'In attesa di invio',
      'Words you select in VLC land in the same library as the ones you save on your phone.':
          'Le parole che selezioni in VLC finiscono nella stessa raccolta di quelle salvate sul telefono.',
      'Films in VLC': 'Film in VLC',
      'Applies when a film is opened with Subtitle Notes.':
          'Vale quando il film viene aperto con Subtitle Notes.',
      'Sound': 'Audio',
      'Answer stays': 'La risposta resta',
      'Arrows jump': 'Le frecce saltano',
      'Space reads the line': 'Spazio legge la battuta',
      'until the next one': 'fino alla prossima',
      'As in the file': 'Come nel file',
      'on': 'sì',
      'off': 'no',
      'A film without the chosen language plays with its own first track.':
          'Un film senza la lingua scelta usa la sua prima traccia.',
      'Sync with the app': 'Sincronizza con l’app',
      'One account for phone, computer and browser.':
          'Un account per telefono, computer e browser.',
      'What does it mean here?': 'Che cosa significa qui?',
      'Your wording': 'La tua versione',
      'My wording': 'La mia versione',
      'Saved. If others write the same, it becomes the default.':
          'Salvato. Se altri scrivono lo stesso, diventerà la versione predefinita.',
      'Saved - enough people agree, so this is the default now.':
          'Salvato: abbastanza persone concordano, ora è la versione predefinita.',
      '\$_correct of \${_queue.length}': '\$_correct di \${_queue.length}',
      '\$_total words revisited. The ones you knew will come back later than the ones you did not.':
          '\$_total parole rivisitate. Quelli che conoscevi torneranno più tardi di quelli che non conoscevi.',
      '\$count words to revisit': '\$count parole da rivisitare',
      '\$line  _____': '\$line _____',
      '\${person.handle} added. Their words appear in your feed.':
          '\${person.handle} aggiunto. Le loro parole appaiono nel tuo feed.',
      '\${person.handle} removed.': '\${person.handle} rimosso.',
      '\${person.wordCount} words saved': '\${person.wordCount} parole salvate',
      '\${stats.unlocked} unlocked': '\${stats.unlocked} sbloccato',
      '\${widget.profile!.friendCount} friends · \${widget.profile!.followerCount} added you':
          '\${widget.profile!.friendCount} amici · \${widget.profile!.followerCount} ti ha aggiunto',
      '1 word saved': '1 parola salvata',
      '1 word to revisit': '1 parola da rivisitare',
      'A card on your home screen that rotates through your saved words. Tap it to open the full explanation.':
          'Una scheda sulla schermata iniziale che ruota in base alle parole salvate. Toccalo per aprire la spiegazione completa.',
      'A line from something you watched, with one word missing. Pick the one that belongs.':
          'Una riga di qualcosa che hai guardato, con una parola mancante. Scegli quello che appartiene.',
      'A preview opens first so you can edit the phrase and its source.':
          'Per prima cosa si apre un\'anteprima in modo da poter modificare la frase e la sua fonte.',
      'Achievements': 'Risultati',
      'Add': 'Aggiungi',
      'Add to home screen': 'Aggiungi alla schermata iniziale',
      'Added': 'Aggiunto',
      'Again': 'Ancora una volta',
      'All \$saved saved \${saved == 1 ? ':
          'Tutti \$saved salvati \${saved == 1 ?',
      'All \${stats.unlocked} levels. Keep saving what you like.':
          'Tutti i livelli \${stats.unlocked}. Continua a salvare ciò che ti piace.',
      'All meanings': 'Tutti i significati',
      'All of them': 'Tutti quanti',
      'Allow the camera in Android settings, or go back and type the eight-character code instead.':
          'Consenti la fotocamera nelle impostazioni Android oppure torna indietro e digita invece il codice di otto caratteri.',
      'Already signed in elsewhere? Use a code':
          'Hai già effettuato l\'accesso altrove? Utilizza un codice',
      'Android selection': 'Selezione Android',
      'Appearance': 'Aspetto',
      'At least 3 characters': 'Almeno 3 caratteri',
      'At most 20 characters': 'Al massimo 20 caratteri',
      'Auto': 'Automatico',
      'Back': 'Indietro',
      'Back to practice': 'Ritorno alla pratica',
      'CLOSEST ACHIEVEMENT': 'RISULTATO PIÙ VICINO',
      'Cancel': 'Annulla',
      'Cards': 'Carte',
      'Change nickname': 'Cambia soprannome',
      'Change your nickname': 'Cambia il tuo soprannome',
      'Clear search': 'Cancella ricerca',
      'Close': 'Chiudi',
      'Close practice': 'Chiudi l\'esercizio',
      'Close the scanner': 'Chiudere lo scanner',
      'Code \${widget.code} came from a Subtitle Notes window. It can then send words into your library.':
          'Il codice \${widget.code} proviene da una finestra di Subtitle Notes. Può quindi inviare parole alla tua libreria.',
      'Compact cards': 'Carte compatte',
      'Computer connected': 'Computer collegato',
      'Confirm the placement on your home screen.':
          'Conferma il posizionamento nella schermata iniziale.',
      'Connect': 'Connettiti',
      'Connect a device': 'Connetti un dispositivo',
      'Connect securely': 'Connettiti in modo sicuro',
      'Connect this computer?': 'Collegare questo computer?',
      'Connected devices': 'Dispositivi connessi',
      'Continue': 'Continua',
      'Continue with Google': 'Continua con Google',
      'Could not add the widget.': 'Impossibile aggiungere il widget.',
      'Could not change the lock screen.':
          'Impossibile modificare la schermata di blocco.',
      'Dark': 'Buio',
      'Delete': 'Elimina',
      'Delete account': 'Elimina account',
      'Delete for good': 'Elimina per sempre',
      'Delete this word': 'Elimina questa parola',
      'Delete this word?': 'Eliminare questa parola?',
      'Delete your account?': 'Eliminare il tuo account?',
      'Delete “\${card.learningLabel}”?': 'Eliminare “\${card.learningLabel}”?',
      'Deleting erases your words from the server. Signing out leaves them there.':
          'L\'eliminazione cancellerà le tue parole dal server. La disconnessione li lascia lì.',
      'Details unavailable': 'Dettagli non disponibili',
      'Device connected to your library':
          'Dispositivo connesso alla tua libreria',
      'Dismiss this hint': 'Ignora questo suggerimento',
      'Done': 'Fatto',
      'Easy': 'Facile',
      'Every level unlocked': 'Ogni livello sbloccato',
      'Every line filled correctly.':
          'Ogni riga è stata compilata correttamente.',
      'Every word you stop to look up, kept in one place and translated where you found it.':
          'Ogni parola che ti fermi a cercare, conservata in un posto e tradotta dove l\'hai trovata.',
      'Everything unlocked': 'Tutto sbloccato',
      'Examples': 'Esempi',
      'Fill the line': 'Compila la riga',
      'Film, series or source': 'Film, serie o fonte',
      'Find someone by nickname': 'Trova qualcuno tramite soprannome',
      'Fit more words on one screen.': 'Adatta più parole su una schermata.',
      'Follow your phone, or choose the language Subtitle Notes uses.':
          'Usa la lingua del sistema o scegli la lingua di Subtitle Notes.',
      'Found in \$_moves turns.': 'Trovato in \$_moves turni.',
      'Friends': 'Amici',
      'Friends find you as @\${widget.profile!.nickname}.':
          'Gli amici ti trovano come @\${widget.profile!.nickname}.',
      'Full translation': 'Traduzione completa',
      'Google did not return an identity token.':
          'Google non ha restituito un token di identità.',
      'Google refused this build (\${error.code.name}). Use "Use a code" below instead.':
          'Google ha rifiutato questa build (\${error.code.name}). Utilizza invece "Utilizza un codice" di seguito.',
      'Google sign-in is not supported on this device.':
          'L\'accesso con Google non è supportato su questo dispositivo.',
      'Hidden card': 'Carta nascosta',
      'Home-screen widget': 'Widget della schermata iniziale',
      'I know this': 'Lo so',
      'In the browser': 'Nel browser',
      'Interface': 'Interfaccia',
      'Interface language': 'Linguaggio dell\'interfaccia',
      'It is removed from every device signed in to your account.':
          'Viene rimosso da ogni dispositivo su cui hai effettuato l\'accesso al tuo account.',
      'Just your words and a search box. Hides practice, friends and the achievement panel.':
          'Solo le tue parole e una casella di ricerca. Nasconde gli allenamenti, gli amici e il pannello degli obiettivi.',
      'Keep it': 'Tienilo',
      'Keep my account': 'Mantieni il mio account',
      'Keep only the words, or open up practice and friends too.':
          'Mantieni solo le parole, oppure apri anche la pratica e gli amici.',
      'Keeps the scene around each meaning.':
          'Mantiene la scena attorno a ciascun significato.',
      'Key word': 'Parola chiave',
      'Knew it': 'Lo sapevo',
      'Language of the cards': 'Lingua delle carte',
      'Learned': 'Imparato',
      'Letters, numbers, dots and underscores only':
          'Solo lettere, numeri, punti e trattini bassi',
      'Library': 'Biblioteca',
      'Light': 'Luce',
      'Like this word': 'Come questa parola',
      'List': 'Elenco',
      'Lock screen': 'Schermata di blocco',
      'Lock screen updated with your latest word.':
          'Schermata di blocco aggiornata con la tua ultima parola.',
      'Match the pairs': 'Abbina le coppie',
      'Needs a few more words saved from a subtitle line.':
          'Ha bisogno di qualche parola in più salvata da una riga di sottotitoli.',
      'New words are explained in this language. Ones already saved keep the language they were written in.':
          'Nuove parole vengono spiegate in questa lingua. Quelli già salvati mantengono la lingua in cui sono stati scritti.',
      'New words will be explained in \${cardLanguages[code]}.':
          'Le nuove parole verranno spiegate in \${cardLanguages[code]}.',
      'No camera access': 'Nessun accesso alla telecamera',
      'No connection': 'Nessuna connessione',
      'No connection. The account was not deleted.':
          'Nessuna connessione. L\'account non è stato eliminato.',
      'Nobody found': 'Nessuno ha trovato',
      'Not a single wrong turn.': 'Non una sola svolta sbagliata.',
      'Not now': 'Non ora',
      'Nothing due right now': 'Niente di dovuto per ora',
      'Nothing here expires. Every level is a running total of what you have already saved.':
          'Niente qui scade. Ogni livello rappresenta il totale progressivo di ciò che hai già salvato.',
      'Nothing matches': 'Niente corrisponde',
      'Nothing retired yet': 'Niente è stato ancora ritirato',
      'Off keeps your library private; you can still see theirs.':
          'Disattivato mantiene la tua libreria privata; puoi ancora vedere i loro.',
      'Offline': 'Non in linea',
      'On Windows or in Chrome press Connect. The eight-character code expires in ten minutes and works only once.':
          'Su Windows o Chrome premi Connetti. Il codice di otto caratteri scade dopo dieci minuti e funziona solo una volta.',
      'On a computer': 'Su un computer',
      'On this phone': 'Su questo telefono',
      'One account connects your phone, computer and browser. No password to remember.':
          'Un account collega il tuo telefono, computer e browser. Nessuna password da ricordare.',
      'People are found by nickname. Ask your friend which one they picked in Subtitle Notes.':
          'Le persone si trovano tramite soprannome. Chiedi al tuo amico quale soprannome ha scelto in Subtitle Notes.',
      'Phone': 'Telefono',
      'Pick a nickname': 'Scegli un soprannome',
      'Pick a nickname so friends can find you.':
          'Scegli un soprannome in modo che gli amici possano trovarti.',
      'Play': 'Gioca',
      'Play again': 'Gioca di nuovo',
      'Point at the code on your computer': 'Indica il codice sul tuo computer',
      'Practice': 'Pratica',
      'Practice needs the library. Try again in a moment.':
          'La pratica ha bisogno della biblioteca. Riprova tra un attimo.',
      'Pull down once you are back online.':
          'Abbassati una volta tornato online.',
      'Read again: “\${fresh.primaryMeaning}”':
          'Leggi ancora: “\${fresh.primaryMeaning}”',
      'Reading the line again…': 'Leggendo di nuovo la riga...',
      'Remove like': 'Rimuovi mi piace',
      'Retry': 'Riprova',
      'Return \${card.learningLabel} to the library':
          'Restituisci \${card.learningLabel} alla biblioteca',
      'Review': 'Ripasso',
      'Round complete': 'Giro completato',
      'SAVED WORD': 'PAROLA SALVATA',
      'Same in other words': 'Lo stesso in altre parole',
      'Save': 'Salva',
      'Save a few more words': 'Risparmia qualche altra parola',
      'Save a word first.': 'Salva prima una parola.',
      'Save now': 'Salva ora',
      'Save selected subtitles': 'Salva i sottotitoli selezionati',
      'Save this selection': 'Salva questa selezione',
      'Saved and translated instantly, without an extra tap.':
          'Salvati e tradotti istantaneamente, senza un tocco aggiuntivo.',
      'Saving to your library': 'Salvataggio nella tua libreria',
      'Scan the QR code instead': 'Scansiona invece il codice QR',
      'Scene context': 'Contesto della scena',
      'Search a nickname above to add someone. Words you both save show up here, and you can like them.':
          'Cerca un soprannome qui sopra per aggiungere qualcuno. Le parole che salvate entrambi vengono visualizzate qui e possono piacervi.',
      'Search your words': 'Cerca le tue parole',
      'Select text anywhere, then pick Subtitle Notes from the menu.':
          'Seleziona il testo ovunque, quindi seleziona Subtitle Notes dal menu.',
      'Select text in any app, tap Share, then Subtitle Notes.':
          'Seleziona il testo in qualsiasi app, tocca Condividi, quindi Subtitle Notes.',
      'Selected subtitle': 'Sottotitolo selezionato',
      'Selected text': 'Testo selezionato',
      'Show my words to friends': 'Mostra le mie parole agli amici',
      'Show the meaning': 'Mostra il significato',
      'Show the original line': 'Mostra la riga originale',
      'Sign out': 'Esci',
      'Sign out on this phone': 'Esci su questo telefono',
      'Sign out on this phone?': 'Uscire da questo telefono?',
      'Sign-in cancelled.': 'Accesso annullato.',
      'Sign-in failed: \$error': 'Accesso non riuscito: \$error',
      'Signed in': 'Effettuato l\'accesso',
      'Simple interface': 'Interfaccia semplice',
      'Start': 'Inizia',
      'Stay signed in': 'Rimani connesso',
      'Subtitle Notes': 'Subtitle Notes',
      'Subtitle\nNotes': 'Subtitle\nNotes',
      'Subtitles in VLC and text in PDFs, through the Windows program.':
          'Sottotitoli in VLC e testo nei PDF, tramite il programma Windows.',
      'Swipe a card right when a word feels familiar. It moves here and stops crowding your library.':
          'Scorri una carta proprio quando una parola ti sembra familiare. Si sposta qui e smette di affollare la tua libreria.',
      'Switch to grid layout': 'Passa al layout della griglia',
      'Switch to list layout': 'Passa al layout dell\'elenco',
      'That is all of them': 'Questo è tutto',
      'The code expired. Ask for a new one.':
          'Il codice è scaduto. Richiedine uno nuovo.',
      'The computer and the browser are connected from You → Connected devices.':
          'Il computer e il browser vengono collegati da Tu → Dispositivi collegati.',
      'The computer and the browser can sign in with the same Google account themselves. Approving a code here is the other way in: scan or type the eight characters they show.':
          'Il computer e il browser possono accedere autonomamente con lo stesso account Google. Approvare un codice qui è il contrario: scansiona o digita gli otto caratteri che mostrano.',
      'The extension makes web subtitles clickable and saves anything you highlight.':
          'L\'estensione rende cliccabili i sottotitoli web e salva tutto ciò che evidenzi.',
      'The games are built from your own library. With \$_minimumPairs words there is enough to play.':
          'I giochi sono creati dalla tua libreria. Con \$_minimumPairs parole c\'è abbastanza per giocare.',
      'The ones you missed are still in your library.':
          'Quelli che ti sei perso sono ancora nella tua libreria.',
      'The word is saved. Its examples need a connection.':
          'La parola è salva. I suoi esempi necessitano di una connessione.',
      'This is how friends find you. Your e-mail is never shown to anyone.':
          'È così che ti trovano gli amici. La tua email non viene mai mostrata a nessuno.',
      'This removes it from every device signed in to your account. To retire a word you already know, swipe right instead.':
          'Questa operazione lo rimuoverà da tutti i dispositivi su cui hai effettuato l\'accesso al tuo account. Per eliminare una parola che già conosci, scorri verso destra.',
      'Translate and save': 'Traduci e salva',
      'Try again': 'Riprova',
      'Try part of the word, its meaning, or the name of what you were watching.':
          'Prova parte della parola, il suo significato o il nome di ciò che stavi guardando.',
      'Turn over two cards and keep them if the word matches its meaning.':
          'Gira due carte e conservale se la parola corrisponde al suo significato.',
      'Turn your latest saved word into a wallpaper. The image is drawn on the phone; nothing is uploaded.':
          'Trasforma la tua ultima parola salvata in uno sfondo. L\'immagine è disegnata sul telefono; non viene caricato nulla.',
      'Two minutes now beats reading the list again.':
          'Due minuti adesso battono la lettura di nuovo dell\'elenco.',
      'Type the code from your computer': 'Digita il codice dal tuo computer',
      'Type the code instead': 'Digitare invece il codice',
      'Type this code on a device that is already signed in: Settings → Connected devices.':
          'Digita questo codice su un dispositivo su cui è già effettuato l\'accesso: Impostazioni → Dispositivi connessi.',
      'Use latest word': 'Usa l\'ultima parola',
      'Useful expression': 'Espressione utile',
      'Waiting for confirmation…': 'In attesa di conferma…',
      'When you share text': 'Quando condividi testo',
      'Where it comes from': 'Da dove viene',
      'Words come back a day after you save them, then less and less often as you get them right.':
          'Le parole ritornano un giorno dopo che le hai salvate, poi sempre meno spesso man mano che le interpreti correttamente.',
      'Words land here from anywhere you are signed in with the same Google account.':
          'Le parole arrivano qui da qualsiasi luogo in cui hai effettuato l\'accesso con lo stesso account Google.',
      'Words you select in VLC now land in this library.':
          'Le parole selezionate in VLC ora arrivano in questa libreria.',
      'Wrong translation?': 'Traduzione sbagliata?',
      'You': 'Tu',
      'Your account, and anything saved under it, is erased from the server for good. This cannot be undone.':
          'Il tuo account e tutto ciò che è salvato al suo interno verrà cancellato definitivamente dal server. Questa operazione non può essere annullata.',
      'Your feed is empty': 'Il tuo feed è vuoto',
      'Your launcher cannot add it directly. Long-press the home screen, choose Widgets, then Subtitle Notes.':
          'Il tuo launcher non può aggiungerlo direttamente. Premi a lungo la schermata iniziale, scegli Widget, quindi Subtitle Notes.',
      'Your library is safe in the cloud. Pull down or try again once you are back online.':
          'La tua biblioteca è al sicuro nel cloud. Tira giù o riprova una volta tornato online.',
      'Your library starts empty': 'La tua libreria inizia vuota',
      'Your words stay in the cloud. Signing back in restores them.':
          'Le tue parole rimangono nel cloud. Il nuovo accesso li ripristina.',
      'about to': 'sto per',
      'afraid to': 'paura di',
      'asking about': 'chiedendo informazioni',
      'asking for': 'chiedendo',
      'backing off': 'fare marcia indietro',
      'busy with': 'occupato con',
      'calling off': 'richiamando',
      'catching up': 'recuperando terreno',
      'certain about': 'certo riguardo',
      'counting on': 'contando su',
      'dealing with': 'affrontare',
      'done with': 'finito con',
      'eager to': 'desideroso di',
      'ending up': 'finendo',
      'figuring out': 'capire',
      'finding out': 'scoprirlo',
      'fine with': 'bene con',
      'free to': 'libero di',
      'giving in': 'arrendersi',
      'giving up': 'arrendersi',
      'going on': 'sta succedendo',
      'happy with': 'felice con',
      'hiding from': 'nascondersi da',
      'holding on': 'trattenendo',
      'holding up': 'reggendo',
      'hoping for': 'sperando',
      'in library': 'in biblioteca',
      'insisting on': 'insistendo su',
      'joining in': 'partecipando',
      'joking about': 'scherzando',
      'keeping from': 'trattenendosi da',
      'looking for': 'cercando',
      'making up': 'truccarsi',
      'moving on': 'andando avanti',
      'pointing out': 'sottolineando',
      'putting off': 'rimandare',
      'quick to': 'veloce a',
      'ready for': 'pronto per',
      'ready to': 'pronto a',
      'running from': 'scappando da',
      'running out': 'esaurendo',
      'showing off': 'mettersi in mostra',
      'showing up': 'presentandosi',
      'sorry for': 'mi dispiace per',
      'sorting out': 'sistemare',
      'stepping in': 'entrando',
      'stuck with': 'bloccato con',
      'suffering from': 'soffrendo di',
      'sure to': 'sicuro di farlo',
      'taking in': 'prendendo dentro',
      'taking off': 'decollare',
      'talking about': 'parlando',
      'thinking about': 'pensando a',
      'waiting for': 'aspettando',
      'willing to': 'disposto a',
      'working out': 'allenarsi',
      'worried about': 'preoccupato per',
      '}, your likes and your friends are erased from the server for good. This cannot be undone.':
          '}, i tuoi Mi piace e i tuoi amici verranno cancellati definitivamente dal server. Questa operazione non può essere annullata.',
      '“\${card.learningLabel}” deleted': '"\${card.learningLabel}" eliminato',
      '“\${card.learningLabel}” is back in your library':
          '"\${card.learningLabel}" è tornato nella tua libreria',
      '“\${card.learningLabel}” marked as learned':
          '“\${card.learningLabel}” contrassegnato come appreso',
    },
    'nl': {
      'Why it means this here': 'Waarom het hier dit betekent',
      'Ask me next time': 'Volgende keer opnieuw vragen',
      'Ask before deleting': 'Vragen voor het verwijderen',
      'When off, swiping a card left deletes it straight away.':
          'Staat dit uit, dan verwijdert een veeg naar links de kaart meteen.',
      'In portrait, hold the middle of the top edge by the camera to translate text in any app. You can turn this off in Settings.':
          'Rechtop houd je het midden van de bovenrand bij de camera vast om tekst in elke app te vertalen. Je kunt dit uitzetten in de instellingen.',
      'To pause some players without their buttons showing, Subtitle Notes may tap the paused video once - the tap you would make yourself. It does not tap anything else.':
          'Om sommige spelers te pauzeren zonder hun knoppen te tonen, kan Subtitle Notes één keer op de gepauzeerde video tikken – zoals jij zelf zou doen. Op niets anders wordt getikt.',
      'Upright, the middle of the top edge by the camera works the same - in any app.':
          'Rechtop werkt het midden van de bovenrand bij de camera net zo – in elke app.',
      'Top of the screen, in any app': 'Boven aan het scherm, in elke app',
      'Hold the middle of the top edge, by the camera, and pick words in any app held upright. TikTok and YouTube pause by themselves; elsewhere, pause first.':
          'Houd het midden van de bovenrand bij de camera vast en kies woorden in elke app die je rechtop houdt. TikTok en YouTube pauzeren vanzelf; pauzeer elders eerst.',
      'The whole subtitle line is translated as soon as the picture stops. You can still pick words with a second finger.':
          'De hele ondertitelregel wordt vertaald zodra het beeld stilstaat. Met een tweede vinger kun je nog steeds woorden kiezen.',
      'Run another finger over the words you want.':
          'Veeg met een andere vinger over de woorden die je wilt.',
      'Appearance and library': 'Weergave en bibliotheek',
      'Whole line': 'Hele regel',
      'Pick words': 'Woorden kiezen',
      'When you hold the edge': 'Als je de rand vasthoudt',
      'Translation': 'Vertaling',
      'Gesture': 'Gebaar',
      'Not set up': 'Niet ingesteld',
      'Off': 'Uit',
      'On': 'Aan',
      'More': 'Meer',
      'Account and devices': 'Account en apparaten',
      'Languages': 'Talen',
      'Saved': 'Bewaard',
      'Why screen access is needed': 'Waarom schermtoegang nodig is',
      'When you hold the left edge over a video, or the top edge by the camera in portrait, Subtitle Notes uses Accessibility access to read visible text or take a screenshot and recognise the words on your phone. It also checks which app is open, on the phone only, so the edge works only where it should.':
          'Als je de linkerrand boven een video vasthoudt, of rechtop de bovenrand bij de camera, gebruikt Subtitle Notes de toegankelijkheidsdienst om zichtbare tekst te lezen of een schermafbeelding te maken en de woorden op je telefoon te herkennen. Ook controleert het, alleen op de telefoon, welke app open is, zodat de rand alleen werkt waar dat hoort.',
      'To translate, the words you select are sent from your phone to Google Translate and to the Subtitle Notes server. Careful mode also sends the surrounding subtitle line to the server for context. On the server, other translation providers may process this text. The screenshot itself stays on your phone.':
          'Voor vertaling gaan de woorden die je selecteert vanaf je telefoon naar Google Translate en naar de server van Subtitle Notes. De nauwkeurige modus stuurt ook de omringende ondertitelregel als context naar de server. Daar kunnen andere vertaaldiensten deze tekst verwerken. De schermafbeelding blijft op je telefoon.',
      'If you save a selection, its text, subtitle context, translation and source app name are stored in your account. You can review before saving or save automatically.':
          'Als je een selectie opslaat, worden de tekst, ondertitelcontext, vertaling en naam van de bron-app in je account bewaard. Je kunt eerst controleren of automatisch opslaan.',
      'This screen access is not used for ads or analytics. You can decline and still use your library.':
          'Deze schermtoegang wordt niet gebruikt voor advertenties of analyses. Je kunt weigeren en je bibliotheek blijven gebruiken.',
      'I agree - continue': 'Ik ga akkoord - verder',
      'Select subtitles over a video. See how screen access works before turning it on.':
          'Selecteer ondertitels boven een video. Bekijk hoe schermtoegang werkt voordat je die inschakelt.',
      'Translation mode': 'Vertaalmodus',
      'Translation appearance': 'Weergave van de vertaling',
      'Card': 'Kaart',
      'Minimal': 'Minimaal',
      'Only the translation is shown.': 'Alleen de vertaling wordt getoond.',
      'Shows the selected text, translation and saving action.':
          'Toont de geselecteerde tekst, vertaling en opslagactie.',
      'Careful': 'Nauwkeurig',
      'Fast': 'Snel',
      'Careful waits for the whole subtitle and then shows one context-aware translation.':
          'De nauwkeurige modus wacht op de hele ondertitel en toont daarna één vertaling met context.',
      'Fast shows one immediate translation of the selected words.':
          'De snelle modus toont meteen een vertaling van de geselecteerde woorden.',
      '@\$handle blocked. Their words are now hidden.':
          '@\$handle is geblokkeerd. Zijn woorden zijn nu verborgen.',
      'A learning space that grows with you':
          'Een leerplek die met je meegroeit',
      'Accept & share': 'Accepteren en delen',
      'Block @\$handle': '@\$handle blokkeren',
      'Block @\$handle?': '@\$handle blokkeren?',
      'Block user': 'Blokkeren',
      'Blocked people': 'Geblokkeerde mensen',
      'Choose from calendar': 'Kies uit agenda',
      'Copy link': 'Link kopiëren',
      'Could not open the link.': 'De link kon niet worden geopend.',
      'Delete “\$word”?': '„\$word” verwijderen?',
      'Hide each other’s profiles and shared words.':
          'Jullie zien elkaars profielen en gedeelde woorden niet meer.',
      'Keep access': 'Toegang houden',
      'Link copied.': 'Link gekopieerd.',
      'Manage blocked people': 'Geblokkeerde mensen beheren',
      'New words will be explained in \$language.':
          'Nieuwe woorden worden uitgelegd in: \$language.',
      'Next slide': 'Volgende dia',
      'Open link': 'Link openen',
      'Previous slide': 'Vorige dia',
      'Read again: “\$meaning”': 'Opnieuw gelezen: „\$meaning”',
      'Safety options': 'Veiligheid',
      'Share safely': 'Veilig delen',
      'Tell us what is wrong. We review safety reports.':
          'Vertel ons wat er mis is. We bekijken veiligheidsmeldingen.',
      'Thanks. Your report about @\$handle was sent.':
          'Bedankt. Je melding over @\$handle is verstuurd.',
      'What is happening?': 'Wat is er aan de hand?',
      'Two devices already': 'Al twee apparaten',
      'A free account can be signed in on two devices at once. Disconnect the one used longest ago and continue here? Your words stay in the account. With Director’s Cut there is no limit.':
          'Een gratis account kan op twee apparaten tegelijk ingelogd zijn. Het langst niet gebruikte apparaat loskoppelen en hier verdergaan? Je woorden blijven in het account. Met Director’s Cut is er geen limiet.',
      'Disconnect it': 'Loskoppelen',
      'Director’s Cut: any number of devices.': 'Director’s Cut: onbeperkt aantal apparaten.',
      'In use: \$used of \$limit. Director’s Cut has no limit.':
          'In gebruik: \$used van \$limit. Director’s Cut heeft geen limiet.',
      'this device': 'dit apparaat',
      'A free account can be signed in on two devices at once; Director’s Cut, on any number.':
          'Een gratis account kan op twee apparaten tegelijk ingelogd zijn; Director’s Cut op zoveel als je wilt.',
      'What language should new cards use?':
          'In welke taal moeten nieuwe kaarten worden uitgelegd?',
      'This is saved to your Google account and follows you to the browser and computer.':
          'Dit wordt in je account bewaard en geldt ook in de browser en op de computer.',
      'Double tap on the edge rewinds by':
          'Dubbeltikken op de rand spoelt terug met',
      'Silent pause and rewind need notification access. Subtitle Notes does not read or store your notifications.':
          'Voor stil pauzeren en terugspoelen heeft Subtitle Notes toegang tot meldingen nodig. Je meldingen worden niet gelezen of bewaard.',
      'Allow playback control': 'Afspeelbediening toestaan',
      'Subtitle size': 'Grootte van ondertitels',
      'Caption size is player-specific. In YouTube: Profile > Settings > Captions > Caption size and style. Other players may use Android caption settings; websites set their own.':
          'De grootte hangt af van de speler. In YouTube: Profiel > Instellingen > Ondertiteling > Grootte en stijl van ondertiteling. Andere spelers gebruiken soms Android-instellingen; websites hebben hun eigen opties.',
      'Translate in any player': 'Vertalen in elke speler',
      'Let it run in the background': 'Op de achtergrond laten draaien',
      'Your phone puts apps to sleep in the background, and then the edge stops working. Allow Subtitle Notes to keep running.':
          'Je telefoon laat apps op de achtergrond slapen en dan werkt de rand niet meer. Sta Subtitle Notes toe om te blijven draaien.',
      'Open Settings, then Accessibility, and turn on Subtitle Notes.':
          'Open Instellingen → Toegankelijkheid en zet Subtitle Notes aan.',
      'While a video plays in landscape, hold the left edge of the screen: the frame stops. Run another finger over the subtitle to see its translation. Let go and the video carries on.':
          'Houd tijdens een liggende video de linkerrand van het scherm vast: het beeld staat stil. Veeg met een andere vinger over de ondertitel om de vertaling te zien. Laat los en de video gaat verder.',
      'On. Works in YouTube, VLC, browsers and most players; not in Netflix and other apps that block screenshots.':
          'Aan. Werkt in YouTube, VLC, browsers en de meeste spelers; niet in Netflix en andere apps die schermafbeeldingen blokkeren.',
      'Width of the edge': 'Breedte van de rand',
      'Narrow': 'Smal',
      'Normal': 'Normaal',
      'Wide': 'Breed',
      'Turn off': 'Uitzetten',
      'Turn on': 'Aanzetten',
      'Level': 'Niveau',
      'Free': 'Gratis',
      'Works until': 'Geldig tot',
      'Used differently': 'In een andere betekenis',
      'Open on Tatoeba': 'Openen op Tatoeba',
      'Written by people · Tatoeba': 'Geschreven door mensen · Tatoeba',
      'Looking for sentences people wrote…': 'Zoeken naar zinnen die mensen schreven…',
      'In a sentence you have not seen': 'In een zin die je nog niet hebt gezien',
      'In your scene': 'In jouw scène',
      'Sentences from Tatoeba, CC BY 2.0 FR. Tap one to see it there.': 'Zinnen van Tatoeba, CC BY 2.0 FR. Tik op een zin om hem daar te zien.',
      'Welcome to Director’s Cut': 'Welkom bij Director’s Cut',
      'Director’s Cut is on for this whole account: the phone, the browser and the computer.': 'Director’s Cut geldt voor je hele account: op de telefoon, in de browser en op de computer.',
      'No daily limit on careful translations': 'Zorgvuldige lezingen zonder daglimiet',
      'Any number of devices at once': 'Zoveel apparaten tegelijk als je wilt',
      'The same Director’s Cut in the browser and on the computer': 'Dezelfde Director’s Cut in de browser en op de computer',
      'Monthly': 'Maandelijks',
      'Yearly': 'Jaarlijks',
      'a month': 'per maand',
      'a year': 'per jaar',
      'Get Director’s Cut': 'Neem Director’s Cut',
      'Renews automatically until you cancel. Cancel any time in Google Play.': 'Wordt automatisch verlengd tot je opzegt. Opzeggen kan altijd in Google Play.',
      'Restore purchase': 'Aankoop herstellen',
      'Manage subscription': 'Abonnement beheren',
      'The payment is being processed. Director’s Cut turns on as soon as Google confirms it.': 'De betaling wordt verwerkt. Director’s Cut gaat aan zodra Google die bevestigt.',
      'The purchase did not go through.': 'De aankoop is niet gelukt.',
      'No subscription was found on this Google account.': 'Er is geen abonnement gevonden op dit Google-account.',
      'No daily limit. Every word gets the careful reading, however many you save in a day.':
          'Geen daglimiet. Elk woord krijgt de zorgvuldige lezing, hoeveel je er op een dag ook opslaat.',
      'You are reading on your own key, so nothing here is counted.':
          'Je leest met je eigen sleutel, dus hier wordt niets geteld.',
      'Ten readings a day are free. Words still save after that - the meaning comes from the dictionary instead of a reading of the whole line.':
          'Tien lezingen per dag zijn gratis. Woorden blijven daarna ook bewaard - de betekenis komt dan uit het woordenboek in plaats van uit een lezing van de hele regel.',
      'Read today': 'Vandaag gelezen',
      'Your own key': 'Je eigen sleutel',
      'A key of your own lifts the ceiling. It is sealed on the server the moment it arrives and is never shown again - not here, not anywhere.':
          'Een eigen sleutel haalt de limiet weg. Hij wordt op de server versleuteld zodra hij binnenkomt en wordt nooit meer getoond - hier niet en nergens anders.',
      'Use my own key': 'Mijn eigen sleutel gebruiken',
      'Replace the key': 'Sleutel vervangen',
      'Remove the key': 'Sleutel verwijderen',
      'Paste the key': 'Plak de sleutel',
      'The key is in place.': 'De sleutel staat klaar.',
      'The key is gone.': 'De sleutel is verwijderd.',
      'As in the file': 'Zoals in het bestand',
      'Connect your phone': 'Verbind je telefoon',
      'Settings': 'Instellingen',
      'Sources': 'Bronnen',
      'System language': 'Systeemtaal',
      'Not the word - what it means here': 'Niet het woord, maar de betekenis',
      'A dictionary translates the word by itself. Here the whole sentence is read, so the word gets the meaning it has in it.':
          'Een woordenboek vertaalt het woord op zichzelf. Hier wordt de hele zin gelezen, dus krijgt het woord de betekenis die het daarin heeft.',
      'Saving a word is one movement': 'Een woord bewaren is één beweging',
      'In the browser and on the computer: hold the key and drag across a word in the subtitles. On the phone: select any text and pick Subtitle Notes from the menu.':
          'In de browser en op de computer: houd de toets vast en sleep over een woord in de ondertitel. Op de telefoon: selecteer een tekst en kies Subtitle Notes in het menu.',
      'One library on every device': 'Eén bibliotheek op al je apparaten',
      'One Google sign-in. A word saved in the browser is here on the phone straight away.':
          'Eén keer inloggen met Google. Een woord dat je in de browser bewaart, staat meteen hier op je telefoon.',
      'Words come back until they stay': 'Woorden komen terug tot ze blijven',
      'First after a day, then after three, then after a week. What you forget is shown more often.':
          'Eerst na een dag, dan na drie, dan na een week. Wat je vergeet, komt vaker terug.',
      'days between repeats': 'dagen tussen herhalingen',
      'Begin': 'Beginnen',
      'How it works': 'Hoe het werkt',
      'The four screens shown the first time, in case you went past them.':
          'De vier schermen van de eerste keer, mocht je ze voorbij zijn gegaan.',
      'Show again': 'Opnieuw tonen',
      'Skip': 'Overslaan',
      'Next': 'Verder',
      'No one wants a criminal record.': 'niemand wil een strafblad',
      'No one wants a best-ever score.': 'niemand wil een record',
      'A dictionary': 'Een woordenboek',
      'Browser': 'Browser',
      'Computer': 'Computer',
      'One library': 'Eén bibliotheek',
      'Save your first word': 'Bewaar je eerste woord',
      'Move a word to Learned': 'Verplaats een woord naar Geleerd',
      'Keep': 'Behouden',
      'The card is removed from every device. This cannot be undone.':
          'De kaart verdwijnt van alle apparaten. Dit kan niet ongedaan worden gemaakt.',
      'Back to the library': 'Terug naar de bibliotheek',
      'saved': 'bewaard',
      'sources': 'bronnen',
      'learned': 'geleerd',
      'turns': 'beurten',
      'words revisited. The ones you knew will come back later than the ones you did not.':
          'woorden herhaald. Die je kende komen later terug dan de andere.',
      'The games are built from your own library. With %d words there is enough to play.':
          'De spellen komen uit je eigen bibliotheek. Met %d woorden valt er te spelen.',
      'Collector': 'Verzamelaar',
      'Channel surfer': 'Zapper',
      'Wide net': 'Wijd net',
      'Deep dive': 'Diepe duik',
      'Phrasebook': 'Taalgids',
      'Retired': 'Met pensioen',
      'Save %d words in total': 'In totaal %d woorden bewaren',
      'Save a word from a series': 'Een woord uit een serie bewaren',
      'Take words from %d different series':
          'Woorden uit %d verschillende series halen',
      'Catch words in %d different videos':
          'Woorden vangen in %d verschillende video’s',
      'Pick up words in %d episodes of one series':
          'Woorden oppikken in %d afleveringen van één serie',
      'Save %d expressions, not single words':
          '%d uitdrukkingen bewaren, geen losse woorden',
      'Move %d words to Learned': '%d woorden naar Geleerd verplaatsen',
      'Everything unlocked.': 'Alles vrijgespeeld.',
      'Open a film': 'Een film openen',
      'Open a film and drag across a word in the subtitle. Ctrl+Alt+S saves selected text from any other program.':
          'Open een film en sleep over een woord in de ondertitel. Ctrl+Alt+S bewaart geselecteerde tekst uit elk ander programma.',
      'Google refused this build': 'Google weigerde deze versie',
      'Keep what space read': 'Bewaren wat de spatiebalk leest',
      'Deleted': 'Verwijderd',
      'Offline': 'Offline',
      'Interface': 'Interface',
      'No connection - try again later.':
          'Geen verbinding - probeer het later opnieuw.',
      'No connection - the language was not changed.':
          'Geen verbinding - de taal is niet gewijzigd.',
      'Saved on this phone - reconnect to refresh it.':
          'Op deze telefoon bewaard - maak opnieuw verbinding om het te verversen.',
      'Sound': 'Geluid',
      'Subtitles': 'Ondertitels',
      'Answer stays': 'Antwoord blijft',
      'Arrows jump': 'Pijltjes springen',
      'Space reads the line': 'Spatie leest de regel',
      'until the next one': 'tot de volgende',
      'on': 'aan',
      'off': 'uit',
      'Applies when a film is opened with Subtitle Notes.':
          'Geldt wanneer een film met Subtitle Notes wordt geopend.',
      'A film without the chosen language plays with its own first track.':
          'Een film zonder de gekozen taal speelt met zijn eigen eerste spoor.',
      'Subtitle Notes could not reach the cloud library.':
          'Subtitle Notes kon de bibliotheek in de cloud niet bereiken.',
      'Nothing saved here yet': 'Hier is nog niets bewaard',
      'No matches': 'Geen resultaten',
      'Select a subtitle line in VLC and it appears here.':
          'Markeer een ondertitelregel in VLC en die verschijnt hier.',
      'Try a different word.': 'Probeer een ander woord.',
      'All words': 'Alle woorden',
      'Other meanings': 'Andere betekenissen',
      'words': 'woorden',
      'Switch theme': 'Thema wisselen',
      'Refresh': 'Vernieuwen',
      'Films in VLC': 'Films in VLC',
      'Disconnect': 'Loskoppelen',
      'Disconnect this computer?': 'Deze computer loskoppelen?',
      'Stay connected': 'Verbonden blijven',
      'VLC will stop sending selections until you pair again. Nothing already saved is removed.':
          'VLC stuurt niets meer tot je opnieuw verbindt. Niets van wat al bewaard is, wordt verwijderd.',
      'Update': 'Bijwerken',
      'Connect this computer': 'Deze computer verbinden',
      'A browser window opens for the sign-in.':
          'Voor het aanmelden opent een browservenster.',
      'or': 'of',
      'Or approve the code in the phone app':
          'Of keur de code goed in de telefoon-app',
      'Copy code': 'Code kopiëren',
      'Code copied': 'Code gekopieerd',
      'Waiting for the phone…': 'Wachten op de telefoon…',
      'Creating a code…': 'Code wordt aangemaakt…',
      'Waiting to be sent': 'Wacht op verzending',
      'Words you select in VLC land in the same library as the ones you save on your phone.':
          'Woorden die je in VLC markeert, komen in dezelfde bibliotheek als die je op je telefoon bewaart.',
      'Sync with the app': 'Synchroniseren met de app',
      'One account for phone, computer and browser.':
          'Eén account voor telefoon, computer en browser.',
      'What does it mean here?': 'Wat betekent het hier?',
      'Your wording': 'Jouw versie',
      'My wording': 'Mijn versie',
      'Saved. If others write the same, it becomes the default.':
          'Bewaard. Schrijven anderen hetzelfde, dan wordt het de standaard.',
      'Saved - enough people agree, so this is the default now.':
          'Bewaard - genoeg mensen zijn het eens, dit is nu de standaard.',
      '\$_correct of \${_queue.length}': '\$_correct van \${_queue.length}',
      '\$_total words revisited. The ones you knew will come back later than the ones you did not.':
          '\$_total woorden opnieuw bekeken. Degenen die je kende, zullen later terugkomen dan degenen die je niet kende.',
      '\$count words to revisit': '\$count woorden om opnieuw te bekijken',
      '\$line  _____': '\$line _____',
      '\${person.handle} added. Their words appear in your feed.':
          '\${person.handle} toegevoegd. Hun woorden verschijnen in uw feed.',
      '\${person.handle} removed.': '\${person.handle} verwijderd.',
      '\${person.wordCount} words saved':
          '\${person.wordCount} woorden opgeslagen',
      '\${stats.unlocked} unlocked': '\${stats.unlocked} ontgrendeld',
      '\${widget.profile!.friendCount} friends · \${widget.profile!.followerCount} added you':
          '\${widget.profile!.friendCount} vrienden · \${widget.profile!.followerCount} heeft je toegevoegd',
      '1 word saved': '1 woord opgeslagen',
      '1 word to revisit': '1 woord om opnieuw te bekijken',
      'A card on your home screen that rotates through your saved words. Tap it to open the full explanation.':
          'Een kaart op je startscherm die door je opgeslagen woorden draait. Tik erop om de volledige uitleg te openen.',
      'A line from something you watched, with one word missing. Pick the one that belongs.':
          'Een zin uit iets dat je hebt bekeken, waarbij één woord ontbreekt. Kies degene die erbij hoort.',
      'A preview opens first so you can edit the phrase and its source.':
          'Er wordt eerst een voorbeeld geopend, zodat u de zin en de bron ervan kunt bewerken.',
      'Achievements': 'Prestaties',
      'Add': 'Toevoegen',
      'Add to home screen': 'Toevoegen aan startscherm',
      'Added': 'Toegevoegd',
      'Again': 'Nogmaals',
      'All \$saved saved \${saved == 1 ? ':
          'Alle \$saved opgeslagen \${saved == 1 ?',
      'All \${stats.unlocked} levels. Keep saving what you like.':
          'Alle \${stats.unlocked}-niveaus. Blijf bewaren wat je leuk vindt.',
      'All meanings': 'Alle betekenissen',
      'All of them': 'Allemaal',
      'Allow the camera in Android settings, or go back and type the eight-character code instead.':
          'Sta de camera toe in de Android-instellingen, of ga terug en typ in plaats daarvan de code van acht tekens.',
      'Already signed in elsewhere? Use a code':
          'Al elders ingelogd? Gebruik een code',
      'Android selection': 'Android-selectie',
      'Appearance': 'Uiterlijk',
      'At least 3 characters': 'Minimaal 3 tekens',
      'At most 20 characters': 'Maximaal 20 tekens',
      'Auto': 'Automatisch',
      'Back': 'Terug',
      'Back to practice': 'Terug naar de praktijk',
      'CLOSEST ACHIEVEMENT': 'DICHTBIJSTE REALISATIE',
      'Cancel': 'Annuleer',
      'Cards': 'Kaarten',
      'Change nickname': 'Bijnaam wijzigen',
      'Change your nickname': 'Verander je bijnaam',
      'Clear search': 'Duidelijke zoekopdracht',
      'Close': 'Sluiten',
      'Close practice': 'Oefenen sluiten',
      'Close the scanner': 'Sluit de scanner',
      'Code \${widget.code} came from a Subtitle Notes window. It can then send words into your library.':
          'Code \${widget.code} kwam uit een venster van Subtitle Notes. Het kan daarna woorden naar je bibliotheek sturen.',
      'Compact cards': 'Compacte kaarten',
      'Computer connected': 'Computer aangesloten',
      'Confirm the placement on your home screen.':
          'Bevestig de plaatsing op uw startscherm.',
      'Connect': 'Verbinden',
      'Connect a device': 'Sluit een apparaat aan',
      'Connect securely': 'Maak veilig verbinding',
      'Connect this computer?': 'Deze computer aansluiten?',
      'Connected devices': 'Verbonden apparaten',
      'Continue': 'Ga door',
      'Continue with Google': 'Ga verder met Google',
      'Could not add the widget.': 'Kan de widget niet toevoegen.',
      'Could not change the lock screen.':
          'Kan het vergrendelscherm niet wijzigen.',
      'Dark': 'Donker',
      'Delete': 'Verwijderen',
      'Delete account': 'Account verwijderen',
      'Delete for good': 'Voorgoed verwijderen',
      'Delete this word': 'Verwijder dit woord',
      'Delete this word?': 'Dit woord verwijderen?',
      'Delete your account?': 'Uw account verwijderen?',
      'Delete “\${card.learningLabel}”?':
          '“\${card.learningLabel}” verwijderen?',
      'Deleting erases your words from the server. Signing out leaves them there.':
          'Als u verwijdert, worden uw woorden van de server gewist. Als u zich afmeldt, blijven ze daar staan.',
      'Details unavailable': 'Details niet beschikbaar',
      'Device connected to your library':
          'Apparaat verbonden met uw bibliotheek',
      'Dismiss this hint': 'Negeer deze hint',
      'Done': 'Klaar',
      'Easy': 'Gemakkelijk',
      'Every level unlocked': 'Elk niveau ontgrendeld',
      'Every line filled correctly.': 'Elke regel correct ingevuld.',
      'Every word you stop to look up, kept in one place and translated where you found it.':
          'Elk woord stop je om op te zoeken, wordt op één plek bewaard en vertaald waar je het hebt gevonden.',
      'Everything unlocked': 'Alles ontgrendeld',
      'Examples': 'Voorbeelden',
      'Fill the line': 'Vul de lijn',
      'Film, series or source': 'Film, serie of bron',
      'Find someone by nickname': 'Zoek iemand op bijnaam',
      'Fit more words on one screen.': 'Plaats meer woorden op één scherm.',
      'Follow your phone, or choose the language Subtitle Notes uses.':
          'Volg je telefoon of kies de taal die Subtitle Notes gebruikt.',
      'Found in \$_moves turns.': 'Gevonden in \$_moves beurten.',
      'Friends': 'Vrienden',
      'Friends find you as @\${widget.profile!.nickname}.':
          'Vrienden vinden je als @\${widget.profile!.nickname}.',
      'Full translation': 'Volledige vertaling',
      'Google did not return an identity token.':
          'Google heeft geen identiteitstoken geretourneerd.',
      'Google refused this build (\${error.code.name}). Use "Use a code" below instead.':
          'Google heeft deze build geweigerd (\${error.code.name}). Gebruik in plaats daarvan \'Gebruik een code\' hieronder.',
      'Google sign-in is not supported on this device.':
          'Inloggen bij Google wordt niet ondersteund op dit apparaat.',
      'Hidden card': 'Verborgen kaart',
      'Home-screen widget': 'Startschermwidget',
      'I know this': 'Ik weet dit',
      'In the browser': 'In de browser',
      'Interface language': 'Interfacetaal',
      'It is removed from every device signed in to your account.':
          'Het wordt verwijderd van elk apparaat waarop u bent ingelogd op uw account.',
      'Just your words and a search box. Hides practice, friends and the achievement panel.':
          'Alleen uw woorden en een zoekvak. Verbergt oefeningen, vrienden en het prestatiepaneel.',
      'Keep it': 'Bewaar het',
      'Keep my account': 'Bewaar mijn account',
      'Keep only the words, or open up practice and friends too.':
          'Houd alleen de woorden vast, of open ook oefeningen en vrienden.',
      'Keeps the scene around each meaning.':
          'Houdt de scène rond elke betekenis.',
      'Key word': 'Sleutelwoord',
      'Knew it': 'Wist het',
      'Language of the cards': 'Taal van de kaarten',
      'Learned': 'Geleerd',
      'Letters, numbers, dots and underscores only':
          'Alleen letters, cijfers, punten en onderstrepingstekens',
      'Library': 'Bibliotheek',
      'Light': 'Licht',
      'Like this word': 'Zoals dit woord',
      'List': 'Lijst',
      'Lock screen': 'Vergrendelscherm',
      'Lock screen updated with your latest word.':
          'Vergrendelscherm bijgewerkt met uw laatste woord.',
      'Match the pairs': 'Match de paren',
      'Needs a few more words saved from a subtitle line.':
          'Er moeten nog een paar woorden worden bewaard van een ondertitelregel.',
      'New words are explained in this language. Ones already saved keep the language they were written in.':
          'Nieuwe woorden worden in deze taal uitgelegd. Degenen die al zijn opgeslagen, behouden de taal waarin ze zijn geschreven.',
      'New words will be explained in \${cardLanguages[code]}.':
          'Nieuwe woorden worden uitgelegd in \${cardLanguages[code]}.',
      'No camera access': 'Geen cameratoegang',
      'No connection': 'Geen verbinding',
      'No connection. The account was not deleted.':
          'Geen verbinding. Het account is niet verwijderd.',
      'Nobody found': 'Niemand gevonden',
      'Not a single wrong turn.': 'Geen enkele verkeerde afslag.',
      'Not now': 'Niet nu',
      'Nothing due right now': 'Er is op dit moment niets verschuldigd',
      'Nothing here expires. Every level is a running total of what you have already saved.':
          'Niets verloopt hier. Elk niveau is een lopend totaal van wat je al hebt opgeslagen.',
      'Nothing matches': 'Niets komt overeen',
      'Nothing retired yet': 'Er is nog niets met pensioen',
      'Off keeps your library private; you can still see theirs.':
          'Uit houdt uw bibliotheek privé; je kunt die van hen nog steeds zien.',
      'On Windows or in Chrome press Connect. The eight-character code expires in ten minutes and works only once.':
          'In Windows of Chrome drukt u op Verbinden. De code van acht tekens vervalt binnen tien minuten en werkt slechts één keer.',
      'On a computer': 'Op een computer',
      'On this phone': 'Op deze telefoon',
      'One account connects your phone, computer and browser. No password to remember.':
          'Eén account verbindt uw telefoon, computer en browser. Geen wachtwoord om te onthouden.',
      'People are found by nickname. Ask your friend which one they picked in Subtitle Notes.':
          'Mensen zijn te vinden via hun bijnaam. Vraag je vriend welke bijnaam hij of zij in Subtitle Notes heeft gekozen.',
      'Phone': 'Telefoon',
      'Pick a nickname': 'Kies een bijnaam',
      'Pick a nickname so friends can find you.':
          'Kies een bijnaam zodat vrienden je kunnen vinden.',
      'Play': 'Spelen',
      'Play again': 'Speel opnieuw',
      'Point at the code on your computer': 'Wijs naar de code op uw computer',
      'Practice': 'Oefen',
      'Practice needs the library. Try again in a moment.':
          'De praktijk heeft de bibliotheek nodig. Probeer het zo nog eens.',
      'Pull down once you are back online.':
          'Trek omlaag zodra u weer online bent.',
      'Read again: “\${fresh.primaryMeaning}”':
          'Nog eens lezen: “\${fresh.primaryMeaning}”',
      'Reading the line again…': 'Lees de regel nog eens…',
      'Remove like': 'Verwijder like',
      'Retry': 'Opnieuw proberen',
      'Return \${card.learningLabel} to the library':
          'Stuur \${card.learningLabel} terug naar de bibliotheek',
      'Review': 'Herhalen',
      'Round complete': 'Rond compleet',
      'SAVED WORD': 'OPGESLAGEN WOORD',
      'Same in other words': 'Hetzelfde met andere woorden',
      'Save': 'Opslaan',
      'Save a few more words': 'Bewaar nog een paar woorden',
      'Save a word first.': 'Bewaar eerst een woord.',
      'Save now': 'Nu opslaan',
      'Save selected subtitles': 'Geselecteerde ondertitels opslaan',
      'Save this selection': 'Bewaar deze selectie',
      'Saved and translated instantly, without an extra tap.':
          'Direct opgeslagen en vertaald, zonder extra tik.',
      'Saving to your library': 'Opslaan in uw bibliotheek',
      'Scan the QR code instead': 'Scan in plaats daarvan de QR-code',
      'Scene context': 'Scènecontext',
      'Search a nickname above to add someone. Words you both save show up here, and you can like them.':
          'Zoek hierboven een bijnaam om iemand toe te voegen. Woorden die jullie allebei opslaan, worden hier weergegeven en je kunt ze leuk vinden.',
      'Search your words': 'Zoek je woorden',
      'Select text anywhere, then pick Subtitle Notes from the menu.':
          'Selecteer ergens tekst en kies vervolgens Subtitle Notes in het menu.',
      'Select text in any app, tap Share, then Subtitle Notes.':
          'Selecteer tekst in een app, tik op Delen en vervolgens op Subtitle Notes.',
      'Selected subtitle': 'Geselecteerde ondertitel',
      'Selected text': 'Geselecteerde tekst',
      'Show my words to friends': 'Laat mijn woorden aan vrienden zien',
      'Show the meaning': 'Laat de betekenis zien',
      'Show the original line': 'Laat de originele regel zien',
      'Sign out': 'Meld u af',
      'Sign out on this phone': 'Meld u af op deze telefoon',
      'Sign out on this phone?': 'Uitloggen op deze telefoon?',
      'Sign-in cancelled.': 'Inloggen geannuleerd.',
      'Sign-in failed: \$error': 'Inloggen mislukt: \$error',
      'Signed in': 'Ingelogd',
      'Simple interface': 'Eenvoudige interface',
      'Start': 'Begin',
      'Stay signed in': 'Blijf ingelogd',
      'Subtitle Notes': 'Subtitle Notes',
      'Subtitle\nNotes': 'Subtitle\nNotes',
      'Subtitles in VLC and text in PDFs, through the Windows program.':
          'Ondertiteling in VLC en tekst in PDF\'s, via het Windows-programma.',
      'Swipe a card right when a word feels familiar. It moves here and stops crowding your library.':
          'Veeg een kaart naar rechts als een woord bekend aanvoelt. Het verplaatst zich hierheen en stopt met het verdringen van uw bibliotheek.',
      'Switch to grid layout': 'Schakel over naar rasterindeling',
      'Switch to list layout': 'Schakel over naar de lijstindeling',
      'That is all of them': 'Dat zijn ze allemaal',
      'The code expired. Ask for a new one.':
          'De code is verlopen. Vraag om een ​​nieuwe.',
      'The computer and the browser are connected from You → Connected devices.':
          'De computer en de browser zijn verbonden via U → Verbonden apparaten.',
      'The computer and the browser can sign in with the same Google account themselves. Approving a code here is the other way in: scan or type the eight characters they show.':
          'De computer en de browser kunnen zelf inloggen met hetzelfde Google-account. Het goedkeuren van een code is hier andersom: scan of typ de acht tekens die ze weergeven.',
      'The extension makes web subtitles clickable and saves anything you highlight.':
          'De extensie maakt webondertitels klikbaar en bewaart alles wat u markeert.',
      'The games are built from your own library. With \$_minimumPairs words there is enough to play.':
          'De spellen worden opgebouwd vanuit je eigen bibliotheek. Met \$_minimumPairs woorden is er genoeg om te spelen.',
      'The ones you missed are still in your library.':
          'Degenen die je hebt gemist, staan ​​nog steeds in je bibliotheek.',
      'The word is saved. Its examples need a connection.':
          'Het woord is gered. De voorbeelden hebben een verbinding nodig.',
      'This is how friends find you. Your e-mail is never shown to anyone.':
          'Dit is hoe vrienden je vinden. Uw e-mailadres wordt nooit aan iemand getoond.',
      'This removes it from every device signed in to your account. To retire a word you already know, swipe right instead.':
          'Hierdoor wordt het verwijderd van elk apparaat waarop u bent ingelogd op uw account. Als u een woord dat u al kent, wilt verwijderen, veegt u naar rechts.',
      'Translate and save': 'Vertalen en opslaan',
      'Try again': 'Probeer het opnieuw',
      'Try part of the word, its meaning, or the name of what you were watching.':
          'Probeer een deel van het woord, de betekenis ervan of de naam van waar je naar keek.',
      'Turn over two cards and keep them if the word matches its meaning.':
          'Draai twee kaarten om en bewaar ze als het woord overeenkomt met de betekenis.',
      'Turn your latest saved word into a wallpaper. The image is drawn on the phone; nothing is uploaded.':
          'Verander uw laatst opgeslagen woord in een achtergrond. De afbeelding wordt op de telefoon getekend; er wordt niets geüpload.',
      'Two minutes now beats reading the list again.':
          'Twee minuten zijn nu beter dan de lijst opnieuw lezen.',
      'Type the code from your computer': 'Typ de code vanaf uw computer',
      'Type the code instead': 'Typ in plaats daarvan de code',
      'Type this code on a device that is already signed in: Settings → Connected devices.':
          'Typ deze code op een apparaat dat al is aangemeld: Instellingen → Verbonden apparaten.',
      'Use latest word': 'Gebruik het nieuwste woord',
      'Useful expression': 'Nuttige uitdrukking',
      'Waiting for confirmation…': 'Wachten op bevestiging…',
      'When you share text': 'Wanneer u tekst deelt',
      'Where it comes from': 'Waar het vandaan komt',
      'Words come back a day after you save them, then less and less often as you get them right.':
          'Woorden komen een dag nadat je ze hebt opgeslagen terug, en steeds minder vaak als je ze goed hebt.',
      'Words land here from anywhere you are signed in with the same Google account.':
          'Woorden komen hier terecht, waar u ook bent ingelogd met hetzelfde Google-account.',
      'Words you select in VLC now land in this library.':
          'Woorden die je in VLC selecteert, komen nu in deze bibliotheek terecht.',
      'Wrong translation?': 'Verkeerde vertaling?',
      'You': 'Jij',
      'Your account, and anything saved under it, is erased from the server for good. This cannot be undone.':
          'Uw account en alles wat eronder is opgeslagen, wordt voorgoed van de server verwijderd. Dit kan niet ongedaan worden gemaakt.',
      'Your feed is empty': 'Je feed is leeg',
      'Your launcher cannot add it directly. Long-press the home screen, choose Widgets, then Subtitle Notes.':
          'Je launcher kan dit niet rechtstreeks toevoegen. Houd het startscherm lang ingedrukt, kies Widgets en vervolgens Subtitle Notes.',
      'Your library is safe in the cloud. Pull down or try again once you are back online.':
          'Uw bibliotheek staat veilig in de cloud. Haal het omlaag of probeer het opnieuw zodra je weer online bent.',
      'Your library starts empty': 'Uw bibliotheek begint leeg',
      'Your words stay in the cloud. Signing back in restores them.':
          'Je woorden blijven in de cloud. Als u zich opnieuw aanmeldt, worden ze hersteld.',
      'about to': 'over naar',
      'afraid to': 'bang om',
      'asking about': 'vragen over',
      'asking for': 'vragen om',
      'backing off': 'zich terugtrekken',
      'busy with': 'bezig met',
      'calling off': 'afbellen',
      'catching up': 'inhalen',
      'certain about': 'zeker over',
      'counting on': 'op rekenen',
      'dealing with': 'omgaan met',
      'done with': 'klaar met',
      'eager to': 'graag',
      'ending up': 'eindigend',
      'figuring out': 'uitzoeken',
      'finding out': 'uitzoeken',
      'fine with': 'prima met',
      'free to': 'vrij om',
      'giving in': 'toegeven',
      'giving up': 'opgeven',
      'going on': 'aan de hand',
      'happy with': 'blij mee',
      'hiding from': 'zich voor verbergen',
      'holding on': 'vasthouden',
      'holding up': 'vasthouden',
      'hoping for': 'hopend op',
      'in library': 'in bibliotheek',
      'insisting on': 'aandringen op',
      'joining in': 'meedoen',
      'joking about': 'grapjes over',
      'keeping from': 'van houden',
      'looking for': 'op zoek naar',
      'making up': 'opmaken',
      'moving on': 'verder gaan',
      'pointing out': 'erop wijzen',
      'putting off': 'uitstellen',
      'quick to': 'snel naar',
      'ready for': 'klaar voor',
      'ready to': 'klaar om',
      'running from': 'weglopen van',
      'running out': 'opraken',
      'showing off': 'pronken',
      'showing up': 'verschijnen',
      'sorry for': 'sorry voor',
      'sorting out': 'uitzoeken',
      'stepping in': 'binnenstappen',
      'stuck with': 'vast met',
      'suffering from': 'lijden aan',
      'sure to': 'zeker',
      'taking in': 'innemen',
      'taking off': 'opstijgen',
      'talking about': 'over praten',
      'thinking about': 'nadenken over',
      'waiting for': 'wachten op',
      'willing to': 'bereid om',
      'working out': 'uitwerken',
      'worried about': 'bezorgd over',
      '}, your likes and your friends are erased from the server for good. This cannot be undone.':
          '}, je likes en je vrienden worden voorgoed van de server verwijderd. Dit kan niet ongedaan worden gemaakt.',
      '“\${card.learningLabel}” deleted': '“\${card.learningLabel}” verwijderd',
      '“\${card.learningLabel}” is back in your library':
          '“\${card.learningLabel}” is terug in uw bibliotheek',
      '“\${card.learningLabel}” marked as learned':
          '“\${card.learningLabel}” gemarkeerd als geleerd',
    },
    'pl': {
      'Why it means this here': 'Dlaczego tu znaczy właśnie to',
      'Ask me next time': 'Pytaj następnym razem',
      'Ask before deleting': 'Pytaj przed usunięciem',
      'When off, swiping a card left deletes it straight away.':
          'Gdy wyłączone, przesunięcie karty w lewo od razu ją usuwa.',
      'In portrait, hold the middle of the top edge by the camera to translate text in any app. You can turn this off in Settings.':
          'W pionie przytrzymaj środek górnej krawędzi przy aparacie, aby przetłumaczyć tekst w dowolnej aplikacji. Możesz to wyłączyć w ustawieniach.',
      'To pause some players without their buttons showing, Subtitle Notes may tap the paused video once - the tap you would make yourself. It does not tap anything else.':
          'Aby zatrzymać niektóre odtwarzacze bez pokazywania ich przycisków, Subtitle Notes może raz dotknąć zatrzymanego filmu – tak samo, jak dotyka się go palcem. Niczego innego nie dotyka.',
      'Upright, the middle of the top edge by the camera works the same - in any app.':
          'W pionie tak samo działa środek górnej krawędzi przy aparacie – w każdej aplikacji.',
      'Top of the screen, in any app': 'Na górze ekranu, w każdej aplikacji',
      'Hold the middle of the top edge, by the camera, and pick words in any app held upright. TikTok and YouTube pause by themselves; elsewhere, pause first.':
          'Przytrzymaj środek górnej krawędzi przy aparacie i wybieraj słowa w dowolnej aplikacji w pionie. TikTok i YouTube same się zatrzymują, w innych najpierw zatrzymaj.',
      'The whole subtitle line is translated as soon as the picture stops. You can still pick words with a second finger.':
          'Cała linijka napisów zostaje przetłumaczona, gdy tylko obraz się zatrzyma. Drugim palcem nadal możesz wybrać słowa.',
      'Run another finger over the words you want.':
          'Przesuń drugim palcem po wybranych słowach.',
      'Appearance and library': 'Wygląd i biblioteka',
      'Whole line': 'Cała linijka',
      'Pick words': 'Wybierz słowa',
      'When you hold the edge': 'Gdy przytrzymasz krawędź',
      'Translation': 'Tłumaczenie',
      'Gesture': 'Gest',
      'Not set up': 'Nieskonfigurowane',
      'Off': 'Wyłączone',
      'On': 'Włączone',
      'More': 'Więcej',
      'Account and devices': 'Konto i urządzenia',
      'Languages': 'Języki',
      'Saved': 'Zapisano',
      'Why screen access is needed': 'Dlaczego potrzebny jest dostęp do ekranu',
      'When you hold the left edge over a video, or the top edge by the camera in portrait, Subtitle Notes uses Accessibility access to read visible text or take a screenshot and recognise the words on your phone. It also checks which app is open, on the phone only, so the edge works only where it should.':
          'Gdy przytrzymujesz lewą krawędź podczas oglądania filmu albo w pionie górną krawędź przy aparacie, Subtitle Notes używa usługi ułatwień dostępu, aby odczytać widoczny tekst lub zrobić zrzut ekranu i rozpoznać słowa na telefonie. Sprawdza też, tylko na telefonie, która aplikacja jest otwarta, aby krawędź działała tylko tam, gdzie powinna.',
      'To translate, the words you select are sent from your phone to Google Translate and to the Subtitle Notes server. Careful mode also sends the surrounding subtitle line to the server for context. On the server, other translation providers may process this text. The screenshot itself stays on your phone.':
          'Do tłumaczenia wybrane słowa są wysyłane z telefonu do Tłumacza Google i na serwer Subtitle Notes. Tryb dokładny wysyła też na serwer otaczający wiersz napisów jako kontekst. Na serwerze ten tekst mogą przetwarzać inni dostawcy tłumaczeń. Sam zrzut ekranu pozostaje na telefonie.',
      'If you save a selection, its text, subtitle context, translation and source app name are stored in your account. You can review before saving or save automatically.':
          'Jeśli zapiszesz zaznaczenie, jego tekst, kontekst napisów, tłumaczenie i nazwa aplikacji źródłowej zostaną zapisane na Twoim koncie. Możesz sprawdzić przed zapisaniem albo zapisywać automatycznie.',
      'This screen access is not used for ads or analytics. You can decline and still use your library.':
          'Dostęp do ekranu nie służy reklamom ani analityce. Możesz odmówić i nadal korzystać z biblioteki.',
      'I agree - continue': 'Zgadzam się - dalej',
      'Select subtitles over a video. See how screen access works before turning it on.':
          'Zaznaczaj napisy na filmie. Zobacz, jak działa dostęp do ekranu, zanim go włączysz.',
      'Translation mode': 'Tryb tłumaczenia',
      'Translation appearance': 'Wygląd tłumaczenia',
      'Card': 'Karta',
      'Minimal': 'Minimalny',
      'Only the translation is shown.': 'Wyświetlane jest tylko tłumaczenie.',
      'Shows the selected text, translation and saving action.':
          'Pokazuje zaznaczony tekst, tłumaczenie i zapis.',
      'Careful': 'Dokładny',
      'Fast': 'Szybki',
      'Careful waits for the whole subtitle and then shows one context-aware translation.':
          'Tryb dokładny czeka na cały napis, a potem pokazuje jedno tłumaczenie uwzględniające kontekst.',
      'Fast shows one immediate translation of the selected words.':
          'Tryb szybki od razu pokazuje tłumaczenie wybranych słów.',
      '@\$handle blocked. Their words are now hidden.':
          '@\$handle zablokowany. Jego słowa są teraz ukryte.',
      'A learning space that grows with you':
          'Przestrzeń do nauki, która rośnie razem z Tobą',
      'Accept & share': 'Akceptuj i udostępnij',
      'Block @\$handle': 'Zablokuj @\$handle',
      'Block @\$handle?': 'Zablokować @\$handle?',
      'Block user': 'Zablokuj',
      'Blocked people': 'Zablokowane osoby',
      'Choose from calendar': 'Wybierz z kalendarza',
      'Copy link': 'Kopiuj link',
      'Could not open the link.': 'Nie udało się otworzyć linku.',
      'Delete “\$word”?': 'Usunąć „\$word”?',
      'Hide each other’s profiles and shared words.':
          'Przestaniecie widzieć swoje profile i udostępnione słowa.',
      'Keep access': 'Zachowaj dostęp',
      'Link copied.': 'Link skopiowany.',
      'Manage blocked people': 'Zarządzaj zablokowanymi',
      'New words will be explained in \$language.':
          'Nowe słowa będą objaśniane w języku: \$language.',
      'Next slide': 'Następny slajd',
      'Open link': 'Otwórz link',
      'Previous slide': 'Poprzedni slajd',
      'Read again: “\$meaning”': 'Przeczytane ponownie: „\$meaning”',
      'Safety options': 'Bezpieczeństwo',
      'Share safely': 'Udostępniaj bezpiecznie',
      'Tell us what is wrong. We review safety reports.':
          'Napisz, co jest nie tak. Sprawdzamy zgłoszenia.',
      'Thanks. Your report about @\$handle was sent.':
          'Dziękujemy. Twoje zgłoszenie dotyczące @\$handle zostało wysłane.',
      'What is happening?': 'Co się dzieje?',
      'Two devices already': 'Już dwa urządzenia',
      'A free account can be signed in on two devices at once. Disconnect the one used longest ago and continue here? Your words stay in the account. With Director’s Cut there is no limit.':
          'Darmowe konto może być zalogowane na dwóch urządzeniach jednocześnie. Odłączyć to, którego nie używano najdłużej, i kontynuować tutaj? Słowa zostają na koncie. W Director’s Cut nie ma limitu.',
      'Disconnect it': 'Odłącz je',
      'Director’s Cut: any number of devices.': 'Director’s Cut: dowolna liczba urządzeń.',
      'In use: \$used of \$limit. Director’s Cut has no limit.':
          'W użyciu: \$used z \$limit. W Director’s Cut nie ma limitu.',
      'this device': 'to urządzenie',
      'A free account can be signed in on two devices at once; Director’s Cut, on any number.':
          'Darmowe konto może być zalogowane na dwóch urządzeniach jednocześnie, Director’s Cut na dowolnej liczbie.',
      'What language should new cards use?':
          'W jakim języku objaśniać nowe karty?',
      'This is saved to your Google account and follows you to the browser and computer.':
          'Wybór zapisze się na koncie i przejdzie do przeglądarki i na komputer.',
      'Double tap on the edge rewinds by':
          'Podwójne dotknięcie krawędzi cofa o',
      'Silent pause and rewind need notification access. Subtitle Notes does not read or store your notifications.':
          'Ciche wstrzymywanie i cofanie wymaga dostępu do powiadomień. Subtitle Notes nie odczytuje ani nie zapisuje Twoich powiadomień.',
      'Allow playback control': 'Zezwól na sterowanie odtwarzaniem',
      'Subtitle size': 'Rozmiar napisów',
      'Caption size is player-specific. In YouTube: Profile > Settings > Captions > Caption size and style. Other players may use Android caption settings; websites set their own.':
          'Rozmiar zależy od odtwarzacza. W YouTube: Profil > Ustawienia > Napisy > Rozmiar i styl napisów. Inne odtwarzacze mogą używać ustawień Androida; strony mają własne opcje.',
      'Translate in any player': 'Tłumaczenie w każdym odtwarzaczu',
      'Let it run in the background': 'Pozwól działać w tle',
      'Your phone puts apps to sleep in the background, and then the edge stops working. Allow Subtitle Notes to keep running.':
          'Telefon usypia aplikacje w tle i wtedy krawędź przestaje działać. Pozwól Subtitle Notes działać cały czas.',
      'Open Settings, then Accessibility, and turn on Subtitle Notes.':
          'Otwórz Ustawienia → Ułatwienia dostępu i włącz Subtitle Notes.',
      'While a video plays in landscape, hold the left edge of the screen: the frame stops. Run another finger over the subtitle to see its translation. Let go and the video carries on.':
          'Gdy wideo odtwarza się poziomo, przytrzymaj lewą krawędź ekranu: obraz się zatrzyma. Przesuń innym palcem po napisie, aby zobaczyć tłumaczenie. Puść, a wideo będzie odtwarzane dalej.',
      'On. Works in YouTube, VLC, browsers and most players; not in Netflix and other apps that block screenshots.':
          'Włączone. Działa w YouTube, VLC, przeglądarkach i większości odtwarzaczy; nie działa w Netflix i innych aplikacjach blokujących zrzuty ekranu.',
      'Width of the edge': 'Szerokość krawędzi',
      'Narrow': 'Wąska',
      'Normal': 'Zwykła',
      'Wide': 'Szeroka',
      'Turn off': 'Wyłącz',
      'Turn on': 'Włącz',
      'Level': 'Poziom',
      'Free': 'Za darmo',
      'Works until': 'Ważne do',
      'Used differently': 'W innym znaczeniu',
      'Open on Tatoeba': 'Otwórz w Tatoebie',
      'Written by people · Tatoeba': 'Napisane przez ludzi · Tatoeba',
      'Looking for sentences people wrote…': 'Szukam zdań napisanych przez ludzi…',
      'In a sentence you have not seen': 'W zdaniu, którego jeszcze nie widziano',
      'In your scene': 'W twojej scenie',
      'Sentences from Tatoeba, CC BY 2.0 FR. Tap one to see it there.': 'Zdania z Tatoeba, CC BY 2.0 FR. Stuknij zdanie, żeby zobaczyć je tam.',
      'Welcome to Director’s Cut': 'Witaj w Director’s Cut',
      'Director’s Cut is on for this whole account: the phone, the browser and the computer.': 'Director’s Cut działa na całym koncie: na telefonie, w przeglądarce i na komputerze.',
      'No daily limit on careful translations': 'Uważne czytanie bez dziennego limitu',
      'Any number of devices at once': 'Dowolna liczba urządzeń naraz',
      'The same Director’s Cut in the browser and on the computer': 'Ten sam Director’s Cut w przeglądarce i na komputerze',
      'Monthly': 'Miesięcznie',
      'Yearly': 'Rocznie',
      'a month': 'na miesiąc',
      'a year': 'na rok',
      'Get Director’s Cut': 'Przejdź na Director’s Cut',
      'Renews automatically until you cancel. Cancel any time in Google Play.': 'Odnawia się automatycznie, dopóki nie anulujesz. Anulować możesz w każdej chwili w Google Play.',
      'Restore purchase': 'Przywróć zakup',
      'Manage subscription': 'Zarządzaj subskrypcją',
      'The payment is being processed. Director’s Cut turns on as soon as Google confirms it.': 'Płatność jest przetwarzana. Director’s Cut włączy się, gdy tylko Google ją potwierdzi.',
      'The purchase did not go through.': 'Zakup się nie powiódł.',
      'No subscription was found on this Google account.': 'Na tym koncie Google nie znaleziono subskrypcji.',
      'No daily limit. Every word gets the careful reading, however many you save in a day.':
          'Bez dziennego limitu. Każde słowo dostaje uważne czytanie, ile byś ich w ciągu dnia nie zapisał.',
      'You are reading on your own key, so nothing here is counted.':
          'Czytasz na własnym kluczu, więc nic tu nie jest liczone.',
      'Ten readings a day are free. Words still save after that - the meaning comes from the dictionary instead of a reading of the whole line.':
          'Dziesięć odczytów dziennie jest za darmo. Słowa zapisują się także później - znaczenie pochodzi wtedy ze słownika, a nie z odczytania całej linijki.',
      'Read today': 'Dziś odczytane',
      'Your own key': 'Twój własny klucz',
      'A key of your own lifts the ceiling. It is sealed on the server the moment it arrives and is never shown again - not here, not anywhere.':
          'Własny klucz znosi limit. Jest szyfrowany na serwerze w chwili, gdy dociera, i nigdy więcej nie jest pokazywany - ani tutaj, ani nigdzie indziej.',
      'Use my own key': 'Użyj własnego klucza',
      'Replace the key': 'Zmień klucz',
      'Remove the key': 'Usuń klucz',
      'Paste the key': 'Wklej klucz',
      'The key is in place.': 'Klucz jest na miejscu.',
      'The key is gone.': 'Klucz został usunięty.',
      'Connect your phone': 'Połącz telefon',
      'Settings': 'Ustawienia',
      'Sources': 'Źródła',
      'System language': 'Język systemu',
      'Not the word - what it means here': 'Nie słowo, tylko sens',
      'A dictionary translates the word by itself. Here the whole sentence is read, so the word gets the meaning it has in it.':
          'Słownik tłumaczy samo słowo. Tu czytane jest całe zdanie, więc słowo dostaje sens, który w nim ma.',
      'Saving a word is one movement': 'Zapisanie słowa to jeden ruch',
      'In the browser and on the computer: hold the key and drag across a word in the subtitles. On the phone: select any text and pick Subtitle Notes from the menu.':
          'W przeglądarce i na komputerze: przytrzymaj klawisz i przeciągnij po słowie w napisach. W telefonie: zaznacz dowolny tekst i wybierz Subtitle Notes z menu.',
      'One library on every device':
          'Jedna biblioteka na wszystkich urządzeniach',
      'One Google sign-in. A word saved in the browser is here on the phone straight away.':
          'Jedno logowanie Google. Słowo zapisane w przeglądarce jest od razu tutaj, w telefonie.',
      'Words come back until they stay': 'Słowa wracają, aż zostaną',
      'First after a day, then after three, then after a week. What you forget is shown more often.':
          'Najpierw po dniu, potem po trzech, potem po tygodniu. To, co się zapomina, wraca częściej.',
      'days between repeats': 'dni między powtórkami',
      'Begin': 'Zaczynamy',
      'How it works': 'Jak to działa',
      'The four screens shown the first time, in case you went past them.':
          'Cztery ekrany z pierwszego uruchomienia, jeśli je pominąłeś.',
      'Show again': 'Pokaż ponownie',
      'Skip': 'Pomiń',
      'Next': 'Dalej',
      'No one wants a criminal record.': 'nikt nie chce kartoteki karnej',
      'No one wants a best-ever score.': 'nikt nie chce rekordu',
      'A dictionary': 'Słownik',
      'Browser': 'Przeglądarka',
      'Computer': 'Komputer',
      'One library': 'Jedna biblioteka',
      'Save your first word': 'Zapisz pierwsze słowo',
      'Move a word to Learned': 'Przenieś słowo do Nauczonych',
      'Keep': 'Zachowaj',
      'The card is removed from every device. This cannot be undone.':
          'Fiszka znika ze wszystkich urządzeń. Tego nie da się cofnąć.',
      'Back to the library': 'Z powrotem do biblioteki',
      'saved': 'zapisanych',
      'sources': 'źródeł',
      'learned': 'nauczonych',
      'turns': 'ruchów',
      'words revisited. The ones you knew will come back later than the ones you did not.':
          'słów powtórzonych. Te, które znałeś, wrócą później niż pozostałe.',
      'The games are built from your own library. With %d words there is enough to play.':
          'Gry powstają z twojej własnej biblioteki. Przy %d słowach jest już w co grać.',
      'Collector': 'Kolekcjoner',
      'Channel surfer': 'Serialomaniak',
      'Wide net': 'Szeroka sieć',
      'Deep dive': 'Głębokie nurkowanie',
      'Phrasebook': 'Rozmówki',
      'Retired': 'Na emeryturze',
      'Save %d words in total': 'Zapisz łącznie %d słów',
      'Save a word from a series': 'Zapisz słowo z serialu',
      'Take words from %d different series':
          'Zbierz słowa z %d różnych seriali',
      'Catch words in %d different videos': 'Złap słowa w %d różnych filmach',
      'Pick up words in %d episodes of one series':
          'Wyłap słowa w %d odcinkach jednego serialu',
      'Save %d expressions, not single words':
          'Zapisz %d wyrażeń, nie pojedyncze słowa',
      'Move %d words to Learned': 'Przenieś %d słów do Nauczonych',
      'Everything unlocked.': 'Wszystko odblokowane.',
      'Open a film': 'Otwórz film',
      'Open a film and drag across a word in the subtitle. Ctrl+Alt+S saves selected text from any other program.':
          'Otwórz film i przeciągnij po słowie w napisach. Ctrl+Alt+S zapisuje zaznaczony tekst z dowolnego innego programu.',
      'Google refused this build': 'Google odrzucił tę wersję',
      'Keep what space read': 'Zapisuj to, co czyta spacja',
      'Deleted': 'Usunięto',
      'No connection - try again later.': 'Brak połączenia - spróbuj później.',
      'No connection - the language was not changed.':
          'Brak połączenia - język nie został zmieniony.',
      'Saved on this phone - reconnect to refresh it.':
          'Zapisano w tym telefonie - połącz się ponownie, aby odświeżyć.',
      'Subtitles': 'Napisy',
      'Subtitle Notes could not reach the cloud library.':
          'Subtitle Notes nie mógł połączyć się z biblioteką w chmurze.',
      'Nothing saved here yet': 'Nic tu jeszcze nie zapisano',
      'No matches': 'Brak wyników',
      'Select a subtitle line in VLC and it appears here.':
          'Zaznacz wiersz napisów w VLC, a pojawi się tutaj.',
      'Try a different word.': 'Spróbuj innego słowa.',
      'All words': 'Wszystkie słowa',
      'Other meanings': 'Inne znaczenia',
      'words': 'słów',
      'Switch theme': 'Zmień motyw',
      'Refresh': 'Odśwież',
      'Disconnect': 'Odłącz',
      'Disconnect this computer?': 'Odłączyć ten komputer?',
      'Stay connected': 'Pozostań połączony',
      'VLC will stop sending selections until you pair again. Nothing already saved is removed.':
          'VLC przestanie wysyłać zaznaczenia, dopóki nie połączysz się ponownie. Nic z zapisanego nie znika.',
      'Update': 'Aktualizuj',
      'Connect this computer': 'Połącz ten komputer',
      'A browser window opens for the sign-in.':
          'Do logowania otworzy się okno przeglądarki.',
      'or': 'albo',
      'Or approve the code in the phone app':
          'Albo zatwierdź kod w aplikacji na telefonie',
      'Copy code': 'Kopiuj kod',
      'Code copied': 'Kod skopiowany',
      'Waiting for the phone…': 'Czekam na telefon…',
      'Creating a code…': 'Tworzę kod…',
      'Waiting to be sent': 'Czeka na wysłanie',
      'Words you select in VLC land in the same library as the ones you save on your phone.':
          'Słowa zaznaczone w VLC trafiają do tej samej biblioteki co te zapisane w telefonie.',
      'Films in VLC': 'Filmy w VLC',
      'Applies when a film is opened with Subtitle Notes.':
          'Działa, gdy film otwierany jest przez Subtitle Notes.',
      'Sound': 'Dźwięk',
      'Answer stays': 'Odpowiedź zostaje',
      'Arrows jump': 'Strzałki przeskakują',
      'Space reads the line': 'Spacja czyta kwestię',
      'until the next one': 'do następnej',
      'As in the file': 'Jak w pliku',
      'on': 'tak',
      'off': 'nie',
      'A film without the chosen language plays with its own first track.':
          'Film bez wybranego języka odtwarza swoją pierwszą ścieżkę.',
      'Sync with the app': 'Synchronizacja z aplikacją',
      'One account for phone, computer and browser.':
          'Jedno konto na telefon, komputer i przeglądarkę.',
      'What does it mean here?': 'Co to tu znaczy?',
      'Your wording': 'Twoja wersja',
      'My wording': 'Moja wersja',
      'Saved. If others write the same, it becomes the default.':
          'Zapisano. Jeśli inni napiszą to samo, stanie się to wersją domyślną.',
      'Saved - enough people agree, so this is the default now.':
          'Zapisano - zgadza się wystarczająco wielu, to teraz wersja domyślna.',
      '\$_correct of \${_queue.length}': '\$_correct z \${_queue.length}',
      '\$_total words revisited. The ones you knew will come back later than the ones you did not.':
          '\$_total słowa ponownie odwiedzone. Ci, których znałeś, wrócą później niż ci, których nie znałeś.',
      '\$count words to revisit': '\$count słowa, do których warto wrócić',
      '\$line  _____': '\$line _____',
      '\${person.handle} added. Their words appear in your feed.':
          '\${person.handle} dodano. Ich słowa pojawiają się w Twoim kanale.',
      '\${person.handle} removed.': '\${person.handle} usunięte.',
      '\${person.wordCount} words saved': '\${person.wordCount} słowa zapisane',
      '\${stats.unlocked} unlocked': '\${stats.unlocked} odblokowane',
      '\${widget.profile!.friendCount} friends · \${widget.profile!.followerCount} added you':
          '\${widget.profile!.friendCount} przyjaciele · \${widget.profile!.followerCount} dodał Cię',
      '1 word saved': 'Zapisano 1 słowo',
      '1 word to revisit': '1 słowo, do którego warto wrócić',
      'A card on your home screen that rotates through your saved words. Tap it to open the full explanation.':
          'Karta na ekranie głównym, która zmienia zapisane słowa. Kliknij, aby otworzyć pełne wyjaśnienie.',
      'A line from something you watched, with one word missing. Pick the one that belongs.':
          'Fragment czegoś, co oglądałeś, i w którym brakuje jednego słowa. Wybierz ten, który należy.',
      'A preview opens first so you can edit the phrase and its source.':
          'Najpierw otworzy się podgląd, w którym możesz edytować frazę i jej źródło.',
      'Achievements': 'Osiągnięcia',
      'Add': 'Dodaj',
      'Add to home screen': 'Dodaj do ekranu głównego',
      'Added': 'Dodano',
      'Again': 'Znowu',
      'All \$saved saved \${saved == 1 ? ': 'Zapisano \$saved \${saved == 1 ?',
      'All \${stats.unlocked} levels. Keep saving what you like.':
          'Wszystkie poziomy \${stats.unlocked}. Zapisuj dalej to, co lubisz.',
      'All meanings': 'Wszystkie znaczenia',
      'All of them': 'Wszystkie',
      'Allow the camera in Android settings, or go back and type the eight-character code instead.':
          'Zezwól na kamerę w ustawieniach Androida lub wróć i zamiast tego wpisz ośmioznakowy kod.',
      'Already signed in elsewhere? Use a code':
          'Zalogowałeś się już gdzie indziej? Użyj kodu',
      'Android selection': 'Wybór Androida',
      'Appearance': 'Wygląd',
      'At least 3 characters': 'Co najmniej 3 znaki',
      'At most 20 characters': 'Maksymalnie 20 znaków',
      'Auto': 'Automat',
      'Back': 'Powrót',
      'Back to practice': 'Powrót do ćwiczeń',
      'CLOSEST ACHIEVEMENT': 'NAJBLIŻSZE OSIĄGNIĘCIE',
      'Cancel': 'Anuluj',
      'Cards': 'Karty',
      'Change nickname': 'Zmień pseudonim',
      'Change your nickname': 'Zmień swój pseudonim',
      'Clear search': 'Wyczyść wyszukiwanie',
      'Close': 'Zamknij',
      'Close practice': 'Zamknij ćwiczenie',
      'Close the scanner': 'Zamknij skaner',
      'Code \${widget.code} came from a Subtitle Notes window. It can then send words into your library.':
          'Kod \${widget.code} pochodzi z okna Subtitle Notes. Może potem wysyłać słowa do Twojej biblioteki.',
      'Compact cards': 'Karty kompaktowe',
      'Computer connected': 'Komputer podłączony',
      'Confirm the placement on your home screen.':
          'Potwierdź położenie na ekranie głównym.',
      'Connect': 'Połącz',
      'Connect a device': 'Podłącz urządzenie',
      'Connect securely': 'Połącz się bezpiecznie',
      'Connect this computer?': 'Podłączyć ten komputer?',
      'Connected devices': 'Podłączone urządzenia',
      'Continue': 'Kontynuuj',
      'Continue with Google': 'Kontynuuj z Google',
      'Could not add the widget.': 'Nie można dodać widżetu.',
      'Could not change the lock screen.': 'Nie można zmienić ekranu blokady.',
      'Dark': 'Ciemny',
      'Delete': 'Usuń',
      'Delete account': 'Usuń konto',
      'Delete for good': 'Usuń na dobre',
      'Delete this word': 'Usuń to słowo',
      'Delete this word?': 'Usunąć to słowo?',
      'Delete your account?': 'Usunąć swoje konto?',
      'Delete “\${card.learningLabel}”?': 'Usunąć „\${card.learningLabel}”?',
      'Deleting erases your words from the server. Signing out leaves them there.':
          'Usunięcie usuwa Twoje słowa z serwera. Wylogowanie pozostawia je tam.',
      'Details unavailable': 'Szczegóły niedostępne',
      'Device connected to your library':
          'Urządzenie połączone z Twoją biblioteką',
      'Dismiss this hint': 'Odrzuć tę wskazówkę',
      'Done': 'Gotowe',
      'Easy': 'Łatwe',
      'Every level unlocked': 'Każdy poziom odblokowany',
      'Every line filled correctly.': 'Każda linia wypełniona poprawnie.',
      'Every word you stop to look up, kept in one place and translated where you found it.':
          'Każde słowo, które zatrzymasz się, aby je sprawdzić, będzie przechowywane w jednym miejscu i przetłumaczone tam, gdzie je znalazłeś.',
      'Everything unlocked': 'Wszystko odblokowane',
      'Examples': 'Przykłady',
      'Fill the line': 'Wypełnij linię',
      'Film, series or source': 'Film, serial lub źródło',
      'Find someone by nickname': 'Znajdź kogoś po pseudonimie',
      'Fit more words on one screen.':
          'Zmieścić więcej słów na jednym ekranie.',
      'Follow your phone, or choose the language Subtitle Notes uses.':
          'Użyj języka systemu albo wybierz język Subtitle Notes.',
      'Found in \$_moves turns.': 'Znaleziono w \$_moves turach.',
      'Friends': 'Przyjaciele',
      'Friends find you as @\${widget.profile!.nickname}.':
          'Znajomi znajdą Cię jako @\${widget.profile!.nickname}.',
      'Full translation': 'Pełne tłumaczenie',
      'Google did not return an identity token.':
          'Firma Google nie zwróciła tokenu tożsamości.',
      'Google refused this build (\${error.code.name}). Use "Use a code" below instead.':
          'Google odrzucił tę kompilację (\${error.code.name}). Zamiast tego użyj poniższej opcji „Użyj kodu”.',
      'Google sign-in is not supported on this device.':
          'Logowanie przez Google nie jest obsługiwane na tym urządzeniu.',
      'Hidden card': 'Ukryta karta',
      'Home-screen widget': 'Widżet na ekranie głównym',
      'I know this': 'Wiem to',
      'In the browser': 'W przeglądarce',
      'Interface': 'Interfejs',
      'Interface language': 'Język interfejsu',
      'It is removed from every device signed in to your account.':
          'Jest usuwany z każdego urządzenia zalogowanego na Twoje konto.',
      'Just your words and a search box. Hides practice, friends and the achievement panel.':
          'Tylko Twoje słowa i pole wyszukiwania. Ukrywa praktykę, znajomych i panel osiągnięć.',
      'Keep it': 'Zachowaj to',
      'Keep my account': 'Zachowaj moje konto',
      'Keep only the words, or open up practice and friends too.':
          'Zachowaj tylko słowa lub otwórz się na praktykę i przyjaciół.',
      'Keeps the scene around each meaning.':
          'Utrzymuje scenę wokół każdego znaczenia.',
      'Key word': 'Słowo klucz',
      'Knew it': 'Wiedziałem',
      'Language of the cards': 'Język kart',
      'Learned': 'Nauczyłem się',
      'Letters, numbers, dots and underscores only':
          'Tylko litery, cyfry, kropki i podkreślenia',
      'Library': 'Biblioteka',
      'Light': 'Światło',
      'Like this word': 'Podoba mi się to słowo',
      'List': 'Lista',
      'Lock screen': 'Zablokuj ekran',
      'Lock screen updated with your latest word.':
          'Ekran blokady zaktualizowany o najnowsze słowo.',
      'Match the pairs': 'Dopasuj pary',
      'Needs a few more words saved from a subtitle line.':
          'Potrzebuje jeszcze kilku słów zapisanych z linii napisów.',
      'New words are explained in this language. Ones already saved keep the language they were written in.':
          'Nowe słowa są wyjaśniane w tym języku. Te już zapisane zachowują język, w którym zostały napisane.',
      'New words will be explained in \${cardLanguages[code]}.':
          'Nowe słowa zostaną wyjaśnione w \${cardLanguages[code]}.',
      'No camera access': 'Brak dostępu do kamery',
      'No connection': 'Brak połączenia',
      'No connection. The account was not deleted.':
          'Brak połączenia. Konto nie zostało usunięte.',
      'Nobody found': 'Nikt nie znalazł',
      'Not a single wrong turn.': 'Ani jednego błędnego skrętu.',
      'Not now': 'Nie teraz',
      'Nothing due right now': 'W tej chwili nic nie jest potrzebne',
      'Nothing here expires. Every level is a running total of what you have already saved.':
          'Nic tu nie przedawnia się. Każdy poziom to suma tego, co już zapisałeś.',
      'Nothing matches': 'Nic nie pasuje',
      'Nothing retired yet': 'Nic jeszcze nie przeszło na emeryturę',
      'Off keeps your library private; you can still see theirs.':
          'Opcja Off zapewnia prywatność Twojej biblioteki; nadal możesz je zobaczyć.',
      'Offline': 'Nieaktywny',
      'On Windows or in Chrome press Connect. The eight-character code expires in ten minutes and works only once.':
          'W systemie Windows lub w przeglądarce Chrome naciśnij Połącz. Ośmioznakowy kod wygasa za dziesięć minut i działa tylko raz.',
      'On a computer': 'Na komputerze',
      'On this phone': 'Na tym telefonie',
      'One account connects your phone, computer and browser. No password to remember.':
          'Jedno konto łączy Twój telefon, komputer i przeglądarkę. Brak hasła do zapamiętania.',
      'People are found by nickname. Ask your friend which one they picked in Subtitle Notes.':
          'Ludzi można znaleźć po pseudonimie. Zapytaj znajomego, który pseudonim wybrał w Subtitle Notes.',
      'Phone': 'Telefon',
      'Pick a nickname': 'Wybierz pseudonim',
      'Pick a nickname so friends can find you.':
          'Wybierz pseudonim, aby znajomi mogli Cię znaleźć.',
      'Play': 'Zagraj',
      'Play again': 'Zagraj ponownie',
      'Point at the code on your computer': 'Wskaż kod na swoim komputerze',
      'Practice': 'Ćwicz',
      'Practice needs the library. Try again in a moment.':
          'Praktyka potrzebuje biblioteki. Spróbuj ponownie za chwilę.',
      'Pull down once you are back online.':
          'Pociągnij w dół po powrocie do trybu online.',
      'Read again: “\${fresh.primaryMeaning}”':
          'Przeczytaj jeszcze raz: „\${fresh.primaryMeaning}”',
      'Reading the line again…': 'Przeczytaj wiersz jeszcze raz…',
      'Remove like': 'Usuń polubienie',
      'Retry': 'Spróbuj ponownie',
      'Return \${card.learningLabel} to the library':
          'Wróć \${card.learningLabel} do biblioteki',
      'Review': 'Powtórka',
      'Round complete': 'Runda zakończona',
      'SAVED WORD': 'ZACHOWANE SŁOWO',
      'Same in other words': 'Innymi słowy to samo',
      'Save': 'Zapisz',
      'Save a few more words': 'Zapisz jeszcze kilka słów',
      'Save a word first.': 'Najpierw zapisz słowo.',
      'Save now': 'Zapisz teraz',
      'Save selected subtitles': 'Zapisuj wybrane napisy',
      'Save this selection': 'Zapisz ten wybór',
      'Saved and translated instantly, without an extra tap.':
          'Zapisywane i tłumaczone natychmiast, bez dodatkowego dotknięcia.',
      'Saving to your library': 'Zapisuję w Twojej bibliotece',
      'Scan the QR code instead': 'Zamiast tego zeskanuj kod QR',
      'Scene context': 'Kontekst sceny',
      'Search a nickname above to add someone. Words you both save show up here, and you can like them.':
          'Wyszukaj pseudonim powyżej, aby kogoś dodać. Tutaj pojawiają się słowa, które oboje zapisaliście i możecie je polubić.',
      'Search your words': 'Szukaj swoich słów',
      'Select text anywhere, then pick Subtitle Notes from the menu.':
          'Zaznacz tekst w dowolnym miejscu, a następnie wybierz z menu opcję Subtitle Notes.',
      'Select text in any app, tap Share, then Subtitle Notes.':
          'Zaznacz tekst w dowolnej aplikacji, dotknij Udostępnij, a następnie „Subtitle Notes”.',
      'Selected subtitle': 'Wybrany podtytuł',
      'Selected text': 'Wybrany tekst',
      'Show my words to friends': 'Pokaż moje słowa przyjaciołom',
      'Show the meaning': 'Pokaż znaczenie',
      'Show the original line': 'Pokaż oryginalną linię',
      'Sign out': 'Wyloguj się',
      'Sign out on this phone': 'Wyloguj się na tym telefonie',
      'Sign out on this phone?': 'Wylogować się na tym telefonie?',
      'Sign-in cancelled.': 'Logowanie anulowane.',
      'Sign-in failed: \$error': 'Logowanie nie powiodło się: \$error',
      'Signed in': 'Zalogowano',
      'Simple interface': 'Prosty interfejs',
      'Start': 'Zacznij',
      'Stay signed in': 'Pozostań zalogowany',
      'Subtitle Notes': 'Subtitle Notes',
      'Subtitle\nNotes': 'Subtitle\nNotes',
      'Subtitles in VLC and text in PDFs, through the Windows program.':
          'Napisy w VLC i tekst w plikach PDF za pośrednictwem programu Windows.',
      'Swipe a card right when a word feels familiar. It moves here and stops crowding your library.':
          'Przesuń kartę w prawo, gdy słowo wyda Ci się znajome. Przenosi się tutaj i przestaje zapełniać twoją bibliotekę.',
      'Switch to grid layout': 'Przełącz na układ siatki',
      'Switch to list layout': 'Przełącz na układ listy',
      'That is all of them': 'To są wszyscy',
      'The code expired. Ask for a new one.': 'Kod wygasł. Poproś o nowy.',
      'The computer and the browser are connected from You → Connected devices.':
          'Komputer i przeglądarka są połączone z poziomu Ty → Połączone urządzenia.',
      'The computer and the browser can sign in with the same Google account themselves. Approving a code here is the other way in: scan or type the eight characters they show.':
          'Komputer i przeglądarka mogą samodzielnie logować się przy użyciu tego samego konta Google. Zatwierdzenie kodu odbywa się w inny sposób: zeskanuj lub wpisz osiem wyświetlanych znaków.',
      'The extension makes web subtitles clickable and saves anything you highlight.':
          'Rozszerzenie umożliwia klikanie napisów internetowych i zapisywanie wszystkiego, co zaznaczysz.',
      'The games are built from your own library. With \$_minimumPairs words there is enough to play.':
          'Gry są tworzone na podstawie Twojej własnej biblioteki. Przy słowach \$_minimumPairs wystarczy do zabawy.',
      'The ones you missed are still in your library.':
          'Te, które przegapiłeś, nadal znajdują się w Twojej bibliotece.',
      'The word is saved. Its examples need a connection.':
          'Słowo zostało zapisane. Jego przykłady wymagają połączenia.',
      'This is how friends find you. Your e-mail is never shown to anyone.':
          'W ten sposób przyjaciele Cię znajdują. Twój e-mail nigdy nie jest nikomu pokazywany.',
      'This removes it from every device signed in to your account. To retire a word you already know, swipe right instead.':
          'Spowoduje to usunięcie go z każdego urządzenia zalogowanego na Twoje konto. Aby wycofać słowo, które już znasz, przesuń palcem w prawo.',
      'Translate and save': 'Przetłumacz i zapisz',
      'Try again': 'Spróbuj ponownie',
      'Try part of the word, its meaning, or the name of what you were watching.':
          'Wypróbuj część słowa, jego znaczenie lub nazwę tego, co oglądałeś.',
      'Turn over two cards and keep them if the word matches its meaning.':
          'Odwróć dwie karty i zatrzymaj je, jeśli słowo odpowiada jego znaczeniu.',
      'Turn your latest saved word into a wallpaper. The image is drawn on the phone; nothing is uploaded.':
          'Zamień swoje najnowsze zapisane słowo w tapetę. Obraz jest rysowany na telefonie; nic nie jest przesyłane.',
      'Two minutes now beats reading the list again.':
          'Dwie minuty to teraz więcej niż ponowne przeczytanie listy.',
      'Type the code from your computer': 'Wpisz kod z komputera',
      'Type the code instead': 'Zamiast tego wpisz kod',
      'Type this code on a device that is already signed in: Settings → Connected devices.':
          'Wpisz ten kod na urządzeniu, które jest już zalogowane: Ustawienia → Połączone urządzenia.',
      'Use latest word': 'Użyj najnowszego słowa',
      'Useful expression': 'Przydatne wyrażenie',
      'Waiting for confirmation…': 'Czekam na potwierdzenie…',
      'When you share text': 'Kiedy udostępniasz tekst',
      'Where it comes from': 'Skąd to pochodzi',
      'Words come back a day after you save them, then less and less often as you get them right.':
          'Słowa wracają następnego dnia po ich zapisaniu, a potem coraz rzadziej, gdy je poprawnie napiszesz.',
      'Words land here from anywhere you are signed in with the same Google account.':
          'Słowa trafiają tutaj z dowolnego miejsca, w którym jesteś zalogowany na tym samym koncie Google.',
      'Words you select in VLC now land in this library.':
          'Słowa wybrane w VLC trafiają teraz do tej biblioteki.',
      'Wrong translation?': 'Błędne tłumaczenie?',
      'You': 'Ty',
      'Your account, and anything saved under it, is erased from the server for good. This cannot be undone.':
          'Twoje konto i wszystko, co jest na nim zapisane, zostanie trwale usunięte z serwera. Tego nie można cofnąć.',
      'Your feed is empty': 'Twój kanał jest pusty',
      'Your launcher cannot add it directly. Long-press the home screen, choose Widgets, then Subtitle Notes.':
          'Twój launcher nie może dodać go bezpośrednio. Naciśnij i przytrzymaj ekran główny, wybierz Widżety, a następnie „Subtitle Notes”.',
      'Your library is safe in the cloud. Pull down or try again once you are back online.':
          'Twoja biblioteka jest bezpieczna w chmurze. Pociągnij w dół lub spróbuj ponownie, gdy będziesz ponownie online.',
      'Your library starts empty': 'Twoja biblioteka zaczyna być pusta',
      'Your words stay in the cloud. Signing back in restores them.':
          'Twoje słowa pozostają w chmurze. Ponowne zalogowanie przywraca je.',
      'about to': 'zaraz',
      'afraid to': 'boi się',
      'asking about': 'pytając o',
      'asking for': 'prosząc o',
      'backing off': 'wycofywanie się',
      'busy with': 'zajęty',
      'calling off': 'odwołuję',
      'catching up': 'nadrabiać zaległości',
      'certain about': 'pewien o',
      'counting on': 'licząc na',
      'dealing with': 'do czynienia',
      'done with': 'skończone',
      'eager to': 'chętny do',
      'ending up': 'kończąc',
      'figuring out': 'zastanawiać się',
      'finding out': 'dowiedzieć się',
      'fine with': 'w porządku z',
      'free to': 'swobodnie',
      'giving in': 'poddawanie się',
      'giving up': 'poddanie się',
      'going on': 'dzieje się',
      'happy with': 'zadowolony z',
      'hiding from': 'ukrywać się przed',
      'holding on': 'trzymaj się',
      'holding up': 'trzymać się',
      'hoping for': 'mając nadzieję',
      'in library': 'w bibliotece',
      'insisting on': 'nalegając',
      'joining in': 'przyłączać się',
      'joking about': 'żartuję',
      'keeping from': 'trzymając się',
      'looking for': 'szukam',
      'making up': 'pogodzenie się',
      'moving on': 'ruszamy dalej',
      'pointing out': 'wskazując',
      'putting off': 'odkładanie',
      'quick to': 'szybko',
      'ready for': 'gotowy na',
      'ready to': 'gotowy',
      'running from': 'ucieka od',
      'running out': 'kończy się',
      'showing off': 'popisywać się',
      'showing up': 'pojawiać się',
      'sorry for': 'przepraszam za',
      'sorting out': 'sortowanie',
      'stepping in': 'wkraczanie',
      'stuck with': 'utknął',
      'suffering from': 'cierpieć na',
      'sure to': 'z pewnością',
      'taking in': 'przyjęcie',
      'taking off': 'startuję',
      'talking about': 'rozmawiać o',
      'thinking about': 'myśleć o',
      'waiting for': 'czekam na',
      'willing to': 'chętny',
      'working out': 'ćwiczyć',
      'worried about': 'martwię się',
      '}, your likes and your friends are erased from the server for good. This cannot be undone.':
          '}, Twoje polubienia i znajomi zostaną trwale usunięci z serwera. Tego nie można cofnąć.',
      '“\${card.learningLabel}” deleted': '„\${card.learningLabel}” usunięte',
      '“\${card.learningLabel}” is back in your library':
          '„\${card.learningLabel}” powraca do Twojej biblioteki',
      '“\${card.learningLabel}” marked as learned':
          '„\${card.learningLabel}” oznaczone jako nauczone',
    },
    'pt': {
      'Why it means this here': 'Porque significa isto aqui',
      'Ask me next time': 'Perguntar da próxima vez',
      'Ask before deleting': 'Perguntar antes de apagar',
      'When off, swiping a card left deletes it straight away.':
          'Desligado, deslizar um cartão para a esquerda apaga-o de imediato.',
      'In portrait, hold the middle of the top edge by the camera to translate text in any app. You can turn this off in Settings.':
          'Na vertical, mantenha premido o centro da margem superior, junto à câmara, para traduzir texto em qualquer aplicação. Pode desativar isto nas Definições.',
      'To pause some players without their buttons showing, Subtitle Notes may tap the paused video once - the tap you would make yourself. It does not tap anything else.':
          'Para pausar alguns leitores de vídeo sem mostrar os botões, o Subtitle Notes pode tocar uma vez no vídeo em pausa, tal como faria. Não toca em mais nada.',
      'Upright, the middle of the top edge by the camera works the same - in any app.':
          'Na vertical, o centro da margem superior, junto à câmara, funciona da mesma forma, em qualquer aplicação.',
      'Top of the screen, in any app': 'No topo do ecrã, em qualquer aplicação',
      'Hold the middle of the top edge, by the camera, and pick words in any app held upright. TikTok and YouTube pause by themselves; elsewhere, pause first.':
          'Mantenha premido o centro da margem superior, junto à câmara, e escolha palavras em qualquer aplicação na vertical. O TikTok e o YouTube fazem pausa sozinhos; nas outras, faça pausa primeiro.',
      'The whole subtitle line is translated as soon as the picture stops. You can still pick words with a second finger.':
          'Toda a linha da legenda é traduzida assim que a imagem para. Pode na mesma escolher palavras com outro dedo.',
      'Run another finger over the words you want.':
          'Passe outro dedo pelas palavras que quiser.',
      'Appearance and library': 'Aparência e biblioteca',
      'Whole line': 'Linha inteira',
      'Pick words': 'Escolher palavras',
      'When you hold the edge': 'Quando mantém a margem premida',
      'Translation': 'Tradução',
      'Gesture': 'Gesto',
      'Not set up': 'Não configurado',
      'Off': 'Desativado',
      'On': 'Ativado',
      'More': 'Mais',
      'Account and devices': 'Conta e dispositivos',
      'Languages': 'Idiomas',
      'Saved': 'Guardado',
      'Why screen access is needed': 'Porque é necessário o acesso ao ecrã',
      'When you hold the left edge over a video, or the top edge by the camera in portrait, Subtitle Notes uses Accessibility access to read visible text or take a screenshot and recognise the words on your phone. It also checks which app is open, on the phone only, so the edge works only where it should.':
          'Quando mantém premida a margem esquerda sobre um vídeo ou, na vertical, a margem superior junto à câmara, o Subtitle Notes usa o acesso de Acessibilidade para ler o texto visível ou fazer uma captura de ecrã e reconhecer as palavras no telemóvel. Também verifica que aplicação está aberta, apenas no telemóvel, para que a margem só funcione onde deve.',
      'To translate, the words you select are sent from your phone to Google Translate and to the Subtitle Notes server. Careful mode also sends the surrounding subtitle line to the server for context. On the server, other translation providers may process this text. The screenshot itself stays on your phone.':
          'Para traduzir, as palavras que seleciona são enviadas do telemóvel para o Google Tradutor e para o servidor do Subtitle Notes. O modo cuidadoso envia também ao servidor a linha de legenda à volta, como contexto. No servidor, outros fornecedores de tradução podem processar este texto. A captura de ecrã fica no telemóvel.',
      'If you save a selection, its text, subtitle context, translation and source app name are stored in your account. You can review before saving or save automatically.':
          'Se guardar uma seleção, o texto, o contexto da legenda, a tradução e o nome da aplicação de origem ficam guardados na sua conta. Pode rever antes de guardar ou guardar automaticamente.',
      'This screen access is not used for ads or analytics. You can decline and still use your library.':
          'Este acesso ao ecrã não é usado para publicidade nem para estatísticas. Pode recusar e continuar a usar a sua biblioteca.',
      'I agree - continue': 'Concordo - continuar',
      'Select subtitles over a video. See how screen access works before turning it on.':
          'Selecione legendas sobre um vídeo. Veja como funciona o acesso ao ecrã antes de o ativar.',
      'Translation mode': 'Modo de tradução',
      'Translation appearance': 'Aparência da tradução',
      'Card': 'Cartão',
      'Minimal': 'Mínimo',
      'Only the translation is shown.': 'Só é mostrada a tradução.',
      'Shows the selected text, translation and saving action.':
          'Mostra o texto selecionado, a tradução e a ação de guardar.',
      'Careful': 'Cuidadoso',
      'Fast': 'Rápido',
      'Careful waits for the whole subtitle and then shows one context-aware translation.':
          'O modo cuidadoso espera a legenda inteira e mostra depois uma única tradução com contexto.',
      'Fast shows one immediate translation of the selected words.':
          'O modo rápido mostra de imediato uma tradução das palavras selecionadas.',
      '@\$handle blocked. Their words are now hidden.':
          '@\$handle foi bloqueado. As palavras desta pessoa estão agora ocultas.',
      'A learning space that grows with you':
          'Um espaço de estudo que cresce consigo',
      'Accept & share': 'Aceitar e partilhar',
      'Block @\$handle': 'Bloquear @\$handle',
      'Block @\$handle?': 'Bloquear @\$handle?',
      'Block user': 'Bloquear',
      'Blocked people': 'Pessoas bloqueadas',
      'Choose from calendar': 'Escolher no calendário',
      'Copy link': 'Copiar ligação',
      'Could not open the link.': 'Não foi possível abrir a ligação.',
      'Delete “\$word”?': 'Eliminar “\$word”?',
      'Hide each other’s profiles and shared words.':
          'Deixam de ver os perfis e as palavras partilhadas um do outro.',
      'Keep access': 'Manter o acesso',
      'Link copied.': 'Ligação copiada.',
      'Manage blocked people': 'Gerir pessoas bloqueadas',
      'New words will be explained in \$language.':
          'As palavras novas serão explicadas em: \$language.',
      'Next slide': 'Diapositivo seguinte',
      'Open link': 'Abrir ligação',
      'Previous slide': 'Diapositivo anterior',
      'Read again: “\$meaning”': 'Lido de novo: “\$meaning”',
      'Safety options': 'Segurança',
      'Share safely': 'Partilhar em segurança',
      'Tell us what is wrong. We review safety reports.':
          'Diga-nos o que está mal. Analisamos as denúncias.',
      'Thanks. Your report about @\$handle was sent.':
          'Obrigado. A sua denúncia sobre @\$handle foi enviada.',
      'What is happening?': 'O que se passa?',
      'Two devices already': 'Já são dois dispositivos',
      'A free account can be signed in on two devices at once. Disconnect the one used longest ago and continue here? Your words stay in the account. With Director’s Cut there is no limit.':
          'Uma conta gratuita pode ter sessão iniciada em dois dispositivos ao mesmo tempo. Terminar a sessão no que não é usado há mais tempo e continuar aqui? As suas palavras ficam na conta. Com o Director’s Cut não há limite.',
      'Disconnect it': 'Terminar sessão',
      'Director’s Cut: any number of devices.': 'Director’s Cut: quantos dispositivos quiser.',
      'In use: \$used of \$limit. Director’s Cut has no limit.':
          'Em uso: \$used de \$limit. O Director’s Cut não tem limite.',
      'this device': 'este dispositivo',
      'A free account can be signed in on two devices at once; Director’s Cut, on any number.':
          'Uma conta gratuita pode ter sessão iniciada em dois dispositivos ao mesmo tempo; o Director’s Cut, em quantos quiser.',
      'What language should new cards use?':
          'Em que idioma explicar os novos cartões?',
      'This is saved to your Google account and follows you to the browser and computer.':
          'Esta escolha fica guardada na sua conta e vale também no navegador e no computador.',
      'Double tap on the edge rewinds by': 'Um toque duplo na margem recua',
      'Silent pause and rewind need notification access. Subtitle Notes does not read or store your notifications.':
          'Pausar sem mostrar os botões e recuar exige acesso às notificações. O Subtitle Notes não lê nem guarda as suas notificações.',
      'Allow playback control': 'Permitir o controlo da reprodução',
      'Subtitle size': 'Tamanho das legendas',
      'Caption size is player-specific. In YouTube: Profile > Settings > Captions > Caption size and style. Other players may use Android caption settings; websites set their own.':
          'O tamanho depende do leitor de vídeo. No YouTube: Perfil > Definições > Legendas > Tamanho e estilo das legendas. Outros leitores podem usar as definições de legendas do Android; os sites têm as suas próprias opções.',
      'Translate in any player': 'Traduzir em qualquer leitor de vídeo',
      'Let it run in the background': 'Deixar funcionar em segundo plano',
      'Your phone puts apps to sleep in the background, and then the edge stops working. Allow Subtitle Notes to keep running.':
          'O telemóvel suspende as aplicações em segundo plano e a margem deixa de funcionar. Permita que o Subtitle Notes continue a funcionar.',
      'Open Settings, then Accessibility, and turn on Subtitle Notes.':
          'Abra as Definições → Acessibilidade e ative o Subtitle Notes.',
      'While a video plays in landscape, hold the left edge of the screen: the frame stops. Run another finger over the subtitle to see its translation. Let go and the video carries on.':
          'Enquanto um vídeo é reproduzido na horizontal, mantenha premida a margem esquerda do ecrã: a imagem para. Passe outro dedo pela legenda para ver a tradução. Solte e o vídeo continua.',
      'On. Works in YouTube, VLC, browsers and most players; not in Netflix and other apps that block screenshots.':
          'Ativado. Funciona no YouTube, no VLC, nos navegadores e na maioria dos leitores de vídeo; não no Netflix nem noutras aplicações que bloqueiam capturas de ecrã.',
      'Width of the edge': 'Largura da margem',
      'Narrow': 'Estreita',
      'Normal': 'Normal',
      'Wide': 'Larga',
      'Turn off': 'Desativar',
      'Turn on': 'Ativar',
      'Level': 'Nível',
      'Free': 'Grátis',
      'Works until': 'Válido até',
      'Used differently': 'Noutro sentido',
      'Open on Tatoeba': 'Abrir no Tatoeba',
      'Written by people · Tatoeba': 'Escrita por pessoas · Tatoeba',
      'Looking for sentences people wrote…': 'A procurar frases escritas por pessoas…',
      'In a sentence you have not seen': 'Numa frase que ainda não viu',
      'In your scene': 'Na sua cena',
      'Sentences from Tatoeba, CC BY 2.0 FR. Tap one to see it there.': 'Frases do Tatoeba, CC BY 2.0 FR. Toque numa para a ver lá.',
      'Welcome to Director’s Cut': 'Boas-vindas ao Director’s Cut',
      'Director’s Cut is on for this whole account: the phone, the browser and the computer.': 'O Director’s Cut está ativo em toda a conta: no telefone, no navegador e no computador.',
      'No daily limit on careful translations': 'Leituras atentas sem limite diário',
      'Any number of devices at once': 'Quantos dispositivos quiser ao mesmo tempo',
      'The same Director’s Cut in the browser and on the computer': 'O mesmo Director’s Cut no navegador e no computador',
      'Monthly': 'Mensal',
      'Yearly': 'Anual',
      'a month': 'por mês',
      'a year': 'por ano',
      'Get Director’s Cut': 'Obter o Director’s Cut',
      'Renews automatically until you cancel. Cancel any time in Google Play.': 'Renova-se automaticamente até cancelar. Pode cancelar a qualquer momento no Google Play.',
      'Restore purchase': 'Restaurar compra',
      'Manage subscription': 'Gerir subscrição',
      'The payment is being processed. Director’s Cut turns on as soon as Google confirms it.': 'O pagamento está a ser processado. O Director’s Cut fica ativo assim que o Google o confirmar.',
      'The purchase did not go through.': 'A compra não foi concluída.',
      'No subscription was found on this Google account.': 'Não foi encontrada nenhuma subscrição nesta conta Google.',
      'No daily limit. Every word gets the careful reading, however many you save in a day.':
          'Sem limite diário. Cada palavra recebe a leitura atenta, por muitas que guarde num dia.',
      'You are reading on your own key, so nothing here is counted.':
          'Está a ler com a sua própria chave, por isso aqui não se conta nada.',
      'Ten readings a day are free. Words still save after that - the meaning comes from the dictionary instead of a reading of the whole line.':
          'Dez leituras por dia são gratuitas. As palavras continuam a guardar-se depois disso - o sentido vem então do dicionário e não de uma leitura da linha inteira.',
      'Read today': 'Lidas hoje',
      'Your own key': 'A sua própria chave',
      'A key of your own lifts the ceiling. It is sealed on the server the moment it arrives and is never shown again - not here, not anywhere.':
          'Uma chave sua levanta o teto. É cifrada no servidor mal chega e nunca mais é mostrada - nem aqui nem em qualquer outro lado.',
      'Use my own key': 'Usar a minha própria chave',
      'Replace the key': 'Substituir a chave',
      'Remove the key': 'Remover a chave',
      'Paste the key': 'Cole a chave',
      'The key is in place.': 'A chave está no lugar.',
      'The key is gone.': 'A chave foi removida.',
      'As in the file': 'Como no ficheiro',
      'Connect your phone': 'Ligue o telemóvel',
      'Settings': 'Definições',
      'Sources': 'Fontes',
      'System language': 'Idioma do sistema',
      'Not the word - what it means here': 'Não a palavra, mas o sentido',
      'A dictionary translates the word by itself. Here the whole sentence is read, so the word gets the meaning it has in it.':
          'Um dicionário traduz a palavra sozinha. Aqui lê-se a frase inteira, por isso a palavra recebe o sentido que tem nela.',
      'Saving a word is one movement': 'Guardar uma palavra é um só gesto',
      'In the browser and on the computer: hold the key and drag across a word in the subtitles. On the phone: select any text and pick Subtitle Notes from the menu.':
          'No navegador e no computador: mantenha a tecla premida e arraste sobre uma palavra da legenda. No telemóvel: selecione qualquer texto e escolha Subtitle Notes no menu.',
      'One library on every device': 'Uma biblioteca em todos os aparelhos',
      'One Google sign-in. A word saved in the browser is here on the phone straight away.':
          'Uma entrada com o Google. Uma palavra guardada no navegador está logo aqui, no telemóvel.',
      'Words come back until they stay': 'As palavras voltam até ficarem',
      'First after a day, then after three, then after a week. What you forget is shown more often.':
          'Primeiro ao fim de um dia, depois de três, depois de uma semana. O que se esquece aparece mais vezes.',
      'days between repeats': 'dias entre revisões',
      'Begin': 'Começar',
      'How it works': 'Como funciona',
      'The four screens shown the first time, in case you went past them.':
          'Os quatro ecrãs do primeiro arranque, caso os tenha passado.',
      'Show again': 'Mostrar de novo',
      'Skip': 'Ignorar',
      'Next': 'Seguinte',
      'No one wants a criminal record.': 'ninguém quer registo criminal',
      'No one wants a best-ever score.': 'ninguém quer um recorde',
      'A dictionary': 'Um dicionário',
      'Browser': 'Navegador',
      'Computer': 'Computador',
      'One library': 'Uma biblioteca',
      'Save your first word': 'Guarde a sua primeira palavra',
      'Move a word to Learned': 'Mova uma palavra para Aprendidas',
      'Keep': 'Manter',
      'The card is removed from every device. This cannot be undone.':
          'O cartão desaparece de todos os dispositivos. Não é possível anular.',
      'Back to the library': 'De volta à biblioteca',
      'saved': 'guardadas',
      'sources': 'fontes',
      'learned': 'aprendidas',
      'turns': 'jogadas',
      'words revisited. The ones you knew will come back later than the ones you did not.':
          'palavras revistas. As que sabia voltam mais tarde do que as que não sabia.',
      'The games are built from your own library. With %d words there is enough to play.':
          'Os jogos são feitos da sua própria biblioteca. Com %d palavras já há com que jogar.',
      'Collector': 'Colecionador',
      'Channel surfer': 'Zapping',
      'Wide net': 'Rede larga',
      'Deep dive': 'Mergulho fundo',
      'Phrasebook': 'Livro de frases',
      'Retired': 'Arquivadas',
      'Save %d words in total': 'Guardar %d palavras no total',
      'Save a word from a series': 'Guardar uma palavra de uma série',
      'Take words from %d different series':
          'Tirar palavras de %d séries diferentes',
      'Catch words in %d different videos':
          'Apanhar palavras em %d vídeos diferentes',
      'Pick up words in %d episodes of one series':
          'Apanhar palavras em %d episódios de uma série',
      'Save %d expressions, not single words':
          'Guardar %d expressões, não palavras soltas',
      'Move %d words to Learned': 'Mover %d palavras para Aprendidas',
      'Everything unlocked.': 'Tudo desbloqueado.',
      'Open a film': 'Abrir um filme',
      'Open a film and drag across a word in the subtitle. Ctrl+Alt+S saves selected text from any other program.':
          'Abra um filme e arraste sobre uma palavra na legenda. Ctrl+Alt+S guarda o texto selecionado de qualquer outro programa.',
      'Google refused this build': 'O Google recusou esta versão',
      'Keep what space read': 'Guardar o que o espaço lê',
      'Deleted': 'Eliminado',
      'Interface': 'Interface',
      'No connection - try again later.':
          'Sem ligação - tente novamente mais tarde.',
      'No connection - the language was not changed.':
          'Sem ligação - o idioma não foi alterado.',
      'Saved on this phone - reconnect to refresh it.':
          'Guardado neste telemóvel - volte a ligar para atualizar.',
      'Sound': 'Som',
      'Subtitles': 'Legendas',
      'Answer stays': 'A resposta fica',
      'Arrows jump': 'As setas saltam',
      'Space reads the line': 'O espaço lê a linha',
      'until the next one': 'até à seguinte',
      'on': 'sim',
      'off': 'não',
      'Applies when a film is opened with Subtitle Notes.':
          'Aplica-se quando um filme é aberto com o Subtitle Notes.',
      'A film without the chosen language plays with its own first track.':
          'Um filme sem o idioma escolhido reproduz com a sua primeira faixa.',
      'Subtitle Notes could not reach the cloud library.':
          'O Subtitle Notes não conseguiu aceder à biblioteca na nuvem.',
      'Nothing saved here yet': 'Ainda não há nada guardado aqui',
      'No matches': 'Sem resultados',
      'Select a subtitle line in VLC and it appears here.':
          'Selecione uma linha de legendas no VLC e ela aparece aqui.',
      'Try a different word.': 'Experimente outra palavra.',
      'All words': 'Todas as palavras',
      'Other meanings': 'Outros significados',
      'words': 'palavras',
      'Switch theme': 'Mudar o tema',
      'Refresh': 'Atualizar',
      'Films in VLC': 'Filmes no VLC',
      'Disconnect': 'Desligar',
      'Disconnect this computer?': 'Desligar este computador?',
      'Stay connected': 'Continuar ligado',
      'VLC will stop sending selections until you pair again. Nothing already saved is removed.':
          'O VLC deixa de enviar seleções até voltar a ligar. Nada do que já foi guardado é removido.',
      'Update': 'Atualizar',
      'Connect this computer': 'Ligar este computador',
      'A browser window opens for the sign-in.':
          'Abre-se uma janela do navegador para iniciar sessão.',
      'or': 'ou',
      'Or approve the code in the phone app':
          'Ou aprove o código na aplicação do telemóvel',
      'Copy code': 'Copiar código',
      'Code copied': 'Código copiado',
      'Waiting for the phone…': 'À espera do telemóvel…',
      'Creating a code…': 'A criar um código…',
      'Waiting to be sent': 'À espera de envio',
      'Words you select in VLC land in the same library as the ones you save on your phone.':
          'As palavras que seleciona no VLC vão para a mesma biblioteca das que guarda no telemóvel.',
      'Sync with the app': 'Sincronizar com a aplicação',
      'One account for phone, computer and browser.':
          'Uma conta para telemóvel, computador e navegador.',
      'What does it mean here?': 'O que significa aqui?',
      'Your wording': 'A sua versão',
      'My wording': 'A minha versão',
      'Saved. If others write the same, it becomes the default.':
          'Guardado. Se outros escreverem o mesmo, passa a ser o padrão.',
      'Saved - enough people agree, so this is the default now.':
          'Guardado - pessoas suficientes concordam, agora é o padrão.',
      '\$_correct of \${_queue.length}': '\$_correct de \${_queue.length}',
      '\$_total words revisited. The ones you knew will come back later than the ones you did not.':
          '\$_total palavras revistas. As que sabia voltam mais tarde do que as que não sabia.',
      '\$count words to revisit': '\$count palavras para rever',
      '\$line  _____': '\$line _____',
      '\${person.handle} added. Their words appear in your feed.':
          '\${person.handle} adicionado. As palavras desta pessoa aparecem no seu feed.',
      '\${person.handle} removed.': '\${person.handle} removido.',
      '\${person.wordCount} words saved':
          '\${person.wordCount} palavras guardadas',
      '\${stats.unlocked} unlocked': '\${stats.unlocked} desbloqueados',
      '\${widget.profile!.friendCount} friends · \${widget.profile!.followerCount} added you':
          '\${widget.profile!.friendCount} amigos · \${widget.profile!.followerCount} adicionaram-no',
      '1 word saved': '1 palavra guardada',
      '1 word to revisit': '1 palavra para rever',
      'A card on your home screen that rotates through your saved words. Tap it to open the full explanation.':
          'Um cartão no ecrã principal que mostra, à vez, as palavras guardadas. Toque nele para abrir a explicação completa.',
      'A line from something you watched, with one word missing. Pick the one that belongs.':
          'Uma frase de algo que viu, com uma palavra em falta. Escolha a que lá pertence.',
      'A preview opens first so you can edit the phrase and its source.':
          'Primeiro abre-se uma pré-visualização para poder editar a frase e a sua origem.',
      'Achievements': 'Conquistas',
      'Add': 'Adicionar',
      'Add to home screen': 'Adicionar ao ecrã principal',
      'Added': 'Adicionado',
      'Again': 'Outra vez',
      'All \$saved saved \${saved == 1 ? ':
          'Todos \$saved guardados \${saved == 1 ?',
      'All \${stats.unlocked} levels. Keep saving what you like.':
          'Todos os \${stats.unlocked} níveis. Continue a guardar o que gosta.',
      'All meanings': 'Todos os significados',
      'All of them': 'Todas',
      'Allow the camera in Android settings, or go back and type the eight-character code instead.':
          'Permita a câmara nas definições do Android ou volte atrás e escreva o código de oito caracteres.',
      'Already signed in elsewhere? Use a code':
          'Já tem sessão iniciada noutro lado? Use um código',
      'Android selection': 'Seleção do Android',
      'Appearance': 'Aparência',
      'At least 3 characters': 'Pelo menos 3 caracteres',
      'At most 20 characters': 'No máximo 20 caracteres',
      'Auto': 'Automático',
      'Back': 'Voltar',
      'Back to practice': 'Voltar à revisão',
      'CLOSEST ACHIEVEMENT': 'CONQUISTA MAIS PRÓXIMA',
      'Cancel': 'Cancelar',
      'Cards': 'Cartões',
      'Change nickname': 'Alterar alcunha',
      'Change your nickname': 'Altere a sua alcunha',
      'Clear search': 'Limpar pesquisa',
      'Close': 'Fechar',
      'Close practice': 'Fechar a revisão',
      'Close the scanner': 'Fechar o leitor de códigos',
      'Code \${widget.code} came from a Subtitle Notes window. It can then send words into your library.':
          'O código \${widget.code} veio de uma janela do Subtitle Notes. Depois, essa janela pode enviar palavras para a sua biblioteca.',
      'Compact cards': 'Cartões compactos',
      'Computer connected': 'Computador ligado',
      'Confirm the placement on your home screen.':
          'Confirme a posição no ecrã principal.',
      'Connect': 'Ligar',
      'Connect a device': 'Ligar um dispositivo',
      'Connect securely': 'Ligar em segurança',
      'Connect this computer?': 'Ligar este computador?',
      'Connected devices': 'Dispositivos ligados',
      'Continue': 'Continuar',
      'Continue with Google': 'Continuar com o Google',
      'Could not add the widget.': 'Não foi possível adicionar o widget.',
      'Could not change the lock screen.':
          'Não foi possível alterar o ecrã de bloqueio.',
      'Dark': 'Escuro',
      'Delete': 'Eliminar',
      'Delete account': 'Eliminar conta',
      'Delete for good': 'Eliminar definitivamente',
      'Delete this word': 'Eliminar esta palavra',
      'Delete this word?': 'Eliminar esta palavra?',
      'Delete your account?': 'Eliminar a sua conta?',
      'Delete “\${card.learningLabel}”?': 'Eliminar “\${card.learningLabel}”?',
      'Deleting erases your words from the server. Signing out leaves them there.':
          'Eliminar apaga as suas palavras do servidor. Terminar sessão deixa-as lá.',
      'Details unavailable': 'Detalhes indisponíveis',
      'Device connected to your library':
          'Dispositivo ligado à sua biblioteca',
      'Dismiss this hint': 'Ocultar esta dica',
      'Done': 'Concluído',
      'Easy': 'Fácil',
      'Every level unlocked': 'Todos os níveis desbloqueados',
      'Every line filled correctly.': 'Todas as linhas preenchidas corretamente.',
      'Every word you stop to look up, kept in one place and translated where you found it.':
          'Todas as palavras que para para procurar, num só lugar e traduzidas onde as encontrou.',
      'Everything unlocked': 'Tudo desbloqueado',
      'Examples': 'Exemplos',
      'Fill the line': 'Complete a linha',
      'Film, series or source': 'Filme, série ou origem',
      'Find someone by nickname': 'Encontre alguém pela alcunha',
      'Fit more words on one screen.': 'Mostrar mais palavras num só ecrã.',
      'Follow your phone, or choose the language Subtitle Notes uses.':
          'Seguir o telemóvel ou escolher o idioma que o Subtitle Notes usa.',
      'Found in \$_moves turns.': 'Encontrado em \$_moves jogadas.',
      'Friends': 'Amigos',
      'Friends find you as @\${widget.profile!.nickname}.':
          'Os amigos encontram-no como @\${widget.profile!.nickname}.',
      'Full translation': 'Tradução completa',
      'Google did not return an identity token.':
          'O Google não devolveu um token de identidade.',
      'Google refused this build (\${error.code.name}). Use "Use a code" below instead.':
          'O Google recusou esta versão (\${error.code.name}). Use antes "Usar um código", em baixo.',
      'Google sign-in is not supported on this device.':
          'O início de sessão com o Google não é suportado neste dispositivo.',
      'Hidden card': 'Cartão oculto',
      'Home-screen widget': 'Widget do ecrã principal',
      'I know this': 'Já sei',
      'In the browser': 'No navegador',
      'Interface language': 'Idioma da interface',
      'It is removed from every device signed in to your account.':
          'É removido de todos os dispositivos com sessão iniciada na sua conta.',
      'Just your words and a search box. Hides practice, friends and the achievement panel.':
          'Só as suas palavras e uma caixa de pesquisa. Oculta a revisão, os amigos e o painel de conquistas.',
      'Keep it': 'Manter',
      'Keep my account': 'Manter a minha conta',
      'Keep only the words, or open up practice and friends too.':
          'Mantenha só as palavras ou abra também a revisão e os amigos.',
      'Keeps the scene around each meaning.':
          'Mantém a cena à volta de cada significado.',
      'Key word': 'Palavra-chave',
      'Knew it': 'Sabia',
      'Language of the cards': 'Idioma dos cartões',
      'Learned': 'Aprendidas',
      'Letters, numbers, dots and underscores only':
          'Apenas letras, números, pontos e sublinhados',
      'Library': 'Biblioteca',
      'Light': 'Claro',
      'Like this word': 'Gostar desta palavra',
      'List': 'Lista',
      'Lock screen': 'Ecrã de bloqueio',
      'Lock screen updated with your latest word.':
          'Ecrã de bloqueio atualizado com a sua palavra mais recente.',
      'Match the pairs': 'Junte os pares',
      'Needs a few more words saved from a subtitle line.':
          'Precisa de mais algumas palavras guardadas de uma linha de legenda.',
      'New words are explained in this language. Ones already saved keep the language they were written in.':
          'As palavras novas são explicadas neste idioma. As já guardadas mantêm o idioma em que foram escritas.',
      'New words will be explained in \${cardLanguages[code]}.':
          'As palavras novas serão explicadas em \${cardLanguages[code]}.',
      'No camera access': 'Sem acesso à câmara',
      'No connection': 'Sem ligação',
      'No connection. The account was not deleted.':
          'Sem ligação. A conta não foi eliminada.',
      'Nobody found': 'Ninguém encontrado',
      'Not a single wrong turn.': 'Nem uma jogada errada.',
      'Not now': 'Agora não',
      'Nothing due right now': 'Nada para rever agora',
      'Nothing here expires. Every level is a running total of what you have already saved.':
          'Aqui nada expira. Cada nível é a soma do que já guardou.',
      'Nothing matches': 'Nada corresponde',
      'Nothing retired yet': 'Nada arquivado ainda',
      'Off keeps your library private; you can still see theirs.':
          'Desligado, a sua biblioteca fica privada; continua a ver a dos outros.',
      'Offline': 'Sem ligação',
      'On Windows or in Chrome press Connect. The eight-character code expires in ten minutes and works only once.':
          'No Windows ou no Chrome, prima Ligar. O código de oito caracteres expira em dez minutos e só funciona uma vez.',
      'On a computer': 'Num computador',
      'On this phone': 'Neste telemóvel',
      'One account connects your phone, computer and browser. No password to remember.':
          'Uma conta liga o telemóvel, o computador e o navegador. Sem palavra-passe para memorizar.',
      'People are found by nickname. Ask your friend which one they picked in Subtitle Notes.':
          'As pessoas são encontradas pela alcunha. Pergunte ao seu amigo qual escolheu no Subtitle Notes.',
      'Phone': 'Telemóvel',
      'Pick a nickname': 'Escolha uma alcunha',
      'Pick a nickname so friends can find you.':
          'Escolha uma alcunha para que os amigos o possam encontrar.',
      'Play': 'Jogar',
      'Play again': 'Jogar outra vez',
      'Point at the code on your computer':
          'Aponte para o código no computador',
      'Practice': 'Revisão',
      'Practice needs the library. Try again in a moment.':
          'A revisão precisa da biblioteca. Tente novamente daqui a pouco.',
      'Pull down once you are back online.':
          'Puxe para baixo quando voltar a ter ligação.',
      'Read again: “\${fresh.primaryMeaning}”':
          'Lido de novo: “\${fresh.primaryMeaning}”',
      'Reading the line again…': 'A ler a linha de novo…',
      'Remove like': 'Retirar gosto',
      'Retry': 'Tentar novamente',
      'Return \${card.learningLabel} to the library':
          'Devolver \${card.learningLabel} à biblioteca',
      'Review': 'Revisão',
      'Round complete': 'Ronda concluída',
      'SAVED WORD': 'PALAVRA GUARDADA',
      'Same in other words': 'O mesmo por outras palavras',
      'Save': 'Guardar',
      'Save a few more words': 'Guarde mais algumas palavras',
      'Save a word first.': 'Guarde primeiro uma palavra.',
      'Save now': 'Guardar agora',
      'Save selected subtitles': 'Guardar as legendas selecionadas',
      'Save this selection': 'Guardar esta seleção',
      'Saved and translated instantly, without an extra tap.':
          'Guardado e traduzido de imediato, sem mais nenhum toque.',
      'Saving to your library': 'A guardar na sua biblioteca',
      'Scan the QR code instead': 'Ler antes o código QR',
      'Scene context': 'Contexto da cena',
      'Search a nickname above to add someone. Words you both save show up here, and you can like them.':
          'Pesquise uma alcunha acima para adicionar alguém. As palavras que ambos guardam aparecem aqui, e pode marcar que gosta delas.',
      'Search your words': 'Pesquisar as suas palavras',
      'Select text anywhere, then pick Subtitle Notes from the menu.':
          'Selecione texto em qualquer lado e escolha Subtitle Notes no menu.',
      'Select text in any app, tap Share, then Subtitle Notes.':
          'Selecione texto em qualquer aplicação, toque em Partilhar e depois em Subtitle Notes.',
      'Selected subtitle': 'Legenda selecionada',
      'Selected text': 'Texto selecionado',
      'Show my words to friends': 'Mostrar as minhas palavras aos amigos',
      'Show the meaning': 'Mostrar o significado',
      'Show the original line': 'Mostrar a linha original',
      'Sign out': 'Terminar sessão',
      'Sign out on this phone': 'Terminar sessão neste telemóvel',
      'Sign out on this phone?': 'Terminar sessão neste telemóvel?',
      'Sign-in cancelled.': 'Início de sessão cancelado.',
      'Sign-in failed: \$error': 'Falha no início de sessão: \$error',
      'Signed in': 'Sessão iniciada',
      'Simple interface': 'Interface simples',
      'Start': 'Começar',
      'Stay signed in': 'Manter sessão iniciada',
      'Subtitle Notes': 'Subtitle Notes',
      'Subtitle\nNotes': 'Subtitle\nNotes',
      'Subtitles in VLC and text in PDFs, through the Windows program.':
          'Legendas no VLC e texto em PDF, através do programa para Windows.',
      'Swipe a card right when a word feels familiar. It moves here and stops crowding your library.':
          'Deslize um cartão para a direita quando a palavra já lhe for familiar. Passa para aqui e deixa de ocupar a biblioteca.',
      'Switch to grid layout': 'Mudar para grelha',
      'Switch to list layout': 'Mudar para lista',
      'That is all of them': 'São todas',
      'The code expired. Ask for a new one.': 'O código expirou. Peça um novo.',
      'The computer and the browser are connected from You → Connected devices.':
          'O computador e o navegador ligam-se em Eu → Dispositivos ligados.',
      'The computer and the browser can sign in with the same Google account themselves. Approving a code here is the other way in: scan or type the eight characters they show.':
          'O computador e o navegador podem iniciar sessão com a mesma conta Google. Aprovar um código aqui é a outra forma: leia ou escreva os oito caracteres que eles mostram.',
      'The extension makes web subtitles clickable and saves anything you highlight.':
          'A extensão torna clicáveis as legendas da web e guarda tudo o que destacar.',
      'The games are built from your own library. With \$_minimumPairs words there is enough to play.':
          'Os jogos são feitos a partir da sua própria biblioteca. Com \$_minimumPairs palavras já há com que jogar.',
      'The ones you missed are still in your library.':
          'As que falhou continuam na sua biblioteca.',
      'The word is saved. Its examples need a connection.':
          'A palavra está guardada. Os exemplos precisam de ligação.',
      'This is how friends find you. Your e-mail is never shown to anyone.':
          'É assim que os amigos o encontram. O seu e-mail nunca é mostrado a ninguém.',
      'This removes it from every device signed in to your account. To retire a word you already know, swipe right instead.':
          'Isto remove-a de todos os dispositivos com sessão iniciada na sua conta. Para arquivar uma palavra que já sabe, deslize antes para a direita.',
      'Translate and save': 'Traduzir e guardar',
      'Try again': 'Tentar novamente',
      'Try part of the word, its meaning, or the name of what you were watching.':
          'Experimente parte da palavra, o significado ou o nome do que estava a ver.',
      'Turn over two cards and keep them if the word matches its meaning.':
          'Vire dois cartões e fique com eles se a palavra corresponder ao significado.',
      'Turn your latest saved word into a wallpaper. The image is drawn on the phone; nothing is uploaded.':
          'Transforme a última palavra guardada numa imagem de fundo. A imagem é desenhada no telemóvel; nada é enviado.',
      'Two minutes now beats reading the list again.':
          'Dois minutos agora valem mais do que voltar a ler a lista.',
      'Type the code from your computer': 'Escreva o código do computador',
      'Type the code instead': 'Escrever antes o código',
      'Type this code on a device that is already signed in: Settings → Connected devices.':
          'Escreva este código num dispositivo que já tenha sessão iniciada: Definições → Dispositivos ligados.',
      'Use latest word': 'Usar a palavra mais recente',
      'Useful expression': 'Expressão útil',
      'Waiting for confirmation…': 'À espera de confirmação…',
      'When you share text': 'Quando partilha texto',
      'Where it comes from': 'De onde vem',
      'Words come back a day after you save them, then less and less often as you get them right.':
          'As palavras voltam um dia depois de as guardar e, depois, cada vez menos à medida que acerta.',
      'Words land here from anywhere you are signed in with the same Google account.':
          'As palavras chegam aqui de qualquer lado onde tenha sessão iniciada com a mesma conta Google.',
      'Words you select in VLC now land in this library.':
          'As palavras que seleciona no VLC passam a chegar a esta biblioteca.',
      'Wrong translation?': 'Tradução errada?',
      'You': 'Eu',
      'Your account, and anything saved under it, is erased from the server for good. This cannot be undone.':
          'A sua conta e tudo o que estiver guardado nela são apagados do servidor para sempre. Isto não pode ser anulado.',
      'Your feed is empty': 'O seu feed está vazio',
      'Your launcher cannot add it directly. Long-press the home screen, choose Widgets, then Subtitle Notes.':
          'O ecrã principal não o consegue adicionar diretamente. Mantenha premido o ecrã principal, escolha Widgets e depois Subtitle Notes.',
      'Your library is safe in the cloud. Pull down or try again once you are back online.':
          'A sua biblioteca está segura na nuvem. Puxe para baixo ou tente novamente quando voltar a ter ligação.',
      'Your library starts empty': 'A sua biblioteca começa vazia',
      'Your words stay in the cloud. Signing back in restores them.':
          'As suas palavras ficam na nuvem. Ao iniciar sessão de novo, voltam.',
      'about to': 'prestes a',
      'afraid to': 'medo de',
      'asking about': 'a perguntar sobre',
      'asking for': 'a pedir',
      'backing off': 'a recuar',
      'busy with': 'ocupado com',
      'calling off': 'a cancelar',
      'catching up': 'a pôr-se a par',
      'certain about': 'certo de',
      'counting on': 'a contar com',
      'dealing with': 'a lidar com',
      'done with': 'farto de',
      'eager to': 'ansioso por',
      'ending up': 'a acabar por',
      'figuring out': 'a perceber',
      'finding out': 'a descobrir',
      'fine with': 'de acordo com',
      'free to': 'livre para',
      'giving in': 'a ceder',
      'giving up': 'a desistir',
      'going on': 'a acontecer',
      'happy with': 'contente com',
      'hiding from': 'a esconder-se de',
      'holding on': 'a aguentar',
      'holding up': 'a aguentar-se',
      'hoping for': 'à espera de',
      'in library': 'na biblioteca',
      'insisting on': 'a insistir em',
      'joining in': 'a juntar-se',
      'joking about': 'a brincar com',
      'keeping from': 'a evitar',
      'looking for': 'à procura de',
      'making up': 'a fazer as pazes',
      'moving on': 'a seguir em frente',
      'pointing out': 'a salientar',
      'putting off': 'a adiar',
      'quick to': 'rápido a',
      'ready for': 'pronto para',
      'ready to': 'pronto para',
      'running from': 'a fugir de',
      'running out': 'a esgotar-se',
      'showing off': 'a exibir-se',
      'showing up': 'a aparecer',
      'sorry for': 'arrependido de',
      'sorting out': 'a resolver',
      'stepping in': 'a intervir',
      'stuck with': 'preso a',
      'suffering from': 'a sofrer de',
      'sure to': 'de certeza que',
      'taking in': 'a absorver',
      'taking off': 'a descolar',
      'talking about': 'a falar de',
      'thinking about': 'a pensar em',
      'waiting for': 'à espera de',
      'willing to': 'disposto a',
      'working out': 'a treinar',
      'worried about': 'preocupado com',
      '}, your likes and your friends are erased from the server for good. This cannot be undone.':
          '}, os seus gostos e os seus amigos são apagados do servidor para sempre. Isto não pode ser anulado.',
      '“\${card.learningLabel}” deleted': '“\${card.learningLabel}” eliminado',
      '“\${card.learningLabel}” is back in your library':
          '“\${card.learningLabel}” voltou à sua biblioteca',
      '“\${card.learningLabel}” marked as learned':
          '“\${card.learningLabel}” marcado como aprendido',
    },
    'ru': {
      'Why it means this here': 'Почему здесь так',
      'Ask me next time': 'Спрашивать в следующий раз',
      'Ask before deleting': 'Спрашивать перед удалением',
      'When off, swiping a card left deletes it straight away.':
          'Если выключено, свайп карточки влево сразу её удаляет.',
      'In portrait, hold the middle of the top edge by the camera to translate text in any app. You can turn this off in Settings.':
          'В вертикальном положении зажмите середину верхнего края у камеры, чтобы переводить текст в любом приложении. Это можно отключить в настройках.',
      'To pause some players without their buttons showing, Subtitle Notes may tap the paused video once - the tap you would make yourself. It does not tap anything else.':
          'Чтобы ставить некоторые плееры на паузу без их кнопок, Subtitle Notes может один раз коснуться остановленного видео — так же, как коснулись бы вы сами. Больше ни на что приложение не нажимает.',
      'Upright, the middle of the top edge by the camera works the same - in any app.':
          'В вертикальном положении так же работает середина верхнего края у камеры — в любом приложении.',
      'Top of the screen, in any app': 'Сверху экрана, в любом приложении',
      'Hold the middle of the top edge, by the camera, and pick words in any app held upright. TikTok and YouTube pause by themselves; elsewhere, pause first.':
          'Зажми середину верхнего края у камеры и выделяй слова в любом приложении в вертикальном положении. TikTok и YouTube встают на паузу сами, в остальных сначала поставь паузу.',
      'The whole subtitle line is translated as soon as the picture stops. You can still pick words with a second finger.':
          'Вся строка субтитров переводится, как только картинка замрёт. Выбрать отдельные слова вторым пальцем по-прежнему можно.',
      'Run another finger over the words you want.':
          'Проведи другим пальцем по нужным словам.',
      'Appearance and library': 'Оформление и библиотека',
      'Whole line': 'Вся строка',
      'Pick words': 'Выбрать слова',
      'When you hold the edge': 'Когда зажимаешь край',
      'Translation': 'Перевод',
      'Gesture': 'Жест',
      'Not set up': 'Не настроено',
      'Off': 'Выкл.',
      'On': 'Вкл.',
      'More': 'Ещё',
      'Account and devices': 'Аккаунт и устройства',
      'Languages': 'Языки',
      'Saved': 'Сохранено',
      'Why screen access is needed': 'Зачем нужен доступ к экрану',
      'When you hold the left edge over a video, or the top edge by the camera in portrait, Subtitle Notes uses Accessibility access to read visible text or take a screenshot and recognise the words on your phone. It also checks which app is open, on the phone only, so the edge works only where it should.':
          'Когда вы удерживаете левый край поверх видео или, в вертикальном положении, верхний край у камеры, Subtitle Notes использует службу специальных возможностей, чтобы прочитать видимый текст или сделать снимок экрана и распознать слова на телефоне. Кроме того, только на телефоне проверяется, какое приложение открыто, чтобы край работал лишь там, где нужно.',
      'To translate, the words you select are sent from your phone to Google Translate and to the Subtitle Notes server. Careful mode also sends the surrounding subtitle line to the server for context. On the server, other translation providers may process this text. The screenshot itself stays on your phone.':
          'Для перевода выбранные слова отправляются с телефона в Google Переводчик и на сервер Subtitle Notes. Точный режим также отправляет на сервер соседнюю строку субтитров как контекст. На сервере этот текст могут обрабатывать и другие сервисы перевода. Сам снимок экрана остаётся на телефоне.',
      'If you save a selection, its text, subtitle context, translation and source app name are stored in your account. You can review before saving or save automatically.':
          'Если вы сохраняете выделение, его текст, контекст субтитров, перевод и название приложения-источника сохраняются в вашем аккаунте. Можно сначала проверить запись или сохранять автоматически.',
      'This screen access is not used for ads or analytics. You can decline and still use your library.':
          'Доступ к экрану не используется для рекламы или аналитики. Можно отказаться и продолжить пользоваться библиотекой.',
      'I agree - continue': 'Согласен - продолжить',
      'Select subtitles over a video. See how screen access works before turning it on.':
          'Выделяйте субтитры поверх видео. Перед включением узнайте, как работает доступ к экрану.',
      'Translation mode': 'Режим перевода',
      'Translation appearance': 'Вид перевода',
      'Card': 'Карточка',
      'Minimal': 'Минимальный',
      'Only the translation is shown.': 'Показывается только перевод.',
      'Shows the selected text, translation and saving action.':
          'Показывает выделенный текст, перевод и кнопку сохранения.',
      'Careful': 'Точный',
      'Fast': 'Быстрый',
      'Careful waits for the whole subtitle and then shows one context-aware translation.':
          'Точный режим ждёт всю строку субтитров и затем показывает один перевод с учётом контекста.',
      'Fast shows one immediate translation of the selected words.':
          'Быстрый режим сразу показывает перевод выделенных слов.',
      '@\$handle blocked. Their words are now hidden.':
          '@\$handle заблокирован. Его слова теперь скрыты.',
      'A learning space that grows with you':
          'Пространство для учёбы, которое растёт вместе с вами',
      'Accept & share': 'Принять и поделиться',
      'Block @\$handle': 'Заблокировать @\$handle',
      'Block @\$handle?': 'Заблокировать @\$handle?',
      'Block user': 'Заблокировать',
      'Blocked people': 'Заблокированные',
      'Choose from calendar': 'Выбрать в календаре',
      'Copy link': 'Скопировать ссылку',
      'Could not open the link.': 'Не удалось открыть ссылку.',
      'Delete “\$word”?': 'Удалить «\$word»?',
      'Hide each other’s profiles and shared words.':
          'Вы перестанете видеть профили и общие слова друг друга.',
      'Keep access': 'Оставить доступ',
      'Link copied.': 'Ссылка скопирована.',
      'Manage blocked people': 'Управлять заблокированными',
      'New words will be explained in \$language.':
          'Новые слова будут объясняться на языке: \$language.',
      'Next slide': 'Следующий слайд',
      'Open link': 'Открыть ссылку',
      'Previous slide': 'Предыдущий слайд',
      'Read again: “\$meaning”': 'Перечитано: «\$meaning»',
      'Safety options': 'Безопасность',
      'Share safely': 'Делиться безопасно',
      'Tell us what is wrong. We review safety reports.':
          'Расскажите, что не так. Мы рассматриваем жалобы.',
      'Thanks. Your report about @\$handle was sent.':
          'Спасибо. Ваша жалоба на @\$handle отправлена.',
      'What is happening?': 'Что происходит?',
      'Two devices already': 'Уже два устройства',
      'A free account can be signed in on two devices at once. Disconnect the one used longest ago and continue here? Your words stay in the account. With Director’s Cut there is no limit.':
          'Бесплатный аккаунт можно подключить к двум устройствам одновременно. Отключить то, которым пользовались давнее всего, и продолжить здесь? Слова останутся в аккаунте. В Director’s Cut ограничения нет.',
      'Disconnect it': 'Отключить его',
      'Director’s Cut: any number of devices.': 'Director’s Cut: любое количество устройств.',
      'In use: \$used of \$limit. Director’s Cut has no limit.':
          'Занято: \$used из \$limit. В Director’s Cut ограничения нет.',
      'this device': 'это устройство',
      'A free account can be signed in on two devices at once; Director’s Cut, on any number.':
          'Бесплатный аккаунт можно подключить к двум устройствам одновременно, Director’s Cut — к любому количеству.',
      'What language should new cards use?':
          'На каком языке объяснять новые карточки?',
      'This is saved to your Google account and follows you to the browser and computer.':
          'Выбор сохранится в аккаунте и перейдёт в браузер и на компьютер.',
      'Double tap on the edge rewinds by':
          'Двойной тап по краю перематывает назад на',
      'Silent pause and rewind need notification access. Subtitle Notes does not read or store your notifications.':
          'Для паузы без панели плеера и перемотки нужен доступ к уведомлениям. Subtitle Notes не читает и не сохраняет ваши уведомления.',
      'Allow playback control': 'Разрешить управление видео',
      'Subtitle size': 'Размер субтитров',
      'Caption size is player-specific. In YouTube: Profile > Settings > Captions > Caption size and style. Other players may use Android caption settings; websites set their own.':
          'Размер зависит от плеера. В YouTube: профиль > настройки > субтитры > размер и стиль субтитров. Другие плееры могут использовать настройки Android; у сайтов свои настройки.',
      'Translate in any player': 'Перевод в любом плеере',
      'Let it run in the background': 'Разрешить работу в фоне',
      'Your phone puts apps to sleep in the background, and then the edge stops working. Allow Subtitle Notes to keep running.':
          'Телефон усыпляет приложения в фоне, и тогда край перестаёт работать. Разрешите Subtitle Notes работать постоянно.',
      'Open Settings, then Accessibility, and turn on Subtitle Notes.':
          'Откройте Настройки → Специальные возможности и включите Subtitle Notes.',
      'While a video plays in landscape, hold the left edge of the screen: the frame stops. Run another finger over the subtitle to see its translation. Let go and the video carries on.':
          'Когда видео идёт горизонтально, зажмите левый край экрана — кадр замрёт. Другим пальцем проведите по субтитру, и появится перевод. Отпустите — видео продолжится.',
      'On. Works in YouTube, VLC, browsers and most players; not in Netflix and other apps that block screenshots.':
          'Включено. Работает в YouTube, VLC, браузерах и большинстве плееров; не работает в Netflix и других приложениях, запрещающих снимки экрана.',
      'Width of the edge': 'Ширина края',
      'Narrow': 'Узкий',
      'Normal': 'Обычный',
      'Wide': 'Широкий',
      'Turn off': 'Выключить',
      'Turn on': 'Включить',
      'Level': 'Уровень',
      'Free': 'Бесплатно',
      'Works until': 'Действует до',
      'Used differently': 'В другом смысле',
      'Open on Tatoeba': 'Открыть на Tatoeba',
      'Written by people · Tatoeba': 'Написано людьми · Tatoeba',
      'Looking for sentences people wrote…': 'Ищем предложения, написанные людьми…',
      'In a sentence you have not seen': 'В предложении, которого вы ещё не видели',
      'In your scene': 'В вашей сцене',
      'Sentences from Tatoeba, CC BY 2.0 FR. Tap one to see it there.': 'Предложения из Tatoeba, CC BY 2.0 FR. Нажмите на предложение, чтобы открыть его там.',
      'Welcome to Director’s Cut': 'Добро пожаловать в Director’s Cut',
      'Director’s Cut is on for this whole account: the phone, the browser and the computer.': 'Director’s Cut действует на всём аккаунте: в телефоне, в браузере и на компьютере.',
      'No daily limit on careful translations': 'Внимательные разборы без дневного лимита',
      'Any number of devices at once': 'Сколько угодно устройств одновременно',
      'The same Director’s Cut in the browser and on the computer': 'Тот же Director’s Cut в браузере и на компьютере',
      'Monthly': 'Помесячно',
      'Yearly': 'На год',
      'a month': 'в месяц',
      'a year': 'в год',
      'Get Director’s Cut': 'Оформить Director’s Cut',
      'Renews automatically until you cancel. Cancel any time in Google Play.': 'Продлевается автоматически, пока вы не отмените. Отменить можно в любой момент в Google Play.',
      'Restore purchase': 'Восстановить покупку',
      'Manage subscription': 'Управлять подпиской',
      'The payment is being processed. Director’s Cut turns on as soon as Google confirms it.': 'Оплата обрабатывается. Director’s Cut включится, как только Google её подтвердит.',
      'The purchase did not go through.': 'Покупка не прошла.',
      'No subscription was found on this Google account.': 'На этом аккаунте Google подписка не найдена.',
      'No daily limit. Every word gets the careful reading, however many you save in a day.':
          'Без дневного лимита. Каждое слово разбирается внимательно, сколько бы их за день ни набралось.',
      'You are reading on your own key, so nothing here is counted.':
          'Вы читаете на своём ключе, поэтому здесь ничего не считается.',
      'Ten readings a day are free. Words still save after that - the meaning comes from the dictionary instead of a reading of the whole line.':
          'Десять разборов в день бесплатны. Слова сохраняются и дальше - только смысл берётся из словаря, а не из чтения всей фразы.',
      'Read today': 'Разобрано сегодня',
      'Your own key': 'Свой ключ',
      'A key of your own lifts the ceiling. It is sealed on the server the moment it arrives and is never shown again - not here, not anywhere.':
          'Свой ключ снимает потолок. Он шифруется на сервере в ту же секунду, когда приходит, и больше не показывается - ни здесь, ни где-либо ещё.',
      'Use my own key': 'Использовать свой ключ',
      'Replace the key': 'Заменить ключ',
      'Remove the key': 'Убрать ключ',
      'Paste the key': 'Вставьте ключ',
      'The key is in place.': 'Ключ на месте.',
      'The key is gone.': 'Ключ убран.',
      'Not the word - what it means here': 'Перевод не слова, а смысла',
      'A dictionary translates the word by itself. Here the whole sentence is read, so the word gets the meaning it has in it.':
          'Словарь переводит слово отдельно. Здесь читается вся фраза - и слово переводится так, как оно звучит именно в ней.',
      'Saving a word is one movement': 'Сохранить слово - одно движение',
      'In the browser and on the computer: hold the key and drag across a word in the subtitles. On the phone: select any text and pick Subtitle Notes from the menu.':
          'В браузере и на компьютере: зажмите клавишу и проведите по слову в субтитрах. На телефоне: выделите любой текст и выберите Subtitle Notes в меню.',
      'One library on every device': 'Одна библиотека на всех устройствах',
      'One Google sign-in. A word saved in the browser is here on the phone straight away.':
          'Один вход через Google. Слово, сохранённое в браузере, сразу оказывается здесь, в телефоне.',
      'Words come back until they stay':
          'Слова возвращаются, пока не запомнятся',
      'First after a day, then after three, then after a week. What you forget is shown more often.':
          'Сначала через день, потом через три, потом через неделю. Что забывается - показывается чаще.',
      'days between repeats': 'дней между повторениями',
      'Begin': 'Начать',
      'How it works': 'Как это работает',
      'The four screens shown the first time, in case you went past them.':
          'Четыре экрана, которые показываются при первом запуске - на случай, если вы их пролистали.',
      'Show again': 'Показать снова',
      'Skip': 'Пропустить',
      'Next': 'Дальше',
      'No one wants a criminal record.': 'никому не нужна судимость',
      'No one wants a best-ever score.': 'никто не хочет рекорд',
      'A dictionary': 'Словарь',
      'Browser': 'Браузер',
      'Computer': 'Компьютер',
      'One library': 'Одна библиотека',
      'Save your first word': 'Сохранить первое слово',
      'Move a word to Learned': 'Перевести слово в Выученные',
      'Keep': 'Оставить',
      'The card is removed from every device. This cannot be undone.':
          'Карточка исчезнет со всех устройств. Это не отменить.',
      'Back to the library': 'Обратно в библиотеку',
      'saved': 'сохранено',
      'sources': 'источников',
      'learned': 'выучено',
      'turns': 'ходов',
      'words revisited. The ones you knew will come back later than the ones you did not.':
          'слов повторено. Те, что вы знали, вернутся позже остальных.',
      'The games are built from your own library. With %d words there is enough to play.':
          'Игры собираются из вашей же библиотеки. С %d словами уже есть во что играть.',
      'Collector': 'Собиратель',
      'Channel surfer': 'Сериаломан',
      'Wide net': 'Широкий невод',
      'Deep dive': 'Погружение',
      'Phrasebook': 'Разговорник',
      'Retired': 'На покое',
      'Save %d words in total': 'Сохранить %d слов всего',
      'Save a word from a series': 'Сохранить слово из сериала',
      'Take words from %d different series':
          'Взять слова из %d разных сериалов',
      'Catch words in %d different videos': 'Поймать слова в %d разных видео',
      'Pick up words in %d episodes of one series':
          'Набрать слова в %d сериях одного сериала',
      'Save %d expressions, not single words':
          'Сохранить %d выражений, а не отдельных слов',
      'Move %d words to Learned': 'Перевести %d слов в Выученные',
      'Everything unlocked.': 'Всё открыто.',
      'Open a film': 'Открыть фильм',
      'Open a film and drag across a word in the subtitle. Ctrl+Alt+S saves selected text from any other program.':
          'Откройте фильм и протяните по слову в субтитре. Ctrl+Alt+S сохраняет выделенный текст из любой другой программы.',
      'Google refused this build': 'Google отказал этой сборке',
      'Keep what space read': 'Сохранять прочитанное пробелом',
      'Deleted': 'Удалено',
      'No connection - try again later.': 'Нет связи - попробуйте позже.',
      'No connection - the language was not changed.':
          'Нет связи - язык не изменён.',
      'Saved on this phone - reconnect to refresh it.':
          'Сохранено на этом телефоне - переподключитесь, чтобы обновить.',
      'Subtitles': 'Субтитры',
      'Subtitle Notes could not reach the cloud library.':
          'Subtitle Notes не смог связаться с библиотекой в облаке.',
      'Select a subtitle line in VLC and it appears here.':
          'Выделите строку субтитров в VLC - она появится здесь.',
      'Try a different word.': 'Попробуйте другое слово.',
      'Other meanings': 'Другие значения',
      'words': 'слов',
      'Switch theme': 'Сменить тему',
      'Disconnect this computer?': 'Отключить этот компьютер?',
      'Stay connected': 'Оставить подключение',
      'VLC will stop sending selections until you pair again. Nothing already saved is removed.':
          'VLC перестанет отправлять выделения, пока вы не подключитесь снова. Ничего из сохранённого не удаляется.',
      'Update': 'Обновить',
      'Connect this computer': 'Подключить этот компьютер',
      'A browser window opens for the sign-in.':
          'Для входа откроется окно браузера.',
      'or': 'или',
      'Or approve the code in the phone app':
          'Или подтвердите код в приложении на телефоне',
      'Code copied': 'Код скопирован',
      'Waiting for the phone…': 'Жду телефон…',
      'Creating a code…': 'Создаю код…',
      'Waiting to be sent': 'Ждёт отправки',
      'Words you select in VLC land in the same library as the ones you save on your phone.':
          'Слова, выделенные в VLC, попадают в ту же библиотеку, что и сохранённые на телефоне.',
      'Films in VLC': 'Фильмы в VLC',
      'Applies when a film is opened with Subtitle Notes.':
          'Действует, когда фильм открыт через Subtitle Notes.',
      'Sound': 'Звук',
      'Answer stays': 'Перевод на экране',
      'Arrows jump': 'Стрелки перематывают',
      'Space reads the line': 'Пробел читает строку',
      'until the next one': 'до следующего',
      'As in the file': 'Как в файле',
      'on': 'да',
      'off': 'нет',
      'A film without the chosen language plays with its own first track.':
          'Фильм без выбранного языка идёт со своей первой дорожкой.',
      'Sync with the app': 'Синхронизация с приложением',
      'One account for phone, computer and browser.':
          'Один аккаунт для телефона, компьютера и браузера.',
      'What does it mean here?': 'Что это значит здесь?',
      'Your wording': 'Ваш вариант',
      'My wording': 'Свой вариант',
      'Saved. If others write the same, it becomes the default.':
          'Сохранено. Если так же напишут другие, вариант станет общим.',
      'Saved - enough people agree, so this is the default now.':
          'Сохранено - так считают уже многие, теперь это общий вариант.',
      '\$_correct of \${_queue.length}': '\$_correct из \${_queue.length}',
      '\$_total words revisited. The ones you knew will come back later than the ones you did not.':
          '\$_total слов повторено. Те, кого вы знали, вернутся позже, чем те, кого вы не знали.',
      '\$count words to revisit': '\$count слов для повторения',
      '\$line  _____': '\$line _____',
      '\${person.handle} added. Their words appear in your feed.':
          '\${person.handle} добавлено. Их слова появляются в вашей ленте.',
      '\${person.handle} removed.': '\${person.handle} удалено.',
      '\${person.wordCount} words saved': '\${person.wordCount} слов сохранено',
      '\${stats.unlocked} unlocked': '\${stats.unlocked} разблокировано',
      '\${widget.profile!.friendCount} friends · \${widget.profile!.followerCount} added you':
          '\${widget.profile!.friendCount} друзья · \${widget.profile!.followerCount} добавил тебя',
      '1 word saved': '1 слово сохранено',
      '1 word to revisit': '1 слово, к которому стоит вернуться',
      'A card on your home screen that rotates through your saved words. Tap it to open the full explanation.':
          'Карточка на главном экране, которая перемещается по сохраненным словам. Нажмите на него, чтобы открыть полное объяснение.',
      'A line from something you watched, with one word missing. Pick the one that belongs.':
          'Строка из того, что вы смотрели, в которой пропущено одно слово. Выберите тот, который принадлежит.',
      'A preview opens first so you can edit the phrase and its source.':
          'Сначала откроется предварительный просмотр, чтобы вы могли отредактировать фразу и ее источник.',
      'Achievements': 'Достижения',
      'Add': 'Добавить',
      'Add to home screen': 'Добавить на главный экран',
      'Added': 'Добавлено',
      'Again': 'Ещё раз',
      'All \$saved saved \${saved == 1 ? ':
          'Все \$saved сохранили \${saved == 1 ?',
      'All \${stats.unlocked} levels. Keep saving what you like.':
          'Все уровни \${stats.unlocked}. Продолжайте сохранять то, что вам нравится.',
      'All meanings': 'Все значения',
      'All of them': 'Все они',
      'All words': 'Все слова',
      'Allow the camera in Android settings, or go back and type the eight-character code instead.':
          'Разрешите использование камеры в настройках Android или вернитесь назад и вместо этого введите восьмизначный код.',
      'Already signed in elsewhere? Use a code':
          'Уже вошли в систему где-то еще? Используйте код',
      'Android selection': 'Выбор Android',
      'Appearance': 'Оформление',
      'At least 3 characters': 'Минимум 3 символа',
      'At most 20 characters': 'Максимум 20 символов',
      'Auto': 'Системная',
      'Back': 'Назад',
      'Back to practice': 'Вернемся к практике',
      'CLOSEST ACHIEVEMENT': 'БЛИЖАЙШЕЕ ДОСТИЖЕНИЕ',
      'Cancel': 'Отмена',
      'Cards': 'Карточки',
      'Change nickname': 'Сменить никнейм',
      'Change your nickname': 'Измените свой никнейм',
      'Clear search': 'Очистить поиск',
      'Close': 'Закрыть',
      'Close practice': 'Закрыть тренировку',
      'Close the scanner': 'Закройте сканер',
      'Code \${widget.code} came from a Subtitle Notes window. It can then send words into your library.':
          'Код \${widget.code} получен из окна Subtitle Notes. С его помощью можно отправлять слова в библиотеку.',
      'Compact cards': 'Компактные карты',
      'Computer connected': 'Компьютер подключен',
      'Confirm the placement on your home screen.':
          'Подтвердите размещение на главном экране.',
      'Connect': 'Подключить',
      'Connect a device': 'Подключить устройство',
      'Connect securely': 'Подключить',
      'Connect this computer?': 'Подключить этот компьютер?',
      'Connect your phone': 'Подключите телефон',
      'Connected devices': 'Подключенные устройства',
      'Continue': 'Продолжить',
      'Continue with Google': 'Продолжить с Google',
      'Copy code': 'Копировать код',
      'Could not add the widget.': 'Не удалось добавить виджет.',
      'Could not change the lock screen.':
          'Не удалось изменить экран блокировки.',
      'Dark': 'Тёмная',
      'Delete': 'Удалить',
      'Delete account': 'Удалить аккаунт',
      'Delete for good': 'Удалить навсегда',
      'Delete this word': 'Удалить это слово',
      'Delete this word?': 'Удалить это слово?',
      'Delete your account?': 'Удалить аккаунт?',
      'Delete “\${card.learningLabel}”?': 'Удалить «\${card.learningLabel}»?',
      'Deleting erases your words from the server. Signing out leaves them there.':
          'Удаление стирает ваши слова с сервера. Выход из системы оставляет их там.',
      'Details unavailable': 'Подробности недоступны',
      'Device connected to your library':
          'Устройство подключено к вашей библиотеке',
      'Disconnect': 'Отключить',
      'Dismiss this hint': 'Отклонить эту подсказку',
      'Done': 'Готово',
      'Easy': 'Легко',
      'Every level unlocked': 'Каждый уровень разблокирован',
      'Every line filled correctly.': 'Каждая строка заполнена правильно.',
      'Every word you stop to look up, kept in one place and translated where you found it.':
          'Каждое слово, которое вы останавливаете, чтобы найти, сохраняется в одном месте и переводится туда, где вы его нашли.',
      'Everything unlocked': 'Все разблокировано',
      'Examples': 'Примеры',
      'Fill the line': 'Заполните строку',
      'Film, series or source': 'Фильм, сериал или источник',
      'Find someone by nickname': 'Найти кого-то по нику',
      'Fit more words on one screen.': 'Поместите больше слов на один экран.',
      'Follow your phone, or choose the language Subtitle Notes uses.':
          'Использовать язык системы или выбрать язык Subtitle Notes.',
      'Found in \$_moves turns.': 'Найден за \$_moves ходов.',
      'Friends': 'Друзья',
      'Friends find you as @\${widget.profile!.nickname}.':
          'Друзья находят вас как @\${widget.profile!.nickname}.',
      'Full translation': 'Полный перевод',
      'Google did not return an identity token.':
          'Google не вернул токен идентификации.',
      'Google refused this build (\${error.code.name}). Use "Use a code" below instead.':
          'Google отказался от этой сборки (\${error.code.name}). Вместо этого используйте «Использовать код» ниже.',
      'Google sign-in is not supported on this device.':
          'На этом устройстве не поддерживается вход в Google.',
      'Hidden card': 'Скрытая карта',
      'Home-screen widget': 'Виджет на главном экране',
      'I know this': 'Уже знаю',
      'In the browser': 'В браузере',
      'Interface': 'Интерфейс',
      'Interface language': 'Язык интерфейса',
      'It is removed from every device signed in to your account.':
          'Он будет удален с каждого устройства, на котором выполнен вход в вашу учетную запись.',
      'Just your words and a search box. Hides practice, friends and the achievement panel.':
          'Только ваши слова и окно поиска. Скрывает практику, друзей и панель достижений.',
      'Keep it': 'Оставить',
      'Keep my account': 'Оставить аккаунт',
      'Keep only the words, or open up practice and friends too.':
          'Оставьте только слова или откройте практику и друзей.',
      'Keeps the scene around each meaning.':
          'Сохраняет сцену вокруг каждого значения.',
      'Key word': 'Ключевое слово',
      'Knew it': 'Помню',
      'Language of the cards': 'Язык карточек',
      'Learned': 'Выучено',
      'Letters, numbers, dots and underscores only':
          'Только буквы, цифры, точки и подчеркивания',
      'Library': 'Библиотека',
      'Light': 'Светлая',
      'Like this word': 'Нравится это слово',
      'List': 'Список',
      'Lock screen': 'Экран блокировки',
      'Lock screen updated with your latest word.':
          'Экран блокировки обновлен вашим последним словом.',
      'Match the pairs': 'Сопоставьте пары',
      'Needs a few more words saved from a subtitle line.':
          'Нужно еще несколько слов сохранить из строки субтитров.',
      'New words are explained in this language. Ones already saved keep the language they were written in.':
          'Новые слова объясняются на этом языке. Те, которые уже сохранены, сохраняют язык, на котором они были написаны.',
      'New words will be explained in \${cardLanguages[code]}.':
          'Новые слова будут объяснены в \${cardLanguages[code]}.',
      'No camera access': 'Нет доступа к камере',
      'No connection': 'Нет соединения',
      'No connection. The account was not deleted.':
          'Нет связи. Аккаунт не был удален.',
      'No matches': 'Ничего не найдено',
      'Nobody found': 'Никто не нашел',
      'Not a single wrong turn.': 'Ни одного неправильного поворота.',
      'Not now': 'Не сейчас',
      'Nothing due right now': 'Сейчас повторять нечего',
      'Nothing here expires. Every level is a running total of what you have already saved.':
          'Ничто здесь не имеет срока годности. Каждый уровень представляет собой промежуточную сумму того, что вы уже сохранили.',
      'Nothing matches': 'Ничего не найдено',
      'Nothing retired yet': 'Еще ничего не ушло на пенсию',
      'Nothing saved here yet': 'Здесь пока ничего нет',
      'Off keeps your library private; you can still see theirs.':
          'Выкл. сохраняет вашу библиотеку конфиденциальной; вы все еще можете увидеть их.',
      'Offline': 'Оффлайн',
      'On Windows or in Chrome press Connect. The eight-character code expires in ten minutes and works only once.':
          'В Windows или Chrome нажмите «Подключиться». Срок действия восьмизначного кода истекает через десять минут и действует только один раз.',
      'On a computer': 'На компьютере',
      'On this phone': 'На телефоне',
      'One account connects your phone, computer and browser. No password to remember.':
          'Одна учетная запись соединяет ваш телефон, компьютер и браузер. Нет пароля, который нужно запомнить.',
      'People are found by nickname. Ask your friend which one they picked in Subtitle Notes.':
          'Людей находят по нику. Спросите друга, какой ник он выбрал в Subtitle Notes.',
      'Phone': 'Телефон',
      'Pick a nickname': 'Выберите никнейм',
      'Pick a nickname so friends can find you.':
          'Выберите псевдоним, чтобы друзья могли вас найти.',
      'Play': 'Играть',
      'Play again': 'Играй еще раз',
      'Point at the code on your computer':
          'Наведите курсор на код на своем компьютере.',
      'Practice': 'Повторение',
      'Practice needs the library. Try again in a moment.':
          'Практике нужна библиотека. Повторите попытку через минуту.',
      'Pull down once you are back online.':
          'Потяните вниз, как только вернетесь в Интернет.',
      'Read again: “\${fresh.primaryMeaning}”':
          'Прочтите еще раз: «\${fresh.primaryMeaning}»',
      'Reading the line again…': 'Читаем строчку еще раз…',
      'Refresh': 'Обновить',
      'Remove like': 'Удалить лайк',
      'Retry': 'Повторить попытку',
      'Return \${card.learningLabel} to the library':
          'Верните \${card.learningLabel} в библиотеку.',
      'Review': 'Проверить',
      'Round complete': 'Раунд завершен',
      'SAVED WORD': 'СОХРАНЕННОЕ СЛОВО',
      'Same in other words': 'Другими словами то же самое',
      'Save': 'Сохранить',
      'Save a few more words': 'Сохраните еще несколько слов',
      'Save a word first.': 'Сначала сохраните слово.',
      'Save now': 'Сохранить',
      'Save selected subtitles': 'Сохранять выбранные субтитры',
      'Save this selection': 'Сохранить этот выбор',
      'Saved and translated instantly, without an extra tap.':
          'Сохраняется и переводится моментально, без лишнего нажатия.',
      'Saving to your library': 'Сохраняю в свою библиотеку',
      'Scan the QR code instead': 'Сканировать QR-код',
      'Scene context': 'Контекст сцены',
      'Search a nickname above to add someone. Words you both save show up here, and you can like them.':
          'Найдите псевдоним выше, чтобы добавить кого-нибудь. Здесь появятся слова, которые вы оба сохраните, и они могут вам понравиться.',
      'Search your words': 'Поиск слов',
      'Select text anywhere, then pick Subtitle Notes from the menu.':
          'Выделите текст в любом месте, затем выберите «Subtitle Notes» в меню.',
      'Select text in any app, tap Share, then Subtitle Notes.':
          'Выделите текст в любом приложении, нажмите «Поделиться», затем «Subtitle Notes».',
      'Selected subtitle': 'Выбранный субтитр',
      'Selected text': 'Выделенный текст',
      'Settings': 'Настройки',
      'Show my words to friends': 'Покажи мои слова друзьям',
      'Show the meaning': 'Показать значение',
      'Show the original line': 'Показать исходную строку',
      'Sign out': 'Выйти',
      'Sign out on this phone': 'Выйти на этом телефоне',
      'Sign out on this phone?': 'Выйти на этом телефоне?',
      'Sign-in cancelled.': 'Вход отменен.',
      'Sign-in failed: \$error': 'Не удалось войти: \$error',
      'Signed in': 'Вошёл в систему',
      'Simple interface': 'Простой интерфейс',
      'Sources': 'ИСТОЧНИКИ',
      'Start': 'Старт',
      'Stay signed in': 'Остаться',
      'Subtitle Notes': 'Subtitle Notes',
      'Subtitle\nNotes': 'Subtitle\nNotes',
      'Subtitles in VLC and text in PDFs, through the Windows program.':
          'Субтитры в VLC и текст в PDF-файлах через программу Windows.',
      'Swipe a card right when a word feels familiar. It moves here and stops crowding your library.':
          'Проведите карточкой вправо, если слово покажется вам знакомым. Он перемещается сюда и перестает заполнять вашу библиотеку.',
      'Switch to grid layout': 'Переключиться на макет сетки',
      'Switch to list layout': 'Переключиться на макет списка',
      'System language': 'Как в системе',
      'That is all of them': 'Это все',
      'The code expired. Ask for a new one.':
          'Срок действия кода истек. Попросите новый.',
      'The computer and the browser are connected from You → Connected devices.':
          'Компьютер и браузер подключаются из Вы → Подключенные устройства.',
      'The computer and the browser can sign in with the same Google account themselves. Approving a code here is the other way in: scan or type the eight characters they show.':
          'Компьютер и браузер могут сами войти в систему с одной и той же учетной записью Google. Утвердить код можно другим способом: отсканируйте или введите восемь отображаемых символов.',
      'The extension makes web subtitles clickable and saves anything you highlight.':
          'Расширение делает веб-субтитры кликабельными и сохраняет все, что вы выделяете.',
      'The games are built from your own library. With \$_minimumPairs words there is enough to play.':
          'Игры созданы из вашей собственной библиотеки. С \$_minimumPairs слов хватит, чтобы поиграть.',
      'The ones you missed are still in your library.':
          'Те, которые вы пропустили, все еще находятся в вашей библиотеке.',
      'The word is saved. Its examples need a connection.':
          'Слово сохранено. Его примеры нуждаются в связи.',
      'This is how friends find you. Your e-mail is never shown to anyone.':
          'Именно так вас находят друзья. Ваш адрес электронной почты никогда и никому не будет показан.',
      'This removes it from every device signed in to your account. To retire a word you already know, swipe right instead.':
          'Это удалит его со всех устройств, на которых выполнен вход в вашу учетную запись. Чтобы удалить уже известное слово, проведите пальцем вправо.',
      'Translate and save': 'Перевести и сохранить',
      'Try again': 'Повторить',
      'Try part of the word, its meaning, or the name of what you were watching.':
          'Попробуйте часть слова, его значение или название того, что вы смотрели.',
      'Turn over two cards and keep them if the word matches its meaning.':
          'Переверните две карты и сохраните их, если слово соответствует своему значению.',
      'Turn your latest saved word into a wallpaper. The image is drawn on the phone; nothing is uploaded.':
          'Превратите последнее сохраненное слово в обои. Изображение нарисовано на телефоне; ничего не загружается.',
      'Two minutes now beats reading the list again.':
          'Теперь две минуты заменят повторное чтение списка.',
      'Type the code from your computer': 'Введите код со своего компьютера',
      'Type the code instead': 'Ввести код вручную',
      'Type this code on a device that is already signed in: Settings → Connected devices.':
          'Введите этот код на устройстве, на котором уже выполнен вход: Настройки → Подключенные устройства.',
      'Use latest word': 'Использовать последнее слово',
      'Useful expression': 'Полезное выражение',
      'Waiting for confirmation…': 'Ожидание подтверждения…',
      'When you share text': 'Когда вы делитесь текстом',
      'Where it comes from': 'Откуда это взялось',
      'Words come back a day after you save them, then less and less often as you get them right.':
          'Слова возвращаются через день после того, как вы их сохранили, а затем все реже и реже, когда вы понимаете их правильно.',
      'Words land here from anywhere you are signed in with the same Google account.':
          'Слова попадают сюда из любого места, где вы вошли в систему с той же учетной записью Google.',
      'Words you select in VLC now land in this library.':
          'Слова, которые вы выбираете в VLC, теперь попадают в эту библиотеку.',
      'Wrong translation?': 'Перевод неточный?',
      'You': 'Вы',
      'Your account, and anything saved under it, is erased from the server for good. This cannot be undone.':
          'Ваша учетная запись и все, что сохранено под ней, навсегда удаляются с сервера. Это невозможно отменить.',
      'Your feed is empty': 'Ваша лента пуста',
      'Your launcher cannot add it directly. Long-press the home screen, choose Widgets, then Subtitle Notes.':
          'Ваша программа запуска не может добавить его напрямую. Нажмите и удерживайте главный экран, выберите «Виджеты», затем «Subtitle Notes».',
      'Your library is safe in the cloud. Pull down or try again once you are back online.':
          'Ваша библиотека в безопасности в облаке. Потяните вниз или повторите попытку, как только вернетесь в Интернет.',
      'Your library starts empty': 'Библиотека пока пуста',
      'Your words stay in the cloud. Signing back in restores them.':
          'Ваши слова остаются в облаке. Повторный вход восстанавливает их.',
      'about to': 'собираюсь',
      'afraid to': 'боюсь',
      'asking about': 'спрашивать о',
      'asking for': 'просить',
      'backing off': 'отступать',
      'busy with': 'занят',
      'calling off': 'отзыв',
      'catching up': 'догонять',
      'certain about': 'уверен в',
      'counting on': 'рассчитывая на',
      'dealing with': 'иметь дело с',
      'done with': 'покончено с',
      'eager to': 'стремлюсь к',
      'ending up': 'заканчивая',
      'figuring out': 'выяснить',
      'finding out': 'выяснить',
      'fine with': 'хорошо с',
      'free to': 'свободен',
      'giving in': 'сдаваться',
      'giving up': 'сдаваться',
      'going on': 'происходит',
      'happy with': 'доволен',
      'hiding from': 'прячется от',
      'holding on': 'держись',
      'holding up': 'держась',
      'hoping for': 'надеясь на',
      'in library': 'в библиотеке',
      'insisting on': 'настаивая на',
      'joining in': 'присоединяюсь к',
      'joking about': 'шучу о',
      'keeping from': 'держась от',
      'looking for': 'ищу',
      'making up': 'придумывание',
      'moving on': 'двигаться дальше',
      'pointing out': 'указывая',
      'putting off': 'откладывание',
      'quick to': 'быстро, чтобы',
      'ready for': 'готов к',
      'ready to': 'готов',
      'running from': 'бег от',
      'running out': 'заканчивается',
      'showing off': 'хвастаться',
      'showing up': 'появление',
      'sorry for': 'извини за',
      'sorting out': 'сортировка',
      'stepping in': 'вмешавшись',
      'stuck with': 'застрял с',
      'suffering from': 'страдает от',
      'sure to': 'обязательно',
      'taking in': 'принимая',
      'taking off': 'взлет',
      'talking about': 'говорю о',
      'thinking about': 'думая о',
      'waiting for': 'ожидая',
      'willing to': 'готов',
      'working out': 'тренировка',
      'worried about': 'беспокоюсь о',
      '}, your likes and your friends are erased from the server for good. This cannot be undone.':
          '} ваши лайки и друзья будут удалены с сервера навсегда. Это невозможно отменить.',
      '“\${card.learningLabel}” deleted': '«\${card.learningLabel}» удалено',
      '“\${card.learningLabel}” is back in your library':
          '«\${card.learningLabel}» снова в вашей библиотеке',
      '“\${card.learningLabel}” marked as learned':
          '«\${card.learningLabel}» отмечено как изученное',
    },
    'sv': {
      'Why it means this here': 'Varför det betyder detta här',
      'Ask me next time': 'Fråga nästa gång',
      'Ask before deleting': 'Fråga innan radering',
      'When off, swiping a card left deletes it straight away.':
          'När det är av raderas kortet direkt när du sveper det åt vänster.',
      'In portrait, hold the middle of the top edge by the camera to translate text in any app. You can turn this off in Settings.':
          'I stående läge håller du mitten av överkanten vid kameran för att översätta text i valfri app. Du kan stänga av det i inställningarna.',
      'To pause some players without their buttons showing, Subtitle Notes may tap the paused video once - the tap you would make yourself. It does not tap anything else.':
          'För att pausa vissa spelare utan att deras knappar visas kan Subtitle Notes trycka en gång på den pausade videon – som du själv skulle göra. Den trycker inte på något annat.',
      'Upright, the middle of the top edge by the camera works the same - in any app.':
          'I stående läge fungerar mitten av överkanten vid kameran likadant – i alla appar.',
      'Top of the screen, in any app': 'Överst på skärmen, i alla appar',
      'Hold the middle of the top edge, by the camera, and pick words in any app held upright. TikTok and YouTube pause by themselves; elsewhere, pause first.':
          'Håll mitten av överkanten vid kameran och välj ord i valfri app i stående läge. TikTok och YouTube pausar av sig själva, pausa först i andra appar.',
      'The whole subtitle line is translated as soon as the picture stops. You can still pick words with a second finger.':
          'Hela undertextraden översätts så fort bilden stannar. Du kan fortfarande välja ord med ett andra finger.',
      'Run another finger over the words you want.':
          'Dra ett annat finger över orden du vill ha.',
      'Appearance and library': 'Utseende och bibliotek',
      'Whole line': 'Hela raden',
      'Pick words': 'Välj ord',
      'When you hold the edge': 'När du håller kanten',
      'Translation': 'Översättning',
      'Gesture': 'Gest',
      'Not set up': 'Inte konfigurerat',
      'Off': 'Av',
      'On': 'På',
      'More': 'Mer',
      'Account and devices': 'Konto och enheter',
      'Languages': 'Språk',
      'Saved': 'Sparat',
      'Why screen access is needed': 'Varför skärmåtkomst behövs',
      'When you hold the left edge over a video, or the top edge by the camera in portrait, Subtitle Notes uses Accessibility access to read visible text or take a screenshot and recognise the words on your phone. It also checks which app is open, on the phone only, so the edge works only where it should.':
          'När du håller vänsterkanten över en video, eller i stående läge överkanten vid kameran, använder Subtitle Notes tillgänglighetstjänsten för att läsa synlig text eller ta en skärmbild och känna igen orden på telefonen. Den kontrollerar också, bara på telefonen, vilken app som är öppen, så att kanten bara fungerar där den ska.',
      'To translate, the words you select are sent from your phone to Google Translate and to the Subtitle Notes server. Careful mode also sends the surrounding subtitle line to the server for context. On the server, other translation providers may process this text. The screenshot itself stays on your phone.':
          'För översättning skickas de markerade orden från telefonen till Google Översätt och till Subtitle Notes server. Det noggranna läget skickar även den omgivande undertextraden till servern som sammanhang. Där kan andra översättningstjänster behandla texten. Själva skärmbilden stannar på telefonen.',
      'If you save a selection, its text, subtitle context, translation and source app name are stored in your account. You can review before saving or save automatically.':
          'Om du sparar ett urval lagras texten, undertextens sammanhang, översättningen och källappens namn i ditt konto. Du kan granska före sparande eller spara automatiskt.',
      'This screen access is not used for ads or analytics. You can decline and still use your library.':
          'Skärmåtkomsten används inte för annonser eller analys. Du kan avstå och ändå använda ditt bibliotek.',
      'I agree - continue': 'Jag godkänner - fortsätt',
      'Select subtitles over a video. See how screen access works before turning it on.':
          'Markera undertexter över en video. Se hur skärmåtkomsten fungerar innan du aktiverar den.',
      'Translation mode': 'Översättningsläge',
      'Translation appearance': 'Översättningens utseende',
      'Card': 'Kort',
      'Minimal': 'Minimal',
      'Only the translation is shown.': 'Endast översättningen visas.',
      'Shows the selected text, translation and saving action.':
          'Visar vald text, översättning och sparåtgärd.',
      'Careful': 'Noggrann',
      'Fast': 'Snabb',
      'Careful waits for the whole subtitle and then shows one context-aware translation.':
          'Det noggranna läget väntar på hela undertexten och visar sedan en enda översättning med sammanhanget.',
      'Fast shows one immediate translation of the selected words.':
          'Det snabba läget visar genast en översättning av de valda orden.',
      '@\$handle blocked. Their words are now hidden.':
          '@\$handle är blockerad. Personens ord är nu dolda.',
      'A learning space that grows with you':
          'En plats för lärande som växer med dig',
      'Accept & share': 'Godkänn och dela',
      'Block @\$handle': 'Blockera @\$handle',
      'Block @\$handle?': 'Blockera @\$handle?',
      'Block user': 'Blockera',
      'Blocked people': 'Blockerade personer',
      'Choose from calendar': 'Välj i kalendern',
      'Copy link': 'Kopiera länk',
      'Could not open the link.': 'Det gick inte att öppna länken.',
      'Delete “\$word”?': 'Radera ”\$word”?',
      'Hide each other’s profiles and shared words.':
          'Ni ser inte längre varandras profiler och delade ord.',
      'Keep access': 'Behåll åtkomst',
      'Link copied.': 'Länken kopierad.',
      'Manage blocked people': 'Hantera blockerade personer',
      'New words will be explained in \$language.':
          'Nya ord förklaras på: \$language.',
      'Next slide': 'Nästa bild',
      'Open link': 'Öppna länk',
      'Previous slide': 'Föregående bild',
      'Read again: “\$meaning”': 'Omläst: ”\$meaning”',
      'Safety options': 'Säkerhet',
      'Share safely': 'Dela säkert',
      'Tell us what is wrong. We review safety reports.':
          'Berätta vad som är fel. Vi granskar säkerhetsanmälningar.',
      'Thanks. Your report about @\$handle was sent.':
          'Tack. Din anmälan om @\$handle har skickats.',
      'What is happening?': 'Vad händer?',
      'Two devices already': 'Redan två enheter',
      'A free account can be signed in on two devices at once. Disconnect the one used longest ago and continue here? Your words stay in the account. With Director’s Cut there is no limit.':
          'Ett gratiskonto kan vara inloggat på två enheter samtidigt. Koppla från den som använts för längst sedan och fortsätt här? Dina ord finns kvar i kontot. Med Director’s Cut finns ingen gräns.',
      'Disconnect it': 'Koppla från den',
      'Director’s Cut: any number of devices.': 'Director’s Cut: obegränsat antal enheter.',
      'In use: \$used of \$limit. Director’s Cut has no limit.':
          'Används: \$used av \$limit. Director’s Cut har ingen gräns.',
      'this device': 'den här enheten',
      'A free account can be signed in on two devices at once; Director’s Cut, on any number.':
          'Ett gratiskonto kan vara inloggat på två enheter samtidigt, Director’s Cut på hur många som helst.',
      'What language should new cards use?':
          'På vilket språk ska nya kort förklaras?',
      'This is saved to your Google account and follows you to the browser and computer.':
          'Valet sparas i ditt konto och följer med till webbläsaren och datorn.',
      'Double tap on the edge rewinds by':
          'Dubbeltryck på kanten spolar tillbaka',
      'Silent pause and rewind need notification access. Subtitle Notes does not read or store your notifications.':
          'För diskret paus och tillbakaspolning behöver Subtitle Notes åtkomst till aviseringar. Dina aviseringar läses eller sparas inte.',
      'Allow playback control': 'Tillåt uppspelningskontroll',
      'Subtitle size': 'Textstorlek för undertexter',
      'Caption size is player-specific. In YouTube: Profile > Settings > Captions > Caption size and style. Other players may use Android caption settings; websites set their own.':
          'Storleken beror på spelaren. I YouTube: Profil > Inställningar > Undertexter > Storlek och stil för undertexter. Andra spelare kan använda Android-inställningar; webbplatser har egna val.',
      'Translate in any player': 'Översätt i vilken spelare som helst',
      'Let it run in the background': 'Låt den köras i bakgrunden',
      'Your phone puts apps to sleep in the background, and then the edge stops working. Allow Subtitle Notes to keep running.':
          'Telefonen söver appar i bakgrunden och då slutar kanten fungera. Låt Subtitle Notes fortsätta köras.',
      'Open Settings, then Accessibility, and turn on Subtitle Notes.':
          'Öppna Inställningar → Tillgänglighet och slå på Subtitle Notes.',
      'While a video plays in landscape, hold the left edge of the screen: the frame stops. Run another finger over the subtitle to see its translation. Let go and the video carries on.':
          'Medan en video spelas liggande håller du vänster skärmkant: bilden stannar. Dra ett annat finger över undertexten för att se översättningen. Släpp så fortsätter videon.',
      'On. Works in YouTube, VLC, browsers and most players; not in Netflix and other apps that block screenshots.':
          'På. Fungerar i YouTube, VLC, webbläsare och de flesta spelare; inte i Netflix och andra appar som blockerar skärmbilder.',
      'Width of the edge': 'Kantens bredd',
      'Narrow': 'Smal',
      'Normal': 'Normal',
      'Wide': 'Bred',
      'Turn off': 'Stäng av',
      'Turn on': 'Slå på',
      'Level': 'Nivå',
      'Free': 'Gratis',
      'Works until': 'Gäller till',
      'Used differently': 'I en annan betydelse',
      'Open on Tatoeba': 'Öppna på Tatoeba',
      'Written by people · Tatoeba': 'Skriven av människor · Tatoeba',
      'Looking for sentences people wrote…': 'Letar efter meningar som människor skrivit…',
      'In a sentence you have not seen': 'I en mening du inte har sett',
      'In your scene': 'I din scen',
      'Sentences from Tatoeba, CC BY 2.0 FR. Tap one to see it there.': 'Meningar från Tatoeba, CC BY 2.0 FR. Tryck på en för att se den där.',
      'Welcome to Director’s Cut': 'Välkommen till Director’s Cut',
      'Director’s Cut is on for this whole account: the phone, the browser and the computer.': 'Director’s Cut gäller hela kontot: i telefonen, i webbläsaren och på datorn.',
      'No daily limit on careful translations': 'Noggranna läsningar utan daglig gräns',
      'Any number of devices at once': 'Hur många enheter som helst samtidigt',
      'The same Director’s Cut in the browser and on the computer': 'Samma Director’s Cut i webbläsaren och på datorn',
      'Monthly': 'Månadsvis',
      'Yearly': 'Årsvis',
      'a month': 'i månaden',
      'a year': 'om året',
      'Get Director’s Cut': 'Skaffa Director’s Cut',
      'Renews automatically until you cancel. Cancel any time in Google Play.': 'Förnyas automatiskt tills du säger upp. Du kan säga upp när som helst i Google Play.',
      'Restore purchase': 'Återställ köp',
      'Manage subscription': 'Hantera prenumeration',
      'The payment is being processed. Director’s Cut turns on as soon as Google confirms it.': 'Betalningen behandlas. Director’s Cut aktiveras så snart Google bekräftar den.',
      'The purchase did not go through.': 'Köpet gick inte igenom.',
      'No subscription was found on this Google account.': 'Ingen prenumeration hittades på det här Google-kontot.',
      'No daily limit. Every word gets the careful reading, however many you save in a day.':
          'Ingen daglig gräns. Varje ord får den noggranna läsningen, hur många du än sparar på en dag.',
      'You are reading on your own key, so nothing here is counted.':
          'Du läser med din egen nyckel, så inget räknas här.',
      'Ten readings a day are free. Words still save after that - the meaning comes from the dictionary instead of a reading of the whole line.':
          'Tio läsningar om dagen är gratis. Ord sparas även efter det - betydelsen kommer då från ordboken i stället för en läsning av hela raden.',
      'Read today': 'Lästa i dag',
      'Your own key': 'Din egen nyckel',
      'A key of your own lifts the ceiling. It is sealed on the server the moment it arrives and is never shown again - not here, not anywhere.':
          'En egen nyckel tar bort taket. Den krypteras på servern i samma stund den kommer fram och visas aldrig igen - varken här eller någon annanstans.',
      'Use my own key': 'Använd min egen nyckel',
      'Replace the key': 'Byt nyckel',
      'Remove the key': 'Ta bort nyckeln',
      'Paste the key': 'Klistra in nyckeln',
      'The key is in place.': 'Nyckeln är på plats.',
      'The key is gone.': 'Nyckeln är borttagen.',
      'Auto': 'Automatiskt',
      'Connect your phone': 'Anslut din telefon',
      'Settings': 'Inställningar',
      'Sources': 'Källor',
      'System language': 'Systemspråk',
      'Not the word - what it means here': 'Inte ordet, utan betydelsen',
      'A dictionary translates the word by itself. Here the whole sentence is read, so the word gets the meaning it has in it.':
          'En ordbok översätter ordet för sig. Här läses hela meningen, så ordet får den betydelse det har där.',
      'Saving a word is one movement': 'Att spara ett ord är en rörelse',
      'In the browser and on the computer: hold the key and drag across a word in the subtitles. On the phone: select any text and pick Subtitle Notes from the menu.':
          'I webbläsaren och på datorn: håll ned tangenten och dra över ett ord i undertexten. På telefonen: markera valfri text och välj Subtitle Notes i menyn.',
      'One library on every device': 'Ett bibliotek på alla enheter',
      'One Google sign-in. A word saved in the browser is here on the phone straight away.':
          'En inloggning med Google. Ett ord du sparar i webbläsaren finns direkt här i telefonen.',
      'Words come back until they stay':
          'Orden kommer tillbaka tills de sitter',
      'First after a day, then after three, then after a week. What you forget is shown more often.':
          'Först efter en dag, sedan efter tre, sedan efter en vecka. Det du glömmer visas oftare.',
      'days between repeats': 'dagar mellan repetitionerna',
      'Begin': 'Sätt igång',
      'How it works': 'Så fungerar det',
      'The four screens shown the first time, in case you went past them.':
          'De fyra skärmarna från första starten, om du svepte förbi dem.',
      'Show again': 'Visa igen',
      'Skip': 'Hoppa över',
      'Next': 'Nästa',
      'No one wants a criminal record.': 'ingen vill ha ett brottsregister',
      'No one wants a best-ever score.': 'ingen vill ha ett rekord',
      'A dictionary': 'En ordbok',
      'Browser': 'Webbläsare',
      'Computer': 'Dator',
      'One library': 'Ett bibliotek',
      'Save your first word': 'Spara ditt första ord',
      'Move a word to Learned': 'Flytta ett ord till Lärda',
      'Keep': 'Behåll',
      'The card is removed from every device. This cannot be undone.':
          'Kortet försvinner från alla enheter. Det går inte att ångra.',
      'Back to the library': 'Tillbaka till biblioteket',
      'saved': 'sparade',
      'sources': 'källor',
      'learned': 'lärda',
      'turns': 'drag',
      'words revisited. The ones you knew will come back later than the ones you did not.':
          'ord repeterade. De du kunde kommer tillbaka senare än de andra.',
      'The games are built from your own library. With %d words there is enough to play.':
          'Spelen byggs av ditt eget bibliotek. Med %d ord finns det nog att spela.',
      'Collector': 'Samlare',
      'Channel surfer': 'Kanalsurfare',
      'Wide net': 'Vitt nät',
      'Deep dive': 'Djupdykning',
      'Phrasebook': 'Parlör',
      'Retired': 'Pensionerade',
      'Save %d words in total': 'Spara %d ord totalt',
      'Save a word from a series': 'Spara ett ord från en serie',
      'Take words from %d different series': 'Ta ord från %d olika serier',
      'Catch words in %d different videos': 'Fånga ord i %d olika videor',
      'Pick up words in %d episodes of one series':
          'Snappa upp ord i %d avsnitt av en serie',
      'Save %d expressions, not single words':
          'Spara %d uttryck, inte enstaka ord',
      'Move %d words to Learned': 'Flytta %d ord till Lärda',
      'Everything unlocked.': 'Allt upplåst.',
      'Open a film': 'Öppna en film',
      'Open a film and drag across a word in the subtitle. Ctrl+Alt+S saves selected text from any other program.':
          'Öppna en film och dra över ett ord i undertexten. Ctrl+Alt+S sparar markerad text från vilket annat program som helst.',
      'Google refused this build': 'Google avvisade den här versionen',
      'Keep what space read': 'Spara det mellanslag läser',
      'Deleted': 'Borttagen',
      'Offline': 'Offline',
      'No connection - try again later.':
          'Ingen anslutning - försök igen senare.',
      'No connection - the language was not changed.':
          'Ingen anslutning - språket ändrades inte.',
      'Saved on this phone - reconnect to refresh it.':
          'Sparat i den här telefonen - anslut igen för att uppdatera.',
      'Subtitles': 'Undertexter',
      'Subtitle Notes could not reach the cloud library.':
          'Subtitle Notes kunde inte nå biblioteket i molnet.',
      'Nothing saved here yet': 'Inget sparat här ännu',
      'No matches': 'Inga träffar',
      'Select a subtitle line in VLC and it appears here.':
          'Markera en undertextrad i VLC, så dyker den upp här.',
      'Try a different word.': 'Prova ett annat ord.',
      'All words': 'Alla ord',
      'Other meanings': 'Andra betydelser',
      'words': 'ord',
      'Switch theme': 'Byt tema',
      'Refresh': 'Uppdatera',
      'Disconnect': 'Koppla från',
      'Disconnect this computer?': 'Koppla från den här datorn?',
      'Stay connected': 'Förbli ansluten',
      'VLC will stop sending selections until you pair again. Nothing already saved is removed.':
          'VLC slutar skicka markeringar tills du ansluter igen. Inget som redan sparats tas bort.',
      'Update': 'Uppdatera',
      'Connect this computer': 'Anslut den här datorn',
      'A browser window opens for the sign-in.':
          'Ett webbläsarfönster öppnas för inloggningen.',
      'or': 'eller',
      'Or approve the code in the phone app':
          'Eller godkänn koden i telefonappen',
      'Copy code': 'Kopiera koden',
      'Code copied': 'Koden kopierad',
      'Waiting for the phone…': 'Väntar på telefonen…',
      'Creating a code…': 'Skapar en kod…',
      'Waiting to be sent': 'Väntar på att skickas',
      'Words you select in VLC land in the same library as the ones you save on your phone.':
          'Ord du markerar i VLC hamnar i samma bibliotek som de du sparar i telefonen.',
      'Films in VLC': 'Filmer i VLC',
      'Applies when a film is opened with Subtitle Notes.':
          'Gäller när en film öppnas med Subtitle Notes.',
      'Sound': 'Ljud',
      'Answer stays': 'Svaret stannar',
      'Arrows jump': 'Pilarna hoppar',
      'Space reads the line': 'Mellanslag läser repliken',
      'until the next one': 'till nästa',
      'As in the file': 'Som i filen',
      'on': 'ja',
      'off': 'nej',
      'A film without the chosen language plays with its own first track.':
          'En film utan det valda språket spelas med sitt första spår.',
      'Sync with the app': 'Synkronisera med appen',
      'One account for phone, computer and browser.':
          'Ett konto för telefon, dator och webbläsare.',
      'What does it mean here?': 'Vad betyder det här?',
      'Your wording': 'Din version',
      'My wording': 'Min version',
      'Saved. If others write the same, it becomes the default.':
          'Sparat. Skriver fler samma sak blir det standard.',
      'Saved - enough people agree, so this is the default now.':
          'Sparat - tillräckligt många håller med, nu är det standard.',
      '\$_correct of \${_queue.length}': '\$_correct av \${_queue.length}',
      '\$_total words revisited. The ones you knew will come back later than the ones you did not.':
          '\$_total ord återbesökt. De du kände kommer tillbaka senare än de du inte gjorde.',
      '\$count words to revisit': '\$count ord att återbesöka',
      '\$line  _____': '\$line _____',
      '\${person.handle} added. Their words appear in your feed.':
          '\${person.handle} lades till. Deras ord visas i ditt flöde.',
      '\${person.handle} removed.': '\${person.handle} har tagits bort.',
      '\${person.wordCount} words saved': '\${person.wordCount} ord sparade',
      '\${stats.unlocked} unlocked': '\${stats.unlocked} upplåst',
      '\${widget.profile!.friendCount} friends · \${widget.profile!.followerCount} added you':
          '\${widget.profile!.friendCount} vänner · \${widget.profile!.followerCount} lade till dig',
      '1 word saved': '1 ord sparat',
      '1 word to revisit': '1 ord att återbesöka',
      'A card on your home screen that rotates through your saved words. Tap it to open the full explanation.':
          'Ett kort på din startskärm som roterar genom dina sparade ord. Tryck på den för att öppna hela förklaringen.',
      'A line from something you watched, with one word missing. Pick the one that belongs.':
          'En rad från något du tittade på, med ett ord som saknas. Välj den som hör till.',
      'A preview opens first so you can edit the phrase and its source.':
          'En förhandsgranskning öppnas först så att du kan redigera frasen och dess källa.',
      'Achievements': 'Prestationer',
      'Add': 'Lägg till',
      'Add to home screen': 'Lägg till på startskärmen',
      'Added': 'Tillagd',
      'Again': 'Återigen',
      'All \$saved saved \${saved == 1 ? ':
          'Alla \$saved sparade \${saved == 1 ?',
      'All \${stats.unlocked} levels. Keep saving what you like.':
          'Alla \${stats.unlocked} nivåer. Fortsätt spara det du gillar.',
      'All meanings': 'Alla betydelser',
      'All of them': 'Alla av dem',
      'Allow the camera in Android settings, or go back and type the eight-character code instead.':
          'Tillåt kameran i Android-inställningarna eller gå tillbaka och skriv den åtta tecken långa koden istället.',
      'Already signed in elsewhere? Use a code':
          'Redan inloggad någon annanstans? Använd en kod',
      'Android selection': 'Android val',
      'Appearance': 'Utseende',
      'At least 3 characters': 'Minst 3 tecken',
      'At most 20 characters': 'Högst 20 tecken',
      'Back': 'Tillbaka',
      'Back to practice': 'Tillbaka till praktiken',
      'CLOSEST ACHIEVEMENT': 'NÄRMASTE PRESTATION',
      'Cancel': 'Avbryt',
      'Cards': 'Kort',
      'Change nickname': 'Byt smeknamn',
      'Change your nickname': 'Ändra ditt smeknamn',
      'Clear search': 'Rensa sökning',
      'Close': 'Stäng',
      'Close practice': 'Stäng övningen',
      'Close the scanner': 'Stäng skannern',
      'Code \${widget.code} came from a Subtitle Notes window. It can then send words into your library.':
          'Koden \${widget.code} kom från ett Subtitle Notes-fönster. Det kan sedan skicka ord till ditt bibliotek.',
      'Compact cards': 'Kompakta kort',
      'Computer connected': 'Dator ansluten',
      'Confirm the placement on your home screen.':
          'Bekräfta placeringen på din startskärm.',
      'Connect': 'Anslut',
      'Connect a device': 'Anslut en enhet',
      'Connect securely': 'Anslut säkert',
      'Connect this computer?': 'Anslut den här datorn?',
      'Connected devices': 'Anslutna enheter',
      'Continue': 'Fortsätt',
      'Continue with Google': 'Fortsätt med Google',
      'Could not add the widget.': 'Det gick inte att lägga till widgeten.',
      'Could not change the lock screen.':
          'Det gick inte att ändra låsskärmen.',
      'Dark': 'Mörkt',
      'Delete': 'Ta bort',
      'Delete account': 'Ta bort konto',
      'Delete for good': 'Ta bort för gott',
      'Delete this word': 'Ta bort det här ordet',
      'Delete this word?': 'Vill du ta bort det här ordet?',
      'Delete your account?': 'Ta bort ditt konto?',
      'Delete “\${card.learningLabel}”?': 'Ta bort "\${card.learningLabel}"?',
      'Deleting erases your words from the server. Signing out leaves them there.':
          'Om du raderar raderas dina ord från servern. Att logga ut lämnar dem där.',
      'Details unavailable': 'Uppgifter är inte tillgängliga',
      'Device connected to your library': 'Enhet ansluten till ditt bibliotek',
      'Dismiss this hint': 'Avvisa detta tips',
      'Done': 'Klart',
      'Easy': 'Lätt',
      'Every level unlocked': 'Varje nivå är upplåst',
      'Every line filled correctly.': 'Varje rad är korrekt ifylld.',
      'Every word you stop to look up, kept in one place and translated where you found it.':
          'Varje ord du stannar för att slå upp, förvarat på ett ställe och översatt där du hittade det.',
      'Everything unlocked': 'Allt upplåst',
      'Examples': 'Exempel',
      'Fill the line': 'Fyll linjen',
      'Film, series or source': 'Film, serie eller källa',
      'Find someone by nickname': 'Hitta någon med smeknamn',
      'Fit more words on one screen.': 'Få plats med fler ord på en skärm.',
      'Follow your phone, or choose the language Subtitle Notes uses.':
          'Följ telefonens språk eller välj språket Subtitle Notes ska använda.',
      'Found in \$_moves turns.': 'Hittas i \$_moves varv.',
      'Friends': 'Vänner',
      'Friends find you as @\${widget.profile!.nickname}.':
          'Vänner hittar dig som @\${widget.profile!.nickname}.',
      'Full translation': 'Fullständig översättning',
      'Google did not return an identity token.':
          'Google returnerade inte en identitetstoken.',
      'Google refused this build (\${error.code.name}). Use "Use a code" below instead.':
          'Google vägrade denna konstruktion (\${error.code.name}). Använd "Använd en kod" nedan istället.',
      'Google sign-in is not supported on this device.':
          'Google-inloggning stöds inte på den här enheten.',
      'Hidden card': 'Dolt kort',
      'Home-screen widget': 'Hemskärmswidget',
      'I know this': 'Jag vet det här',
      'In the browser': 'I webbläsaren',
      'Interface': 'Gränssnitt',
      'Interface language': 'Gränssnittsspråk',
      'It is removed from every device signed in to your account.':
          'Den tas bort från alla enheter som är inloggade på ditt konto.',
      'Just your words and a search box. Hides practice, friends and the achievement panel.':
          'Bara dina ord och en sökruta. Döljer träning, vänner och prestationspanelen.',
      'Keep it': 'Behåll det',
      'Keep my account': 'Behåll mitt konto',
      'Keep only the words, or open up practice and friends too.':
          'Behåll bara orden, eller öppna upp träning och vänner också.',
      'Keeps the scene around each meaning.':
          'Håller scenen runt varje betydelse.',
      'Key word': 'Nyckelord',
      'Knew it': 'Visste det',
      'Language of the cards': 'Kortens språk',
      'Learned': 'Lärt',
      'Letters, numbers, dots and underscores only':
          'Endast bokstäver, siffror, punkter och understreck',
      'Library': 'Bibliotek',
      'Light': 'Ljus',
      'Like this word': 'Gillar det här ordet',
      'List': 'Lista',
      'Lock screen': 'Låsskärm',
      'Lock screen updated with your latest word.':
          'Låsskärm uppdaterad med ditt senaste ord.',
      'Match the pairs': 'Matcha paren',
      'Needs a few more words saved from a subtitle line.':
          'Behöver några fler ord sparade från en undertextrad.',
      'New words are explained in this language. Ones already saved keep the language they were written in.':
          'Nya ord förklaras på detta språk. De som redan sparats behåller språket de skrevs på.',
      'New words will be explained in \${cardLanguages[code]}.':
          'Nya ord kommer att förklaras i \${cardLanguages[code]}.',
      'No camera access': 'Ingen kameraåtkomst',
      'No connection': 'Ingen anslutning',
      'No connection. The account was not deleted.':
          'Ingen anslutning. Kontot raderades inte.',
      'Nobody found': 'Ingen hittade',
      'Not a single wrong turn.': 'Inte en enda felvändning.',
      'Not now': 'Inte nu',
      'Nothing due right now': 'Inget skyldigt just nu',
      'Nothing here expires. Every level is a running total of what you have already saved.':
          'Inget här upphör att gälla. Varje nivå är en löpande summa av vad du redan har sparat.',
      'Nothing matches': 'Inget matchar',
      'Nothing retired yet': 'Ingenting har gått i pension än',
      'Off keeps your library private; you can still see theirs.':
          'Av håller ditt bibliotek privat; du kan fortfarande se deras.',
      'On Windows or in Chrome press Connect. The eight-character code expires in ten minutes and works only once.':
          'I Windows eller Chrome trycker du på Anslut. Koden på åtta tecken går ut om tio minuter och fungerar bara en gång.',
      'On a computer': 'På en dator',
      'On this phone': 'På den här telefonen',
      'One account connects your phone, computer and browser. No password to remember.':
          'Ett konto kopplar ihop din telefon, dator och webbläsare. Inget lösenord att komma ihåg.',
      'People are found by nickname. Ask your friend which one they picked in Subtitle Notes.':
          'Hitta personer via deras smeknamn. Fråga din vän vilket smeknamn hen valde i Subtitle Notes.',
      'Phone': 'Telefon',
      'Pick a nickname': 'Välj ett smeknamn',
      'Pick a nickname so friends can find you.':
          'Välj ett smeknamn så att vänner kan hitta dig.',
      'Play': 'Spela',
      'Play again': 'Spela igen',
      'Point at the code on your computer': 'Peka på koden på din dator',
      'Practice': 'Öva',
      'Practice needs the library. Try again in a moment.':
          'Övning behöver biblioteket. Försök igen om ett ögonblick.',
      'Pull down once you are back online.': 'Dra ner när du är online igen.',
      'Read again: “\${fresh.primaryMeaning}”':
          'Läs igen: "\${fresh.primaryMeaning}"',
      'Reading the line again…': 'Läser raden igen...',
      'Remove like': 'Ta bort gilla',
      'Retry': 'Försök igen',
      'Return \${card.learningLabel} to the library':
          'Returnera \${card.learningLabel} till biblioteket',
      'Review': 'Repetera',
      'Round complete': 'Omgången klar',
      'SAVED WORD': 'SPARAT ORD',
      'Same in other words': 'Samma med andra ord',
      'Save': 'Spara',
      'Save a few more words': 'Spara några ord till',
      'Save a word first.': 'Spara ett ord först.',
      'Save now': 'Spara nu',
      'Save selected subtitles': 'Spara valda undertexter',
      'Save this selection': 'Spara detta val',
      'Saved and translated instantly, without an extra tap.':
          'Sparas och översätts direkt, utan ett extra tryck.',
      'Saving to your library': 'Sparar i ditt bibliotek',
      'Scan the QR code instead': 'Skanna QR-koden istället',
      'Scene context': 'Scensammanhang',
      'Search a nickname above to add someone. Words you both save show up here, and you can like them.':
          'Sök efter ett smeknamn ovan för att lägga till någon. Ord som ni båda sparar dyker upp här, och ni kan gilla dem.',
      'Search your words': 'Sök efter dina ord',
      'Select text anywhere, then pick Subtitle Notes from the menu.':
          'Välj text var som helst och välj sedan Subtitle Notes från menyn.',
      'Select text in any app, tap Share, then Subtitle Notes.':
          'Välj text i valfri app, tryck på Dela och sedan på Subtitle Notes.',
      'Selected subtitle': 'Vald undertext',
      'Selected text': 'Markerad text',
      'Show my words to friends': 'Visa mina ord för vänner',
      'Show the meaning': 'Visa meningen',
      'Show the original line': 'Visa originalraden',
      'Sign out': 'Logga ut',
      'Sign out on this phone': 'Logga ut på den här telefonen',
      'Sign out on this phone?': 'Logga ut på den här telefonen?',
      'Sign-in cancelled.': 'Inloggningen avbröts.',
      'Sign-in failed: \$error': 'Inloggning misslyckades: \$error',
      'Signed in': 'Inloggad',
      'Simple interface': 'Enkelt gränssnitt',
      'Start': 'Starta',
      'Stay signed in': 'Fortsätt inloggad',
      'Subtitle Notes': 'Subtitle Notes',
      'Subtitle\nNotes': 'Subtitle\nNotes',
      'Subtitles in VLC and text in PDFs, through the Windows program.':
          'Undertexter i VLC och text i PDF-filer, genom Windows-programmet.',
      'Swipe a card right when a word feels familiar. It moves here and stops crowding your library.':
          'Svep ett kort direkt när ett ord känns bekant. Den flyttar hit och slutar tränga ditt bibliotek.',
      'Switch to grid layout': 'Byt till rutnätslayout',
      'Switch to list layout': 'Byt till listlayout',
      'That is all of them': 'Det är alla',
      'The code expired. Ask for a new one.': 'Koden har löpt ut. Be om en ny.',
      'The computer and the browser are connected from You → Connected devices.':
          'Datorn och webbläsaren är anslutna från Du → Anslutna enheter.',
      'The computer and the browser can sign in with the same Google account themselves. Approving a code here is the other way in: scan or type the eight characters they show.':
          'Datorn och webbläsaren kan själva logga in med samma Google-konto. Att godkänna en kod här är tvärtom: skanna eller skriv in de åtta tecken de visar.',
      'The extension makes web subtitles clickable and saves anything you highlight.':
          'Tillägget gör webbundertexter klickbara och sparar allt du markerar.',
      'The games are built from your own library. With \$_minimumPairs words there is enough to play.':
          'Spelen är byggda från ditt eget bibliotek. Med \$_minimumPairs ord finns det tillräckligt att spela.',
      'The ones you missed are still in your library.':
          'De du missat finns fortfarande i ditt bibliotek.',
      'The word is saved. Its examples need a connection.':
          'Ordet är sparat. Dess exempel behöver en koppling.',
      'This is how friends find you. Your e-mail is never shown to anyone.':
          'Det är så vänner hittar dig. Din e-post visas aldrig för någon.',
      'This removes it from every device signed in to your account. To retire a word you already know, swipe right instead.':
          'Detta tar bort det från alla enheter som är inloggade på ditt konto. Svep åt höger istället för att ta bort ett ord du redan känner.',
      'Translate and save': 'Översätt och spara',
      'Try again': 'Försök igen',
      'Try part of the word, its meaning, or the name of what you were watching.':
          'Prova en del av ordet, dess betydelse eller namnet på det du tittade på.',
      'Turn over two cards and keep them if the word matches its meaning.':
          'Vänd två kort och behåll dem om ordet stämmer överens med dess betydelse.',
      'Turn your latest saved word into a wallpaper. The image is drawn on the phone; nothing is uploaded.':
          'Förvandla ditt senast sparade ord till en bakgrundsbild. Bilden är ritad på telefonen; ingenting laddas upp.',
      'Two minutes now beats reading the list again.':
          'Två minuter slår nu att läsa listan igen.',
      'Type the code from your computer': 'Skriv in koden från din dator',
      'Type the code instead': 'Skriv koden istället',
      'Type this code on a device that is already signed in: Settings → Connected devices.':
          'Ange den här koden på en enhet som redan är inloggad: Inställningar → Anslutna enheter.',
      'Use latest word': 'Använd det senaste ordet',
      'Useful expression': 'Användbart uttryck',
      'Waiting for confirmation…': 'Väntar på bekräftelse...',
      'When you share text': 'När du delar text',
      'Where it comes from': 'Var det kommer ifrån',
      'Words come back a day after you save them, then less and less often as you get them right.':
          'Ord kommer tillbaka en dag efter att du sparat dem, sedan mindre och mindre ofta när du får dem rätt.',
      'Words land here from anywhere you are signed in with the same Google account.':
          'Ord landar här var du än är inloggad med samma Google-konto.',
      'Words you select in VLC now land in this library.':
          'Ord du väljer i VLC landar nu i det här biblioteket.',
      'Wrong translation?': 'Fel översättning?',
      'You': 'Du',
      'Your account, and anything saved under it, is erased from the server for good. This cannot be undone.':
          'Ditt konto, och allt som sparats under det, raderas från servern för gott. Detta kan inte ångras.',
      'Your feed is empty': 'Ditt flöde är tomt',
      'Your launcher cannot add it directly. Long-press the home screen, choose Widgets, then Subtitle Notes.':
          'Startprogrammet kan inte lägga till det direkt. Tryck länge på startskärmen, välj Widgets och sedan Subtitle Notes.',
      'Your library is safe in the cloud. Pull down or try again once you are back online.':
          'Ditt bibliotek är säkert i molnet. Dra ner eller försök igen när du är online igen.',
      'Your library starts empty': 'Ditt bibliotek börjar tomt',
      'Your words stay in the cloud. Signing back in restores them.':
          'Dina ord stannar i molnet. Att logga in igen återställer dem.',
      'about to': 'på väg att',
      'afraid to': 'rädd för att',
      'asking about': 'frågar om',
      'asking for': 'frågar efter',
      'backing off': 'backar',
      'busy with': 'upptagen med',
      'calling off': 'avropar',
      'catching up': 'komma ikapp',
      'certain about': 'säker på',
      'counting on': 'räknar med',
      'dealing with': 'att göra med',
      'done with': 'klar med',
      'eager to': 'ivriga att',
      'ending up': 'hamnar',
      'figuring out': 'räkna ut',
      'finding out': 'ta reda på det',
      'fine with': 'bra med',
      'free to': 'gratis att',
      'giving in': 'ger efter',
      'giving up': 'ger upp',
      'going on': 'pågår',
      'happy with': 'nöjd med',
      'hiding from': 'gömmer sig från',
      'holding on': 'håller på',
      'holding up': 'håller upp',
      'hoping for': 'hoppas på',
      'in library': 'i biblioteket',
      'insisting on': 'insistera på',
      'joining in': 'gå med',
      'joking about': 'skämtar om',
      'keeping from': 'hålla från',
      'looking for': 'letar efter',
      'making up': 'gör upp',
      'moving on': 'gå vidare',
      'pointing out': 'pekar ut',
      'putting off': 'skjuta upp',
      'quick to': 'snabbt att',
      'ready for': 'redo för',
      'ready to': 'redo att',
      'running from': 'springer från',
      'running out': 'tar slut',
      'showing off': 'visa upp sig',
      'showing up': 'dyker upp',
      'sorry for': 'ledsen för',
      'sorting out': 'reda ut',
      'stepping in': 'kliva in',
      'stuck with': 'fastnat med',
      'suffering from': 'lider av',
      'sure to': 'säker på att',
      'taking in': 'tar in',
      'taking off': 'lyfter',
      'talking about': 'pratar om',
      'thinking about': 'funderar på',
      'waiting for': 'väntar på',
      'willing to': 'villig att',
      'working out': 'tränar',
      'worried about': 'orolig för',
      '}, your likes and your friends are erased from the server for good. This cannot be undone.':
          '}, dina likes och dina vänner raderas från servern för gott. Detta kan inte ångras.',
      '“\${card.learningLabel}” deleted': '"\${card.learningLabel}" raderades',
      '“\${card.learningLabel}” is back in your library':
          '"\${card.learningLabel}" är tillbaka i ditt bibliotek',
      '“\${card.learningLabel}” marked as learned':
          '"\${card.learningLabel}" markerad som inlärd',
    },
    'tr': {
      'Why it means this here': 'Burada neden bu anlama geliyor',
      'Ask me next time': 'Bir dahaki sefere sor',
      'Ask before deleting': 'Silmeden önce sor',
      'When off, swiping a card left deletes it straight away.':
          'Kapalıyken bir kartı sola kaydırmak onu hemen siler.',
      'In portrait, hold the middle of the top edge by the camera to translate text in any app. You can turn this off in Settings.':
          'Dikey tutarken herhangi bir uygulamadaki metni çevirmek için kameranın yanındaki üst kenarın ortasını basılı tutun. Bunu ayarlardan kapatabilirsiniz.',
      'To pause some players without their buttons showing, Subtitle Notes may tap the paused video once - the tap you would make yourself. It does not tap anything else.':
          'Bazı oynatıcıları düğmeleri görünmeden duraklatmak için Subtitle Notes duraklatılmış videoya bir kez dokunabilir; tıpkı sizin dokunacağınız gibi. Başka hiçbir şeye dokunmaz.',
      'Upright, the middle of the top edge by the camera works the same - in any app.':
          'Dikey tutarken kameranın yanındaki üst kenarın ortası da aynı şekilde çalışır; her uygulamada.',
      'Top of the screen, in any app': 'Ekranın üstünde, her uygulamada',
      'Hold the middle of the top edge, by the camera, and pick words in any app held upright. TikTok and YouTube pause by themselves; elsewhere, pause first.':
          'Kameranın yanındaki üst kenarın ortasını basılı tut ve dikey tutulan her uygulamada kelime seç. TikTok ve YouTube kendiliğinden durur; diğerlerinde önce duraklat.',
      'The whole subtitle line is translated as soon as the picture stops. You can still pick words with a second finger.':
          'Görüntü durur durmaz altyazı satırının tamamı çevrilir. İkinci bir parmakla yine de kelime seçebilirsin.',
      'Run another finger over the words you want.':
          'İstediğin kelimelerin üzerinden başka bir parmağını geçir.',
      'Appearance and library': 'Görünüm ve kitaplık',
      'Whole line': 'Tüm satır',
      'Pick words': 'Kelime seç',
      'When you hold the edge': 'Kenarı basılı tuttuğunda',
      'Translation': 'Çeviri',
      'Gesture': 'Hareket',
      'Not set up': 'Ayarlanmadı',
      'Off': 'Kapalı',
      'On': 'Açık',
      'More': 'Diğer',
      'Account and devices': 'Hesap ve cihazlar',
      'Languages': 'Diller',
      'Saved': 'Kaydedildi',
      'Why screen access is needed': 'Ekran erişimi neden gerekli',
      'When you hold the left edge over a video, or the top edge by the camera in portrait, Subtitle Notes uses Accessibility access to read visible text or take a screenshot and recognise the words on your phone. It also checks which app is open, on the phone only, so the edge works only where it should.':
          'Bir videonun üzerinde sol kenarı ya da dikey tutarken kameranın yanındaki üst kenarı basılı tuttuğunuzda Subtitle Notes, görünen metni okumak veya ekran görüntüsü alıp kelimeleri telefonda tanımak için erişilebilirlik hizmetini kullanır. Kenarın yalnızca gereken yerde çalışması için hangi uygulamanın açık olduğunu da yalnızca telefonda kontrol eder.',
      'To translate, the words you select are sent from your phone to Google Translate and to the Subtitle Notes server. Careful mode also sends the surrounding subtitle line to the server for context. On the server, other translation providers may process this text. The screenshot itself stays on your phone.':
          'Çeviri için seçtiğiniz kelimeler telefonunuzdan Google Çeviri’ye ve Subtitle Notes sunucusuna gönderilir. Dikkatli mod, bağlam için çevredeki altyazı satırını da sunucuya gönderir. Sunucuda bu metni başka çeviri sağlayıcıları da işleyebilir. Ekran görüntüsünün kendisi telefonunuzda kalır.',
      'If you save a selection, its text, subtitle context, translation and source app name are stored in your account. You can review before saving or save automatically.':
          'Bir seçimi kaydederseniz metni, altyazı bağlamı, çevirisi ve kaynak uygulamanın adı hesabınızda saklanır. Kaydetmeden önce inceleyebilir veya otomatik kaydedebilirsiniz.',
      'This screen access is not used for ads or analytics. You can decline and still use your library.':
          'Bu ekran erişimi reklam veya analiz için kullanılmaz. Reddedip kitaplığınızı kullanmaya devam edebilirsiniz.',
      'I agree - continue': 'Kabul ediyorum - devam et',
      'Select subtitles over a video. See how screen access works before turning it on.':
          'Video üzerindeki altyazıları seçin. Açmadan önce ekran erişiminin nasıl çalıştığını görün.',
      'Translation mode': 'Çeviri modu',
      'Translation appearance': 'Çeviri görünümü',
      'Card': 'Kart',
      'Minimal': 'Minimal',
      'Only the translation is shown.': 'Yalnızca çeviri gösterilir.',
      'Shows the selected text, translation and saving action.':
          'Seçili metni, çeviriyi ve kaydetme işlemini gösterir.',
      'Careful': 'Özenli',
      'Fast': 'Hızlı',
      'Careful waits for the whole subtitle and then shows one context-aware translation.':
          'Özenli mod tüm altyazıyı bekler ve ardından bağlamı dikkate alan tek bir çeviri gösterir.',
      'Fast shows one immediate translation of the selected words.':
          'Hızlı mod seçilen sözcüklerin çevirisini hemen gösterir.',
      '@\$handle blocked. Their words are now hidden.':
          '@\$handle engellendi. Kelimeleri artık gizli.',
      'A learning space that grows with you':
          'Sizinle birlikte büyüyen bir öğrenme alanı',
      'Accept & share': 'Kabul et ve paylaş',
      'Block @\$handle': '@\$handle kişisini engelle',
      'Block @\$handle?': '@\$handle engellensin mi?',
      'Block user': 'Engelle',
      'Blocked people': 'Engellenen kişiler',
      'Choose from calendar': 'Takvimden seç',
      'Copy link': 'Bağlantıyı kopyala',
      'Could not open the link.': 'Bağlantı açılamadı.',
      'Delete “\$word”?': '“\$word” silinsin mi?',
      'Hide each other’s profiles and shared words.':
          'Birbirinizin profilini ve paylaşılan kelimelerini artık görmezsiniz.',
      'Keep access': 'Erişimi koru',
      'Link copied.': 'Bağlantı kopyalandı.',
      'Manage blocked people': 'Engellenen kişileri yönet',
      'New words will be explained in \$language.':
          'Yeni kelimeler şu dilde açıklanacak: \$language.',
      'Next slide': 'Sonraki slayt',
      'Open link': 'Bağlantıyı aç',
      'Previous slide': 'Önceki slayt',
      'Read again: “\$meaning”': 'Yeniden okundu: “\$meaning”',
      'Safety options': 'Güvenlik',
      'Share safely': 'Güvenle paylaş',
      'Tell us what is wrong. We review safety reports.':
          'Neyin yanlış olduğunu anlatın. Güvenlik şikâyetlerini inceliyoruz.',
      'Thanks. Your report about @\$handle was sent.':
          'Teşekkürler. @\$handle hakkındaki şikâyetiniz gönderildi.',
      'What is happening?': 'Neler oluyor?',
      'Two devices already': 'Zaten iki cihaz',
      'A free account can be signed in on two devices at once. Disconnect the one used longest ago and continue here? Your words stay in the account. With Director’s Cut there is no limit.':
          'Ücretsiz bir hesap aynı anda iki cihazda oturum açabilir. En uzun süredir kullanılmayanın bağlantısı kesilip burada devam edilsin mi? Kelimeleriniz hesapta kalır. Director’s Cut ile sınır yoktur.',
      'Disconnect it': 'Bağlantısını kes',
      'Director’s Cut: any number of devices.': 'Director’s Cut: sınırsız cihaz.',
      'In use: \$used of \$limit. Director’s Cut has no limit.':
          'Kullanımda: \$used / \$limit. Director’s Cut’ta sınır yoktur.',
      'this device': 'bu cihaz',
      'A free account can be signed in on two devices at once; Director’s Cut, on any number.':
          'Ücretsiz hesap aynı anda iki cihazda açık olabilir; Director’s Cut ise istediğiniz kadar cihazda.',
      'What language should new cards use?':
          'Yeni kartlar hangi dilde açıklansın?',
      'This is saved to your Google account and follows you to the browser and computer.':
          'Seçim hesabınıza kaydedilir ve tarayıcıda ve bilgisayarda da geçerli olur.',
      'Double tap on the edge rewinds by': 'Kenara çift dokunma geri sarar:',
      'Silent pause and rewind need notification access. Subtitle Notes does not read or store your notifications.':
          'Kontrolleri göstermeden duraklatma ve geri sarma için bildirim erişimi gerekir. Subtitle Notes bildirimlerinizi okumaz veya saklamaz.',
      'Allow playback control': 'Oynatma kontrolüne izin ver',
      'Subtitle size': 'Altyazı boyutu',
      'Caption size is player-specific. In YouTube: Profile > Settings > Captions > Caption size and style. Other players may use Android caption settings; websites set their own.':
          'Boyut oynatıcıya göre değişir. YouTube’da: Profil > Ayarlar > Altyazılar > Altyazı boyutu ve stili. Diğer oynatıcılar Android ayarlarını kullanabilir; web sitelerinin ayarları farklıdır.',
      'Translate in any player': 'Her oynatıcıda çeviri',
      'Let it run in the background': 'Arka planda çalışmasına izin ver',
      'Your phone puts apps to sleep in the background, and then the edge stops working. Allow Subtitle Notes to keep running.':
          'Telefonunuz arka plandaki uygulamaları uyutur ve kenar çalışmaz olur. Subtitle Notes’un çalışmaya devam etmesine izin verin.',
      'Open Settings, then Accessibility, and turn on Subtitle Notes.':
          'Ayarlar → Erişilebilirlik bölümünü açın ve Subtitle Notes’u etkinleştirin.',
      'While a video plays in landscape, hold the left edge of the screen: the frame stops. Run another finger over the subtitle to see its translation. Let go and the video carries on.':
          'Video yatay oynatılırken ekranın sol kenarını basılı tutun: görüntü durur. Çeviriyi görmek için başka bir parmağınızı altyazının üzerinde gezdirin. Bırakınca video devam eder.',
      'On. Works in YouTube, VLC, browsers and most players; not in Netflix and other apps that block screenshots.':
          'Açık. YouTube, VLC, tarayıcılar ve çoğu oynatıcıda çalışır; Netflix ve ekran görüntüsünü engelleyen diğer uygulamalarda çalışmaz.',
      'Width of the edge': 'Kenar genişliği',
      'Narrow': 'Dar',
      'Normal': 'Normal',
      'Wide': 'Geniş',
      'Turn off': 'Kapat',
      'Turn on': 'Aç',
      'Level': 'Seviye',
      'Free': 'Ücretsiz',
      'Works until': 'Geçerli',
      'Used differently': 'Başka bir anlamda',
      'Open on Tatoeba': 'Tatoeba’da açın',
      'Written by people · Tatoeba': 'İnsanlar tarafından yazıldı · Tatoeba',
      'Looking for sentences people wrote…': 'İnsanların yazdığı cümleler aranıyor…',
      'In a sentence you have not seen': 'Daha önce görmediğiniz bir cümlede',
      'In your scene': 'Sizin sahnenizde',
      'Sentences from Tatoeba, CC BY 2.0 FR. Tap one to see it there.': 'Cümleler Tatoeba’dan, CC BY 2.0 FR. Orada görmek için birine dokunun.',
      'Welcome to Director’s Cut': 'Director’s Cut’a hoş geldiniz',
      'Director’s Cut is on for this whole account: the phone, the browser and the computer.': 'Director’s Cut tüm hesabınızda geçerli: telefonda, tarayıcıda ve bilgisayarda.',
      'No daily limit on careful translations': 'Günlük sınır olmadan dikkatli okuma',
      'Any number of devices at once': 'Aynı anda istediğiniz kadar cihaz',
      'The same Director’s Cut in the browser and on the computer': 'Tarayıcıda ve bilgisayarda aynı Director’s Cut',
      'Monthly': 'Aylık',
      'Yearly': 'Yıllık',
      'a month': 'ayda',
      'a year': 'yılda',
      'Get Director’s Cut': 'Director’s Cut’a geçin',
      'Renews automatically until you cancel. Cancel any time in Google Play.': 'İptal edene kadar otomatik olarak yenilenir. Google Play’den istediğiniz zaman iptal edebilirsiniz.',
      'Restore purchase': 'Satın almayı geri yükle',
      'Manage subscription': 'Aboneliği yönet',
      'The payment is being processed. Director’s Cut turns on as soon as Google confirms it.': 'Ödeme işleniyor. Google onaylar onaylamaz Director’s Cut açılır.',
      'The purchase did not go through.': 'Satın alma tamamlanamadı.',
      'No subscription was found on this Google account.': 'Bu Google hesabında abonelik bulunamadı.',
      'No daily limit. Every word gets the careful reading, however many you save in a day.':
          'Günlük sınır yok. Bir günde kaç kelime kaydederseniz kaydedin, her biri dikkatle okunur.',
      'You are reading on your own key, so nothing here is counted.':
          'Kendi anahtarınızla okuyorsunuz, bu yüzden burada bir şey sayılmıyor.',
      'Ten readings a day are free. Words still save after that - the meaning comes from the dictionary instead of a reading of the whole line.':
          'Günde on okuma ücretsiz. Kelimeler bundan sonra da kaydedilir - anlam, tüm satırın okunması yerine sözlükten gelir.',
      'Read today': 'Bugün okunan',
      'Your own key': 'Kendi anahtarınız',
      'A key of your own lifts the ceiling. It is sealed on the server the moment it arrives and is never shown again - not here, not anywhere.':
          'Kendi anahtarınız sınırı kaldırır. Sunucuya ulaştığı anda şifrelenir ve bir daha asla gösterilmez - ne burada ne de başka bir yerde.',
      'Use my own key': 'Kendi anahtarımı kullan',
      'Replace the key': 'Anahtarı değiştir',
      'Remove the key': 'Anahtarı kaldır',
      'Paste the key': 'Anahtarı yapıştırın',
      'The key is in place.': 'Anahtar yerinde.',
      'The key is gone.': 'Anahtar kaldırıldı.',
      'As in the file': 'Dosyadaki gibi',
      'Connect your phone': 'Telefonunu bağla',
      'Settings': 'Ayarlar',
      'Sources': 'Kaynaklar',
      'System language': 'Sistem dili',
      'Not the word - what it means here': 'Kelime değil, anlamı',
      'A dictionary translates the word by itself. Here the whole sentence is read, so the word gets the meaning it has in it.':
          'Sözlük kelimeyi tek başına çevirir. Burada cümlenin tamamı okunur, yani kelime o cümledeki anlamını alır.',
      'Saving a word is one movement': 'Bir kelimeyi kaydetmek tek hareket',
      'In the browser and on the computer: hold the key and drag across a word in the subtitles. On the phone: select any text and pick Subtitle Notes from the menu.':
          'Tarayıcıda ve bilgisayarda: tuşu basılı tutup altyazıdaki kelimenin üzerinden sürükle. Telefonda: herhangi bir metni seç ve menüden Subtitle Notes\'u seç.',
      'One library on every device': 'Tüm cihazlarda tek kitaplık',
      'One Google sign-in. A word saved in the browser is here on the phone straight away.':
          'Google ile bir kez giriş. Tarayıcıda kaydettiğin kelime anında burada, telefonda.',
      'Words come back until they stay':
          'Kelimeler akılda kalana kadar geri gelir',
      'First after a day, then after three, then after a week. What you forget is shown more often.':
          'Önce bir gün sonra, sonra üç gün, sonra bir hafta. Unuttukların daha sık gösterilir.',
      'days between repeats': 'tekrarlar arasındaki gün',
      'Begin': 'Başla',
      'How it works': 'Nasıl çalışır',
      'The four screens shown the first time, in case you went past them.':
          'İlk açılışta gösterilen dört ekran; geçtiysen diye.',
      'Show again': 'Yeniden göster',
      'Skip': 'Atla',
      'Next': 'İleri',
      'No one wants a criminal record.': 'kimse sabıka kaydı istemez',
      'No one wants a best-ever score.': 'kimse rekor istemez',
      'A dictionary': 'Sözlük',
      'Browser': 'Tarayıcı',
      'Computer': 'Bilgisayar',
      'One library': 'Tek kitaplık',
      'Save your first word': 'İlk kelimenizi kaydedin',
      'Move a word to Learned': 'Bir kelimeyi Öğrenilenlere taşıyın',
      'Keep': 'Sakla',
      'The card is removed from every device. This cannot be undone.':
          'Kart tüm cihazlardan silinir. Bu geri alınamaz.',
      'Back to the library': 'Kütüphaneye geri',
      'saved': 'kaydedilen',
      'sources': 'kaynak',
      'learned': 'öğrenilen',
      'turns': 'hamle',
      'words revisited. The ones you knew will come back later than the ones you did not.':
          'kelime tekrarlandı. Bildikleriniz diğerlerinden daha geç döner.',
      'The games are built from your own library. With %d words there is enough to play.':
          'Oyunlar kendi kütüphanenizden kurulur. %d kelimeyle oynamaya yeter.',
      'Collector': 'Koleksiyoncu',
      'Channel surfer': 'Kanal gezgini',
      'Wide net': 'Geniş ağ',
      'Deep dive': 'Derin dalış',
      'Phrasebook': 'Konuşma kılavuzu',
      'Retired': 'Emekli',
      'Save %d words in total': 'Toplam %d kelime kaydedin',
      'Save a word from a series': 'Bir diziden kelime kaydedin',
      'Take words from %d different series': '%d farklı diziden kelime alın',
      'Catch words in %d different videos':
          '%d farklı videoda kelime yakalayın',
      'Pick up words in %d episodes of one series':
          'Bir dizinin %d bölümünde kelime toplayın',
      'Save %d expressions, not single words':
          'Tek kelimeler değil, %d deyim kaydedin',
      'Move %d words to Learned': '%d kelimeyi Öğrenilenlere taşıyın',
      'Everything unlocked.': 'Her şey açıldı.',
      'Open a film': 'Bir film aç',
      'Open a film and drag across a word in the subtitle. Ctrl+Alt+S saves selected text from any other program.':
          'Bir film açın ve altyazıdaki bir kelimenin üzerinde sürükleyin. Ctrl+Alt+S başka herhangi bir programdaki seçili metni kaydeder.',
      'Google refused this build': 'Google bu sürümü reddetti',
      'Keep what space read': 'Boşluğun okuduğunu kaydet',
      'Deleted': 'Silindi',
      'No connection - try again later.':
          'Bağlantı yok - daha sonra tekrar deneyin.',
      'No connection - the language was not changed.':
          'Bağlantı yok - dil değiştirilmedi.',
      'Saved on this phone - reconnect to refresh it.':
          'Bu telefona kaydedildi - yenilemek için yeniden bağlanın.',
      'Sound': 'Ses',
      'Subtitles': 'Altyazılar',
      'Answer stays': 'Yanıt kalır',
      'Arrows jump': 'Oklar atlar',
      'Space reads the line': 'Boşluk satırı okur',
      'until the next one': 'bir sonrakine kadar',
      'on': 'açık',
      'off': 'kapalı',
      'Applies when a film is opened with Subtitle Notes.':
          'Bir film Subtitle Notes ile açıldığında geçerlidir.',
      'A film without the chosen language plays with its own first track.':
          'Seçilen dili olmayan bir film kendi ilk parçasıyla oynar.',
      'Subtitle Notes could not reach the cloud library.':
          'Subtitle Notes buluttaki kütüphaneye ulaşamadı.',
      'Nothing saved here yet': 'Burada henüz bir şey yok',
      'No matches': 'Sonuç yok',
      'Select a subtitle line in VLC and it appears here.':
          'VLC’de bir altyazı satırı seçin, burada görünsün.',
      'Try a different word.': 'Başka bir kelime deneyin.',
      'All words': 'Tüm kelimeler',
      'Other meanings': 'Diğer anlamlar',
      'words': 'kelime',
      'Switch theme': 'Temayı değiştir',
      'Refresh': 'Yenile',
      'Films in VLC': 'VLC’deki filmler',
      'Disconnect': 'Bağlantıyı kes',
      'Disconnect this computer?': 'Bu bilgisayarın bağlantısı kesilsin mi?',
      'Stay connected': 'Bağlı kal',
      'VLC will stop sending selections until you pair again. Nothing already saved is removed.':
          'Yeniden bağlanana kadar VLC seçim göndermeyi bırakır. Kaydedilmiş hiçbir şey silinmez.',
      'Update': 'Güncelle',
      'Connect this computer': 'Bu bilgisayarı bağla',
      'A browser window opens for the sign-in.':
          'Giriş için bir tarayıcı penceresi açılır.',
      'or': 'veya',
      'Or approve the code in the phone app':
          'Ya da kodu telefon uygulamasında onaylayın',
      'Copy code': 'Kodu kopyala',
      'Code copied': 'Kod kopyalandı',
      'Waiting for the phone…': 'Telefon bekleniyor…',
      'Creating a code…': 'Kod oluşturuluyor…',
      'Waiting to be sent': 'Gönderilmeyi bekliyor',
      'Words you select in VLC land in the same library as the ones you save on your phone.':
          'VLC’de seçtiğiniz kelimeler, telefonda kaydettiklerinizle aynı kütüphaneye gider.',
      'Sync with the app': 'Uygulamayla eşitle',
      'One account for phone, computer and browser.':
          'Telefon, bilgisayar ve tarayıcı için tek hesap.',
      'What does it mean here?': 'Burada ne anlama geliyor?',
      'Your wording': 'Sizin çeviriniz',
      'My wording': 'Kendi çevirim',
      'Saved. If others write the same, it becomes the default.':
          'Kaydedildi. Başkaları da aynısını yazarsa varsayılan olur.',
      'Saved - enough people agree, so this is the default now.':
          'Kaydedildi - yeterince kişi aynı fikirde, artık varsayılan bu.',
      '\$_correct of \${_queue.length}': '\$_correct / \${_queue.length}',
      '\$_total words revisited. The ones you knew will come back later than the ones you did not.':
          '\$_total kelimeler tekrar ziyaret edildi. Tanıdıklarınız, tanımadıklarınızdan daha sonra geri döneceklerdir.',
      '\$count words to revisit': '\$count tekrar ziyaret edilecek kelimeler',
      '\$line  _____': '\$line _____',
      '\${person.handle} added. Their words appear in your feed.':
          '\${person.handle} eklendi. Onların sözleri feed\'inizde görünür.',
      '\${person.handle} removed.': '\${person.handle} kaldırıldı.',
      '\${person.wordCount} words saved':
          '\${person.wordCount} kelimeler kaydedildi',
      '\${stats.unlocked} unlocked': '\${stats.unlocked} kilidi açıldı',
      '\${widget.profile!.friendCount} friends · \${widget.profile!.followerCount} added you':
          '\${widget.profile!.friendCount} arkadaşlar · \${widget.profile!.followerCount} sizi ekledi',
      '1 word saved': '1 kelime kaydedildi',
      '1 word to revisit': 'Tekrar ziyaret edilecek 1 kelime',
      'A card on your home screen that rotates through your saved words. Tap it to open the full explanation.':
          'Ana ekranınızdaki kayıtlı kelimeleriniz arasında geçiş yapan bir kart. Açıklamanın tamamını açmak için buna dokunun.',
      'A line from something you watched, with one word missing. Pick the one that belongs.':
          'İzlediğiniz bir şeyden bir satır, tek kelime eksik. Ait olanı seçin.',
      'A preview opens first so you can edit the phrase and its source.':
          'Önce bir önizleme açılır, böylece ifadeyi ve kaynağını düzenleyebilirsiniz.',
      'Achievements': 'Başarılar',
      'Add': 'Ekle',
      'Add to home screen': 'Ana ekrana ekle',
      'Added': 'Eklendi',
      'Again': 'Tekrar',
      'All \$saved saved \${saved == 1 ? ':
          '\$saved kaydedilenlerin tümü \${saved == 1 ?',
      'All \${stats.unlocked} levels. Keep saving what you like.':
          'Tüm \${stats.unlocked} seviyeleri. Beğendiğiniz şeyleri kaydetmeye devam edin.',
      'All meanings': 'Tüm anlamlar',
      'All of them': 'Hepsi',
      'Allow the camera in Android settings, or go back and type the eight-character code instead.':
          'Android ayarlarında kameraya izin verin veya geri dönüp bunun yerine sekiz karakterlik kodu yazın.',
      'Already signed in elsewhere? Use a code':
          'Zaten başka bir yerde oturum açtınız mı? Bir kod kullanın',
      'Android selection': 'Android seçimi',
      'Appearance': 'Görünüm',
      'At least 3 characters': 'En az 3 karakter',
      'At most 20 characters': 'En fazla 20 karakter',
      'Auto': 'Otomatik',
      'Back': 'Geri',
      'Back to practice': 'Pratiğe geri dön',
      'CLOSEST ACHIEVEMENT': 'EN YAKIN BAŞARI',
      'Cancel': 'İptal',
      'Cards': 'Kartlar',
      'Change nickname': 'Takma adı değiştir',
      'Change your nickname': 'Takma adınızı değiştirin',
      'Clear search': 'Aramayı temizle',
      'Close': 'Kapat',
      'Close practice': 'Antrenmanı kapat',
      'Close the scanner': 'Tarayıcıyı kapatın',
      'Code \${widget.code} came from a Subtitle Notes window. It can then send words into your library.':
          '\${widget.code} Kodu bir Subtitle Notes penceresinden geldi. Daha sonra kelimeleri kitaplığınıza gönderebilir.',
      'Compact cards': 'Kompakt kartlar',
      'Computer connected': 'Bilgisayar bağlı',
      'Confirm the placement on your home screen.':
          'Ana ekranınızdaki yerleşimi onaylayın.',
      'Connect': 'Bağlan',
      'Connect a device': 'Bir cihazı bağlayın',
      'Connect securely': 'Güvenli bir şekilde bağlanın',
      'Connect this computer?': 'Bu bilgisayar bağlansın mı?',
      'Connected devices': 'Bağlı cihazlar',
      'Continue': 'Devam et',
      'Continue with Google': 'Google ile devam et',
      'Could not add the widget.': 'Widget eklenemedi.',
      'Could not change the lock screen.': 'Kilit ekranı değiştirilemedi.',
      'Dark': 'Karanlık',
      'Delete': 'Sil',
      'Delete account': 'Hesabı sil',
      'Delete for good': 'Tamamen sil',
      'Delete this word': 'Bu kelimeyi sil',
      'Delete this word?': 'Bu kelime silinsin mi?',
      'Delete your account?': 'Hesabınız silinsin mi?',
      'Delete “\${card.learningLabel}”?':
          '“\${card.learningLabel}” silinsin mi?',
      'Deleting erases your words from the server. Signing out leaves them there.':
          'Silme işlemi, sözcüklerinizi sunucudan siler. Oturumu kapatmak onları orada bırakıyor.',
      'Details unavailable': 'Ayrıntılar mevcut değil',
      'Device connected to your library': 'Kitaplığınıza bağlı cihaz',
      'Dismiss this hint': 'Bu ipucunu reddet',
      'Done': 'Bitti',
      'Easy': 'Kolay',
      'Every level unlocked': 'Her seviyenin kilidi açıldı',
      'Every line filled correctly.': 'Her satır doğru şekilde dolduruldu.',
      'Every word you stop to look up, kept in one place and translated where you found it.':
          'Bakmak için durduğunuz her kelime tek bir yerde tutulur ve bulduğunuz yere tercüme edilir.',
      'Everything unlocked': 'Her şeyin kilidi açıldı',
      'Examples': 'Örnekler',
      'Fill the line': 'Satırı doldur',
      'Film, series or source': 'Film, dizi veya kaynak',
      'Find someone by nickname': 'Takma isimle birini bulun',
      'Fit more words on one screen.': 'Bir ekrana daha fazla kelime sığdırın.',
      'Follow your phone, or choose the language Subtitle Notes uses.':
          'Telefonunuzu takip edin veya Subtitle Notes\'nın kullandığı dili seçin.',
      'Found in \$_moves turns.': '\$_moves dönüşlerinde bulundu.',
      'Friends': 'Arkadaşlar',
      'Friends find you as @\${widget.profile!.nickname}.':
          'Arkadaşların seni @\${widget.profile!.nickname} olarak buluyor.',
      'Full translation': 'Tam çeviri',
      'Google did not return an identity token.':
          'Google bir kimlik belirteci döndürmedi.',
      'Google refused this build (\${error.code.name}). Use "Use a code" below instead.':
          'Google bu yapıyı reddetti (\${error.code.name}). Bunun yerine aşağıdaki "Kod kullanın" seçeneğini kullanın.',
      'Google sign-in is not supported on this device.':
          'Google ile oturum açma bu cihazda desteklenmiyor.',
      'Hidden card': 'Gizli kart',
      'Home-screen widget': 'Ana ekran widget\'ı',
      'I know this': 'bunu biliyorum',
      'In the browser': 'Tarayıcıda',
      'Interface': 'Arayüz',
      'Interface language': 'Arayüz dili',
      'It is removed from every device signed in to your account.':
          'Hesabınızda oturum açan her cihazdan kaldırılır.',
      'Just your words and a search box. Hides practice, friends and the achievement panel.':
          'Sadece sözleriniz ve bir arama kutusu. Uygulamayı, arkadaşları ve başarı panelini gizler.',
      'Keep it': 'Sakla',
      'Keep my account': 'Hesabımı sakla',
      'Keep only the words, or open up practice and friends too.':
          'Yalnızca kelimeleri saklayın veya pratik yapmayı ve arkadaşlarınızı da açın.',
      'Keeps the scene around each meaning.':
          'Sahneyi her anlamın etrafında tutar.',
      'Key word': 'Anahtar kelime',
      'Knew it': 'Biliyordum',
      'Language of the cards': 'Kartların dili',
      'Learned': 'Öğrenildi',
      'Letters, numbers, dots and underscores only':
          'Yalnızca harfler, sayılar, noktalar ve alt çizgiler',
      'Library': 'Kütüphane',
      'Light': 'Işık',
      'Like this word': 'Bu kelime gibi',
      'List': 'Liste',
      'Lock screen': 'Kilit ekranı',
      'Lock screen updated with your latest word.':
          'Kilit ekranı en son kelimenizle güncellendi.',
      'Match the pairs': 'Çiftleri eşleştir',
      'Needs a few more words saved from a subtitle line.':
          'Altyazı satırından kaydedilen birkaç kelimeye daha ihtiyaç var.',
      'New words are explained in this language. Ones already saved keep the language they were written in.':
          'Bu dilde yeni kelimeler açıklanmaktadır. Zaten kaydedilmiş olanlar, yazıldıkları dili korurlar.',
      'New words will be explained in \${cardLanguages[code]}.':
          'Yeni kelimeler \${cardLanguages[code]} bölümünde açıklanacaktır.',
      'No camera access': 'Kamera erişimi yok',
      'No connection': 'Bağlantı yok',
      'No connection. The account was not deleted.':
          'Bağlantı yok. Hesap silinmedi.',
      'Nobody found': 'Kimse bulunamadı',
      'Not a single wrong turn.': 'Tek bir yanlış dönüş bile yok.',
      'Not now': 'Şimdi değil',
      'Nothing due right now': 'Şu anda vadesi gelen bir şey yok',
      'Nothing here expires. Every level is a running total of what you have already saved.':
          'Burada hiçbir şeyin süresi dolmaz. Her seviye, halihazırda kaydettiklerinizin toplamıdır.',
      'Nothing matches': 'Hiçbir şey eşleşmiyor',
      'Nothing retired yet': 'Henüz emekli olan bir şey yok',
      'Off keeps your library private; you can still see theirs.':
          'Kapalı, kitaplığınızın gizli kalmasını sağlar; onlarınkini hala görebilirsiniz.',
      'Offline': 'Çevrimdışı',
      'On Windows or in Chrome press Connect. The eight-character code expires in ten minutes and works only once.':
          'Windows\'ta veya Chrome\'da Bağlan\'a basın. Sekiz karakterli kodun süresi on dakika içinde dolar ve yalnızca bir kez çalışır.',
      'On a computer': 'bilgisayarda',
      'On this phone': 'Bu telefonda',
      'One account connects your phone, computer and browser. No password to remember.':
          'Tek hesap telefonunuzu, bilgisayarınızı ve tarayıcınızı birbirine bağlar. Hatırlanacak şifre yok.',
      'People are found by nickname. Ask your friend which one they picked in Subtitle Notes.':
          'İnsanlar takma adla bulunur. Arkadaşınıza Subtitle Notes\'ndan hangisini seçtiğini sorun.',
      'Phone': 'Telefon',
      'Pick a nickname': 'Bir takma ad seçin',
      'Pick a nickname so friends can find you.':
          'Arkadaşlarınızın sizi bulabilmesi için bir takma ad seçin.',
      'Play': 'Oyna',
      'Play again': 'Tekrar oyna',
      'Point at the code on your computer':
          'Bilgisayarınızdaki kodun üzerine gelin',
      'Practice': 'Alıştırma',
      'Practice needs the library. Try again in a moment.':
          'Uygulamanın kütüphaneye ihtiyacı var. Birazdan tekrar deneyin.',
      'Pull down once you are back online.':
          'Tekrar çevrimiçi olduğunuzda aşağı çekin.',
      'Read again: “\${fresh.primaryMeaning}”':
          'Tekrar okuyun: “\${fresh.primaryMeaning}”',
      'Reading the line again…': 'Satırı tekrar okuyorum…',
      'Remove like': 'Beğeniyi kaldır',
      'Retry': 'Yeniden dene',
      'Return \${card.learningLabel} to the library':
          '\${card.learningLabel}\'ı kitaplığa döndür',
      'Review': 'İncele',
      'Round complete': 'Tur tamamlandı',
      'SAVED WORD': 'KAYITLI KELİME',
      'Same in other words': 'Başka bir deyişle aynı',
      'Save': 'Kaydet',
      'Save a few more words': 'Birkaç kelimeyi daha sakla',
      'Save a word first.': 'Önce bir kelimeyi kaydedin.',
      'Save now': 'Şimdi kaydet',
      'Save selected subtitles': 'Seçili altyazıları kaydet',
      'Save this selection': 'Bu seçimi kaydet',
      'Saved and translated instantly, without an extra tap.':
          'Ekstra bir dokunuşa gerek kalmadan anında kaydedilir ve tercüme edilir.',
      'Saving to your library': 'Kitaplığınıza kaydediliyor',
      'Scan the QR code instead': 'Bunun yerine QR kodunu tarayın',
      'Scene context': 'Sahne bağlamı',
      'Search a nickname above to add someone. Words you both save show up here, and you can like them.':
          'Birisini eklemek için yukarıda bir takma ad arayın. İkinizin de kaydettiği kelimeler burada görünür ve onları beğenebilirsiniz.',
      'Search your words': 'Kelimelerinizi arayın',
      'Select text anywhere, then pick Subtitle Notes from the menu.':
          'Herhangi bir yerden metni seçin, ardından menüden Subtitle Notes\'nı seçin.',
      'Select text in any app, tap Share, then Subtitle Notes.':
          'Herhangi bir uygulamada metni seçin, Paylaş\'a ve ardından Subtitle Notes\'na dokunun.',
      'Selected subtitle': 'Seçilen altyazı',
      'Selected text': 'Seçilen metin',
      'Show my words to friends': 'Arkadaşlarıma sözlerimi göster',
      'Show the meaning': 'Anlamını göster',
      'Show the original line': 'Orijinal satırı göster',
      'Sign out': 'Oturumu kapat',
      'Sign out on this phone': 'Bu telefonda oturumu kapat',
      'Sign out on this phone?': 'Bu telefonda oturum kapatılsın mı?',
      'Sign-in cancelled.': 'Oturum açma işlemi iptal edildi.',
      'Sign-in failed: \$error': 'Oturum açma başarısız oldu: \$error',
      'Signed in': 'Oturum açıldı',
      'Simple interface': 'Basit arayüz',
      'Start': 'Başlat',
      'Stay signed in': 'Oturumunuzu açık tutun',
      'Subtitle Notes': 'Subtitle Notes',
      'Subtitle\nNotes': 'Subtitle\nNotes',
      'Subtitles in VLC and text in PDFs, through the Windows program.':
          'Windows programı aracılığıyla VLC\'deki altyazılar ve PDF\'lerdeki metinler.',
      'Swipe a card right when a word feels familiar. It moves here and stops crowding your library.':
          'Bir kelime tanıdık geldiğinde kartı sağa kaydırın. Buraya taşınır ve kitaplığınızı doldurmayı bırakır.',
      'Switch to grid layout': 'Izgara düzenine geç',
      'Switch to list layout': 'Liste düzenine geç',
      'That is all of them': 'Hepsi bu kadar',
      'The code expired. Ask for a new one.':
          'Kodun süresi doldu. Yenisini isteyin.',
      'The computer and the browser are connected from You → Connected devices.':
          'Bilgisayar ve tarayıcı Siz → Bağlı cihazlar seçeneğinden bağlanır.',
      'The computer and the browser can sign in with the same Google account themselves. Approving a code here is the other way in: scan or type the eight characters they show.':
          'Bilgisayar ve tarayıcı aynı Google hesabıyla oturum açabilir. Burada bir kodu onaylamanın diğer yolu da şudur: gösterdikleri sekiz karakteri tarayın veya yazın.',
      'The extension makes web subtitles clickable and saves anything you highlight.':
          'Uzantı, web altyazılarını tıklanabilir hale getirir ve vurguladığınız her şeyi kaydeder.',
      'The games are built from your own library. With \$_minimumPairs words there is enough to play.':
          'Oyunlar kendi kütüphanenizden oluşturulmuştur. \$_minimumPairs kelimeleriyle oynamak için yeterli kelime var.',
      'The ones you missed are still in your library.':
          'Kaçırdıklarınız hâlâ kütüphanenizde.',
      'The word is saved. Its examples need a connection.':
          'Kelime kaydedildi. Örneklerinin bir bağlantıya ihtiyacı var.',
      'This is how friends find you. Your e-mail is never shown to anyone.':
          'Arkadaşların seni bu şekilde bulur. E-postanız asla kimseye gösterilmemektedir.',
      'This removes it from every device signed in to your account. To retire a word you already know, swipe right instead.':
          'Bu, hesabınızda oturum açan her cihazdan onu kaldırır. Zaten bildiğiniz bir kelimeyi kullanımdan kaldırmak için sağa kaydırın.',
      'Translate and save': 'Çevir ve kaydet',
      'Try again': 'Tekrar dene',
      'Try part of the word, its meaning, or the name of what you were watching.':
          'Kelimenin bir kısmını, anlamını veya izlediğiniz şeyin adını deneyin.',
      'Turn over two cards and keep them if the word matches its meaning.':
          'Kelimenin anlamı eşleşiyorsa iki kartı çevirin ve saklayın.',
      'Turn your latest saved word into a wallpaper. The image is drawn on the phone; nothing is uploaded.':
          'En son kaydettiğiniz kelimeyi duvar kağıdına dönüştürün. Resim telefonda çizilmiştir; hiçbir şey yüklenmedi.',
      'Two minutes now beats reading the list again.':
          'Artık iki dakika listeyi tekrar okumaktan daha değerli.',
      'Type the code from your computer': 'Kodu bilgisayarınızdan yazın',
      'Type the code instead': 'Bunun yerine kodu yazın',
      'Type this code on a device that is already signed in: Settings → Connected devices.':
          'Bu kodu zaten oturum açmış olan bir cihaza yazın: Ayarlar → Bağlı cihazlar.',
      'Use latest word': 'En son kelimeyi kullan',
      'Useful expression': 'Yararlı ifade',
      'Waiting for confirmation…': 'Onay bekleniyor…',
      'When you share text': 'Metin paylaştığınızda',
      'Where it comes from': 'Nereden geliyor?',
      'Words come back a day after you save them, then less and less often as you get them right.':
          'Kelimeler, onları kaydettikten bir gün sonra geri gelir, doğru anladıkça ise giderek daha az sıklıkta geri gelirler.',
      'Words land here from anywhere you are signed in with the same Google account.':
          'Kelimeler, aynı Google hesabıyla oturum açtığınız her yerden buraya gelir.',
      'Words you select in VLC now land in this library.':
          'VLC\'de seçtiğiniz kelimeler artık bu kütüphaneye ulaşıyor.',
      'Wrong translation?': 'Yanlış çeviri mi?',
      'You': 'sen',
      'Your account, and anything saved under it, is erased from the server for good. This cannot be undone.':
          'Hesabınız ve onun altında kayıtlı olan her şey sunucudan tamamen silinir. Bu geri alınamaz.',
      'Your feed is empty': 'Feed\'iniz boş',
      'Your launcher cannot add it directly. Long-press the home screen, choose Widgets, then Subtitle Notes.':
          'Başlatıcınız onu doğrudan ekleyemez. Ana ekrana uzun basın, Widget\'lar\'ı ve ardından Subtitle Notes\'nı seçin.',
      'Your library is safe in the cloud. Pull down or try again once you are back online.':
          'Kitaplığınız bulutta güvende. Tekrar çevrimiçi olduğunuzda aşağı çekin veya tekrar deneyin.',
      'Your library starts empty': 'Kitaplığınız boş başlıyor',
      'Your words stay in the cloud. Signing back in restores them.':
          'Sözleriniz bulutta kalır. Tekrar oturum açmak bunları geri yükler.',
      'about to': 'yaklaşık',
      'afraid to': 'korkmak',
      'asking about': 'hakkında soru sormak',
      'asking for': 'istemek',
      'backing off': 'geri çekilmek',
      'busy with': 'ile meşgul',
      'calling off': 'son vermek',
      'catching up': 'yetişmek',
      'certain about': 'hakkında kesin',
      'counting on': 'güvenmek',
      'dealing with': 'uğraşmak',
      'done with': 'ile işim bitti',
      'eager to': 'istekli',
      'ending up': 'bitiyor',
      'figuring out': 'çözmek',
      'finding out': 'öğrenmek',
      'fine with': 'sorun yok',
      'free to': 'ücretsiz',
      'giving in': 'pes etmek',
      'giving up': 'pes etmek',
      'going on': 'devam ediyor',
      'happy with': 'ile mutlu',
      'hiding from': 'saklanmak',
      'holding on': 'tutmak',
      'holding up': 'tutmak',
      'hoping for': 'umut etmek',
      'in library': 'kütüphanede',
      'insisting on': 'ısrar etmek',
      'joining in': 'katılmak',
      'joking about': 'şaka yapmak',
      'keeping from': 'uzak durmak',
      'looking for': 'arıyorum',
      'making up': 'telafi etmek',
      'moving on': 'devam etmek',
      'pointing out': 'işaret etmek',
      'putting off': 'ertelemek',
      'quick to': 'çabuk',
      'ready for': 'için hazır',
      'ready to': 'hazır',
      'running from': 'kaçmak',
      'running out': 'tükeniyor',
      'showing off': 'gösteriş yapmak',
      'showing up': 'ortaya çıkmak',
      'sorry for': 'için üzgünüm',
      'sorting out': 'sıralamak',
      'stepping in': 'içeri adım atmak',
      'stuck with': 'sıkışıp kalmak',
      'suffering from': 'acı çekmek',
      'sure to': 'kesinlikle',
      'taking in': 'içeri almak',
      'taking off': 'kalkış',
      'talking about': 'hakkında konuşmak',
      'thinking about': 'hakkında düşünmek',
      'waiting for': 'beklemek',
      'willing to': 'istekli',
      'working out': 'çalışmak',
      'worried about': 'endişeleniyorum',
      '}, your likes and your friends are erased from the server for good. This cannot be undone.':
          '}, beğenileriniz ve arkadaşlarınız sunucudan tamamen silinir. Bu geri alınamaz.',
      '“\${card.learningLabel}” deleted': '“\${card.learningLabel}” silindi',
      '“\${card.learningLabel}” is back in your library':
          '“\${card.learningLabel}” kitaplığınıza geri döndü',
      '“\${card.learningLabel}” marked as learned':
          '“\${card.learningLabel}” öğrenildi olarak işaretlendi',
    },
    'uk': {
      'Why it means this here': 'Чому тут саме так',
      'Ask me next time': 'Питати наступного разу',
      'Ask before deleting': 'Питати перед видаленням',
      'When off, swiping a card left deletes it straight away.':
          'Якщо вимкнено, свайп картки вліво одразу її видаляє.',
      'In portrait, hold the middle of the top edge by the camera to translate text in any app. You can turn this off in Settings.':
          'У вертикальному положенні затисніть середину верхнього краю біля камери, щоб перекладати текст у будь-якому застосунку. Це можна вимкнути в налаштуваннях.',
      'To pause some players without their buttons showing, Subtitle Notes may tap the paused video once - the tap you would make yourself. It does not tap anything else.':
          'Щоб ставити деякі плеєри на паузу без їхніх кнопок, Subtitle Notes може один раз торкнутися зупиненого відео — так само, як торкнулися б ви. Більше ні на що застосунок не натискає.',
      'Upright, the middle of the top edge by the camera works the same - in any app.':
          'У вертикальному положенні так само працює середина верхнього краю біля камери — у будь-якому застосунку.',
      'Top of the screen, in any app': 'Угорі екрана, у будь-якому застосунку',
      'Hold the middle of the top edge, by the camera, and pick words in any app held upright. TikTok and YouTube pause by themselves; elsewhere, pause first.':
          'Затисни середину верхнього краю біля камери й виділяй слова в будь-якому застосунку у вертикальному положенні. TikTok і YouTube стають на паузу самі, в інших спершу постав паузу.',
      'The whole subtitle line is translated as soon as the picture stops. You can still pick words with a second finger.':
          'Увесь рядок субтитрів перекладається, щойно зображення завмре. Вибрати окремі слова другим пальцем усе одно можна.',
      'Run another finger over the words you want.':
          'Проведи іншим пальцем по потрібних словах.',
      'Appearance and library': 'Оформлення і бібліотека',
      'Whole line': 'Увесь рядок',
      'Pick words': 'Вибрати слова',
      'When you hold the edge': 'Коли затискаєш край',
      'Translation': 'Переклад',
      'Gesture': 'Жест',
      'Not set up': 'Не налаштовано',
      'Off': 'Вимк.',
      'On': 'Увімк.',
      'More': 'Ще',
      'Account and devices': 'Обліковий запис і пристрої',
      'Languages': 'Мови',
      'Saved': 'Збережено',
      'Why screen access is needed': 'Навіщо потрібен доступ до екрана',
      'When you hold the left edge over a video, or the top edge by the camera in portrait, Subtitle Notes uses Accessibility access to read visible text or take a screenshot and recognise the words on your phone. It also checks which app is open, on the phone only, so the edge works only where it should.':
          'Коли ви тримаєте лівий край поверх відео або, у вертикальному положенні, верхній край біля камери, Subtitle Notes використовує службу доступності, щоб прочитати видимий текст або зробити знімок екрана й розпізнати слова на телефоні. Крім того, лише на телефоні перевіряється, який застосунок відкрито, щоб край працював тільки там, де потрібно.',
      'To translate, the words you select are sent from your phone to Google Translate and to the Subtitle Notes server. Careful mode also sends the surrounding subtitle line to the server for context. On the server, other translation providers may process this text. The screenshot itself stays on your phone.':
          'Для перекладу вибрані слова надсилаються з телефона до Google Перекладача й на сервер Subtitle Notes. Точний режим також надсилає на сервер навколишній рядок субтитрів як контекст. На сервері цей текст можуть обробляти й інші сервіси перекладу. Сам знімок екрана залишається на телефоні.',
      'If you save a selection, its text, subtitle context, translation and source app name are stored in your account. You can review before saving or save automatically.':
          'Якщо ви зберігаєте виділення, його текст, контекст субтитрів, переклад і назва застосунку-джерела зберігаються у вашому обліковому записі. Можна перевірити перед збереженням або зберігати автоматично.',
      'This screen access is not used for ads or analytics. You can decline and still use your library.':
          'Доступ до екрана не використовується для реклами чи аналітики. Можна відмовитися й далі користуватися бібліотекою.',
      'I agree - continue': 'Погоджуюся - продовжити',
      'Select subtitles over a video. See how screen access works before turning it on.':
          'Виділяйте субтитри поверх відео. Перед увімкненням дізнайтеся, як працює доступ до екрана.',
      'Translation mode': 'Режим перекладу',
      'Translation appearance': 'Вигляд перекладу',
      'Card': 'Картка',
      'Minimal': 'Мінімальний',
      'Only the translation is shown.': 'Показується лише переклад.',
      'Shows the selected text, translation and saving action.':
          'Показує вибраний текст, переклад і дію збереження.',
      'Careful': 'Точний',
      'Fast': 'Швидкий',
      'Careful waits for the whole subtitle and then shows one context-aware translation.':
          'Точний режим чекає на весь рядок субтитрів, а потім показує один переклад з урахуванням контексту.',
      'Fast shows one immediate translation of the selected words.':
          'Швидкий режим одразу показує переклад вибраних слів.',
      '@\$handle blocked. Their words are now hidden.':
          '@\$handle заблоковано. Його слова тепер приховано.',
      'A learning space that grows with you':
          'Простір для навчання, що росте разом із вами',
      'Accept & share': 'Прийняти й поділитися',
      'Block @\$handle': 'Заблокувати @\$handle',
      'Block @\$handle?': 'Заблокувати @\$handle?',
      'Block user': 'Заблокувати',
      'Blocked people': 'Заблоковані',
      'Choose from calendar': 'Вибрати в календарі',
      'Copy link': 'Скопіювати посилання',
      'Could not open the link.': 'Не вдалося відкрити посилання.',
      'Delete “\$word”?': 'Видалити «\$word»?',
      'Hide each other’s profiles and shared words.':
          'Ви більше не бачитимете профілі та спільні слова одне одного.',
      'Keep access': 'Залишити доступ',
      'Link copied.': 'Посилання скопійовано.',
      'Manage blocked people': 'Керувати заблокованими',
      'New words will be explained in \$language.':
          'Нові слова пояснюватимуться мовою: \$language.',
      'Next slide': 'Наступний слайд',
      'Open link': 'Відкрити посилання',
      'Previous slide': 'Попередній слайд',
      'Read again: “\$meaning”': 'Перечитано: «\$meaning»',
      'Safety options': 'Безпека',
      'Share safely': 'Ділитися безпечно',
      'Tell us what is wrong. We review safety reports.':
          'Розкажіть, що не так. Ми розглядаємо скарги.',
      'Thanks. Your report about @\$handle was sent.':
          'Дякуємо. Вашу скаргу на @\$handle надіслано.',
      'What is happening?': 'Що відбувається?',
      'Two devices already': 'Уже два пристрої',
      'A free account can be signed in on two devices at once. Disconnect the one used longest ago and continue here? Your words stay in the account. With Director’s Cut there is no limit.':
          'Безкоштовний акаунт можна підключити до двох пристроїв одночасно. Відключити той, яким користувалися найдавніше, і продовжити тут? Слова залишаться в акаунті. У Director’s Cut обмежень немає.',
      'Disconnect it': 'Відключити його',
      'Director’s Cut: any number of devices.': 'Director’s Cut: будь-яка кількість пристроїв.',
      'In use: \$used of \$limit. Director’s Cut has no limit.':
          'Зайнято: \$used з \$limit. У Director’s Cut обмежень немає.',
      'this device': 'цей пристрій',
      'A free account can be signed in on two devices at once; Director’s Cut, on any number.':
          'Безкоштовний акаунт можна підключити до двох пристроїв одночасно, Director’s Cut — до будь-якої кількості.',
      'What language should new cards use?':
          'Якою мовою пояснювати нові картки?',
      'This is saved to your Google account and follows you to the browser and computer.':
          'Вибір збережеться в обліковому записі й перейде в браузер і на комп’ютер.',
      'Double tap on the edge rewinds by':
          'Подвійний дотик по краю перемотує назад на',
      'Silent pause and rewind need notification access. Subtitle Notes does not read or store your notifications.':
          'Для паузи без панелі плеєра й перемотування потрібен доступ до сповіщень. Subtitle Notes не читає та не зберігає ваші сповіщення.',
      'Allow playback control': 'Дозволити керування відтворенням',
      'Subtitle size': 'Розмір субтитрів',
      'Caption size is player-specific. In YouTube: Profile > Settings > Captions > Caption size and style. Other players may use Android caption settings; websites set their own.':
          'Розмір залежить від програвача. У YouTube: профіль > налаштування > субтитри > розмір і стиль субтитрів. Інші програвачі можуть використовувати налаштування Android; вебсайти мають власні.',
      'Translate in any player': 'Переклад у будь-якому плеєрі',
      'Let it run in the background': 'Дозволити роботу у фоні',
      'Your phone puts apps to sleep in the background, and then the edge stops working. Allow Subtitle Notes to keep running.':
          'Телефон присипляє застосунки у фоні, і тоді край перестає працювати. Дозвольте Subtitle Notes працювати постійно.',
      'Open Settings, then Accessibility, and turn on Subtitle Notes.':
          'Відкрийте Налаштування → Спеціальні можливості й увімкніть Subtitle Notes.',
      'While a video plays in landscape, hold the left edge of the screen: the frame stops. Run another finger over the subtitle to see its translation. Let go and the video carries on.':
          'Коли відео йде горизонтально, затисніть лівий край екрана — кадр завмре. Іншим пальцем проведіть по субтитру, і з’явиться переклад. Відпустіть — відео продовжиться.',
      'On. Works in YouTube, VLC, browsers and most players; not in Netflix and other apps that block screenshots.':
          'Увімкнено. Працює в YouTube, VLC, браузерах і більшості плеєрів; не працює в Netflix та інших застосунках, що забороняють знімки екрана.',
      'Width of the edge': 'Ширина краю',
      'Narrow': 'Вузький',
      'Normal': 'Звичайний',
      'Wide': 'Широкий',
      'Turn off': 'Вимкнути',
      'Turn on': 'Увімкнути',
      'Level': 'Рівень',
      'Free': 'Безкоштовно',
      'Works until': 'Діє до',
      'Used differently': 'В іншому значенні',
      'Open on Tatoeba': 'Відкрити на Tatoeba',
      'Written by people · Tatoeba': 'Написано людьми · Tatoeba',
      'Looking for sentences people wrote…': 'Шукаємо речення, написані людьми…',
      'In a sentence you have not seen': 'У реченні, якого ви ще не бачили',
      'In your scene': 'У вашій сцені',
      'Sentences from Tatoeba, CC BY 2.0 FR. Tap one to see it there.': 'Речення з Tatoeba, CC BY 2.0 FR. Натисніть на речення, щоб відкрити його там.',
      'Welcome to Director’s Cut': 'Ласкаво просимо до Director’s Cut',
      'Director’s Cut is on for this whole account: the phone, the browser and the computer.': 'Director’s Cut діє на всьому акаунті: у телефоні, у браузері й на комп’ютері.',
      'No daily limit on careful translations': 'Уважні розбори без денного ліміту',
      'Any number of devices at once': 'Скільки завгодно пристроїв одночасно',
      'The same Director’s Cut in the browser and on the computer': 'Той самий Director’s Cut у браузері й на комп’ютері',
      'Monthly': 'Щомісяця',
      'Yearly': 'Щороку',
      'a month': 'на місяць',
      'a year': 'на рік',
      'Get Director’s Cut': 'Оформити Director’s Cut',
      'Renews automatically until you cancel. Cancel any time in Google Play.': 'Подовжується автоматично, доки ви не скасуєте. Скасувати можна будь-коли в Google Play.',
      'Restore purchase': 'Відновити покупку',
      'Manage subscription': 'Керувати підпискою',
      'The payment is being processed. Director’s Cut turns on as soon as Google confirms it.': 'Оплата обробляється. Director’s Cut увімкнеться, щойно Google її підтвердить.',
      'The purchase did not go through.': 'Покупка не пройшла.',
      'No subscription was found on this Google account.': 'На цьому акаунті Google підписку не знайдено.',
      'No daily limit. Every word gets the careful reading, however many you save in a day.':
          'Без денного ліміту. Кожне слово розбирається уважно, скільки б ви їх за день не зберегли.',
      'You are reading on your own key, so nothing here is counted.':
          'Ви читаєте на своєму ключі, тож тут нічого не рахується.',
      'Ten readings a day are free. Words still save after that - the meaning comes from the dictionary instead of a reading of the whole line.':
          'Десять розборів на день безкоштовні. Слова зберігаються й далі - тільки зміст береться зі словника, а не з читання всього рядка.',
      'Read today': 'Розібрано сьогодні',
      'Your own key': 'Свій ключ',
      'A key of your own lifts the ceiling. It is sealed on the server the moment it arrives and is never shown again - not here, not anywhere.':
          'Свій ключ знімає стелю. Він шифрується на сервері тієї ж миті, коли надходить, і більше не показується - ні тут, ні деінде.',
      'Use my own key': 'Використати свій ключ',
      'Replace the key': 'Замінити ключ',
      'Remove the key': 'Прибрати ключ',
      'Paste the key': 'Вставте ключ',
      'The key is in place.': 'Ключ на місці.',
      'The key is gone.': 'Ключ прибрано.',
      'Connect your phone': 'Підключіть телефон',
      'Settings': 'Налаштування',
      'Sources': 'Джерела',
      'System language': 'Мова системи',
      'Not the word - what it means here': 'Не слово, а сенс',
      'A dictionary translates the word by itself. Here the whole sentence is read, so the word gets the meaning it has in it.':
          'Словник перекладає слово окремо. Тут читається вся фраза - і слово отримує той сенс, який має в ній.',
      'Saving a word is one movement': 'Зберегти слово - один рух',
      'In the browser and on the computer: hold the key and drag across a word in the subtitles. On the phone: select any text and pick Subtitle Notes from the menu.':
          'У браузері та на комп\'ютері: затисніть клавішу і проведіть по слову в субтитрах. У телефоні: виділіть будь-який текст і виберіть Subtitle Notes у меню.',
      'One library on every device': 'Одна бібліотека на всіх пристроях',
      'One Google sign-in. A word saved in the browser is here on the phone straight away.':
          'Один вхід через Google. Слово, збережене в браузері, одразу тут, у телефоні.',
      'Words come back until they stay':
          'Слова повертаються, поки не запам\'ятаються',
      'First after a day, then after three, then after a week. What you forget is shown more often.':
          'Спершу через день, потім через три, потім через тиждень. Те, що забувається, показується частіше.',
      'days between repeats': 'днів між повтореннями',
      'Begin': 'Почати',
      'How it works': 'Як це працює',
      'The four screens shown the first time, in case you went past them.':
          'Чотири екрани, які показуються під час першого запуску - якщо ви їх пролистали.',
      'Show again': 'Показати знову',
      'Skip': 'Пропустити',
      'Next': 'Далі',
      'No one wants a criminal record.': 'нікому не потрібна судимість',
      'No one wants a best-ever score.': 'ніхто не хоче рекорд',
      'A dictionary': 'Словник',
      'Browser': 'Браузер',
      'Computer': 'Комп\'ютер',
      'One library': 'Одна бібліотека',
      'Save your first word': 'Зберегти перше слово',
      'Move a word to Learned': 'Перевести слово до Вивчених',
      'Keep': 'Залишити',
      'The card is removed from every device. This cannot be undone.':
          'Картка зникне з усіх пристроїв. Це не скасувати.',
      'Back to the library': 'Назад до бібліотеки',
      'saved': 'збережено',
      'sources': 'джерел',
      'learned': 'вивчено',
      'turns': 'ходів',
      'words revisited. The ones you knew will come back later than the ones you did not.':
          'слів повторено. Ті, які ви знали, повернуться пізніше за решту.',
      'The games are built from your own library. With %d words there is enough to play.':
          'Ігри складаються з вашої ж бібліотеки. З %d словами вже є у що грати.',
      'Collector': 'Збирач',
      'Channel surfer': 'Серіаломан',
      'Wide net': 'Широкий невід',
      'Deep dive': 'Занурення',
      'Phrasebook': 'Розмовник',
      'Retired': 'На спочинку',
      'Save %d words in total': 'Зберегти %d слів усього',
      'Save a word from a series': 'Зберегти слово із серіалу',
      'Take words from %d different series': 'Узяти слова з %d різних серіалів',
      'Catch words in %d different videos': 'Упіймати слова у %d різних відео',
      'Pick up words in %d episodes of one series':
          'Набрати слова у %d серіях одного серіалу',
      'Save %d expressions, not single words':
          'Зберегти %d висловів, а не окремих слів',
      'Move %d words to Learned': 'Перевести %d слів до Вивчених',
      'Everything unlocked.': 'Усе відкрито.',
      'Open a film': 'Відкрити фільм',
      'Open a film and drag across a word in the subtitle. Ctrl+Alt+S saves selected text from any other program.':
          'Відкрийте фільм і протягніть по слову в субтитрі. Ctrl+Alt+S зберігає виділений текст із будь-якої іншої програми.',
      'Google refused this build': 'Google відмовив цій збірці',
      'Keep what space read': 'Зберігати прочитане пробілом',
      'Deleted': 'Видалено',
      'No connection - try again later.': 'Немає зв’язку - спробуйте пізніше.',
      'No connection - the language was not changed.':
          'Немає зв’язку - мову не змінено.',
      'Saved on this phone - reconnect to refresh it.':
          'Збережено на цьому телефоні - перепідключіться, щоб оновити.',
      'Subtitles': 'Субтитри',
      'Subtitle Notes could not reach the cloud library.':
          'Subtitle Notes не зміг зв’язатися з бібліотекою у хмарі.',
      'Nothing saved here yet': 'Тут ще нічого не збережено',
      'No matches': 'Нічого не знайдено',
      'Select a subtitle line in VLC and it appears here.':
          'Виділіть рядок субтитрів у VLC - він з’явиться тут.',
      'Try a different word.': 'Спробуйте інше слово.',
      'All words': 'Усі слова',
      'Other meanings': 'Інші значення',
      'words': 'слів',
      'Switch theme': 'Змінити тему',
      'Refresh': 'Оновити',
      'Disconnect': 'Від’єднати',
      'Disconnect this computer?': 'Від’єднати цей комп’ютер?',
      'Stay connected': 'Залишити підключення',
      'VLC will stop sending selections until you pair again. Nothing already saved is removed.':
          'VLC перестане надсилати виділення, доки ви не підключитеся знову. Нічого зі збереженого не видаляється.',
      'Update': 'Оновити',
      'Connect this computer': 'Підключити цей комп’ютер',
      'A browser window opens for the sign-in.':
          'Для входу відкриється вікно браузера.',
      'or': 'або',
      'Or approve the code in the phone app':
          'Або підтвердьте код у застосунку на телефоні',
      'Copy code': 'Копіювати код',
      'Code copied': 'Код скопійовано',
      'Waiting for the phone…': 'Чекаю на телефон…',
      'Creating a code…': 'Створюю код…',
      'Waiting to be sent': 'Чекає на надсилання',
      'Words you select in VLC land in the same library as the ones you save on your phone.':
          'Слова, виділені у VLC, потрапляють до тієї самої бібліотеки, що й збережені на телефоні.',
      'Films in VLC': 'Фільми у VLC',
      'Applies when a film is opened with Subtitle Notes.':
          'Діє, коли фільм відкрито через Subtitle Notes.',
      'Sound': 'Звук',
      'Answer stays': 'Переклад на екрані',
      'Arrows jump': 'Стрілки перемотують',
      'Space reads the line': 'Пробіл читає рядок',
      'until the next one': 'до наступного',
      'As in the file': 'Як у файлі',
      'on': 'так',
      'off': 'ні',
      'A film without the chosen language plays with its own first track.':
          'Фільм без обраної мови йде зі своєю першою доріжкою.',
      'Sync with the app': 'Синхронізація із застосунком',
      'One account for phone, computer and browser.':
          'Один обліковий запис для телефона, комп’ютера та браузера.',
      'What does it mean here?': 'Що це означає тут?',
      'Your wording': 'Ваш варіант',
      'My wording': 'Свій варіант',
      'Saved. If others write the same, it becomes the default.':
          'Збережено. Якщо так само напишуть інші, варіант стане загальним.',
      'Saved - enough people agree, so this is the default now.':
          'Збережено - так вважають уже багато хто, тепер це загальний варіант.',
      '\$_correct of \${_queue.length}': '\$_correct з \${_queue.length}',
      '\$_total words revisited. The ones you knew will come back later than the ones you did not.':
          '\$_total слів переглянуто. Ті, кого ви знали, повернуться пізніше, ніж ті, яких ви не знали.',
      '\$count words to revisit': '\$count слів для перегляду',
      '\$line  _____': '\$line _____',
      '\${person.handle} added. Their words appear in your feed.':
          '\${person.handle} додано. Їхні слова з’являться у вашій стрічці.',
      '\${person.handle} removed.': '\${person.handle} видалено.',
      '\${person.wordCount} words saved': '\${person.wordCount} слів збережено',
      '\${stats.unlocked} unlocked': '\${stats.unlocked} розблоковано',
      '\${widget.profile!.friendCount} friends · \${widget.profile!.followerCount} added you':
          '\${widget.profile!.friendCount} друзів · \${widget.profile!.followerCount} додав вас',
      '1 word saved': '1 слово збережено',
      '1 word to revisit': '1 слово для повторення',
      'A card on your home screen that rotates through your saved words. Tap it to open the full explanation.':
          'Картка на головному екрані, яка обертається між збереженими словами. Торкніться його, щоб відкрити повне пояснення.',
      'A line from something you watched, with one word missing. Pick the one that belongs.':
          'Рядок із того, що ви дивилися, без одного слова. Виберіть той, який належить.',
      'A preview opens first so you can edit the phrase and its source.':
          'Спочатку відкривається попередній перегляд, щоб ви могли редагувати фразу та її джерело.',
      'Achievements': 'Досягнення',
      'Add': 'додати',
      'Add to home screen': 'Додати на головний екран',
      'Added': 'Додано',
      'Again': 'Ще раз',
      'All \$saved saved \${saved == 1 ? ':
          'Усі \$saved збережені \${saved == 1 ?',
      'All \${stats.unlocked} levels. Keep saving what you like.':
          'Усі рівні \${stats.unlocked}. Продовжуйте зберігати те, що вам подобається.',
      'All meanings': 'Всі значення',
      'All of them': 'Всі вони',
      'Allow the camera in Android settings, or go back and type the eight-character code instead.':
          'Увімкніть камеру в налаштуваннях Android або поверніться та введіть код із восьми символів.',
      'Already signed in elsewhere? Use a code':
          'Уже ввійшли в інший обліковий запис? Використовуйте код',
      'Android selection': 'Вибір Android',
      'Appearance': 'Зовнішній вигляд',
      'At least 3 characters': 'Мінімум 3 символи',
      'At most 20 characters': 'Максимум 20 символів',
      'Auto': 'Авто',
      'Back': 'Назад',
      'Back to practice': 'Назад до практики',
      'CLOSEST ACHIEVEMENT': 'НАЙБЛИЖЧЕ ДОСЯГНЕННЯ',
      'Cancel': 'Скасувати',
      'Cards': 'картки',
      'Change nickname': 'Змінити псевдонім',
      'Change your nickname': 'Змініть свій псевдонім',
      'Clear search': 'Очистити пошук',
      'Close': 'Закрити',
      'Close practice': 'Закрити тренування',
      'Close the scanner': 'Закрийте сканер',
      'Code \${widget.code} came from a Subtitle Notes window. It can then send words into your library.':
          'Код \${widget.code} надійшов із вікна Subtitle Notes. З його допомогою можна надсилати слова до бібліотеки.',
      'Compact cards': 'Компактні карти',
      'Computer connected': 'Комп\'ютер підключений',
      'Confirm the placement on your home screen.':
          'Підтвердьте розташування на головному екрані.',
      'Connect': 'Підключитися',
      'Connect a device': 'Підключіть пристрій',
      'Connect securely': 'Безпечне підключення',
      'Connect this computer?': 'Підключити цей комп\'ютер?',
      'Connected devices': 'Підключені пристрої',
      'Continue': 'Продовжити',
      'Continue with Google': 'Продовжуйте з Google',
      'Could not add the widget.': 'Не вдалося додати віджет.',
      'Could not change the lock screen.':
          'Не вдалося змінити екран блокування.',
      'Dark': 'Темний',
      'Delete': 'Видалити',
      'Delete account': 'Видалити акаунт',
      'Delete for good': 'Видалити назавжди',
      'Delete this word': 'Видалити це слово',
      'Delete this word?': 'Видалити це слово?',
      'Delete your account?': 'Видалити обліковий запис?',
      'Delete “\${card.learningLabel}”?': 'Видалити «\${card.learningLabel}»?',
      'Deleting erases your words from the server. Signing out leaves them there.':
          'Видалення стирає ваші слова з сервера. Після виходу вони залишаються там.',
      'Details unavailable': 'Деталі недоступні',
      'Device connected to your library':
          'Пристрій, підключений до вашої бібліотеки',
      'Dismiss this hint': 'Відкинь цю підказку',
      'Done': 'Готово',
      'Easy': 'легко',
      'Every level unlocked': 'Кожен рівень розблоковано',
      'Every line filled correctly.': 'Кожен рядок заповнено правильно.',
      'Every word you stop to look up, kept in one place and translated where you found it.':
          'Кожне слово, яке ви зупиняєтеся, щоб знайти, зберігається в одному місці та перекладається там, де ви його знайшли.',
      'Everything unlocked': 'Все розблоковано',
      'Examples': 'Приклади',
      'Fill the line': 'Заповнити рядок',
      'Film, series or source': 'Фільм, серіал або джерело',
      'Find someone by nickname': 'Знайдіть когось за нікнеймом',
      'Fit more words on one screen.':
          'Розмістити більше слів на одному екрані.',
      'Follow your phone, or choose the language Subtitle Notes uses.':
          'Використовувати мову системи або вибрати мову Subtitle Notes.',
      'Found in \$_moves turns.': 'Знайдено в \$_moves поворотах.',
      'Friends': 'друзі',
      'Friends find you as @\${widget.profile!.nickname}.':
          'Друзі знаходять вас як @\${widget.profile!.nickname}.',
      'Full translation': 'Повний переклад',
      'Google did not return an identity token.':
          'Google не повернув маркер ідентифікації.',
      'Google refused this build (\${error.code.name}). Use "Use a code" below instead.':
          'Google відмовився від цієї збірки (\${error.code.name}). Натомість скористайтеся пунктом "Використати код" нижче.',
      'Google sign-in is not supported on this device.':
          'Вхід Google не підтримується на цьому пристрої.',
      'Hidden card': 'Прихована карта',
      'Home-screen widget': 'Віджет головного екрана',
      'I know this': 'Уже знаю',
      'In the browser': 'У браузері',
      'Interface': 'Інтерфейс',
      'Interface language': 'Мова інтерфейсу',
      'It is removed from every device signed in to your account.':
          'Він видаляється з кожного пристрою, на якому ви ввійшли у свій обліковий запис.',
      'Just your words and a search box. Hides practice, friends and the achievement panel.':
          'Лише ваші слова та вікно пошуку. Приховує практику, друзів і панель досягнень.',
      'Keep it': 'Залиште це',
      'Keep my account': 'Зберігайте мій рахунок',
      'Keep only the words, or open up practice and friends too.':
          'Зберігайте лише слова або відкрийте практику й друзів.',
      'Keeps the scene around each meaning.':
          'Зберігає сцену навколо кожного значення.',
      'Key word': 'Ключове слово',
      'Knew it': 'Пам’ятаю',
      'Language of the cards': 'Мова карток',
      'Learned': 'Вивчено',
      'Letters, numbers, dots and underscores only':
          'Лише літери, цифри, крапки та підкреслення',
      'Library': 'Бібліотека',
      'Light': 'світло',
      'Like this word': 'Як це слово',
      'List': 'Список',
      'Lock screen': 'Екран блокування',
      'Lock screen updated with your latest word.':
          'На екрані блокування оновлено ваше останнє слово.',
      'Match the pairs': 'З’єднайте пари',
      'Needs a few more words saved from a subtitle line.':
          'Потрібно зберегти ще кілька слів із рядка субтитрів.',
      'New words are explained in this language. Ones already saved keep the language they were written in.':
          'Пояснюються нові слова цією мовою. Уже збережені зберігають мову, якою вони були написані.',
      'New words will be explained in \${cardLanguages[code]}.':
          'Нові слова будуть пояснені в \${cardLanguages[code]}.',
      'No camera access': 'Немає доступу до камери',
      'No connection': 'Немає зв\'язку',
      'No connection. The account was not deleted.':
          'Немає зв\'язку. Обліковий запис не було видалено.',
      'Nobody found': 'Ніхто не знайшов',
      'Not a single wrong turn.': 'Жодного неправильного повороту.',
      'Not now': 'Не зараз',
      'Nothing due right now': 'Зараз нічого не потрібно',
      'Nothing here expires. Every level is a running total of what you have already saved.':
          'Нічого тут не закінчується. Кожен рівень - це поточна сума того, що ви вже зберегли.',
      'Nothing matches': 'Нічого не збігається',
      'Nothing retired yet': 'Ще нічого не пішов на пенсію',
      'Off keeps your library private; you can still see theirs.':
          'Якщо вимкнено, ваша бібліотека залишається приватною; ви все ще можете побачити їхні.',
      'Offline': 'Офлайн',
      'On Windows or in Chrome press Connect. The eight-character code expires in ten minutes and works only once.':
          'У Windows або Chrome натисніть Connect. Код з восьми символів закінчується через десять хвилин і працює лише один раз.',
      'On a computer': 'На комп\'ютері',
      'On this phone': 'На цьому телефоні',
      'One account connects your phone, computer and browser. No password to remember.':
          'Один обліковий запис з’єднує телефон, комп’ютер і браузер. Немає пароля для запам\'ятовування.',
      'People are found by nickname. Ask your friend which one they picked in Subtitle Notes.':
          'Людей знаходять за ніком. Запитайте друга, який нік він вибрав у Subtitle Notes.',
      'Phone': 'Телефон',
      'Pick a nickname': 'Виберіть псевдонім',
      'Pick a nickname so friends can find you.':
          'Виберіть псевдонім, щоб друзі могли вас знайти.',
      'Play': 'грати',
      'Play again': 'Грати знову',
      'Point at the code on your computer': 'Наведіть на код на комп’ютері',
      'Practice': 'Тренування',
      'Practice needs the library. Try again in a moment.':
          'Бібліотека потрібна практиці. Повторіть спробу за мить.',
      'Pull down once you are back online.':
          'Потягніть вниз, коли ви знову підключитесь до мережі.',
      'Read again: “\${fresh.primaryMeaning}”':
          'Прочитайте ще раз: “\${fresh.primaryMeaning}”',
      'Reading the line again…': 'Знову читаю рядок…',
      'Remove like': 'Зняти лайк',
      'Retry': 'Повторіть спробу',
      'Return \${card.learningLabel} to the library':
          'Повернути \${card.learningLabel} до бібліотеки',
      'Review': 'Повторення',
      'Round complete': 'Круглий завершений',
      'SAVED WORD': 'ЗБЕРЕЖЕНЕ СЛОВО',
      'Same in other words': 'Те ж саме іншими словами',
      'Save': 'зберегти',
      'Save a few more words': 'Збережіть ще кілька слів',
      'Save a word first.': 'Спочатку збережіть слово.',
      'Save now': 'Зберегти зараз',
      'Save selected subtitles': 'Зберігати вибрані субтитри',
      'Save this selection': 'Збережіть цей вибір',
      'Saved and translated instantly, without an extra tap.':
          'Збережено та перекладено миттєво, без зайвого натискання.',
      'Saving to your library': 'Збереження у вашій бібліотеці',
      'Scan the QR code instead': 'Натомість відскануйте QR-код',
      'Scene context': 'Контекст сцени',
      'Search a nickname above to add someone. Words you both save show up here, and you can like them.':
          'Шукайте вище за псевдонімом, щоб додати когось. Збережені вами слова відображаються тут, і ви можете поставити їм лайк.',
      'Search your words': 'Шукайте свої слова',
      'Select text anywhere, then pick Subtitle Notes from the menu.':
          'Виділіть текст будь-де, а потім виберіть у меню «Subtitle Notes».',
      'Select text in any app, tap Share, then Subtitle Notes.':
          'Виділіть текст у будь-якій програмі, торкніть «Поділитися», а потім «Subtitle Notes».',
      'Selected subtitle': 'Вибраний субтитр',
      'Selected text': 'Виділений текст',
      'Show my words to friends': 'Покажіть мої слова друзям',
      'Show the meaning': 'Покажіть зміст',
      'Show the original line': 'Покажіть вихідний рядок',
      'Sign out': 'Вийти',
      'Sign out on this phone': 'Вийти на цьому телефоні',
      'Sign out on this phone?': 'Вийти на цьому телефоні?',
      'Sign-in cancelled.': 'Вхід скасовано.',
      'Sign-in failed: \$error': 'Помилка входу: \$error',
      'Signed in': 'Ви ввійшли',
      'Simple interface': 'Простий інтерфейс',
      'Start': 'старт',
      'Stay signed in': 'Залишайтеся в системі',
      'Subtitle Notes': 'Subtitle Notes',
      'Subtitle\nNotes': 'Subtitle\nNotes',
      'Subtitles in VLC and text in PDFs, through the Windows program.':
          'Субтитри у VLC та текст у PDF через програму Windows.',
      'Swipe a card right when a word feels familiar. It moves here and stops crowding your library.':
          'Проведіть пальцем по картці вправо, коли слово здасться вам знайомим. Він переміщується сюди й перестає переповнювати вашу бібліотеку.',
      'Switch to grid layout': 'Перейти до макета сітки',
      'Switch to list layout': 'Перейти до макета списку',
      'That is all of them': 'Це все',
      'The code expired. Ask for a new one.':
          'Термін дії коду минув. Попросіть новий.',
      'The computer and the browser are connected from You → Connected devices.':
          'Комп’ютер і браузер підключаються за допомогою Ви → Підключені пристрої.',
      'The computer and the browser can sign in with the same Google account themselves. Approving a code here is the other way in: scan or type the eight characters they show.':
          'Комп’ютер і веб-переглядач можуть самостійно входити за допомогою одного облікового запису Google. Схвалення коду тут відбувається навпаки: відскануйте або введіть вісім символів, які вони відображають.',
      'The extension makes web subtitles clickable and saves anything you highlight.':
          'Розширення робить веб-субтитри доступними для натискання та зберігає все, що ви виділяєте.',
      'The games are built from your own library. With \$_minimumPairs words there is enough to play.':
          'Ігри створені з вашої власної бібліотеки. З \$_minimumPairs слів є достатньо, щоб грати.',
      'The ones you missed are still in your library.':
          'Ті, які ви пропустили, все ще у вашій бібліотеці.',
      'The word is saved. Its examples need a connection.':
          'Слово збережено. Його приклади потребують зв’язку.',
      'This is how friends find you. Your e-mail is never shown to anyone.':
          'Так вас знаходять друзі. Ваша електронна пошта ніколи нікому не показується.',
      'This removes it from every device signed in to your account. To retire a word you already know, swipe right instead.':
          'Це видалить його з усіх пристроїв, на яких ви ввійшли у свій обліковий запис. Щоб видалити слово, яке ви вже знаєте, проведіть пальцем праворуч.',
      'Translate and save': 'Перекладіть і збережіть',
      'Try again': 'Спробуйте знову',
      'Try part of the word, its meaning, or the name of what you were watching.':
          'Спробуйте частину слова, його значення або назву того, що ви дивитеся.',
      'Turn over two cards and keep them if the word matches its meaning.':
          'Переверніть дві картки і залиште їх, якщо слово збігається зі значенням.',
      'Turn your latest saved word into a wallpaper. The image is drawn on the phone; nothing is uploaded.':
          'Перетворіть останнє збережене слово на шпалери. Зображення намальоване на телефоні; нічого не завантажено.',
      'Two minutes now beats reading the list again.':
          'Дві хвилини краще, ніж перечитати список знову.',
      'Type the code from your computer': 'Введіть код зі свого комп’ютера',
      'Type the code instead': 'Натомість введіть код',
      'Type this code on a device that is already signed in: Settings → Connected devices.':
          'Введіть цей код на пристрої, на якому вже виконано вхід: Налаштування → Підключені пристрої.',
      'Use latest word': 'Використовуйте останнє слово',
      'Useful expression': 'Корисний вислів',
      'Waiting for confirmation…': 'Очікування підтвердження…',
      'When you share text': 'Коли ви ділитеся текстом',
      'Where it comes from': 'Звідки походить',
      'Words come back a day after you save them, then less and less often as you get them right.':
          'Слова повертаються через день після того, як ви їх зберігаєте, а потім рідше й рідше, коли ви їх правильно розумієте.',
      'Words land here from anywhere you are signed in with the same Google account.':
          'Слова потрапляють сюди з будь-якого місця, де ви ввійшли в той самий обліковий запис Google.',
      'Words you select in VLC now land in this library.':
          'Слова, які ви вибираєте у VLC, тепер потрапляють у цю бібліотеку.',
      'Wrong translation?': 'Неправильний переклад?',
      'You': 'Профіль',
      'Your account, and anything saved under it, is erased from the server for good. This cannot be undone.':
          'Ваш обліковий запис і все, що в ньому збережено, назавжди видаляється з сервера. Це неможливо скасувати.',
      'Your feed is empty': 'Ваша стрічка порожня',
      'Your launcher cannot add it directly. Long-press the home screen, choose Widgets, then Subtitle Notes.':
          'Ваша програма запуску не може додати його безпосередньо. Натисніть і утримуйте головний екран, виберіть «Віджети», а потім «Subtitle Notes».',
      'Your library is safe in the cloud. Pull down or try again once you are back online.':
          'Ваша бібліотека безпечна в хмарі. Потягніть униз або повторіть спробу, коли знову будете в мережі.',
      'Your library starts empty': 'Ваша бібліотека спочатку пуста',
      'Your words stay in the cloud. Signing back in restores them.':
          'Твої слова залишаються в хмарі. Повторний вхід відновить їх.',
      'about to': 'приблизно до',
      'afraid to': 'боїться',
      'asking about': 'запитуючи про',
      'asking for': 'просять',
      'backing off': 'відступаючи',
      'busy with': 'зайнятий',
      'calling off': 'відкликати',
      'catching up': 'наздоганяючи',
      'certain about': 'певний про',
      'counting on': 'розраховуючи на',
      'dealing with': 'займаючись',
      'done with': 'зроблено з',
      'eager to': 'прагнучи',
      'ending up': 'закінчується',
      'figuring out': 'з\'ясувати',
      'finding out': 'з\'ясування',
      'fine with': 'добре з',
      'free to': 'безкоштовно',
      'giving in': 'поступаючись',
      'giving up': 'здаючись',
      'going on': 'відбувається',
      'happy with': 'задоволений',
      'hiding from': 'ховаючись від',
      'holding on': 'тримаючись',
      'holding up': 'тримаючись',
      'hoping for': 'сподіваючись на',
      'in library': 'в бібліотеці',
      'insisting on': 'наполягаючи на',
      'joining in': 'приєднуючись',
      'joking about': 'жартувати',
      'keeping from': 'зберігаючи від',
      'looking for': 'шукаєш',
      'making up': 'складаючи',
      'moving on': 'рухатися далі',
      'pointing out': 'вказуючи',
      'putting off': 'відкладаючи',
      'quick to': 'швидкий до',
      'ready for': 'готовий до',
      'ready to': 'готовий до',
      'running from': 'біжить від',
      'running out': 'закінчується',
      'showing off': 'показуватися',
      'showing up': 'з\'являючись',
      'sorry for': 'вибачте за',
      'sorting out': 'перебираючи',
      'stepping in': 'вступаючи',
      'stuck with': 'застряг з',
      'suffering from': 'страждає від',
      'sure to': 'обов\'язково',
      'taking in': 'приймати в',
      'taking off': 'зліт',
      'talking about': 'говорити про',
      'thinking about': 'думаючи про',
      'waiting for': 'в очікуванні',
      'willing to': 'готові',
      'working out': 'розробка',
      'worried about': 'турбується про',
      '}, your likes and your friends are erased from the server for good. This cannot be undone.':
          '}, ваші лайки та ваші друзі назавжди видаляються з сервера. Це неможливо скасувати.',
      '“\${card.learningLabel}” deleted': '«\${card.learningLabel}» видалено',
      '“\${card.learningLabel}” is back in your library':
          '“\${card.learningLabel}” знову у вашій бібліотеці',
      '“\${card.learningLabel}” marked as learned':
          '«\${card.learningLabel}» позначено як вивчений',
    },
  };
}

extension AppI18nContext on BuildContext {
  String t(String english) => AppI18n.text(this, english);
  String tf(String template, Map<String, Object> parts) =>
      AppI18n.filled(this, template, parts);
}
