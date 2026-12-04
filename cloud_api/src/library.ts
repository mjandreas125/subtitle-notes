import { brandFavicon, brandIcon } from './brand';

/// The library in a browser: the same words, review and achievements the phone
/// shows, for people who never install the app - and for the extension, which
/// opens this page already signed in.

/// Kept short on purpose: every line here has to exist in fourteen languages,
/// so anything that can be said with two words is said with two words.
const SAY: Record<string, Record<string, string>> = {
  en: {
    devicesHead: 'Devices',
    devicesFree: 'A free account can be signed in on {n} devices at once. Director’s Cut: any number.',
    devicesPro: 'Director’s Cut: any number of devices.',
    devicesUsed: 'In use: {used} of {limit}',
    thisDevice: 'this device',
    disconnect: 'Disconnect',
    deviceAsk: 'This account is already signed in on the most devices a free account allows. Disconnect the one used longest ago and sign in here?',
    title: 'Your library', words: 'Words', review: 'Practise', goals: 'Achievements',
    settings: 'Settings', search: 'Search your words', clear: 'Clear', all: 'All',
    active: 'Saved', learned: 'Learned', refresh: 'Refresh', signout: 'Sign out',
    pro: 'Director’s Cut', proLeft: '{n} left today', proOn: 'Director’s Cut', account: 'Account',
    proHead: 'Subtitle Notes Director’s Cut',
    proNote: 'A free account gets {n} careful readings a day. Past that a card is still made, from the dictionary rather than the model. Director’s Cut removes the ceiling - or bring your own API key instead, which has no ceiling either. Director’s Cut also speaks every word in Microsoft’s natural voice, in any browser.',
    proBuy: 'See Director’s Cut', proManage: 'Change or cancel', proOnNote: 'This account is Director’s Cut.',
    proThanks: 'Thank you - this account is Director’s Cut. The phone, the browser and the computer '
      + 'will know at their next request.',
    proCancelled: 'Nothing was charged.',
    keyHead: 'Your own key', keySave: 'Save the key', keyRemove: 'Remove',
    keyPaste: 'Paste the key',
    keyNote: 'A key of your own lifts the ceiling. It is encrypted on the server the '
      + 'moment it arrives and is never shown again - here or anywhere else. It works '
      + 'on every device you sign in on.',
    keyOn: 'Reading on your own key. Nothing is counted.',
    empty: 'Nothing saved here yet',
    emptyNote: 'Highlight a subtitle in a player or any text on a page, and it appears here.',
    ready: 'ready to practise', reveal: 'Show meaning', again: 'Again', knew: 'I knew it',
    easy: 'Easy', nothingDue: 'Nothing to practise right now',
    nothingDueNote: 'Words come back on their own: tomorrow, in three days, in a week.',
    done: 'Done for now', context: 'The line it came from', full: 'Whole line',
    variants: 'Other meanings', examples: 'Examples', synonyms: 'Close to',
    why: 'Why it means this here', other: 'Used differently', credit: 'Sentences from Tatoeba, CC BY 2.0 FR.', real: 'Written by people · Tatoeba', newSentence: 'In a sentence you have not seen', inScene: 'In your scene', searching: 'Looking for sentences people wrote…',
    literal: 'Literally', mine: 'My own wording', mineHint: 'Write the meaning you would use',
    save: 'Save', reread: 'Read the line again', archive: 'Move to learned',
    unarchive: 'Back to saved', remove: 'Delete', removeAsk: 'Delete this word?',
    saved: 'saved', sources: 'sources', learnedCount: 'learned',
    unlocked: 'unlocked', level: 'Level', language: 'Language of the cards',
    languageNote: 'New cards are written in this language. What is already saved stays as it is.',
    exportAnki: 'Export for Anki', exportNote: 'A file with the word, its meaning and the line it came from.',
    deleteAccount: 'Delete account', working: 'One moment…',
    enter: 'Continue with Google',
    sync: 'Your saved words live here. Sign in with Google to see them.',
  },
  ru: {
    devicesHead: 'Устройства',
    devicesFree: 'Бесплатный аккаунт можно подключить к {n} устройствам одновременно. В Director’s Cut — к любому количеству.',
    devicesPro: 'Director’s Cut: любое количество устройств.',
    devicesUsed: 'Занято: {used} из {limit}',
    thisDevice: 'это устройство',
    disconnect: 'Отключить',
    deviceAsk: 'Этот аккаунт уже подключён к максимуму устройств для бесплатного аккаунта. Отключить то, которым пользовались давнее всего, и войти здесь?',
    title: 'Ваша библиотека', words: 'Слова', review: 'Повторение', goals: 'Достижения',
    settings: 'Настройки', search: 'Поиск по словам', clear: 'Очистить', all: 'Все',
    active: 'Сохранённые', learned: 'Выученные', refresh: 'Обновить', signout: 'Выйти',
    pro: 'Director’s Cut', proLeft: 'осталось {n}', proOn: 'Director’s Cut', account: 'Аккаунт',
    proHead: 'Subtitle Notes Director’s Cut',
    proNote: 'Бесплатному аккаунту — {n} разборов в день. Дальше карточка всё равно делается, только словарём, а не моделью. Director’s Cut снимает потолок. Либо свой ключ — там потолка тоже нет. Director’s Cut также произносит каждое слово естественным голосом Microsoft в любом браузере.',
    proBuy: 'Посмотреть Director’s Cut', proManage: 'Изменить или отменить',
    proOnNote: 'Этот аккаунт — Director’s Cut.',
    proThanks: 'Спасибо — аккаунт теперь Director’s Cut. Телефон, браузер и компьютер узнают об этом '
      + 'при следующем запросе.',
    proCancelled: 'Ничего не списано.',
    keyHead: 'Свой ключ', keySave: 'Сохранить ключ', keyRemove: 'Убрать',
    keyPaste: 'Вставьте ключ',
    keyNote: 'Свой ключ снимает потолок. Он шифруется на сервере в момент, когда '
      + 'приходит, и больше не показывается - ни здесь, ни где-либо ещё. Работает на '
      + 'всех устройствах, где вы вошли.',
    keyOn: 'Читаете на своём ключе. Ничего не считается.',
    empty: 'Здесь пока пусто',
    emptyNote: 'Выделите субтитр в плеере или любой текст на странице - слово появится тут.',
    ready: 'ждут повторения', reveal: 'Показать значение', again: 'Ещё раз', knew: 'Вспомнил',
    easy: 'Легко', nothingDue: 'Сейчас повторять нечего',
    nothingDueNote: 'Слова возвращаются сами: завтра, через три дня, через неделю.',
    done: 'На сегодня всё', context: 'Строка, из которой взято', full: 'Вся строка',
    variants: 'Другие значения', examples: 'Примеры', synonyms: 'Близко по смыслу',
    why: 'Почему здесь так', other: 'В другом смысле', credit: 'Предложения из Tatoeba, CC BY 2.0 FR.', real: 'Написано людьми · Tatoeba', newSentence: 'В предложении, которого вы ещё не видели', inScene: 'В вашей сцене', searching: 'Ищем предложения, написанные людьми…',
    literal: 'Буквально', mine: 'Свой вариант', mineHint: 'Напишите, как перевели бы вы',
    save: 'Сохранить', reread: 'Перечитать строку', archive: 'В выученные',
    unarchive: 'Вернуть в сохранённые', remove: 'Удалить', removeAsk: 'Удалить это слово?',
    saved: 'сохранено', sources: 'источников', learnedCount: 'выучено',
    unlocked: 'открыто', level: 'Уровень', language: 'Язык карточек',
    languageNote: 'На этом языке пишутся новые карточки. Сохранённое остаётся как есть.',
    exportAnki: 'Выгрузить для Anki', exportNote: 'Файл со словом, значением и репликой, из которой оно взято.',
    deleteAccount: 'Удалить аккаунт', working: 'Секунду…',
    enter: 'Войти через Google',
    sync: 'Здесь лежат сохранённые слова. Войдите через Google, чтобы их увидеть.',
  },
  et: {
    account: 'Konto',
    keyHead: 'Oma võti',
    keyNote: 'Oma võti eemaldab piirangu. See krüpteeritakse serveris saabumise hetkel ja seda ei näidata enam kunagi – ei siin ega mujal. See töötab igas seadmes, kuhu sisse logid.',
    keyOn: 'Loed oma võtmega. Midagi ei loeta kokku.',
    keyPaste: 'Kleebi võti',
    keyRemove: 'Eemalda',
    keySave: 'Salvesta võti',
    level: 'Tase',
    pro: 'Director’s Cut',
    proBuy: 'Vaata Director’s Cut’i’id',
    proCancelled: 'Midagi ei võetud.',
    proHead: 'Subtitle Notes Director’s Cut',
    proLeft: 'täna jäänud {n}',
    proManage: 'Muuda või tühista',
    proNote: 'Tasuta kontol on {n} lugemist päevas. Pärast seda tehakse kaart ikkagi, sõnastiku, mitte mudeli abil. Director’s Cut eemaldab piirangu – või kasuta oma API-võtit, millel pole samuti piirangut. Director’s Cut ütleb ka iga sõna Microsofti loomuliku häälega igas brauseris.',
    proOn: 'Director’s Cut',
    proOnNote: 'See konto on Director’s Cut.',
    proThanks: 'Aitäh – see konto on Director’s Cut. Telefon, brauser ja arvuti saavad sellest teada järgmise päringuga.',
    devicesHead: 'Seadmed',
    devicesFree: 'Tasuta konto võib olla korraga sisse logitud {n} seadmes. Director’s Cut: ükskõik mitmes.',
    devicesPro: 'Director’s Cut: ükskõik mitu seadet.',
    devicesUsed: 'Kasutusel: {used} / {limit}',
    thisDevice: 'see seade',
    disconnect: 'Ühenda lahti',
    deviceAsk: 'See konto on juba sisse logitud nii mitmes seadmes, kui tasuta konto lubab. Kas ühendada lahti kõige kauem kasutamata seade ja logida siin sisse?',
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
    why: 'Miks see siin nii tähendab', other: 'Teises tähenduses', credit: 'Laused Tatoebast, CC BY 2.0 FR.', real: 'Inimeste kirjutatud · Tatoeba', newSentence: 'Lauses, mida sa pole varem näinud', inScene: 'Sinu stseenis', searching: 'Otsin inimeste kirjutatud lauseid…',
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
    account: 'Konto',
    keyHead: 'Eigener Schlüssel',
    keyNote: 'Ein eigener Schlüssel hebt die Grenze auf. Er wird auf dem Server beim Eintreffen verschlüsselt und nie wieder angezeigt – weder hier noch sonst wo. Er gilt auf jedem Gerät, auf dem du angemeldet bist.',
    keyOn: 'Du liest mit deinem eigenen Schlüssel. Nichts wird gezählt.',
    keyPaste: 'Schlüssel einfügen',
    keyRemove: 'Entfernen',
    keySave: 'Schlüssel speichern',
    level: 'Stufe',
    pro: 'Director’s Cut',
    proBuy: 'Director’s Cut ansehen',
    proCancelled: 'Es wurde nichts berechnet.',
    proHead: 'Subtitle Notes Director’s Cut',
    proLeft: 'heute noch {n}',
    proManage: 'Ändern oder kündigen',
    proNote: 'Ein kostenloses Konto hat {n} Lesungen am Tag. Danach wird die Karte trotzdem erstellt, mit dem Wörterbuch statt mit dem Modell. Director’s Cut hebt die Grenze auf – oder nutze deinen eigenen API-Schlüssel, der ebenfalls keine Grenze hat. Der Director’s Cut spricht außerdem jedes Wort mit der natürlichen Stimme von Microsoft, in jedem Browser.',
    proOn: 'Director’s Cut',
    proOnNote: 'Dieses Konto ist Director’s Cut.',
    proThanks: 'Danke – dieses Konto ist Director’s Cut. Handy, Browser und Computer erfahren es bei der nächsten Anfrage.',
    deviceAsk: 'Dieses Konto ist schon auf so vielen Geräten angemeldet, wie ein kostenloses Konto erlaubt. Das am längsten nicht benutzte trennen und hier anmelden?',
    devicesFree: 'Ein kostenloses Konto kann auf {n} Geräten gleichzeitig angemeldet sein. Director’s Cut: beliebig viele.',
    devicesPro: 'Director’s Cut: beliebig viele Geräte.',
    devicesUsed: 'Belegt: {used} von {limit}',
    disconnect: 'Trennen',
    thisDevice: 'dieses Gerät',
    title: 'Deine Wörter',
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
    why: 'Warum es hier das bedeutet', other: 'In anderem Sinn', credit: 'Sätze von Tatoeba, CC BY 2.0 FR.', real: 'Von Menschen geschrieben · Tatoeba', newSentence: 'In einem Satz, den du noch nicht gesehen hast', inScene: 'In deiner Szene', searching: 'Suche nach Sätzen, die Menschen geschrieben haben…',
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
    account: 'Compte',
    keyHead: 'Votre propre clé',
    keyNote: 'Une clé à vous lève le plafond. Elle est chiffrée sur le serveur dès son arrivée et n’est plus jamais affichée – ni ici ni ailleurs. Elle fonctionne sur tous les appareils où vous êtes connecté.',
    keyOn: 'Lecture avec votre propre clé. Rien n’est compté.',
    keyPaste: 'Collez la clé',
    keyRemove: 'Retirer',
    keySave: 'Enregistrer la clé',
    level: 'Niveau',
    pro: 'Director’s Cut',
    proBuy: 'Voir Director’s Cut',
    proCancelled: 'Rien n’a été débité.',
    proHead: 'Subtitle Notes Director’s Cut',
    proLeft: 'encore {n} aujourd’hui',
    proManage: 'Modifier ou résilier',
    proNote: 'Un compte gratuit a droit à {n} lectures par jour. Au-delà, la carte est quand même créée, avec le dictionnaire plutôt que le modèle. Director’s Cut lève le plafond – ou utilisez votre propre clé API, sans plafond non plus. Le Director’s Cut prononce aussi chaque mot avec la voix naturelle de Microsoft, dans n’importe quel navigateur.',
    proOn: 'Director’s Cut',
    proOnNote: 'Ce compte est Director’s Cut.',
    proThanks: 'Merci – ce compte est Director’s Cut. Le téléphone, le navigateur et l’ordinateur le sauront à leur prochaine requête.',
    deviceAsk: 'Ce compte est déjà connecté sur autant d’appareils qu’un compte gratuit le permet. Déconnecter celui utilisé il y a le plus longtemps et se connecter ici ?',
    devicesFree: 'Un compte gratuit peut être connecté sur {n} appareils à la fois. Director’s Cut : autant que vous voulez.',
    devicesPro: 'Director’s Cut : autant d’appareils que vous voulez.',
    devicesUsed: 'Utilisés : {used} sur {limit}',
    disconnect: 'Déconnecter',
    thisDevice: 'cet appareil',
    title: 'Vos mots',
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
    why: 'Pourquoi ce sens ici', other: 'Dans un autre sens', credit: 'Phrases de Tatoeba, CC BY 2.0 FR.', real: 'Écrite par des personnes · Tatoeba', newSentence: 'Dans une phrase que vous n’avez jamais vue', inScene: 'Dans votre scène', searching: 'Recherche de phrases écrites par des personnes…',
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
    account: 'Cuenta',
    keyHead: 'Tu propia clave',
    keyNote: 'Una clave propia quita el límite. Se cifra en el servidor en cuanto llega y no vuelve a mostrarse nunca, ni aquí ni en ningún otro sitio. Funciona en todos los dispositivos donde inicies sesión.',
    keyOn: 'Lees con tu propia clave. No se cuenta nada.',
    keyPaste: 'Pega la clave',
    keyRemove: 'Quitar',
    keySave: 'Guardar la clave',
    level: 'Nivel',
    pro: 'Director’s Cut',
    proBuy: 'Ver Director’s Cut',
    proCancelled: 'No se ha cobrado nada.',
    proHead: 'Subtitle Notes Director’s Cut',
    proLeft: 'quedan {n} hoy',
    proManage: 'Cambiar o cancelar',
    proNote: 'Una cuenta gratuita tiene {n} lecturas al día. Después la tarjeta se crea igual, con el diccionario en lugar del modelo. Director’s Cut quita el límite, o usa tu propia clave de API, que tampoco tiene límite. El Director’s Cut también pronuncia cada palabra con la voz natural de Microsoft, en cualquier navegador.',
    proOn: 'Director’s Cut',
    proOnNote: 'Esta cuenta es Director’s Cut.',
    proThanks: 'Gracias: esta cuenta es Director’s Cut. El teléfono, el navegador y el ordenador lo sabrán en su próxima solicitud.',
    deviceAsk: 'Esta cuenta ya tiene la sesión iniciada en el máximo de dispositivos de una cuenta gratuita. ¿Desconectar el que lleva más tiempo sin usarse y entrar aquí?',
    devicesFree: 'Una cuenta gratuita puede tener la sesión iniciada en {n} dispositivos a la vez. Director’s Cut: cualquier número.',
    devicesPro: 'Director’s Cut: cualquier número de dispositivos.',
    devicesUsed: 'En uso: {used} de {limit}',
    disconnect: 'Desconectar',
    thisDevice: 'este dispositivo',
    title: 'Tus palabras',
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
    why: 'Por qué significa esto aquí', other: 'Con otro sentido', credit: 'Frases de Tatoeba, CC BY 2.0 FR.', real: 'Escrita por personas · Tatoeba', newSentence: 'En una frase que no has visto', inScene: 'En tu escena', searching: 'Buscando frases escritas por personas…',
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
    account: 'Account',
    keyHead: 'La tua chiave',
    keyNote: 'Una chiave tua toglie il limite. Viene cifrata sul server appena arriva e non viene mai più mostrata, né qui né altrove. Funziona su tutti i dispositivi in cui accedi.',
    keyOn: 'Leggi con la tua chiave. Non viene contato nulla.',
    keyPaste: 'Incolla la chiave',
    keyRemove: 'Rimuovi',
    keySave: 'Salva la chiave',
    level: 'Livello',
    pro: 'Director’s Cut',
    proBuy: 'Scopri Director’s Cut',
    proCancelled: 'Non è stato addebitato nulla.',
    proHead: 'Subtitle Notes Director’s Cut',
    proLeft: 'ne restano {n} oggi',
    proManage: 'Modifica o disdici',
    proNote: 'Un account gratuito ha {n} letture al giorno. Oltre, la scheda viene creata lo stesso, con il dizionario invece del modello. Director’s Cut toglie il limite, oppure usa la tua chiave API, anch’essa senza limiti. Il Director’s Cut pronuncia anche ogni parola con la voce naturale di Microsoft, in qualsiasi browser.',
    proOn: 'Director’s Cut',
    proOnNote: 'Questo account è Director’s Cut.',
    proThanks: 'Grazie: questo account è Director’s Cut. Telefono, browser e computer lo sapranno alla prossima richiesta.',
    deviceAsk: 'Questo account è già connesso sul numero massimo di dispositivi di un account gratuito. Scollegare quello usato meno di recente e accedere qui?',
    devicesFree: 'Un account gratuito può essere connesso su {n} dispositivi alla volta. Director’s Cut: quanti vuoi.',
    devicesPro: 'Director’s Cut: dispositivi illimitati.',
    devicesUsed: 'In uso: {used} su {limit}',
    disconnect: 'Scollega',
    thisDevice: 'questo dispositivo',
    title: 'Le tue parole',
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
    why: 'Perché qui significa questo', other: 'In un altro senso', credit: 'Frasi da Tatoeba, CC BY 2.0 FR.', real: 'Scritta da persone · Tatoeba', newSentence: 'In una frase che non hai mai visto', inScene: 'Nella tua scena', searching: 'Cerco frasi scritte da persone…',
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
    account: 'Conta',
    keyHead: 'A sua própria chave',
    keyNote: 'Uma chave sua levanta o limite. É cifrada no servidor mal chega e nunca mais é mostrada, nem aqui nem noutro lado. Funciona em todos os dispositivos em que iniciar sessão.',
    keyOn: 'A ler com a sua própria chave. Nada é contado.',
    keyPaste: 'Cole a chave',
    keyRemove: 'Remover',
    keySave: 'Guardar a chave',
    level: 'Nível',
    pro: 'Director’s Cut',
    proBuy: 'Ver o Director’s Cut',
    proCancelled: 'Nada foi cobrado.',
    proHead: 'Subtitle Notes Director’s Cut',
    proLeft: 'restam {n} hoje',
    proManage: 'Alterar ou cancelar',
    proNote: 'Uma conta gratuita tem {n} leituras por dia. Depois disso o cartão é criado na mesma, pelo dicionário em vez do modelo. O Director’s Cut levanta o limite – ou use a sua própria chave de API, que também não tem limite. O Director’s Cut também diz cada palavra com a voz natural da Microsoft, em qualquer navegador.',
    proOn: 'Director’s Cut',
    proOnNote: 'Esta conta é Director’s Cut.',
    proThanks: 'Obrigado – esta conta é Director’s Cut. O telemóvel, o navegador e o computador ficam a saber no próximo pedido.',
    deviceAsk: 'Esta conta já tem sessão iniciada no máximo de dispositivos de uma conta gratuita. Terminar a sessão no que não é usado há mais tempo e entrar aqui?',
    devicesFree: 'Uma conta gratuita pode ter sessão iniciada em {n} dispositivos ao mesmo tempo. Director’s Cut: quantos quiser.',
    devicesPro: 'Director’s Cut: quantos dispositivos quiser.',
    devicesUsed: 'Em uso: {used} de {limit}',
    disconnect: 'Terminar sessão',
    thisDevice: 'este dispositivo',
    title: 'A sua biblioteca', words: 'Palavras', review: 'Rever', goals: 'Conquistas',
    settings: 'Definições', search: 'Procurar nas suas palavras', clear: 'Limpar', all: 'Todas',
    active: 'Guardadas', learned: 'Aprendidas', refresh: 'Atualizar', signout: 'Terminar sessão',
    empty: 'Ainda não há nada aqui',
    emptyNote: 'Selecione uma legenda ou texto numa página e a palavra aparece aqui.',
    ready: 'para rever', reveal: 'Mostrar significado', again: 'Outra vez', knew: 'Sabia',
    easy: 'Fácil', nothingDue: 'Nada para rever agora',
    nothingDueNote: 'As palavras voltam sozinhas: amanhã, daqui a três dias, daqui a uma semana.',
    done: 'Por agora, feito', context: 'A fala de onde veio', full: 'Fala inteira',
    variants: 'Outros significados', examples: 'Exemplos', synonyms: 'Perto de',
    why: 'Porque significa isto aqui', other: 'Noutro sentido', credit: 'Frases do Tatoeba, CC BY 2.0 FR.', real: 'Escrita por pessoas · Tatoeba', newSentence: 'Numa frase que ainda não viu', inScene: 'Na sua cena', searching: 'A procurar frases escritas por pessoas…',
    literal: 'Literalmente', mine: 'A minha versão', mineHint: 'Escreva o significado que usaria',
    save: 'Guardar', reread: 'Reler a fala', archive: 'Para aprendidas',
    unarchive: 'Voltar a guardadas', remove: 'Apagar', removeAsk: 'Apagar esta palavra?',
    saved: 'guardadas', sources: 'fontes', learnedCount: 'aprendidas',
    unlocked: 'desbloqueadas', language: 'Idioma dos cartões',
    languageNote: 'Os cartões novos ficam neste idioma. O que já está guardado mantém-se.',
    exportAnki: 'Exportar para Anki', exportNote: 'Um ficheiro com a palavra, o significado e a fala de origem.',
    deleteAccount: 'Apagar conta', working: 'Um momento…',
    enter: 'Continuar com o Google',
    sync: 'As palavras que guardou estão aqui. Inicie sessão com o Google para as ver.',
  },
  pl: {
    account: 'Konto',
    keyHead: 'Własny klucz',
    keyNote: 'Własny klucz znosi limit. Jest szyfrowany na serwerze w chwili nadejścia i nigdy więcej nie jest pokazywany – ani tutaj, ani nigdzie indziej. Działa na każdym urządzeniu, na którym się zalogujesz.',
    keyOn: 'Czytasz na własnym kluczu. Nic nie jest liczone.',
    keyPaste: 'Wklej klucz',
    keyRemove: 'Usuń',
    keySave: 'Zapisz klucz',
    level: 'Poziom',
    pro: 'Director’s Cut',
    proBuy: 'Zobacz Director’s Cut',
    proCancelled: 'Nic nie zostało pobrane.',
    proHead: 'Subtitle Notes Director’s Cut',
    proLeft: 'dziś zostało {n}',
    proManage: 'Zmień lub anuluj',
    proNote: 'Darmowe konto ma {n} odczytań dziennie. Potem karta i tak powstaje, ze słownika zamiast z modelu. Director’s Cut znosi limit – albo użyj własnego klucza API, który też nie ma limitu. Director’s Cut wymawia też każde słowo naturalnym głosem Microsoftu, w każdej przeglądarce.',
    proOn: 'Director’s Cut',
    proOnNote: 'To konto jest Director’s Cut.',
    proThanks: 'Dziękujemy – to konto jest Director’s Cut. Telefon, przeglądarka i komputer dowiedzą się o tym przy następnym zapytaniu.',
    deviceAsk: 'To konto jest już zalogowane na maksymalnej liczbie urządzeń dla darmowego konta. Odłączyć to, którego nie używano najdłużej, i zalogować się tutaj?',
    devicesFree: 'Darmowe konto może być zalogowane na {n} urządzeniach jednocześnie. Director’s Cut: na dowolnej liczbie.',
    devicesPro: 'Director’s Cut: dowolna liczba urządzeń.',
    devicesUsed: 'W użyciu: {used} z {limit}',
    disconnect: 'Odłącz',
    thisDevice: 'to urządzenie',
    title: 'Twoje słowa',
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
    why: 'Dlaczego tu znaczy właśnie to', other: 'W innym znaczeniu', credit: 'Zdania z Tatoeba, CC BY 2.0 FR.', real: 'Napisane przez ludzi · Tatoeba', newSentence: 'W zdaniu, którego jeszcze nie widziano', inScene: 'W twojej scenie', searching: 'Szukam zdań napisanych przez ludzi…',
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
    account: 'Акаунт',
    keyHead: 'Власний ключ',
    keyNote: 'Власний ключ знімає обмеження. Його шифрують на сервері в момент надходження, і він більше ніколи не показується – ні тут, ні деінде. Він працює на кожному пристрої, де ви ввійшли.',
    keyOn: 'Розбір на вашому ключі. Нічого не рахується.',
    keyPaste: 'Вставте ключ',
    keyRemove: 'Прибрати',
    keySave: 'Зберегти ключ',
    level: 'Рівень',
    pro: 'Director’s Cut',
    proBuy: 'Про Director’s Cut',
    proCancelled: 'Нічого не списано.',
    proHead: 'Subtitle Notes Director’s Cut',
    proLeft: 'сьогодні залишилось {n}',
    proManage: 'Змінити або скасувати',
    proNote: 'Безкоштовний акаунт має {n} розборів на день. Далі картка однаково створюється, словником, а не моделлю. Director’s Cut знімає обмеження – або використовуйте власний ключ API, у нього теж немає обмежень. Director’s Cut також вимовляє кожне слово природним голосом Microsoft у будь-якому браузері.',
    proOn: 'Director’s Cut',
    proOnNote: 'Цей акаунт – Director’s Cut.',
    proThanks: 'Дякуємо – цей акаунт тепер Director’s Cut. Телефон, браузер і комп’ютер дізнаються про це під час наступного запиту.',
    devicesHead: 'Пристрої',
    devicesFree: 'Безкоштовний акаунт можна підключити до {n} пристроїв одночасно. У Director’s Cut — до будь-якої кількості.',
    devicesPro: 'Director’s Cut: будь-яка кількість пристроїв.',
    devicesUsed: 'Зайнято: {used} з {limit}',
    thisDevice: 'цей пристрій',
    disconnect: 'Відключити',
    deviceAsk: 'Цей акаунт уже підключено до максимуму пристроїв для безкоштовного акаунта. Відключити той, яким користувалися найдавніше, і увійти тут?',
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
    why: 'Чому тут саме так', other: 'В іншому значенні', credit: 'Речення з Tatoeba, CC BY 2.0 FR.', real: 'Написано людьми · Tatoeba', newSentence: 'У реченні, якого ви ще не бачили', inScene: 'У вашій сцені', searching: 'Шукаємо речення, написані людьми…',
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
    account: 'Account',
    keyHead: 'Eigen sleutel',
    keyNote: 'Een eigen sleutel haalt de grens weg. Hij wordt op de server versleuteld zodra hij binnenkomt en nooit meer getoond – hier niet en nergens anders. Hij werkt op elk apparaat waarop je inlogt.',
    keyOn: 'Je leest met je eigen sleutel. Er wordt niets geteld.',
    keyPaste: 'Plak de sleutel',
    keyRemove: 'Verwijderen',
    keySave: 'Sleutel bewaren',
    level: 'Niveau',
    pro: 'Director’s Cut',
    proBuy: 'Bekijk Director’s Cut',
    proCancelled: 'Er is niets afgeschreven.',
    proHead: 'Subtitle Notes Director’s Cut',
    proLeft: 'nog {n} vandaag',
    proManage: 'Wijzigen of opzeggen',
    proNote: 'Een gratis account heeft {n} lezingen per dag. Daarna wordt de kaart toch gemaakt, met het woordenboek in plaats van het model. Director’s Cut haalt de grens weg – of gebruik je eigen API-sleutel, die ook geen grens heeft. Director’s Cut spreekt ook elk woord uit met de natuurlijke stem van Microsoft, in elke browser.',
    proOn: 'Director’s Cut',
    proOnNote: 'Dit account is Director’s Cut.',
    proThanks: 'Dank je – dit account is Director’s Cut. De telefoon, de browser en de computer weten het bij hun volgende verzoek.',
    deviceAsk: 'Dit account is al ingelogd op het maximale aantal apparaten van een gratis account. Het langst niet gebruikte loskoppelen en hier inloggen?',
    devicesFree: 'Een gratis account kan op {n} apparaten tegelijk ingelogd zijn. Director’s Cut: onbeperkt.',
    devicesPro: 'Director’s Cut: onbeperkt aantal apparaten.',
    devicesUsed: 'In gebruik: {used} van {limit}',
    disconnect: 'Loskoppelen',
    thisDevice: 'dit apparaat',
    title: 'Je woorden',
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
    why: 'Waarom het hier dit betekent', other: 'In een andere betekenis', credit: 'Zinnen van Tatoeba, CC BY 2.0 FR.', real: 'Geschreven door mensen · Tatoeba', newSentence: 'In een zin die je nog niet hebt gezien', inScene: 'In jouw scène', searching: 'Zoeken naar zinnen die mensen schreven…',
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
    account: 'Konto',
    keyHead: 'Egen nyckel',
    keyNote: 'En egen nyckel tar bort taket. Den krypteras på servern så fort den kommer fram och visas aldrig igen – varken här eller någon annanstans. Den fungerar på alla enheter du loggar in på.',
    keyOn: 'Du läser med din egen nyckel. Inget räknas.',
    keyPaste: 'Klistra in nyckeln',
    keyRemove: 'Ta bort',
    keySave: 'Spara nyckeln',
    level: 'Nivå',
    pro: 'Director’s Cut',
    proBuy: 'Se Director’s Cut',
    proCancelled: 'Inget drogs.',
    proHead: 'Subtitle Notes Director’s Cut',
    proLeft: '{n} kvar i dag',
    proManage: 'Ändra eller avsluta',
    proNote: 'Ett gratiskonto har {n} läsningar om dagen. Efter det skapas kortet ändå, med ordboken i stället för modellen. Director’s Cut tar bort taket – eller använd din egen API-nyckel, som inte heller har något tak. Director’s Cut läser också varje ord med Microsofts naturliga röst, i alla webbläsare.',
    proOn: 'Director’s Cut',
    proOnNote: 'Det här kontot är Director’s Cut.',
    proThanks: 'Tack – det här kontot är Director’s Cut. Telefonen, webbläsaren och datorn får veta det vid nästa förfrågan.',
    deviceAsk: 'Kontot är redan inloggat på så många enheter som ett gratiskonto tillåter. Koppla från den som använts för längst sedan och logga in här?',
    devicesFree: 'Ett gratiskonto kan vara inloggat på {n} enheter samtidigt. Director’s Cut: hur många som helst.',
    devicesPro: 'Director’s Cut: obegränsat antal enheter.',
    devicesUsed: 'Används: {used} av {limit}',
    disconnect: 'Koppla från',
    thisDevice: 'den här enheten',
    title: 'Dina ord',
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
    why: 'Varför det betyder detta här', other: 'I en annan betydelse', credit: 'Meningar från Tatoeba, CC BY 2.0 FR.', real: 'Skriven av människor · Tatoeba', newSentence: 'I en mening du inte har sett', inScene: 'I din scen', searching: 'Letar efter meningar som människor skrivit…',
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
    account: 'Tili',
    keyHead: 'Oma avain',
    keyNote: 'Oma avain poistaa rajan. Se salataan palvelimella heti saapuessaan, eikä sitä näytetä enää koskaan – ei täällä eikä missään muualla. Se toimii kaikilla laitteilla, joille kirjaudut.',
    keyOn: 'Luet omalla avaimellasi. Mitään ei lasketa.',
    keyPaste: 'Liitä avain',
    keyRemove: 'Poista',
    keySave: 'Tallenna avain',
    level: 'Taso',
    pro: 'Director’s Cut',
    proBuy: 'Katso Director’s Cut',
    proCancelled: 'Mitään ei veloitettu.',
    proHead: 'Subtitle Notes Director’s Cut',
    proLeft: 'tänään jäljellä {n}',
    proManage: 'Muuta tai peru',
    proNote: 'Ilmaisella tilillä on {n} lukua päivässä. Sen jälkeen kortti tehdään silti, sanakirjalla mallin sijaan. Director’s Cut poistaa rajan – tai käytä omaa API-avaintasi, jossa ei myöskään ole rajaa. Director’s Cut lausuu myös jokaisen sanan Microsoftin luonnollisella äänellä missä tahansa selaimessa.',
    proOn: 'Director’s Cut',
    proOnNote: 'Tämä tili on Director’s Cut.',
    proThanks: 'Kiitos – tämä tili on Director’s Cut. Puhelin, selain ja tietokone saavat tietää seuraavalla pyynnöllä.',
    deviceAsk: 'Tili on jo kirjautuneena niin monella laitteella kuin ilmainen tili sallii. Poistetaanko pisimpään käyttämätön laite ja kirjaudutaan tähän?',
    devicesFree: 'Ilmainen tili voi olla kirjautuneena {n} laitteella kerrallaan. Director’s Cut: rajattomasti.',
    devicesPro: 'Director’s Cut: rajaton määrä laitteita.',
    devicesUsed: 'Käytössä: {used} / {limit}',
    disconnect: 'Poista',
    thisDevice: 'tämä laite',
    title: 'Sanasi',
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
    why: 'Miksi se tarkoittaa tässä tätä', other: 'Toisessa merkityksessä', credit: 'Lauseet Tatoebasta, CC BY 2.0 FR.', real: 'Ihmisten kirjoittama · Tatoeba', newSentence: 'Lauseessa, jota et ole nähnyt', inScene: 'Omassa kohtauksessasi', searching: 'Etsitään ihmisten kirjoittamia lauseita…',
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
    account: 'Hesap',
    keyHead: 'Kendi anahtarınız',
    keyNote: 'Kendi anahtarınız sınırı kaldırır. Sunucuya ulaştığı anda şifrelenir ve bir daha asla gösterilmez – ne burada ne başka yerde. Giriş yaptığınız her cihazda çalışır.',
    keyOn: 'Kendi anahtarınızla okuyorsunuz. Hiçbir şey sayılmaz.',
    keyPaste: 'Anahtarı yapıştırın',
    keyRemove: 'Kaldır',
    keySave: 'Anahtarı kaydet',
    level: 'Seviye',
    pro: 'Director’s Cut',
    proBuy: 'Director’s Cut’a göz at',
    proCancelled: 'Hiçbir ücret alınmadı.',
    proHead: 'Subtitle Notes Director’s Cut',
    proLeft: 'bugün {n} kaldı',
    proManage: 'Değiştir veya iptal et',
    proNote: 'Ücretsiz hesabın günde {n} okuması var. Sonrasında kart yine de oluşturulur; model yerine sözlükle. Director’s Cut sınırı kaldırır – ya da sınırı olmayan kendi API anahtarınızı kullanın. Director’s Cut ayrıca her kelimeyi her tarayıcıda Microsoft’un doğal sesiyle seslendirir.',
    proOn: 'Director’s Cut',
    proOnNote: 'Bu hesap Director’s Cut.',
    proThanks: 'Teşekkürler – bu hesap Director’s Cut. Telefon, tarayıcı ve bilgisayar bir sonraki istekte bunu öğrenecek.',
    deviceAsk: 'Bu hesap zaten ücretsiz hesabın izin verdiği sayıda cihazda açık. En uzun süredir kullanılmayanın bağlantısı kesilip burada giriş yapılsın mı?',
    devicesFree: 'Ücretsiz hesap aynı anda {n} cihazda açık olabilir. Director’s Cut: sınırsız.',
    devicesPro: 'Director’s Cut: sınırsız cihaz.',
    devicesUsed: 'Kullanımda: {used} / {limit}',
    disconnect: 'Bağlantıyı kes',
    thisDevice: 'bu cihaz',
    title: 'Kelimeleriniz',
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
    why: 'Burada neden bu anlama geliyor', other: 'Başka bir anlamda', credit: 'Cümleler Tatoeba’dan, CC BY 2.0 FR.', real: 'İnsanlar tarafından yazıldı · Tatoeba', newSentence: 'Daha önce görmediğiniz bir cümlede', inScene: 'Sizin sahnenizde', searching: 'İnsanların yazdığı cümleler aranıyor…',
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
  pt: [["Colecionador", "Palavras guardadas: {n}"], ["Zapping", "Séries diferentes: {n}"], ["Rede larga", "Vídeos diferentes: {n}"], ["Mergulho", "Episódios de uma série: {n}"], ["Livro de frases", "Expressões, não palavras soltas: {n}"], ["Arquivadas", "Palavras aprendidas: {n}"]],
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
<link rel="icon" href="${brandFavicon}">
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
  .mark { display:block; width:34px; height:34px; }
  .mark svg { display:block; width:100%; height:100%; }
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
  /* The level, above the tiers it is made of. A line, not a trophy case. */
  .level { display:flex; align-items:center; gap:12px; margin:0 0 18px }
  .level b { font-size:13px; font-weight:800; color:var(--accent); white-space:nowrap }
  .level .bar { flex:1; height:6px; border-radius:3px; background:var(--wash); overflow:hidden }
  .level .bar span { display:block; height:100%; border-radius:3px; background:var(--accent);
                     transition:width .5s cubic-bezier(.2,.7,.3,1) }
  .level em { font-style:normal; font-size:12.5px; color:var(--soft);
              font-variant-numeric:tabular-nums; white-space:nowrap }

  /* The settings used to be one 560px column in a 1120px page - a phone
     screen in the middle of a desktop. They are cards across the full width
     now, two or three to a row, one to a row on a narrow window. */
  #settings { display:grid; gap:14px; align-items:stretch;
              grid-template-columns:repeat(auto-fill, minmax(min(100%, 340px), 1fr)) }
  .panel { padding:20px; border:1px solid var(--hair); border-radius:14px;
           background:var(--card) }
  .panel h3 { margin:0 0 4px; font-size:16px }
  .device-row { display:flex; align-items:center; justify-content:space-between; gap:10px;
                padding:8px 0; border-top:1px solid var(--hair) }
  .device-row em { color:var(--soft); font-style:normal; font-size:13px }
  .panel p { margin:0 0 14px; color:var(--soft); font-size:13.5px }
  .panel select, .panel input { width:100%; padding:10px 12px; border:1px solid var(--hair);
                  border-radius:10px; background:var(--paper); color:var(--ink) }
  .panel input { margin-top:10px; font:inherit; outline-color:var(--accent) }
  .panel select + input { margin-bottom:14px }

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
  /* Example sentences: the sentence loud, its reading under it; one somebody
     wrote carries its source as a quiet link. */
  .exs { margin:0; padding:0; list-style:none }
  .exs li { padding:9px 0 }
  .exs li + li { border-top:1px dashed var(--hair) }
  .exs .tag { display:inline-block; margin-bottom:5px; padding:2px 9px; font-size:12px }
  .exs .ex { display:block; font-weight:620; overflow-wrap:anywhere }
  .exs .tr { display:block; margin-top:2px; color:var(--soft); font-size:14px; overflow-wrap:anywhere }
  .exs .real { display:inline-block; margin-top:4px; color:var(--soft); font-size:12px; font-weight:700;
               text-decoration:none }
  .exs .real:hover, .exs .real:focus-visible { color:var(--accent); text-decoration:underline }
  .sheet .sub { margin-top:4px; color:var(--soft) }
  .credit { margin-top:8px; color:var(--soft); font-size:12px }
  #study .cue { margin-top:18px; color:var(--accent); font-size:12px; font-weight:800;
                text-transform:uppercase; letter-spacing:.07em }
  #study .gloss { margin-top:12px; color:var(--soft) }

  #login { max-width:420px; margin:12dvh auto; text-align:center }
  #login h2 { font-size:27px; letter-spacing:-.03em }
  #login p { color:var(--soft) }
  #google { display:flex; justify-content:center; margin-top:20px }
