/// The library in a browser: the same words, review and achievements the phone
/// shows, for people who never install the app - and for the extension, which
/// opens this page already signed in.

/// Kept short on purpose: every line here has to exist in fourteen languages,
/// so anything that can be said with two words is said with two words.
const SAY: Record<string, Record<string, string>> = {
  en: {
    title: 'Your library', words: 'Words', review: 'Practise', goals: 'Achievements',
    settings: 'Settings', search: 'Search your words', clear: 'Clear', all: 'All',
    active: 'Saved', learned: 'Learned', refresh: 'Refresh', signout: 'Sign out',
    pro: 'Pro', proLeft: '{n} left today', proOn: 'Pro', account: 'Account',
    proHead: 'Subtitle Notes Pro',
    proNote: 'A free account gets {n} readings a day. Past that a card is still made, '
      + 'from the dictionary rather than the model. Pro removes the ceiling and gives '
      + 'you the slow, careful model whenever you ask for it - or bring your own API '
      + 'key instead, which has no ceiling either.',
    proBuy: 'See Pro', proManage: 'Change or cancel', proOnNote: 'This account is Pro.',
    proThanks: 'Thank you - this account is Pro. The phone, the browser and the computer '
      + 'will know at their next request.',
    proCancelled: 'Nothing was charged.',
    empty: 'Nothing saved here yet',
    emptyNote: 'Highlight a subtitle in a player or any text on a page, and it appears here.',
    ready: 'ready to practise', reveal: 'Show meaning', again: 'Again', knew: 'I knew it',
    easy: 'Easy', nothingDue: 'Nothing to practise right now',
    nothingDueNote: 'Words come back on their own: tomorrow, in three days, in a week.',
    done: 'Done for now', context: 'The line it came from', full: 'Whole line',
    variants: 'Other meanings', examples: 'Examples', synonyms: 'Close to',
    literal: 'Literally', mine: 'My own wording', mineHint: 'Write the meaning you would use',
    save: 'Save', reread: 'Read the line again', archive: 'Move to learned',
    unarchive: 'Back to saved', remove: 'Delete', removeAsk: 'Delete this word?',
    saved: 'saved', sources: 'sources', learnedCount: 'learned',
    unlocked: 'unlocked', language: 'Language of the cards',
    languageNote: 'New cards are written in this language. What is already saved stays as it is.',
    exportAnki: 'Export for Anki', exportNote: 'A file with the word, its meaning and the line it came from.',
    deleteAccount: 'Delete account', working: 'One moment…',
    enter: 'Continue with Google',
    sync: 'Your saved words live here. Sign in with Google to see them.',
  },
  ru: {
    title: 'Ваша библиотека', words: 'Слова', review: 'Повторение', goals: 'Достижения',
    settings: 'Настройки', search: 'Поиск по словам', clear: 'Очистить', all: 'Все',
    active: 'Сохранённые', learned: 'Выученные', refresh: 'Обновить', signout: 'Выйти',
    pro: 'Pro', proLeft: 'осталось {n}', proOn: 'Pro', account: 'Аккаунт',
    proHead: 'Subtitle Notes Pro',
    proNote: 'Бесплатному аккаунту — {n} разборов в день. Дальше карточка всё равно '
      + 'делается, только словарём, а не моделью. Pro снимает потолок и даёт медленную, '
      + 'вдумчивую модель тогда, когда попросишь. Либо свой ключ — там потолка тоже нет.',
    proBuy: 'Посмотреть Pro', proManage: 'Изменить или отменить',
    proOnNote: 'Этот аккаунт — Pro.',
    proThanks: 'Спасибо — аккаунт теперь Pro. Телефон, браузер и компьютер узнают об этом '
      + 'при следующем запросе.',
    proCancelled: 'Ничего не списано.',
    empty: 'Здесь пока пусто',
    emptyNote: 'Выделите субтитр в плеере или любой текст на странице - слово появится тут.',
    ready: 'ждут повторения', reveal: 'Показать значение', again: 'Ещё раз', knew: 'Вспомнил',
    easy: 'Легко', nothingDue: 'Сейчас повторять нечего',
    nothingDueNote: 'Слова возвращаются сами: завтра, через три дня, через неделю.',
    done: 'На сегодня всё', context: 'Строка, из которой взято', full: 'Вся строка',
    variants: 'Другие значения', examples: 'Примеры', synonyms: 'Близко по смыслу',
    literal: 'Буквально', mine: 'Свой вариант', mineHint: 'Напишите, как перевели бы вы',
    save: 'Сохранить', reread: 'Перечитать строку', archive: 'В выученные',
    unarchive: 'Вернуть в сохранённые', remove: 'Удалить', removeAsk: 'Удалить это слово?',
    saved: 'сохранено', sources: 'источников', learnedCount: 'выучено',
    unlocked: 'открыто', language: 'Язык карточек',
    languageNote: 'На этом языке пишутся новые карточки. Сохранённое остаётся как есть.',
    exportAnki: 'Выгрузить для Anki', exportNote: 'Файл со словом, значением и репликой, из которой оно взято.',
    deleteAccount: 'Удалить аккаунт', working: 'Секунду…',
    enter: 'Войти через Google',
    sync: 'Здесь лежат сохранённые слова. Войдите через Google, чтобы их увидеть.',
  },
  et: {
    title: 'Sinu kogu', words: 'Sõnad', review: 'Kordamine', goals: 'Saavutused',
    settings: 'Seaded', search: 'Otsi oma sõnadest', clear: 'Tühjenda', all: 'Kõik',
    active: 'Salvestatud', learned: 'Selged', refresh: 'Värskenda', signout: 'Logi välja',
    empty: 'Siin pole veel midagi',
    emptyNote: 'Märgi subtiiter mängijas või mis tahes tekst lehel - sõna ilmub siia.',
    ready: 'ootab kordamist', reveal: 'Näita tähendust', again: 'Uuesti', knew: 'Teadsin',
    easy: 'Lihtne', nothingDue: 'Praegu pole midagi korrata',
    nothingDueNote: 'Sõnad tulevad ise tagasi: homme, kolme päeva, nädala pärast.',
    done: 'Praeguseks tehtud', context: 'Rida, kust see tuli', full: 'Kogu rida',
    variants: 'Teised tähendused', examples: 'Näited', synonyms: 'Lähedased',
    literal: 'Sõna-sõnalt', mine: 'Minu variant', mineHint: 'Kirjuta, kuidas sina ütleksid',
    save: 'Salvesta', reread: 'Loe rida uuesti', archive: 'Liiguta selgeks',
    unarchive: 'Tagasi salvestatuisse', remove: 'Kustuta', removeAsk: 'Kustutada see sõna?',
    saved: 'salvestatud', sources: 'allikat', learnedCount: 'selge',
    unlocked: 'avatud', language: 'Kaartide keel',
    languageNote: 'Uued kaardid kirjutatakse selles keeles. Juba salvestatu jääb samaks.',
    exportAnki: 'Ekspordi Ankisse', exportNote: 'Fail sõna, tähenduse ja lausega, kust see pärineb.',
    deleteAccount: 'Kustuta konto', working: 'Hetk…',
    enter: 'Jätka Google’iga',
    sync: 'Siin on sinu salvestatud sõnad. Logi Google\'iga sisse, et neid näha.',
  },
  de: {
    title: 'Deine Sammlung', words: 'Wörter', review: 'Üben', goals: 'Erfolge',
    settings: 'Einstellungen', search: 'In deinen Wörtern suchen', clear: 'Leeren', all: 'Alle',
    active: 'Gespeichert', learned: 'Gelernt', refresh: 'Aktualisieren', signout: 'Abmelden',
    empty: 'Hier ist noch nichts',
    emptyNote: 'Markiere einen Untertitel im Player oder Text auf einer Seite - das Wort erscheint hier.',
    ready: 'warten aufs Üben', reveal: 'Bedeutung zeigen', again: 'Nochmal', knew: 'Wusste ich',
    easy: 'Leicht', nothingDue: 'Gerade nichts zu üben',
    nothingDueNote: 'Wörter kommen von selbst zurück: morgen, in drei Tagen, in einer Woche.',
    done: 'Für jetzt erledigt', context: 'Die Zeile dazu', full: 'Ganze Zeile',
    variants: 'Andere Bedeutungen', examples: 'Beispiele', synonyms: 'Ähnlich',
    literal: 'Wörtlich', mine: 'Meine Fassung', mineHint: 'Schreib, wie du es sagen würdest',
    save: 'Speichern', reread: 'Zeile neu lesen', archive: 'Zu gelernt',
    unarchive: 'Zurück zu gespeichert', remove: 'Löschen', removeAsk: 'Dieses Wort löschen?',
    saved: 'gespeichert', sources: 'Quellen', learnedCount: 'gelernt',
    unlocked: 'freigeschaltet', language: 'Sprache der Karten',
    languageNote: 'Neue Karten entstehen in dieser Sprache. Gespeichertes bleibt, wie es ist.',
    exportAnki: 'Für Anki exportieren', exportNote: 'Eine Datei mit Wort, Bedeutung und der Zeile, aus der es stammt.',
    deleteAccount: 'Konto löschen', working: 'Einen Moment…',
    enter: 'Mit Google fortfahren',
    sync: 'Hier liegen Ihre gespeicherten Wörter. Melden Sie sich mit Google an, um sie zu sehen.',
  },
  fr: {
    title: 'Votre bibliothèque', words: 'Mots', review: 'Réviser', goals: 'Réussites',
    settings: 'Réglages', search: 'Chercher dans vos mots', clear: 'Effacer', all: 'Tous',
    active: 'Enregistrés', learned: 'Appris', refresh: 'Actualiser', signout: 'Se déconnecter',
    empty: 'Rien d’enregistré ici',
    emptyNote: 'Sélectionnez un sous-titre ou du texte sur une page : le mot apparaît ici.',
    ready: 'à réviser', reveal: 'Voir le sens', again: 'Encore', knew: 'Je savais',
    easy: 'Facile', nothingDue: 'Rien à réviser pour l’instant',
    nothingDueNote: 'Les mots reviennent seuls : demain, dans trois jours, dans une semaine.',
    done: 'Terminé pour l’instant', context: 'La réplique d’origine', full: 'Réplique entière',
    variants: 'Autres sens', examples: 'Exemples', synonyms: 'Proche de',
    literal: 'Littéralement', mine: 'Ma version', mineHint: 'Écrivez le sens que vous emploieriez',
    save: 'Enregistrer', reread: 'Relire la réplique', archive: 'Vers appris',
    unarchive: 'Remettre en enregistrés', remove: 'Supprimer', removeAsk: 'Supprimer ce mot ?',
    saved: 'enregistrés', sources: 'sources', learnedCount: 'appris',
    unlocked: 'débloqués', language: 'Langue des fiches',
    languageNote: 'Les nouvelles fiches seront dans cette langue. L’existant ne change pas.',
    exportAnki: 'Exporter vers Anki', exportNote: 'Un fichier avec le mot, le sens et la réplique d’où il vient.',
    deleteAccount: 'Supprimer le compte', working: 'Un instant…',
    enter: 'Continuer avec Google',
    sync: 'Vos mots gardés sont ici. Connectez-vous avec Google pour les voir.',
  },
  es: {
    title: 'Tu biblioteca', words: 'Palabras', review: 'Repasar', goals: 'Logros',
    settings: 'Ajustes', search: 'Buscar en tus palabras', clear: 'Limpiar', all: 'Todas',
    active: 'Guardadas', learned: 'Aprendidas', refresh: 'Actualizar', signout: 'Cerrar sesión',
    empty: 'Aquí todavía no hay nada',
    emptyNote: 'Selecciona un subtítulo o cualquier texto de una página y la palabra aparecerá aquí.',
    ready: 'para repasar', reveal: 'Ver significado', again: 'Otra vez', knew: 'Lo sabía',
    easy: 'Fácil', nothingDue: 'Ahora no hay nada que repasar',
    nothingDueNote: 'Las palabras vuelven solas: mañana, en tres días, en una semana.',
    done: 'Por ahora, hecho', context: 'La línea de donde viene', full: 'Línea completa',
    variants: 'Otros significados', examples: 'Ejemplos', synonyms: 'Parecido a',
    literal: 'Literalmente', mine: 'Mi versión', mineHint: 'Escribe el significado que usarías',
    save: 'Guardar', reread: 'Releer la línea', archive: 'A aprendidas',
    unarchive: 'Volver a guardadas', remove: 'Eliminar', removeAsk: '¿Eliminar esta palabra?',
    saved: 'guardadas', sources: 'fuentes', learnedCount: 'aprendidas',
    unlocked: 'desbloqueados', language: 'Idioma de las tarjetas',
    languageNote: 'Las tarjetas nuevas se escriben en este idioma. Lo guardado no cambia.',
    exportAnki: 'Exportar a Anki', exportNote: 'Un archivo con la palabra, su significado y la línea de origen.',
    deleteAccount: 'Eliminar cuenta', working: 'Un momento…',
    enter: 'Continuar con Google',
    sync: 'Aquí están tus palabras guardadas. Inicia sesión con Google para verlas.',
  },
  it: {
    title: 'La tua raccolta', words: 'Parole', review: 'Ripasso', goals: 'Traguardi',
    settings: 'Impostazioni', search: 'Cerca fra le tue parole', clear: 'Pulisci', all: 'Tutte',
    active: 'Salvate', learned: 'Imparate', refresh: 'Aggiorna', signout: 'Esci',
    empty: 'Qui non c’è ancora niente',
    emptyNote: 'Seleziona un sottotitolo o del testo su una pagina: la parola compare qui.',
    ready: 'da ripassare', reveal: 'Mostra il significato', again: 'Ancora', knew: 'La sapevo',
    easy: 'Facile', nothingDue: 'Per ora non c’è nulla da ripassare',
    nothingDueNote: 'Le parole tornano da sole: domani, fra tre giorni, fra una settimana.',
    done: 'Per ora è tutto', context: 'La battuta da cui viene', full: 'Battuta intera',
    variants: 'Altri significati', examples: 'Esempi', synonyms: 'Vicino a',
    literal: 'Alla lettera', mine: 'La mia versione', mineHint: 'Scrivi il significato che useresti',
    save: 'Salva', reread: 'Rileggi la battuta', archive: 'Fra le imparate',
    unarchive: 'Torna fra le salvate', remove: 'Elimina', removeAsk: 'Eliminare questa parola?',
    saved: 'salvate', sources: 'fonti', learnedCount: 'imparate',
    unlocked: 'sbloccati', language: 'Lingua delle schede',
    languageNote: 'Le schede nuove saranno in questa lingua. Quelle salvate restano com’erano.',
    exportAnki: 'Esporta per Anki', exportNote: 'Un file con la parola, il significato e la battuta di origine.',
    deleteAccount: 'Elimina account', working: 'Un attimo…',
    enter: 'Continua con Google',
    sync: 'Qui ci sono le parole che hai salvato. Accedi con Google per vederle.',
  },
  pt: {
    title: 'A sua biblioteca', words: 'Palavras', review: 'Rever', goals: 'Conquistas',
    settings: 'Definições', search: 'Procurar nas suas palavras', clear: 'Limpar', all: 'Todas',
    active: 'Guardadas', learned: 'Aprendidas', refresh: 'Atualizar', signout: 'Sair',
    empty: 'Ainda não há nada aqui',
    emptyNote: 'Selecione uma legenda ou texto numa página e a palavra aparece aqui.',
    ready: 'para rever', reveal: 'Mostrar significado', again: 'Outra vez', knew: 'Eu sabia',
    easy: 'Fácil', nothingDue: 'Nada para rever agora',
    nothingDueNote: 'As palavras voltam sozinhas: amanhã, daqui a três dias, daqui a uma semana.',
    done: 'Por agora, feito', context: 'A fala de onde veio', full: 'Fala inteira',
    variants: 'Outros significados', examples: 'Exemplos', synonyms: 'Perto de',
    literal: 'Literalmente', mine: 'A minha versão', mineHint: 'Escreva o significado que usaria',
    save: 'Guardar', reread: 'Reler a fala', archive: 'Para aprendidas',
    unarchive: 'Voltar a guardadas', remove: 'Apagar', removeAsk: 'Apagar esta palavra?',
    saved: 'guardadas', sources: 'fontes', learnedCount: 'aprendidas',
    unlocked: 'desbloqueadas', language: 'Idioma dos cartões',
    languageNote: 'Os cartões novos ficam neste idioma. O que já está guardado mantém-se.',
    exportAnki: 'Exportar para Anki', exportNote: 'Um ficheiro com a palavra, o significado e a fala de origem.',
    deleteAccount: 'Apagar conta', working: 'Um momento…',
    enter: 'Continuar com Google',
    sync: 'As palavras que guardou estão aqui. Entre com o Google para as ver.',
  },
  pl: {
    title: 'Twoja biblioteka', words: 'Słowa', review: 'Powtórka', goals: 'Osiągnięcia',
    settings: 'Ustawienia', search: 'Szukaj w swoich słowach', clear: 'Wyczyść', all: 'Wszystkie',
    active: 'Zapisane', learned: 'Opanowane', refresh: 'Odśwież', signout: 'Wyloguj',
    empty: 'Jeszcze nic tu nie ma',
    emptyNote: 'Zaznacz napis w odtwarzaczu albo tekst na stronie - słowo pojawi się tutaj.',
    ready: 'czeka na powtórkę', reveal: 'Pokaż znaczenie', again: 'Jeszcze raz', knew: 'Wiedziałem',
    easy: 'Łatwe', nothingDue: 'Teraz nie ma czego powtarzać',
    nothingDueNote: 'Słowa wracają same: jutro, za trzy dni, za tydzień.',
    done: 'Na teraz gotowe', context: 'Kwestia, z której pochodzi', full: 'Cała kwestia',
    variants: 'Inne znaczenia', examples: 'Przykłady', synonyms: 'Blisko',
    literal: 'Dosłownie', mine: 'Moja wersja', mineHint: 'Napisz znaczenie, którego byś użył',
    save: 'Zapisz', reread: 'Przeczytaj kwestię jeszcze raz', archive: 'Do opanowanych',
    unarchive: 'Z powrotem do zapisanych', remove: 'Usuń', removeAsk: 'Usunąć to słowo?',
    saved: 'zapisanych', sources: 'źródeł', learnedCount: 'opanowanych',
    unlocked: 'odblokowanych', language: 'Język fiszek',
    languageNote: 'Nowe fiszki powstają w tym języku. Zapisane zostają bez zmian.',
    exportAnki: 'Eksport do Anki', exportNote: 'Plik ze słowem, znaczeniem i kwestią, z której pochodzi.',
    deleteAccount: 'Usuń konto', working: 'Chwileczkę…',
    enter: 'Kontynuuj z Google',
    sync: 'Tu są twoje zapisane słowa. Zaloguj się przez Google, żeby je zobaczyć.',
  },
  uk: {
    title: 'Ваша бібліотека', words: 'Слова', review: 'Повторення', goals: 'Досягнення',
    settings: 'Налаштування', search: 'Пошук за словами', clear: 'Очистити', all: 'Усі',
    active: 'Збережені', learned: 'Вивчені', refresh: 'Оновити', signout: 'Вийти',
    empty: 'Тут поки порожньо',
    emptyNote: 'Виділіть субтитр у плеєрі або будь-який текст на сторінці - слово з’явиться тут.',
    ready: 'чекають повторення', reveal: 'Показати значення', again: 'Ще раз', knew: 'Згадав',
    easy: 'Легко', nothingDue: 'Зараз повторювати нічого',
    nothingDueNote: 'Слова повертаються самі: завтра, за три дні, за тиждень.',
    done: 'На сьогодні все', context: 'Рядок, звідки взято', full: 'Весь рядок',
    variants: 'Інші значення', examples: 'Приклади', synonyms: 'Близьке за змістом',
    literal: 'Буквально', mine: 'Свій варіант', mineHint: 'Напишіть, як переклали б ви',
    save: 'Зберегти', reread: 'Перечитати рядок', archive: 'До вивчених',
    unarchive: 'Повернути до збережених', remove: 'Видалити', removeAsk: 'Видалити це слово?',
    saved: 'збережено', sources: 'джерел', learnedCount: 'вивчено',
    unlocked: 'відкрито', language: 'Мова карток',
    languageNote: 'Цією мовою пишуться нові картки. Збережене лишається як є.',
    exportAnki: 'Вивантажити для Anki', exportNote: 'Файл зі словом, значенням і реплікою, з якої воно взяте.',
    deleteAccount: 'Видалити акаунт', working: 'Секунду…',
    enter: 'Увійти через Google',
    sync: 'Тут лежать збережені слова. Увійдіть через Google, щоб їх побачити.',
  },
  nl: {
    title: 'Jouw bibliotheek', words: 'Woorden', review: 'Oefenen', goals: 'Prestaties',
    settings: 'Instellingen', search: 'Zoek in je woorden', clear: 'Wissen', all: 'Alle',
    active: 'Bewaard', learned: 'Geleerd', refresh: 'Vernieuwen', signout: 'Afmelden',
    empty: 'Hier staat nog niets',
    emptyNote: 'Selecteer een ondertitel of tekst op een pagina en het woord verschijnt hier.',
    ready: 'klaar om te oefenen', reveal: 'Toon betekenis', again: 'Opnieuw', knew: 'Wist ik',
    easy: 'Makkelijk', nothingDue: 'Nu niets te oefenen',
    nothingDueNote: 'Woorden komen vanzelf terug: morgen, over drie dagen, over een week.',
    done: 'Voor nu klaar', context: 'De zin waar het uit komt', full: 'Hele zin',
    variants: 'Andere betekenissen', examples: 'Voorbeelden', synonyms: 'Dicht bij',
    literal: 'Letterlijk', mine: 'Mijn eigen woorden', mineHint: 'Schrijf de betekenis die jij zou gebruiken',
    save: 'Bewaren', reread: 'Zin opnieuw lezen', archive: 'Naar geleerd',
    unarchive: 'Terug naar bewaard', remove: 'Verwijderen', removeAsk: 'Dit woord verwijderen?',
    saved: 'bewaard', sources: 'bronnen', learnedCount: 'geleerd',
    unlocked: 'vrijgespeeld', language: 'Taal van de kaarten',
    languageNote: 'Nieuwe kaarten komen in deze taal. Wat er staat blijft zoals het is.',
    exportAnki: 'Exporteren naar Anki', exportNote: 'Een bestand met het woord, de betekenis en de zin waar het uit komt.',
    deleteAccount: 'Account verwijderen', working: 'Momentje…',
    enter: 'Doorgaan met Google',
    sync: 'Hier staan je bewaarde woorden. Log in met Google om ze te zien.',
  },
  sv: {
    title: 'Ditt bibliotek', words: 'Ord', review: 'Öva', goals: 'Utmärkelser',
    settings: 'Inställningar', search: 'Sök bland dina ord', clear: 'Rensa', all: 'Alla',
    active: 'Sparade', learned: 'Inlärda', refresh: 'Uppdatera', signout: 'Logga ut',
    empty: 'Här finns inget än',
    emptyNote: 'Markera en undertext eller text på en sida - ordet dyker upp här.',
    ready: 'väntar på repetition', reveal: 'Visa betydelse', again: 'Igen', knew: 'Jag kunde det',
    easy: 'Lätt', nothingDue: 'Inget att repetera just nu',
    nothingDueNote: 'Orden kommer tillbaka av sig själva: i morgon, om tre dagar, om en vecka.',
    done: 'Klart för nu', context: 'Repliken det kom ur', full: 'Hela repliken',
    variants: 'Andra betydelser', examples: 'Exempel', synonyms: 'Nära',
    literal: 'Ordagrant', mine: 'Min egen version', mineHint: 'Skriv betydelsen du skulle använda',
    save: 'Spara', reread: 'Läs repliken igen', archive: 'Till inlärda',
    unarchive: 'Tillbaka till sparade', remove: 'Radera', removeAsk: 'Radera det här ordet?',
    saved: 'sparade', sources: 'källor', learnedCount: 'inlärda',
    unlocked: 'upplåsta', language: 'Kortens språk',
    languageNote: 'Nya kort skrivs på det här språket. Det som redan är sparat ändras inte.',
    exportAnki: 'Exportera till Anki', exportNote: 'En fil med ordet, betydelsen och repliken det kom ur.',
    deleteAccount: 'Radera konto', working: 'Ett ögonblick…',
    enter: 'Fortsätt med Google',
    sync: 'Här ligger dina sparade ord. Logga in med Google för att se dem.',
  },
  fi: {
    title: 'Oma kirjasto', words: 'Sanat', review: 'Kertaus', goals: 'Saavutukset',
    settings: 'Asetukset', search: 'Hae omista sanoista', clear: 'Tyhjennä', all: 'Kaikki',
    active: 'Tallennetut', learned: 'Opitut', refresh: 'Päivitä', signout: 'Kirjaudu ulos',
    empty: 'Täällä ei ole vielä mitään',
    emptyNote: 'Maalaa tekstitys soittimessa tai mikä tahansa teksti sivulla - sana ilmestyy tänne.',
    ready: 'odottaa kertausta', reveal: 'Näytä merkitys', again: 'Uudelleen', knew: 'Muistin',
    easy: 'Helppo', nothingDue: 'Juuri nyt ei ole kerrattavaa',
    nothingDueNote: 'Sanat palaavat itsestään: huomenna, kolmen päivän päästä, viikon päästä.',
    done: 'Tältä erää valmis', context: 'Repliikki, josta se on', full: 'Koko repliikki',
    variants: 'Muut merkitykset', examples: 'Esimerkit', synonyms: 'Lähellä',
    literal: 'Kirjaimellisesti', mine: 'Oma versio', mineHint: 'Kirjoita merkitys, jota itse käyttäisit',
    save: 'Tallenna', reread: 'Lue repliikki uudelleen', archive: 'Opittuihin',
    unarchive: 'Takaisin tallennettuihin', remove: 'Poista', removeAsk: 'Poistetaanko tämä sana?',
    saved: 'tallennettu', sources: 'lähdettä', learnedCount: 'opittu',
    unlocked: 'avattu', language: 'Korttien kieli',
    languageNote: 'Uudet kortit kirjoitetaan tällä kielellä. Tallennettu pysyy ennallaan.',
    exportAnki: 'Vie Ankiin', exportNote: 'Tiedosto, jossa on sana, merkitys ja repliikki.',
    deleteAccount: 'Poista tili', working: 'Hetki…',
    enter: 'Jatka Google-tilillä',
    sync: 'Tallentamasi sanat ovat täällä. Kirjaudu Googlella, niin näet ne.',
  },
  tr: {
    title: 'Kitaplığınız', words: 'Kelimeler', review: 'Tekrar', goals: 'Başarımlar',
    settings: 'Ayarlar', search: 'Kelimelerinizde arayın', clear: 'Temizle', all: 'Tümü',
    active: 'Kayıtlı', learned: 'Öğrenildi', refresh: 'Yenile', signout: 'Çıkış',
    empty: 'Burada henüz bir şey yok',
    emptyNote: 'Oynatıcıda bir altyazıyı ya da sayfadaki metni seçin - kelime burada belirir.',
    ready: 'tekrar bekliyor', reveal: 'Anlamı göster', again: 'Tekrar', knew: 'Biliyordum',
    easy: 'Kolay', nothingDue: 'Şu an tekrar edilecek bir şey yok',
    nothingDueNote: 'Kelimeler kendiliğinden döner: yarın, üç gün sonra, bir hafta sonra.',
    done: 'Şimdilik bu kadar', context: 'Geldiği replik', full: 'Repliğin tamamı',
    variants: 'Diğer anlamlar', examples: 'Örnekler', synonyms: 'Yakın anlam',
    literal: 'Kelimesi kelimesine', mine: 'Kendi karşılığım', mineHint: 'Sizin kullanacağınız anlamı yazın',
    save: 'Kaydet', reread: 'Repliği yeniden oku', archive: 'Öğrenilenlere',
    unarchive: 'Kayıtlılara geri al', remove: 'Sil', removeAsk: 'Bu kelime silinsin mi?',
    saved: 'kayıtlı', sources: 'kaynak', learnedCount: 'öğrenildi',
    unlocked: 'açıldı', language: 'Kart dili',
    languageNote: 'Yeni kartlar bu dilde yazılır. Kayıtlı olanlar olduğu gibi kalır.',
    exportAnki: 'Anki için dışa aktar', exportNote: 'Kelimeyi, anlamını ve geldiği repliği içeren bir dosya.',
    deleteAccount: 'Hesabı sil', working: 'Bir saniye…',
    enter: 'Google ile devam et',
    sync: 'Kaydettiğin kelimeler burada. Görmek için Google ile giriş yap.',
  },
};