</style></head><body>
<header>
  <div class="mark">${brandIcon()}</div>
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
  var T = ${JSON.stringify({ ...SAY.en, ...SAY[code] })};
  var LANG = ${JSON.stringify(code)};
  var GOALS = ${JSON.stringify(GOAL_NAMES[code] || GOAL_NAMES.en)};
  var LANGS = ${JSON.stringify({
    ru: 'Русский', en: 'English', et: 'Eesti', de: 'Deutsch', fr: 'Français', es: 'Español',
    it: 'Italiano', pt: 'Português', pl: 'Polski', uk: 'Українська', nl: 'Nederlands',
    tr: 'Türkçe', sv: 'Svenska', fi: 'Suomi',
  })};
  var cards = [], learned = [], review = [], me = null, view = 'words', filter = 'active', open = null;
  // Cards missed in this practice: they come back in their own scene.
  var missed = {};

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
  // This script is a template literal, not String.raw: a backslash must be
  // written twice to reach the browser. /\s+/ arrived as /s+/ and every word
  // with an "s" in it counted as several words (its synonyms were hidden).
  var manyWords = function (card) { return picked(card).split(/\\s+/).length > 1; };
  var label = function (card) {
    return picked(card) || card.focus_phrase || card.focus_word || '';
  };
  var meaning = function (card) {
    return card.translation || card.focus_translation || '';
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
  // Where an expression stands in a sentence, inflected or not: whole words
  // as written, or every word by its beginning, in order, at most one word
  // apart ("spill the beans" in "he spilled the beans"). The app's
  // expressionSpan, line for line, so both highlight the same thing.
  var spanOf = function (sentence, expression) {
    var lower = String(sentence || '').toLowerCase();
    var wanted = String(expression || '').trim().toLowerCase();
    if (!wanted) return null;
    var letter = /[\\p{L}\\p{N}]/u;
    var edge = function (at) { return at < 0 || at >= lower.length || !letter.test(lower[at]); };
    for (var at = lower.indexOf(wanted); at >= 0; at = lower.indexOf(wanted, at + 1)) {
      if (edge(at - 1) && edge(at + wanted.length)) return [at, at + wanted.length];
    }
    var word = /[\\p{L}\\p{N}]+(?:['’-][\\p{L}\\p{N}]+)*/gu;
    var parts = wanted.match(word) || [];
    var tokens = [], found;
    while ((found = word.exec(lower))) tokens.push({ text: found[0], start: found.index, end: found.index + found[0].length });
    if (!parts.length) return null;
    var fits = function (token, part) {
      if (part.length <= 3) return token === part;
      return token.indexOf(part.slice(0, Math.max(3, part.length - 2))) === 0 && token.length <= part.length + 4;
    };
    for (var first = 0; first < tokens.length; first++) {
      if (!fits(tokens[first].text, parts[0])) continue;
      var last = first, matched = 1;
      while (matched < parts.length) {
        var next = [last + 1, last + 2].filter(function (index) {
          return index < tokens.length && fits(tokens[index].text, parts[matched]);
        })[0];
        if (next === undefined) break;
        last = next;
        matched += 1;
      }
      if (matched === parts.length) return [tokens[first].start, tokens[last].end];
    }
    return null;
  };
  // A line with the first of the phrases found in it marked.
  var marked = function (line, phrases) {
    for (var i = 0; i < phrases.length; i++) {
      var span = phrases[i] ? spanOf(line, phrases[i]) : null;
      if (span) {
        return esc(line.slice(0, span[0])) + '<mark>' + esc(line.slice(span[0], span[1])) + '</mark>' +
          esc(line.slice(span[1]));
      }
    }
    return esc(line);
  };
  var phrasesOf = function (card) { return [label(card), card.focus_phrase, card.focus_word]; };
  var contextHtml = function (card) { return marked(contextLine(card), phrasesOf(card)); };
  var tatoeba = function (id) { return 'https://tatoeba.org/en/sentences/show/' + encodeURIComponent(id); };
  // The sentence a review shows instead of the scene, as in the app: none for
  // a new card or one just missed, then another real sentence each time.
  var practiceOf = function (card) {
    var list = card.practice || [];
    var step = Number(card.review_step || 0);
    return step < 1 || !list.length || missed[card.id] ? null : list[(step - 1) % list.length];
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
    if (!reply.ok) {
      var failure = new Error(data.detail || 'Could not reach the library');
      failure.code = data.code || '';
      throw failure;
    }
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
    followExamples(id, 0);
  }

  // The real sentences are sorted on the server after the reading; while
  // they are on their way, look again a few times as long as the same card
  // stays open. Nothing is asked for - the server does it by itself.
  function followExamples(id, looks) {
    if (!open || open.id !== id || !open.examples_pending || looks >= 6) return;
    setTimeout(async function () {
      if (!open || open.id !== id) return;
      try {
        var item = await request('/selections/' + encodeURIComponent(id));
        if (!open || open.id !== id) return;
        if (looks + 1 >= 6) item.examples_pending = false;
        // Redrawn under somebody writing their own wording: keep what they wrote.
        var field = $('mine-text');
        var typed = field ? field.value : '';
        var typing = field && document.activeElement === field;
        open = item;
        drawSheet(item);
        if (typed) $('mine-text').value = typed;
        if (typing) $('mine-text').focus();
        followExamples(id, looks + 1);
      } catch (error) {}
    }, 4000);
  }

  function part(title, value) {
    if (!value) return '';
    return '<section><label>' + esc(title) + '</label><p>' + esc(value) + '</p></section>';
  }

  // One sentence of a list: the sentence, its reading, and for one somebody
  // wrote, where it lives on Tatoeba - which its licence asks to show.
  function sentenceHtml(example, sense) {
    return '<li>' + (sense ? '<span class="tag">' + esc(sense) + '</span>' : '') +
      '<span class="ex">' + esc(example.text) + '</span>' +
      (example.translation ? '<span class="tr">' + esc(example.translation) + '</span>' : '') +
      (example.id ? '<a class="real" href="' + esc(tatoeba(example.id)) + '" target="_blank" rel="noopener">' +
        esc(T.real) + ' ↗</a>' : '') + '</li>';
  }

  // The card's examples as the app shows them: real sentences in this sense
  // first, the model's to make up three, never the same sentence twice; the
  // same words in other senses apart.
  function examplesHtml(item) {
    var life = item.life || { same: [], other: [] };
    var keyOf = function (text) { return String(text).toLowerCase().replace(/[^\\p{L}\\p{N}]+/gu, ' ').trim(); };
    var seen = {}, shown = [];
    life.same.concat((item.examples || []).map(function (example) {
      return typeof example === 'string' ? { text: example } : example;
    })).forEach(function (example) {
      var key = keyOf(example.text || '');
      if (!key || seen[key] || shown.length >= 3) return;
      seen[key] = true;
      shown.push(example);
    });
    var credit = '<p class="credit">' + esc(T.credit) + '</p>';
    var real = shown.some(function (example) { return example.id; });
    return (shown.length || item.examples_pending
      ? '<section><label>' + esc(T.examples) + '</label><ul class="exs">' +
        shown.map(function (example) { return sentenceHtml(example); }).join('') + '</ul>' +
        (item.examples_pending ? '<p class="note">' + esc(T.searching) + '</p>' : '') +
        (real ? credit : '') + '</section>'
      : '') +
      (life.other.length
        ? '<section><label>' + esc(T.other) + '</label><ul class="exs">' +
          life.other.map(function (sentence) { return sentenceHtml(sentence, sentence.sense); }).join('') +
          '</ul>' + credit + '</section>'
        : '');
  }

  function drawSheet(item) {
    var synonyms = (item.synonyms || []).filter(Boolean);
    var line = contextLine(item);
    $('sheet').innerHTML =
      '<button class="ghost close" id="close" aria-label="Close">✕</button>' +
      '<h2>' + esc(label(item)) + '</h2>' +
      '<div class="big">' + esc(meaning(item)) + '</div>' +
      (!manyWords(item) && synonyms.length ? '<section><label>' + esc(T.synonyms) + '</label><div class="tags">' +
        synonyms.map(function (word) { return '<span class="tag">' + esc(word) + '</span>'; }).join('') +
        '</div></section>' : '') +
      part(T.why, item.explain) +
      part(T.literal, item.sense_note) +
      (line ? '<section><label>' + esc(T.context) + '</label><p>' + contextHtml(item) + '</p>' +
        (item.context_translation ? '<p class="sub">' + esc(item.context_translation) + '</p>' : '') +
        '</section>' : '') +
      // The whole line's reading, unless it is word for word what the card
      // already says in large type - which, for most cards, it is.
      part(T.full, item.translation && item.translation !== meaning(item) ? item.translation : '') +
      part(T.variants, (item.variants || []).join('\\n')) +
      examplesHtml(item) +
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
        followExamples(fresh.id, 0);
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
    // A card already remembered once is asked in a real sentence it has not
    // been seen in; the answer then brings its own scene back.
    var sentence = practiceOf(item);
    var scene = contextLine(item) ? '<div class="line">' + contextHtml(item) + '</div>' : '';
    $('study').innerHTML =
      '<div class="bar"><span style="width:' + Math.round((session / total) * 100) + '%"></span></div>' +
      '<div class="ask">' +
        '<div class="prompt">' + esc(label(item)) + '</div>' +
        (sentence
          ? '<div class="cue">' + esc(T.newSentence) + '</div>' +
            '<div class="line">' + marked(sentence.text, phrasesOf(item)) + '</div>'
          : scene) +
        (revealed ? '<div class="answer">' + esc(meaning(item)) + '</div>' : '') +
        (revealed && sentence
          ? '<div class="gloss">' + esc(sentence.translation) + '</div>' +
            (scene ? '<div class="cue">' + esc(T.inScene) + '</div>' + scene : '') +
            '<ul class="exs"><li><a class="real" href="' + esc(tatoeba(sentence.id)) +
              '" target="_blank" rel="noopener">' + esc(T.real) + ' ↗</a></li></ul>'
          : '') +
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
    if (result === 'again') missed[id] = true;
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
    // A word saved is ten, one retired to Learned is another twenty-five, and
    // an achievement tier is sixty - the same three numbers the app adds up,
    // over the same levels, which start at 50*L*(L-1).
    var xp = (cards.length + learned.length) * 10 + learned.length * 25 + unlocked * 60;
    var step = function (n) { return 50 * n * (n - 1); };
    var rank = 1;
    while (step(rank + 1) <= xp) rank++;
    var into = xp - step(rank), span = step(rank + 1) - step(rank);

    $('goals').innerHTML = '<p class="count" style="margin:0 0 6px">' + unlocked + ' ' + esc(T.unlocked) + '</p>' +
      '<div class="level"><b>' + esc(T.level) + ' ' + rank + '</b>' +
      '<span class="bar"><span style="width:' + Math.round(into / span * 100) + '%"></span></span>' +
      '<em>' + into + ' / ' + span + '</em></div>' +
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
            : T.proNote.replace('{n}', String((usage && usage.smart_per_day) || 10))) + '</p>' +
        '<a class="go" id="proLink" href="' + proHref() + '">' +
        esc((usage && usage.plan === 'pro') ? T.proManage : T.proBuy) + '</a></div>' +
      keyPanel() +
      '<div class="panel"><h3>' + esc(T.exportAnki) + '</h3><p>' + esc(T.exportNote) + '</p>' +
        '<button class="go" id="anki">' + esc(T.exportAnki) + '</button></div>' +
      '<div class="panel"><h3>' + esc(T.account) + '</h3>' +
        '<p>' + esc(me ? me.email : '') + '</p>' +
        '<button class="ghost" id="leave">' + esc(T.signout) + '</button> ' +
        '<button class="ghost danger" id="wipe">' + esc(T.deleteAccount) + '</button></div>' +
      '<div class="panel"><h3>' + esc(T.devicesHead) + '</h3><p id="devices-note"></p>' +
        '<div id="devices"></div></div>';

    wireKey();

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
    $('leave').onclick = async function () {
      if (localStorage.getItem(KEY + '-own')) {
        await request('/devices/leave', 'POST').catch(function () {});
      }
      localStorage.removeItem(KEY);
      localStorage.removeItem(KEY + '-own');
      location.reload();
    };
    loadDevices();
    $('wipe').onclick = async function () {
      if (!confirm(T.deleteAccount + '?')) return;
      await request('/me', 'DELETE');
      localStorage.removeItem(KEY);
      location.reload();
    };
  }

  /// Where this account is signed in, and a way to free a place. A free
  /// account has two; the list is how a person chooses which one to give up.
  async function loadDevices() {
    try {
      var data = await request('/devices');
      $('devices-note').textContent = data.device_limit
        ? T.devicesFree.replace('{n}', String(data.device_limit)) + ' ' +
          T.devicesUsed.replace('{used}', String(data.devices_used)).replace('{limit}', String(data.device_limit))
        : T.devicesPro;
      $('devices').innerHTML = (data.devices || []).map(function (device) {
        return '<div class="device-row"><span>' + esc(device.name) +
          (device.current ? ' <em>(' + esc(T.thisDevice) + ')</em>' : '') + '</span>' +
          (device.current ? '' : '<button class="ghost" data-device="' + esc(device.id) + '">' + esc(T.disconnect) + '</button>') +
          '</div>';
      }).join('');
      $('devices').querySelectorAll('[data-device]').forEach(function (button) {
        button.onclick = async function () {
          button.disabled = true;
          await request('/devices/' + encodeURIComponent(button.getAttribute('data-device')), 'DELETE').catch(function () {});
          loadDevices();
        };
      });
    } catch (error) { $('devices-note').textContent = error.message; }
  }

  /// The four services the server will accept a key for. The list lives on the
  /// server too, and a key for anything else is refused there rather than here
  /// - this is only what a person can pick from.
  var PROVIDERS = [['openai', 'OpenAI'], ['anthropic', 'Anthropic'],
                   ['gemini', 'Google Gemini'], ['openrouter', 'OpenRouter']];

  function providerName(id) {
    for (var i = 0; i < PROVIDERS.length; i++) if (PROVIDERS[i][0] === id) return PROVIDERS[i][1];
    return id;
  }

  function keyPanel() {
    var own = me && me.own_key;
    return '<div class="panel"><h3>' + esc(T.keyHead) + '</h3>' +
      '<p>' + esc(own ? T.keyOn : T.keyNote) + '</p>' +
      (own ? '<p class="count" style="margin:-8px 0 14px">' +
        esc(providerName(own.provider)) + ' · ' + esc(own.hint || '') + '</p>' : '') +
      '<select id="keyWho">' + PROVIDERS.map(function (item) {
        return '<option value="' + item[0] + '"' +
          (own && own.provider === item[0] ? ' selected' : '') + '>' + esc(item[1]) + '</option>';
      }).join('') + '</select>' +
      // A password field, so a key does not sit in plain sight on a shared
      // screen, and so no browser offers to remember it as a search term.
      '<input id="keyValue" type="password" autocomplete="off" spellcheck="false" ' +
        'placeholder="' + esc(T.keyPaste) + '">' +
      '<button class="go" id="keySave">' + esc(T.keySave) + '</button>' +
      (own ? ' <button class="ghost" id="keyDrop">' + esc(T.keyRemove) + '</button>' : '') +
      '<div class="note" id="keyNote"></div></div>';
  }

  function wireKey() {
    $('keySave').onclick = async function () {
      var value = $('keyValue').value.trim();
      if (!value) return;
      $('keyNote').textContent = T.working;
      try {
        await request('/ai-key', 'PUT', { provider: $('keyWho').value, key: value });
        me = await request('/me');
        usage = await request('/usage').catch(function () { return usage; });
        renderSettings();
        dressPro();
        toast(T.keyOn);
      } catch (error) { $('keyNote').textContent = error.message; }
    };
    if ($('keyDrop')) $('keyDrop').onclick = async function () {
      $('keyNote').textContent = T.working;
      try {
        await request('/ai-key', 'DELETE');
        me = await request('/me');
        usage = await request('/usage').catch(function () { return usage; });
        renderSettings();
        dressPro();
      } catch (error) { $('keyNote').textContent = error.message; }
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
      $('login-note').textContent = (error.code === 'unauthorized' || error.code === 'session_expired' ||
        error.message === 'Unauthorized') ? '' : error.message;
    }
  }

  async function signedIn(accessToken) {
    $('login-note').textContent = T.working;
    try {
      var data;
      try {
        data = await request('/auth/google-access', 'POST', { access_token: accessToken });
      } catch (error) {
        if (error.code !== 'device_limit' || !confirm(T.deviceAsk)) throw error;
        data = await request('/auth/google-access', 'POST', { access_token: accessToken, replace_oldest: true });
      }
      localStorage.setItem(KEY, data.token);
      // This page opened a device of its own; signing out here closes it. A
      // session handed over by the extension belongs to the extension.
      localStorage.setItem(KEY + '-own', '1');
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
      localStorage.removeItem(KEY + '-own');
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