const GOAL_NAMES: Record<string, [string, string][]> = {
  en: [["Collector", "Words saved: {n}"], ["Channel surfer", "Different series: {n}"], ["Wide net", "Different videos: {n}"], ["Deep dive", "Episodes of one series: {n}"], ["Phrasebook", "Expressions, not single words: {n}"], ["Retired", "Words moved to learned: {n}"]],
  ru: [["Собиратель", "Сохранено слов: {n}"], ["Переключатель", "Разных сериалов: {n}"], ["Широкий невод", "Разных видео: {n}"], ["Погружение", "Серий одного сериала: {n}"], ["Разговорник", "Выражений, а не отдельных слов: {n}"], ["На покой", "Слов в выученных: {n}"]],
  et: [["Koguja", "Salvestatud sõnu: {n}"], ["Kanalivahetaja", "Eri sarju: {n}"], ["Lai võrk", "Eri videoid: {n}"], ["Sukeldumine", "Ühe sarja osi: {n}"], ["Väljendite raamat", "Väljendeid, mitte üksiksõnu: {n}"], ["Puhkusele", "Selgeks saanud sõnu: {n}"]],
  de: [["Sammler", "Gespeicherte Wörter: {n}"], ["Zapper", "Verschiedene Serien: {n}"], ["Weites Netz", "Verschiedene Videos: {n}"], ["Tieftauchen", "Folgen einer Serie: {n}"], ["Redewendungen", "Ausdrücke statt Einzelwörter: {n}"], ["In Rente", "Wörter in Gelernt: {n}"]],
  fr: [["Collectionneur", "Mots enregistrés : {n}"], ["Zappeur", "Séries différentes : {n}"], ["Grand filet", "Vidéos différentes : {n}"], ["Plongée", "Épisodes d’une série : {n}"], ["Recueil", "Expressions, pas des mots isolés : {n}"], ["À la retraite", "Mots passés en appris : {n}"]],
  es: [["Coleccionista", "Palabras guardadas: {n}"], ["Zapeador", "Series distintas: {n}"], ["Red amplia", "Vídeos distintos: {n}"], ["Inmersión", "Episodios de una serie: {n}"], ["Frasario", "Expresiones, no palabras sueltas: {n}"], ["Jubiladas", "Palabras aprendidas: {n}"]],
  it: [["Collezionista", "Parole salvate: {n}"], ["Zapping", "Serie diverse: {n}"], ["Rete larga", "Video diversi: {n}"], ["Immersione", "Episodi di una serie: {n}"], ["Frasario", "Espressioni, non parole singole: {n}"], ["In pensione", "Parole imparate: {n}"]],
  pt: [["Colecionador", "Palavras guardadas: {n}"], ["Zapping", "Séries diferentes: {n}"], ["Rede larga", "Vídeos diferentes: {n}"], ["Mergulho", "Episódios de uma série: {n}"], ["Livro de frases", "Expressões, não palavras soltas: {n}"], ["Reformadas", "Palavras aprendidas: {n}"]],
  pl: [["Zbieracz", "Zapisane słowa: {n}"], ["Pilot", "Różne seriale: {n}"], ["Szeroka sieć", "Różne filmy: {n}"], ["Zanurzenie", "Odcinki jednego serialu: {n}"], ["Rozmówki", "Wyrażenia, nie pojedyncze słowa: {n}"], ["Na emeryturze", "Słowa opanowane: {n}"]],
  uk: [["Збирач", "Збережено слів: {n}"], ["Перемикач", "Різних серіалів: {n}"], ["Широкий невід", "Різних відео: {n}"], ["Занурення", "Серій одного серіалу: {n}"], ["Розмовник", "Висловів, а не окремих слів: {n}"], ["На спочинок", "Слів у вивчених: {n}"]],
  nl: [["Verzamelaar", "Bewaarde woorden: {n}"], ["Zapper", "Verschillende series: {n}"], ["Wijd net", "Verschillende video’s: {n}"], ["Diepe duik", "Afleveringen van één serie: {n}"], ["Uitdrukkingen", "Uitdrukkingen, geen losse woorden: {n}"], ["Met pensioen", "Woorden bij geleerd: {n}"]],
  sv: [["Samlare", "Sparade ord: {n}"], ["Zappare", "Olika serier: {n}"], ["Vitt nät", "Olika videor: {n}"], ["Djupdykning", "Avsnitt av en serie: {n}"], ["Parlör", "Uttryck, inte enstaka ord: {n}"], ["Pensionerade", "Ord bland inlärda: {n}"]],
  fi: [["Kerääjä", "Tallennettuja sanoja: {n}"], ["Kanavasurffaaja", "Eri sarjoja: {n}"], ["Laaja verkko", "Eri videoita: {n}"], ["Sukellus", "Yhden sarjan jaksoja: {n}"], ["Sanontakirja", "Sanontoja, ei yksittäisiä sanoja: {n}"], ["Eläkkeelle", "Opittuja sanoja: {n}"]],
  tr: [["Koleksiyoncu", "Kaydedilen kelime: {n}"], ["Kanal gezgini", "Farklı dizi: {n}"], ["Geniş ağ", "Farklı video: {n}"], ["Derin dalış", "Bir dizinin bölümü: {n}"], ["Deyimler", "Tek kelime değil ifade: {n}"], ["Emekli", "Öğrenilen kelime: {n}"]],
};

export const libraryLanguage = (value: string) => {
  const code = String(value || '').slice(0, 2).toLowerCase();
  return SAY[code] ? code : 'en';
};

export const libraryPage = (lang: string, clientId: string) => {
  const code = libraryLanguage(lang);
  return `<!doctype html>
<html lang="${code}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%231e7a4c'/%3E%3Crect x='7' y='11' width='18' height='3.4' rx='1.7' fill='%23faf8f4'/%3E%3Crect x='7' y='18' width='9' height='3.4' rx='1.7' fill='%23faf8f4'/%3E%3C/svg%3E">
<title>Subtitle Notes</title>
<script src="https://accounts.google.com/gsi/client" async></script>
<style>
  :root {
    --paper:#faf8f4; --ink:#14201c; --soft:#6b7a74; --hair:#e2ddd3;
    --accent:#1e7a4c; --wash:#e7f2ea; --red:#b4463c; --card:#ffffff;
    --lift:0 10px 26px rgb(20 50 35/.10);
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --paper:#151b19; --ink:#eaf1ed; --soft:#93a49c; --hair:#2a3733;
      --accent:#64c795; --wash:#1d2a25; --red:#f08078; --card:#1a2320;
      --lift:0 10px 26px rgb(0 0 0/.35);
    }
  }
  * { box-sizing:border-box }
  /* A short view has no scrollbar and a long one does, so switching between
     them moved everything sideways by the width of the bar. Reserving the
     gutter always costs fifteen pixels and buys a page that does not jump. */
  html { scrollbar-gutter: stable; }
  body { margin:0; min-height:100dvh; background:var(--paper); color:var(--ink);
         font:15px/1.45 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif; }
  /* Every band on the page starts here. The main column is a centred 1120 box
     with 20 of its own padding, so the header and the tab row have to add that
     20 to the centring maths or they sit proud of the content by that much.
     No backticks in here: this stylesheet lives inside a template string. */
  :root { --gutter: max(20px, calc((100vw - 1120px) / 2 + 20px)) }
  [hidden] { display:none!important }

  header { position:sticky; top:0; z-index:3; display:flex; align-items:center; gap:18px;
           padding:12px var(--gutter); border-bottom:1px solid var(--hair);
           background:color-mix(in srgb,var(--paper) 92%,transparent); backdrop-filter:blur(12px) }
  .mark { display:grid; place-items:center; width:34px; height:34px; border-radius:10px;
          background:var(--accent); color:#fff; font-size:17px }
  h1 { margin:0; font-size:18px; letter-spacing:-.02em }
  .count { color:var(--soft); font-size:12.5px; font-weight:650 }
  .spacer { flex:1 }

  nav { display:flex; padding:12px var(--gutter) 14px; background:var(--paper);
        position:sticky; top:59px; z-index:2 }
  /* A segmented control, which is what this is: one rail, one pill behind the
     current view. Familiar on purpose - the tool should disappear into the
     task, and a person should not have to learn a navigation invented here. */
  #tabs { display:inline-flex; gap:2px; padding:3px; border-radius:11px;
          background:var(--wash); border:1px solid var(--hair) }
  nav button { position:relative; display:inline-flex; align-items:center; gap:7px;
               height:32px; padding:0 13px; border:0; border-radius:8px;
               background:transparent; color:var(--soft); font-weight:600; font-size:13.5px;
               letter-spacing:-.006em; cursor:pointer; white-space:nowrap;
               transition:color .18s ease, background .18s ease }
  nav button:hover { color:var(--ink); background:color-mix(in srgb,var(--card) 65%,transparent) }
  nav button:focus-visible { outline:2px solid var(--accent); outline-offset:2px }
  nav button.on { color:var(--ink); background:var(--card);
                  box-shadow:0 1px 1px rgba(16,32,28,.05), 0 1px 6px -3px rgba(16,32,28,.18) }
  /* The number of cards waiting is a count, not part of the name of the tab. */
  nav button .n { display:inline-grid; place-items:center; min-width:18px; height:18px;
                  padding:0 5px; border-radius:9px; font-size:11.5px; font-weight:700;
                  background:color-mix(in srgb,var(--accent) 15%,transparent); color:var(--accent) }
  nav button.on .n { background:var(--accent); color:#fff }
  @media (prefers-reduced-motion: reduce) { nav button { transition:none } }

  button, input, select { font:inherit }
  .go { display:inline-block; border:0; border-radius:10px; padding:10px 14px; color:#fff;
        background:var(--accent); text-decoration:none; font-weight:700; cursor:pointer;
        font:inherit; font-weight:700;
        transition:transform .12s, filter .16s, box-shadow .16s }
  .go:hover { filter:brightness(1.07); box-shadow:var(--lift) }
  .go:active { transform:translateY(1px) scale(.985) }
  /* Small, green and in the corner: the one place in this page that is
     allowed to sell anything. On a paid account it stops selling and just
     says what the account is. */
  .pro { display:inline-flex; align-items:center; gap:6px; text-decoration:none;
    border-radius:999px; padding:7px 13px; font-size:.85rem; font-weight:650;
    letter-spacing:-.01em; color:#fff; background:var(--accent);
    border:1px solid transparent; white-space:nowrap }
  .pro:hover { filter:brightness(1.06) }
  .pro[data-paid="1"] { background:transparent; color:var(--accent);
    border-color:var(--accent); font-weight:600 }
  .pro .left { opacity:.82; font-weight:500 }
  /* Says one thing, at the top, and then goes away. It is not a dialog: it
     never takes the pointer, never blocks the page, and closes itself. */
  .toast {
    position:fixed; left:50%; top:16px; z-index:60; transform:translateX(-50%) translateY(-14px);
    display:flex; align-items:flex-start; gap:12px; max-width:min(34rem, calc(100vw - 2rem));
    padding:13px 14px 13px 16px; border-radius:14px;
    background:var(--card); color:var(--ink);
    border:1px solid var(--accent);
    box-shadow:0 18px 40px -24px rgba(0,0,0,.55), 0 0 0 4px var(--wash);
    font-size:.95rem; line-height:1.45; opacity:0;
    transition:opacity .28s ease, transform .28s cubic-bezier(.16,1,.3,1);
  }
  .toast[data-on="1"] { opacity:1; transform:translateX(-50%) translateY(0) }
  .toast-x {
    border:0; background:transparent; cursor:pointer; color:var(--soft);
    font-size:1.25rem; line-height:1; padding:0 2px; margin-top:-1px;
    transition:color .15s ease, transform .15s ease;
  }
  .toast-x:hover { color:var(--ink) }
  .toast-x:active { transform:scale(.9) }
  @media (prefers-reduced-motion: reduce) {
    .toast { transition:none; transform:translateX(-50%) }
    .toast[data-on="1"] { transform:translateX(-50%) }
  }
  /* An icon, not a word: the settings live behind the same shape everywhere
     else, and the row across the top is calmer for having one fewer label. */
  .icon {
    display:grid; place-items:center; width:36px; height:36px; flex:0 0 auto;
    border:0; border-radius:10px; background:transparent; color:var(--soft); cursor:pointer;
    transition:color .16s ease, background .16s ease, transform .16s ease;
  }
  .icon:hover { color:var(--ink); background:var(--wash) }
  .icon:active { transform:translateY(1px) scale(.96) }
  .icon[data-on="1"] { color:var(--accent); background:var(--wash) }
  .icon svg { display:block }
  /* Paid accounts get a mark beside the count, not a button in the corner:
     there is nothing left to sell them, so nothing should look for sale. */
  .badge {
    display:inline-flex; align-items:center; gap:5px; margin-left:8px;
    color:var(--accent); font-weight:650;
  }
  .badge::before {
    content:""; width:6px; height:6px; border-radius:50%; background:var(--accent);
  }
  .ghost { border:0; border-radius:10px; padding:9px 12px; color:var(--soft); background:transparent;
           font-weight:700; cursor:pointer; transition:background .16s,color .16s,transform .12s }
  .ghost:hover { color:var(--ink); background:var(--wash) }
  .ghost:active { transform:translateY(1px) scale(.985) }
  .danger { color:var(--red) }

  /* Every view is at least this tall, so the page does not shrink under
     the pointer when a short one is chosen. */
  main { width:min(1120px,100%); margin:0 auto; padding:24px 20px 56px; min-height:72dvh }
  /* The search sits in the bar, takes the space that was empty, and holds a
     hint of the key that focuses it - the shortcut is discoverable rather than
     documented. It grows on focus, which is the only movement in this bar. */
  .find { flex:1 1 auto; max-width:440px; margin:0 auto; display:flex; align-items:center; gap:9px;
          height:38px; padding:0 12px; border:1px solid var(--hair); border-radius:11px;
          background:var(--card); color:var(--soft);
          transition:border-color .18s ease, box-shadow .18s ease, max-width .22s cubic-bezier(.2,.7,.3,1) }
  .find:focus-within { max-width:560px; border-color:var(--accent);
                       box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 16%,transparent) }
  .find svg { flex:0 0 auto }
  .find input { flex:1; min-width:0; border:0; outline:0; background:transparent; color:var(--ink);
                font-size:14px }
  .find input::placeholder { color:var(--soft) }
  .find kbd { flex:0 0 auto; display:grid; place-items:center; width:19px; height:19px;
              border:1px solid var(--hair); border-radius:5px; background:var(--wash);
              color:var(--soft); font:600 11px/1 ui-monospace,SFMono-Regular,Menlo,monospace }
  .find:focus-within kbd { opacity:0 }
  @media (max-width: 720px) { .find { display:none } }
  @media (prefers-reduced-motion: reduce) { .find { transition:border-color .18s ease } }

  .toolbar { display:flex; flex-wrap:wrap; gap:10px; align-items:center; margin-bottom:18px }
  .chips { display:flex; gap:6px }
  .chip { padding:8px 13px; border:1px solid var(--hair); border-radius:999px; background:transparent;
          color:var(--soft); font-weight:700; font-size:13.5px; cursor:pointer;
          transition:background .16s,color .16s,border-color .16s,transform .12s }
  .chip:hover { color:var(--ink); border-color:color-mix(in srgb,var(--accent) 45%,var(--hair)) }
  .chip:active { transform:scale(.97) }
  .chip.on { background:var(--wash); color:var(--accent); border-color:color-mix(in srgb,var(--accent) 55%,var(--hair)) }

  .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(238px,1fr)); gap:13px }
  /* A column, so that a long line pushes the name of the film down instead of
     being drawn straight through it. The source used to be pinned to the
     bottom edge; a card taller than its minimum then had two things in the
     same place. */
  .card { position:relative; display:flex; flex-direction:column; min-height:178px; padding:16px;
          border:1px solid var(--hair); border-radius:14px;
          background:var(--card); cursor:pointer; overflow:hidden;
          transition:transform .16s cubic-bezier(.2,.7,.3,1), box-shadow .16s, border-color .16s }
  .card:hover { transform:translateY(-3px); border-color:color-mix(in srgb,var(--accent) 50%,var(--hair));
                box-shadow:var(--lift) }
  .card:active { transform:translateY(-1px) scale(.988); box-shadow:none }
  /* The word lights up the way a picked subtitle does: a wash grows out from
     under it rather than a flat colour swap. */
  .word { position:relative; display:inline; font-size:19.5px; font-weight:760; letter-spacing:-.02em;
          overflow-wrap:anywhere; background-image:linear-gradient(var(--wash),var(--wash));
          background-repeat:no-repeat; background-position:0 88%; background-size:0% .62em;
          -webkit-box-decoration-break:clone; box-decoration-break:clone;
          transition:background-size .28s cubic-bezier(.2,.7,.3,1) }
  .card:hover .word { background-size:100% .62em }
  .meaning { margin-top:7px; color:var(--accent); font-weight:650; overflow-wrap:anywhere }
  .context { display:-webkit-box; margin-top:10px; color:var(--soft); font-size:12.5px; font-weight:580;
             font-style:italic; line-height:1.4; overflow:hidden; -webkit-line-clamp:2; -webkit-box-orient:vertical }
  mark { padding:0 2px; border-radius:3px; background:color-mix(in srgb,var(--accent) 22%,transparent); color:inherit;
         font-weight:780; font-style:normal }
  .source { margin-top:auto; padding-top:12px; color:var(--soft); font-size:12px;
            font-weight:650; white-space:nowrap; overflow:hidden; text-overflow:ellipsis }
  /* Two lines for the word, two for the meaning, two for the line it came
     from - reserved whether or not there is a line, so the name of the film
     sits at the same height on every card in the grid. */
  .wordbox { display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden }
  .meaning { display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden }
  .context { min-height:2.8em }
  .card .badge { position:absolute; top:14px; right:14px; width:8px; height:8px; border-radius:50%;
                 background:var(--accent); opacity:.55 }
  /* The dot marks a learned card; the word must not run under it. */
  .card .badge + div { padding-right:14px }

  .empty { margin:70px auto; max-width:430px; text-align:center; color:var(--soft) }
  .empty h2 { color:var(--ink); font-size:20px; margin-bottom:6px }

  /* ---- practise ---------------------------------------------------------- */
  .study { max-width:620px; margin:0 auto }
  .bar { height:5px; border-radius:3px; background:var(--hair); overflow:hidden; margin-bottom:20px }
  .bar span { display:block; height:100%; background:var(--accent); border-radius:3px;
              transition:width .3s cubic-bezier(.2,.7,.3,1) }
  .ask { padding:34px 26px; border:1px solid var(--hair); border-radius:18px; background:var(--card);
         text-align:center; box-shadow:var(--lift) }
  .ask .prompt { font-size:30px; font-weight:780; letter-spacing:-.025em; overflow-wrap:anywhere }
  .ask .line { margin-top:10px; color:var(--soft) }
  .ask .answer { margin-top:18px; padding-top:18px; border-top:1px solid var(--hair);
                 color:var(--accent); font-size:21px; font-weight:720; overflow-wrap:anywhere;
                 animation:rise .22s ease-out }
  @keyframes rise { from { opacity:0; transform:translateY(6px) } to { opacity:1; transform:none } }
  .ask .row { display:flex; gap:9px; justify-content:center; margin-top:22px; flex-wrap:wrap }

  /* ---- achievements ------------------------------------------------------ */
  .stats { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; margin-bottom:22px }
  .stat { padding:16px; border:1px solid var(--hair); border-radius:14px; background:var(--card) }
  .stat b { display:block; font-size:26px; font-weight:800; letter-spacing:-.03em }
  .stat span { color:var(--soft); font-size:12.5px; font-weight:650 }
  .goal { display:grid; grid-template-columns:46px 1fr; gap:14px; padding:16px 0;
          border-top:1px solid var(--hair) }
  .medal { display:grid; place-items:center; width:46px; height:46px; border-radius:14px;
           background:var(--wash); color:var(--accent); font-size:20px; font-weight:800 }
  .goal.done .medal { background:var(--accent); color:#fff }
  .goal h3 { margin:0; font-size:15.5px }
  .goal p { margin:3px 0 8px; color:var(--soft); font-size:13px }
  .track { height:7px; border-radius:4px; background:var(--hair); overflow:hidden }
  .track span { display:block; height:100%; border-radius:4px; background:var(--accent);
                transition:width .5s cubic-bezier(.2,.7,.3,1) }
  .goal .tier { float:right; color:var(--soft); font-size:12px; font-weight:700 }

  /* ---- settings ---------------------------------------------------------- */
  .panel { max-width:560px; padding:20px; border:1px solid var(--hair); border-radius:14px;
           background:var(--card); margin-bottom:14px }
  .panel h3 { margin:0 0 4px; font-size:16px }
  .panel p { margin:0 0 14px; color:var(--soft); font-size:13.5px }
  .panel select { width:100%; padding:10px 12px; border:1px solid var(--hair); border-radius:10px;
                  background:var(--paper); color:var(--ink) }

  /* ---- one word ---------------------------------------------------------- */
  .detail { position:fixed; inset:0; z-index:6; display:none; place-items:center; padding:18px;
            background:rgb(0 0 0/.38); animation:fade .16s ease-out }
  @keyframes fade { from { opacity:0 } to { opacity:1 } }
  .detail.show { display:grid }
  .sheet { width:min(580px,100%); max-height:88dvh; overflow:auto; padding:24px; border-radius:18px;
           background:var(--paper); box-shadow:0 26px 70px rgb(0 0 0/.3); animation:pop .2s cubic-bezier(.2,.7,.3,1) }
  @keyframes pop { from { opacity:0; transform:translateY(10px) scale(.985) } to { opacity:1; transform:none } }
  .sheet h2 { margin:0; font-size:27px; letter-spacing:-.02em; overflow-wrap:anywhere }
  .sheet .big { margin:8px 0 4px; color:var(--accent); font-size:19px; font-weight:720; overflow-wrap:anywhere }
  .sheet section { margin-top:16px; padding-top:16px; border-top:1px solid var(--hair) }
  .sheet label { display:block; margin-bottom:5px; color:var(--soft); font-size:11.5px; font-weight:750;
                 text-transform:uppercase; letter-spacing:.07em }
  .sheet p { margin:0; white-space:pre-wrap; overflow-wrap:anywhere }
  .sheet .close { float:right; margin:-6px -6px 0 12px }
  .tags { display:flex; flex-wrap:wrap; gap:7px }
  .tag { padding:5px 11px; border-radius:999px; background:var(--wash); color:var(--accent);
         font-size:13px; font-weight:650 }
  .mine { display:flex; gap:8px; margin-top:8px }
  .mine input { flex:1; min-width:0; padding:10px 12px; border:1px solid var(--hair); border-radius:10px;
                background:var(--card); color:var(--ink); outline-color:var(--accent) }
  .acts { display:flex; flex-wrap:wrap; gap:8px; margin-top:18px; padding-top:16px; border-top:1px solid var(--hair) }
  .note { margin-top:10px; color:var(--soft); font-size:13px }

  #login { max-width:420px; margin:12dvh auto; text-align:center }
  #login h2 { font-size:27px; letter-spacing:-.03em }
  #login p { color:var(--soft) }
  #google { display:flex; justify-content:center; margin-top:20px }
</style></head><body>
<header>
  <div class="mark">▤</div>
  <div><h1>Subtitle Notes</h1><div id="count" class="count"></div></div>
  <div class="find" id="find" hidden>
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none"
         stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.4 15.4L20 20"/>
    </svg>
    <input id="search" type="search" autocomplete="off">
    <kbd id="slash">/</kbd>
  </div>
  <a id="pro" class="pro" hidden></a>
  <button id="gear" class="icon" hidden aria-label="Settings" title="Settings">
    <!-- A cog built from circles: the teeth are a thick dashed rim, the hub a
         thin ring inside it. Nothing is plotted by hand, so nothing can come
         out malformed - the first attempt here was a path I wrote by eye and
         it drew a broken star. -->
    <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"
         fill="none" stroke="currentColor">
      <circle cx="12" cy="12" r="7.6" stroke-width="3.2" stroke-dasharray="2.6 3.37"/>
      <circle cx="12" cy="12" r="7.5" stroke-width="1.5"/>
      <circle cx="12" cy="12" r="3.5" stroke-width="1.7"/>
    </svg>
  </button>
</header>
<nav id="tabbar" hidden><div id="tabs"></div></nav>
<main>
  <section id="login" hidden>
    <p id="login-sync"></p>
    <div id="google"></div>
    <p id="login-note"></p>
  </section>

  <section id="view-words" hidden>
    <div class="toolbar">
      <div class="chips" id="filters"></div>
      <button id="clear" class="ghost"></button>
      <button id="refresh" class="ghost"></button>
    </div>
    <div id="grid" class="grid"></div>
    <div id="empty" class="empty" hidden><h2></h2><p></p></div>
  </section>

  <section id="view-review" hidden><div class="study" id="study"></div></section>
  <section id="view-goals" hidden><div class="stats" id="stats"></div><div id="goals"></div></section>
  <section id="view-settings" hidden><div id="settings"></div></section>
</main>

<div id="toast" class="toast" hidden role="status">
  <span id="toast-text"></span>
  <button id="toast-close" class="toast-x" aria-label="Close">&times;</button>
</div>
<div id="detail" class="detail"><article class="sheet" id="sheet"></article></div>
<script>
  var API = '/v1', KEY = 'subtitle-notes/library-token';
  var T = ${JSON.stringify(SAY[code])};
  var LANG = ${JSON.stringify(code)};
  var GOALS = ${JSON.stringify(GOAL_NAMES[code] || GOAL_NAMES.en)};
  var LANGS = ${JSON.stringify({
    ru: 'Русский', en: 'English', et: 'Eesti', de: 'Deutsch', fr: 'Français', es: 'Español',
    it: 'Italiano', pt: 'Português', pl: 'Polski', uk: 'Українська', nl: 'Nederlands',
    tr: 'Türkçe', sv: 'Svenska', fi: 'Suomi',
  })};
  var cards = [], learned = [], review = [], me = null, view = 'words', filter = 'active', open = null;

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch];
    });
  };
  // What the reader highlighted is what the card is about. The narrowed
  // expression is how the server finds something learnable inside a long
  // selection - useful, but not a replacement for the selection, which is why
  // a saved phrase used to turn into a single word on its own card.
  var picked = function (card) { return String(card.selected_text || '').trim(); };
  var manyWords = function (card) { return picked(card).split(/\s+/).length > 1; };
  var label = function (card) {
    return manyWords(card)
      ? picked(card)
      : card.focus_phrase || card.focus_word || picked(card);
  };
  var meaning = function (card) {
    return manyWords(card)
      ? card.translation || card.focus_translation || ''
      : card.focus_translation || card.translation || '';
  };
  // A word alone cannot be practised honestly when it has several meanings.
  // Prefer the subtitle line captured with it; older cards fall back to the
  // selected text so they remain readable.
  var contextLine = function (card) {
    var candidate = String(card.context || card.selected_text || '').trim();
    return candidate && candidate.toLowerCase() !== String(label(card)).trim().toLowerCase()
      ? candidate
      : '';
  };
  var contextHtml = function (card) {
    var line = contextLine(card);
    var phrase = String(label(card)).trim();
    var start = line.toLowerCase().indexOf(phrase.toLowerCase());
    if (!line || !phrase || start < 0) return esc(line);
    return esc(line.slice(0, start)) + '<mark>' + esc(line.slice(start, start + phrase.length)) +
      '</mark>' + esc(line.slice(start + phrase.length));
  };

  var request = async function (path, method, body) {
    var token = localStorage.getItem(KEY);
    var reply = await fetch(API + path, {
      method: method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' },
        token ? { authorization: 'Bearer ' + token } : {}),
      body: body ? JSON.stringify(body) : undefined,
    });
    if (reply.status === 204) return {};
    var data = await reply.json().catch(function () { return {}; });
    if (!reply.ok) throw new Error(data.detail || 'Could not reach the library');
    return data;
  };

  // ---- words ---------------------------------------------------------------
  function shownCards() {
    var query = $('search').value.trim().toLowerCase();
    var pool = filter === 'learned' ? learned : filter === 'all' ? cards.concat(learned) : cards;
    if (!query) return pool;
    return pool.filter(function (card) {
      return [label(card), meaning(card), card.selected_text, card.context, card.media_title]
        .some(function (value) { return String(value || '').toLowerCase().indexOf(query) >= 0; });
    });
  }

  function renderWords() {
    var shown = shownCards();
    // Where the line came from. The episode is worth the four characters: the
    // same word turns up in the second episode and the sixth, and a list that
    // says only the name of the series cannot tell them apart.
    /// True when these two say the same thing. Compared on letters and digits
    /// alone, because one of them usually carries brackets, a view count or a
    /// season mark that the other does not.
    function echoes(a, b) {
      var bare = function (x) {
        return String(x || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
      };
      var one = bare(a), two = bare(b);
      if (!one || !two) return false;
      if (one.length < 8 || two.length < 8) return one === two;
      return one.indexOf(two) >= 0 || two.indexOf(one) >= 0;
    }

    function source(card) {
      var name = card.media_title || 'Subtitle';
      if (card.season == null && card.episode == null) return name;
      var mark = 'S' + (card.season == null ? '?' : card.season) +
                 'E' + (card.episode == null ? '?' : card.episode);
      return name + ' · ' + mark;
    }
    $('count').textContent = cards.length + ' ' + T.saved +
      (learned.length ? ' · ' + learned.length + ' ' + T.learnedCount : '');
    markPro();
    $('grid').innerHTML = shown.map(function (card) {
      // A word taken from the title of a video has a "line" that is the title,
      // and the title is already printed at the bottom of the card as where it
      // came from. Printing it twice tells the reader nothing the second time.
      var line = contextLine(card);
      var showLine = line && !echoes(line, source(card));
      return '<article class="card" data-id="' + esc(card.id) + '">' +
        (card.archived ? '<div class="badge"></div>' : '') +
        '<div class="wordbox"><span class="word">' + esc(label(card)) + '</span></div>' +
        '<div class="meaning">' + esc(meaning(card)) + '</div>' +
        '<div class="context">' + (showLine ? contextHtml(card) : '') + '</div>' +
        '<div class="source">' + esc(source(card)) + '</div></article>';
    }).join('');
    $('empty').hidden = shown.length !== 0;
    $('empty').querySelector('h2').textContent = T.empty;
    $('empty').querySelector('p').textContent = T.emptyNote;
    Array.prototype.forEach.call(document.querySelectorAll('.card'), function (node) {
      node.onclick = function () { openCard(node.dataset.id); };
    });
  }

  function renderFilters() {
    var options = [['active', T.active], ['learned', T.learned], ['all', T.all]];
    $('filters').innerHTML = options.map(function (option) {
      return '<button class="chip' + (filter === option[0] ? ' on' : '') + '" data-filter="' +
        option[0] + '">' + esc(option[1]) + '</button>';
    }).join('');
    Array.prototype.forEach.call($('filters').children, function (node) {
      node.onclick = function () { filter = node.dataset.filter; renderFilters(); renderWords(); };
    });
  }

  // ---- one word ------------------------------------------------------------
  async function openCard(id) {
    var item = await request('/selections/' + encodeURIComponent(id));
    open = item;
    drawSheet(item);
    $('detail').classList.add('show');
  }

  function part(title, value) {
    if (!value) return '';
    return '<section><label>' + esc(title) + '</label><p>' + esc(value) + '</p></section>';
  }

  function drawSheet(item) {
    var synonyms = (item.synonyms || []).filter(Boolean);
    var examples = (item.examples || []).map(function (example) {
      return example.text + (example.translation ? '\\n' + example.translation : '');
    }).join('\\n\\n');
    $('sheet').innerHTML =
      '<button class="ghost close" id="close" aria-label="Close">✕</button>' +
      '<h2>' + esc(label(item)) + '</h2>' +
      '<div class="big">' + esc(meaning(item)) + '</div>' +
      (synonyms.length ? '<section><label>' + esc(T.synonyms) + '</label><div class="tags">' +
        synonyms.map(function (word) { return '<span class="tag">' + esc(word) + '</span>'; }).join('') +
        '</div></section>' : '') +
      part(T.literal, item.sense_note) +
      part(T.context, contextLine(item)) +
      part(T.full, item.translation) +
      part(T.variants, (item.variants || []).join('\\n')) +
      part(T.examples, examples) +
      '<section><label>' + esc(T.mine) + '</label>' +
        '<div class="mine"><input id="mine-text" maxlength="120" placeholder="' + esc(T.mineHint) + '">' +
        '<button class="go" id="mine-save">' + esc(T.save) + '</button></div>' +
        '<div class="note" id="mine-note"></div></section>' +
      '<div class="acts">' +
        '<button class="ghost" id="act-reread">' + esc(T.reread) + '</button>' +
        '<button class="ghost" id="act-archive">' + esc(item.archived ? T.unarchive : T.archive) + '</button>' +
        '<button class="ghost danger" id="act-delete">' + esc(T.remove) + '</button>' +
      '</div>';

    $('close').onclick = closeSheet;
    $('mine-save').onclick = async function () {
      var text = $('mine-text').value.trim();
      if (!text) return;
      $('mine-note').textContent = T.working;
      try {
        var updated = await request('/selections/' + encodeURIComponent(item.id) + '/suggest', 'POST', { text: text });
        replaceCard(updated);
        open = updated;
        drawSheet(updated);
        $('mine-note').textContent = updated.votes >= updated.quorum
          ? '✓ ' + updated.votes + '/' + updated.quorum
          : '✓ ' + updated.votes + '/' + updated.quorum;
      } catch (error) { $('mine-note').textContent = error.message; }
    };
    $('act-reread').onclick = async function () {
      $('mine-note').textContent = T.working;
      try {
        var fresh = await request('/selections/' + encodeURIComponent(item.id) + '/reenrich', 'POST', {});
        replaceCard(fresh);
        open = fresh;
        drawSheet(fresh);
      } catch (error) { $('mine-note').textContent = error.message; }
    };
    $('act-archive').onclick = async function () {
      await request('/selections/' + encodeURIComponent(item.id) + '/archive', 'PATCH', { archived: !item.archived });
      closeSheet();
      await load();
    };
    $('act-delete').onclick = async function () {
      if (!confirm(T.removeAsk)) return;
      await request('/selections/' + encodeURIComponent(item.id), 'DELETE');
      closeSheet();
      await load();
    };
  }

  function replaceCard(updated) {
    [cards, learned].forEach(function (list) {
      var at = list.findIndex(function (card) { return card.id === updated.id; });
      if (at >= 0) list[at] = Object.assign({}, list[at], updated);
    });
    renderWords();
  }

  function closeSheet() { $('detail').classList.remove('show'); open = null; }

  // ---- practise ------------------------------------------------------------
  var revealed = false, session = 0;

  function renderReview() {
    var item = review[0];
    if (!item) {
      $('study').innerHTML = '<div class="empty"><h2>' + esc(session ? T.done : T.nothingDue) +
        '</h2><p>' + esc(T.nothingDueNote) + '</p></div>';
      return;
    }
    var total = review.length + session;
    $('study').innerHTML =
      '<div class="bar"><span style="width:' + Math.round((session / total) * 100) + '%"></span></div>' +
      '<div class="ask">' +
        '<div class="prompt">' + esc(label(item)) + '</div>' +
        (contextLine(item) ? '<div class="line">' + contextHtml(item) + '</div>' : '') +
        (revealed ? '<div class="answer">' + esc(meaning(item)) + '</div>' : '') +
        '<div class="row">' + (revealed
          ? '<button class="ghost" data-result="again">' + esc(T.again) + '</button>' +
            '<button class="go" data-result="good">' + esc(T.knew) + '</button>' +
            '<button class="ghost" data-result="easy">' + esc(T.easy) + '</button>'
          : '<button class="go" id="reveal">' + esc(T.reveal) + '</button>') +
        '</div>' +
      '</div>';
    if (!revealed) {
      $('reveal').onclick = function () { revealed = true; renderReview(); };
      return;
    }
    Array.prototype.forEach.call(document.querySelectorAll('[data-result]'), function (node) {
      node.onclick = function () { mark(item.id, node.dataset.result); };
    });
  }

  async function mark(id, result) {
    await request('/selections/' + encodeURIComponent(id) + '/review', 'POST', { result: result });
    review.shift();
    revealed = false;
    session += 1;
    renderReview();
    renderTabs();
  }

  // ---- achievements --------------------------------------------------------
  // The same six the app counts, with the same tiers: one library, one score.
  function achievements() {
    var all = cards.concat(learned);
    var sources = {}, series = {}, episodes = {}, phrases = 0;
    all.forEach(function (card) {
      var title = card.media_title || 'Subtitle';
      sources[title] = true;
      if (card.season != null || card.episode != null) {
        series[title] = true;
        (episodes[title] = episodes[title] || {})[(card.season || '-') + 'x' + (card.episode || '-')] = true;
      }
      if (label(card).trim().indexOf(' ') > 0) phrases += 1;
    });
    var longest = Object.keys(episodes).reduce(function (best, title) {
      var count = Object.keys(episodes[title]).length;
      return count > best ? count : best;
    }, 0);

    var named = function (index, target) {
      return String(GOALS[index][1]).replace('{n}', target);
    };
    return [
      { title:GOALS[0][0], mark:'✦', tiers:[1,10,25,50,100,250], value:all.length,
        goal:function (target) { return named(0, target); } },
      { title:GOALS[1][0], mark:'▶', tiers:[1,3,5,10,20], value:Object.keys(series).length,
        goal:function (target) { return named(1, target); } },
      { title:GOALS[2][0], mark:'◼', tiers:[2,5,10,25], value:Object.keys(sources).length,
        goal:function (target) { return named(2, target); } },
      { title:GOALS[3][0], mark:'⇊', tiers:[3,10,25], value:longest,
        goal:function (target) { return named(3, target); } },
      { title:GOALS[4][0], mark:'❝', tiers:[5,15,40], value:phrases,
        goal:function (target) { return named(4, target); } },
      { title:GOALS[5][0], mark:'★', tiers:[1,10,30,75], value:learned.length,
        goal:function (target) { return named(5, target); } },
    ].map(function (item) {
      var level = item.tiers.filter(function (tier) { return item.value >= tier; }).length;
      var complete = level === item.tiers.length;
      var target = complete ? item.tiers[item.tiers.length - 1] : item.tiers[level];
      var floor = level === 0 ? 0 : item.tiers[level - 1];
      var span = Math.max(1, target - floor);
      return Object.assign({}, item, {
        level: level, complete: complete, target: target,
        progress: complete ? 1 : Math.min(1, Math.max(0, (item.value - floor) / span)),
      });
    });
  }

  function renderGoals() {
    var list = achievements();
    var unlocked = list.reduce(function (sum, item) { return sum + item.level; }, 0);
    var sources = {};
    cards.concat(learned).forEach(function (card) { sources[card.media_title || 'Subtitle'] = true; });
    $('stats').innerHTML =
      '<div class="stat"><b>' + cards.length + '</b><span>' + esc(T.saved) + '</span></div>' +
      '<div class="stat"><b>' + Object.keys(sources).length + '</b><span>' + esc(T.sources) + '</span></div>' +
      '<div class="stat"><b>' + learned.length + '</b><span>' + esc(T.learnedCount) + '</span></div>';
    $('goals').innerHTML = '<p class="count" style="margin:0 0 6px">' + unlocked + ' ' + esc(T.unlocked) + '</p>' +
      list.map(function (item) {
        return '<div class="goal' + (item.complete ? ' done' : '') + '">' +
          '<div class="medal">' + item.mark + '</div>' +
          '<div><span class="tier">' + item.value + '/' + item.target + '</span>' +
          '<h3>' + esc(item.title) + '</h3>' +
          '<p>' + esc(item.goal(item.target)) + '</p>' +
          '<div class="track"><span style="width:' + Math.round(item.progress * 100) + '%"></span></div>' +
          '</div></div>';
      }).join('');
  }

  // ---- settings ------------------------------------------------------------
  function renderSettings() {
    var current = (me && me.language) || 'ru';
    $('settings').innerHTML =
      '<div class="panel"><h3>' + esc(T.language) + '</h3><p>' + esc(T.languageNote) + '</p>' +
        '<select id="lang">' + Object.keys(LANGS).map(function (code) {
          return '<option value="' + code + '"' + (code === current ? ' selected' : '') + '>' +
            esc(LANGS[code]) + '</option>';
        }).join('') + '</select><div class="note" id="lang-note"></div></div>' +
      '<div class="panel"><h3>' + esc(T.proHead) + '</h3><p>' +
        esc((usage && usage.plan === 'pro') ? T.proOnNote
            : T.proNote.replace('{n}', String((usage && usage.smart_per_day) || 25))) + '</p>' +
        '<a class="go" id="proLink" href="' + proHref() + '">' +
        esc((usage && usage.plan === 'pro') ? T.proManage : T.proBuy) + '</a></div>' +
      '<div class="panel"><h3>' + esc(T.exportAnki) + '</h3><p>' + esc(T.exportNote) + '</p>' +
        '<button class="go" id="anki">' + esc(T.exportAnki) + '</button></div>' +
      '<div class="panel"><h3>' + esc(T.account) + '</h3>' +
        '<p>' + esc(me ? me.email : '') + '</p>' +
        '<button class="ghost" id="leave">' + esc(T.signout) + '</button> ' +
        '<button class="ghost danger" id="wipe">' + esc(T.deleteAccount) + '</button></div>';

    $('lang').onchange = async function () {
      $('lang-note').textContent = T.working;
      try {
        me = await request('/me', 'PATCH', { language: $('lang').value });
        $('lang-note').textContent = '✓';
      } catch (error) { $('lang-note').textContent = error.message; }
    };
    $('anki').onclick = async function () {
      var token = localStorage.getItem(KEY);
      var reply = await fetch(API + '/export/anki', { headers: { authorization: 'Bearer ' + token } });
      var blob = await reply.blob();
      var link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'subtitle-notes.txt';
      link.click();
      URL.revokeObjectURL(link.href);
    };
    $('leave').onclick = function () { localStorage.removeItem(KEY); location.reload(); };
    $('wipe').onclick = async function () {
      if (!confirm(T.deleteAccount + '?')) return;
      await request('/me', 'DELETE');
      localStorage.removeItem(KEY);
      location.reload();
    };
  }

  // ---- frame ---------------------------------------------------------------
  function renderTabs() {
    // Settings is the gear at the top right now; a row of tabs should hold
    // the things somebody moves between, not the drawer they open twice.
    var tabs = [['words', T.words, 0], ['review', T.review, review.length], ['goals', T.goals, 0]];
    $('tabs').innerHTML = tabs.map(function (tab) {
      return '<button data-view="' + tab[0] + '"' + (view === tab[0] ? ' class="on"' : '') + '>' +
        esc(tab[1]) + (tab[2] ? '<span class="n">' + tab[2] + '</span>' : '') + '</button>';
    }).join('');
    Array.prototype.forEach.call($('tabs').children, function (node) {
      node.onclick = function () { show(node.dataset.view); };
    });
  }

  function show(next) {
    view = next;
    ['words', 'review', 'goals', 'settings'].forEach(function (name) {
      $('view-' + name).hidden = name !== next;
    });
    renderTabs();
    if ($('gear')) {
      if (next === 'settings') $('gear').dataset.on = '1';
      else delete $('gear').dataset.on;
    }
    if (next === 'words') renderWords();
    if (next === 'review') renderReview();
    if (next === 'goals') renderGoals();
    if (next === 'settings') renderSettings();
  }

  var usage = null;
  var toastTimer = null;

  /// One line at the top, for ten seconds, closable. Deliberately not a
  /// dialog: nothing here is worth interrupting somebody for.
  function toast(message) {
    if (!message) return;
    var box = $('toast');
    $('toast-text').textContent = message;
    box.hidden = false;
    // A frame between "in the document" and "visible", or the transition has
    // nothing to transition from.
    requestAnimationFrame(function () { box.dataset.on = '1'; });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 10000);
  }
  function hideToast() {
    var box = $('toast');
    delete box.dataset.on;
    clearTimeout(toastTimer);
    setTimeout(function () { box.hidden = true; }, 320);
  }

  /// What Stripe sent us back with. The parameter is wiped from the address
  /// afterwards, so a refresh does not say thank you a second time.
  function noteFromQuery() {
    var q = new URLSearchParams(location.search);
    var pro = q.get('pro');
    if (!pro) return;
    toast(pro === 'cancelled' ? T.proCancelled : T.proThanks);
    q.delete('pro');
    var rest = q.toString();
    history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '') + location.hash);
  }

  /// The session travels in the fragment, never in the query: a fragment is
  /// not sent to the server and cannot end up in a log or a referrer.
  function proHref() {
    return '/pro?lang=' + encodeURIComponent(LANG) + '#t=' +
      encodeURIComponent(localStorage.getItem(KEY) || '');
  }

  /// Green and selling on a free account; quiet and merely informative on a
  /// paid one. The number of readings left appears only when it is worth
  /// knowing - a counter that is always on screen is a nag.
  /// The count line is rewritten on every render, so the mark is put back
  /// after it rather than once at the start.
  function markPro() {
    if (!usage || usage.plan !== 'pro') return;
    var count = $('count');
    if (!count || count.querySelector('.badge')) return;
    var mark = document.createElement('span');
    mark.className = 'badge';
    mark.textContent = T.proOn;
    count.appendChild(mark);
  }

  function dressPro() {
    var badge = $('pro');
    badge.href = proHref();
    if (usage && usage.plan === 'pro') {
      // Nothing left to sell, so nothing in the corner that looks for sale.
      // The state goes next to the count, where a person reads about their
      // own library rather than about an offer.
      badge.hidden = true;
      markPro();
      return;
    }
    badge.hidden = false;
    delete badge.dataset.paid;
    var left = usage ? usage.left : -1;
    var near = left >= 0 && left <= 8;
    badge.innerHTML = esc(T.pro) +
      (near ? ' <span class="left">' + esc(T.proLeft.replace('{n}', String(left))) + '</span>' : '');
  }

  async function load() {
    try {
      var answers = await Promise.all([
        request('/selections'), request('/selections?archived=true'), request('/review'), request('/me'),
        request('/usage').catch(function () { return null; }),
      ]);
      cards = answers[0]; learned = answers[1]; review = answers[2]; me = answers[3];
      usage = answers[4];
      $('login').hidden = true;
      $('tabbar').hidden = false;
      $('gear').hidden = false;
      $('find').hidden = false;
      dressPro();
      show(view);
    } catch (error) {
      localStorage.removeItem(KEY);
      $('login').hidden = false;
      $('tabbar').hidden = true;
      showSignIn();
      ['words', 'review', 'goals', 'settings'].forEach(function (name) { $('view-' + name).hidden = true; });
      $('login-note').textContent = error.message === 'Unauthorized' ? '' : error.message;
    }
  }

  async function signedIn(accessToken) {
    $('login-note').textContent = T.working;
    try {
      var data = await request('/auth/google-access', 'POST', { access_token: accessToken });
      localStorage.setItem(KEY, data.token);
      await load();
    } catch (error) { $('login-note').textContent = error.message; }
  }

  window.addEventListener('load', function () {
    $('refresh').textContent = T.refresh;
    $('clear').textContent = T.clear;
    $('login-sync').textContent = T.sync;
    $('search').placeholder = T.search;
    renderFilters();

    // The extension hands the token over in the fragment, so nobody has to sign
    // in twice for the same account. It never reaches the server.
    var handover = location.hash.match(/[#&]t=([^&]+)/);
    if (handover) {
      localStorage.setItem(KEY, decodeURIComponent(handover[1]));
      history.replaceState(null, '', location.pathname + location.search);
    }

    // Coming back from Google with a token in the fragment.
    var back = location.hash.match(/access_token=([^&]+)/);
    var state = location.hash.match(/state=([^&]+)/);
    if (back && state && state[1] === sessionStorage.getItem('sn-state')) {
      var search = sessionStorage.getItem('sn-search') || '';
      var wanted = (search.match(/lang=([A-Za-z_-]+)/) || [])[1];
      if (wanted && wanted.slice(0, 2).toLowerCase() !== document.documentElement.lang) {
        // Rendered in the browser's language, not the one asked for: load it
        // again with the token still in hand. What is remembered stays put -
        // the second pass has to recognise this same trip.
        location.replace(location.pathname + search + location.hash);
        return;
      }
      sessionStorage.removeItem('sn-state');
      sessionStorage.removeItem('sn-search');
      history.replaceState(null, '', location.pathname + search);
      signedIn(decodeURIComponent(back[1]));
      return;
    }

    $('search').oninput = function () {
      $('clear').hidden = !$('search').value;
      renderWords();
    };
    $('clear').hidden = true;
    $('clear').onclick = function () {
      $('search').value = '';
      $('clear').hidden = true;
      renderWords();
    };
    $('refresh').onclick = load;
    $('gear').onclick = function () { show(view === 'settings' ? 'words' : 'settings'); };
    document.addEventListener('keydown', function (event) {
      // Not while somebody is typing into something else, and not while a
      // modifier is held: a shortcut that fires inside a text field is a bug.
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      var inField = /^(INPUT|TEXTAREA|SELECT)$/.test((event.target || {}).tagName || '');
      if (inField || (event.target || {}).isContentEditable) return;
      event.preventDefault();
      if (view !== 'words') show('words');
      $('search').focus();
    });
    $('detail').onclick = function (event) { if (event.target === $('detail')) closeSheet(); };
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeSheet();
      if (view === 'review' && !$('view-review').hidden && event.key === ' ' && !revealed) {
        event.preventDefault();
        revealed = true;
        renderReview();
      }
    });

    $('toast-close').onclick = hideToast;
    showSignIn();
    if (localStorage.getItem(KEY)) {
      load();
    } else {
      // Nothing to try, so ask straight away.
      $('login').hidden = false;
    }
    noteFromQuery();
  });

  // Built whether or not there is a token: a token from a previous life of the
  // Worker fails on the first request, and the sign-in screen it falls back to
  // has to have a button on it.
  function showSignIn() {
    if (document.getElementById('enter')) return;
    $('google').innerHTML = '<button class="go" id="enter" style="padding:12px 22px;font-size:15px">' +
      esc(T.enter) + '</button>';
    $('enter').onclick = function () {
      // Straight to Google and back. A popup can be blocked and the rendered
      // Google button needs FedCM, which a browser may have switched off; a
      // redirect always works.
      var state = Math.random().toString(36).slice(2);
      sessionStorage.setItem('sn-state', state);
      sessionStorage.setItem('sn-search', location.search);
      location.href = 'https://accounts.google.com/o/oauth2/v2/auth' +
        '?client_id=' + encodeURIComponent(${JSON.stringify(clientId)}) +
        '&redirect_uri=' + encodeURIComponent(location.origin + '/library') +
        '&response_type=token&scope=' + encodeURIComponent('openid email profile') +
        '&include_granted_scopes=true&prompt=select_account&state=' + state;
    };
  }
</script></body></html>`;
};
