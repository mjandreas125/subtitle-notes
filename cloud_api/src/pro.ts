import { brandFavicon, brandIcon } from './brand';

/**
 * The page where somebody buys Pro.
 *
 * It wears the landing page's clothes on purpose - the same paper, the same
 * accent, the same type - because arriving here from the extension should feel
 * like the same product rather than a payment form somebody bolted on.
 *
 * The copy exists in English and Russian, the two languages the author reads.
 * Every other language falls back to English rather than being machine
 * translated: an unverified sentence about money is worse than a sentence in
 * a language the reader can at least recognise. The other twelve are a
 * translation job, not a code change.
 */

const TEXT: Record<string, Record<string, string>> = {
  en: {
    title: 'Subtitle Notes Director’s Cut',
    lede: 'Everything stays free. Director’s Cut removes the ceilings.',
    freeHead: 'What stays free, always',
    freeBody: 'The gesture, the reading in context, saving, your library, revision on a '
      + 'schedule, and export to Anki. None of that is going behind a wall - not now, '
      + 'not later.',
    ceilingHead: 'The ceiling',
    ceilingBody: 'A free account gets {n} readings a day. Past that a card is still made, '
      + 'from the dictionary rather than the model, and it says so. Nothing stops '
      + 'mid-scene and nothing asks you to pay while a film is paused.',
    devicesBody: 'A free account can be signed in on two devices at once - the phone and '
      + 'the browser, say. Signing in on a third asks you to disconnect one of the '
      + 'others first; the words stay in the account either way.',
    proHead: 'What Director’s Cut adds',
    proOne: 'No daily ceiling.',
    proThree: 'Your own API key instead, if you would rather pay the model directly - '
      + 'that has no ceiling either, and it is free.',
    proFour: 'Any number of devices at once: the phone, the browser, the computer and '
      + 'whatever comes next.',
    proFive: 'Natural voices for every word you listen to - Microsoft’s, in any browser, for some eighty languages.',
    yearly: 'A year',
    monthly: 'A month',
    yearlyNote: 'Two months less than paying monthly',
    monthlyNote: 'Cancel whenever',
    buy: 'Continue to payment',
    signedOut: 'Open this page from the app, the extension or your library, so it knows who you are.',
    done: 'Thank you. Your account is Director’s Cut - the phone, the browser and the computer '
      + 'will know at their next request. Nothing to restore anywhere.',
    cancelled: 'Nothing was charged. The free account is unchanged.',
    manage: 'Change or cancel',
    already: 'This account is Director’s Cut.',
    working: 'Taking you to Stripe…',
    back: 'Back to your words',
    haveHead: 'You have Director’s Cut',
    haveBody: 'This account has no daily ceiling: every reading is the full one, and the '
      + 'slow, careful model is there whenever you ask for it. It works the same in the '
      + 'browser, on the phone and on the computer, because it belongs to the account '
      + 'rather than to a device.',
    haveManage: 'Change or cancel',
    haveNote: 'Cancelling keeps Director’s Cut until the end of the period you have paid for.',
    perMonth: '/mo',
    perYear: '/yr',
  },
  ru: {
    title: 'Subtitle Notes Director’s Cut',
    lede: 'Всё остаётся бесплатным. Director’s Cut снимает потолки.',
    freeHead: 'Что бесплатно всегда',
    freeBody: 'Жест, разбор реплики, сохранение, библиотека, повторение по расписанию '
      + 'и выгрузка в Anki. Ничего из этого за забор не уедет — ни сейчас, ни потом.',
    ceilingHead: 'Потолок',
    ceilingBody: 'Бесплатному аккаунту — {n} разборов в день. Дальше карточка всё равно '
      + 'делается, только словарём, а не моделью, и честно об этом говорит. '
      + 'Ничего не обрывается посреди сцены и никто не просит денег на паузе.',
    devicesBody: 'Бесплатный аккаунт можно подключить к двум устройствам одновременно — '
      + 'например, к телефону и браузеру. При входе на третьем попросят сначала '
      + 'отключить одно из них; слова в аккаунте остаются в любом случае.',
    proHead: 'Что добавляет Director’s Cut',
    proOne: 'Потолка нет.',
    proThree: 'Либо свой ключ, если удобнее платить модели напрямую — там потолка тоже '
      + 'нет, и это бесплатно.',
    proFour: 'Сколько угодно устройств одновременно: телефон, браузер, компьютер и всё, '
      + 'что появится потом.',
    proFive: 'Естественные голоса для всего, что вы слушаете, - голоса Microsoft в любом браузере, примерно для восьмидесяти языков.',
    yearly: 'Год',
    monthly: 'Месяц',
    yearlyNote: 'На два месяца дешевле помесячного',
    monthlyNote: 'Отмена в любой момент',
    buy: 'Перейти к оплате',
    signedOut: 'Открой эту страницу из приложения, расширения или библиотеки, чтобы она знала, кто ты.',
    done: 'Спасибо. Аккаунт теперь Director’s Cut — телефон, браузер и компьютер узнают об этом '
      + 'при следующем запросе. Ничего нигде восстанавливать не нужно.',
    cancelled: 'Ничего не списано. Бесплатный аккаунт не изменился.',
    manage: 'Изменить или отменить',
    already: 'Этот аккаунт — Director’s Cut.',
    working: 'Открываю Stripe…',
    back: 'Назад к своим словам',
    haveHead: 'У тебя есть Director’s Cut',
    haveBody: 'У этого аккаунта нет дневного потолка: каждый разбор полный, а медленная, '
      + 'вдумчивая модель доступна тогда, когда попросишь. Одинаково работает в браузере, '
      + 'на телефоне и на компьютере — потому что подписка принадлежит аккаунту, а не устройству.',
    haveManage: 'Изменить или отменить',
    haveNote: 'После отмены Director’s Cut работает до конца оплаченного периода.',
    perMonth: '/мес',
    perYear: '/год',
  },
  et: {
    title: 'Subtitle Notes Director’s Cut',
    lede: 'Kõik jääb tasuta. Director’s Cut eemaldab piirangud.',
    freeHead: 'Mis jääb alati tasuta',
    freeBody: 'Žest, lause lugemine kontekstis, salvestamine, sinu sõnavara, kordamine ajakava järgi ja eksport Ankisse. Midagi sellest ei lähe tasu taha – ei praegu ega hiljem.',
    ceilingHead: 'Piirang',
    ceilingBody: 'Tasuta kontol on {n} lugemist päevas. Pärast seda tehakse kaart ikkagi, lihtsalt sõnastiku, mitte mudeli abil, ja see öeldakse ausalt välja. Midagi ei katke keset stseeni ja keegi ei küsi pausi ajal raha.',
    devicesBody: 'Tasuta konto võib olla korraga sisse logitud kahes seadmes – näiteks telefonis ja brauseris. Kolmandas sisse logides palutakse enne üks neist lahti ühendada; sõnad jäävad kontole igal juhul.',
    proHead: 'Mida Director’s Cut lisab',
    proOne: 'Päevast piirangut pole.',
    proThree: 'Või hoopis oma API-võti, kui eelistad mudeli eest otse maksta – ka sellel pole piirangut ja see on tasuta.',
    proFour: 'Ükskõik mitu seadet korraga: telefon, brauser, arvuti ja kõik, mis tuleb hiljem.',
    proFive: 'Loomulikud hääled kõigele, mida kuulad – Microsofti omad, igas brauseris, umbes kaheksakümnes keeles.',
    yearly: 'Aasta',
    monthly: 'Kuu',
    yearlyNote: 'Kaks kuud odavam kui kuupõhiselt',
    monthlyNote: 'Tühista millal tahes',
    buy: 'Jätka maksmisega',
    signedOut: 'Ava see leht rakendusest, laiendusest või sõnavarast, et see teaks, kes sa oled.',
    done: 'Aitäh. Sinu konto on nüüd Director’s Cut – telefon, brauser ja arvuti saavad sellest teada järgmise päringuga. Kuskil pole midagi vaja taastada.',
    cancelled: 'Midagi ei võetud. Tasuta konto on muutmata.',
    manage: 'Muuda või tühista',
    already: 'See konto on Director’s Cut.',
    working: 'Suunan Stripe’i…',
    back: 'Tagasi oma sõnade juurde',
    haveHead: 'Sul on Director’s Cut',
    haveBody: 'Sellel kontol pole päevast piirangut: iga lugemine on täielik ja aeglane, põhjalik mudel on olemas siis, kui seda palud. See töötab ühtemoodi brauseris, telefonis ja arvutis, sest kuulub kontole, mitte seadmele.',
    haveManage: 'Muuda või tühista',
    haveNote: 'Tühistamise järel kehtib Director’s Cut makstud perioodi lõpuni.',
    perMonth: '/kuu',
    perYear: '/aasta',
  },
  de: {
    title: 'Subtitle Notes Director’s Cut',
    lede: 'Alles bleibt kostenlos. Director’s Cut hebt die Grenzen auf.',
    freeHead: 'Was immer kostenlos bleibt',
    freeBody: 'Die Geste, das Lesen im Kontext, das Speichern, deine Wortsammlung, Wiederholung nach Plan und der Export nach Anki. Nichts davon kommt hinter eine Bezahlschranke – weder jetzt noch später.',
    ceilingHead: 'Die Grenze',
    ceilingBody: 'Ein kostenloses Konto hat {n} Lesungen am Tag. Danach wird die Karte trotzdem erstellt, nur mit dem Wörterbuch statt mit dem Modell, und das wird auch gesagt. Nichts bricht mitten in einer Szene ab, und niemand verlangt Geld, während ein Film pausiert.',
    devicesBody: 'Ein kostenloses Konto kann auf zwei Geräten gleichzeitig angemeldet sein – etwa Handy und Browser. Wer sich auf einem dritten anmeldet, wird gebeten, zuerst eines davon zu trennen; die Wörter bleiben so oder so im Konto.',
    proHead: 'Was Director’s Cut dazu bringt',
    proOne: 'Keine Tagesgrenze.',
    proThree: 'Oder dein eigener API-Schlüssel, wenn du das Modell lieber direkt bezahlst – auch ohne Grenze und kostenlos.',
    proFour: 'Beliebig viele Geräte gleichzeitig: Handy, Browser, Computer und was noch kommt.',
    proFive: 'Natürliche Stimmen für alles, was du dir anhörst – die von Microsoft, in jedem Browser, für rund achtzig Sprachen.',
    yearly: 'Ein Jahr',
    monthly: 'Ein Monat',
    yearlyNote: 'Zwei Monate günstiger als monatlich',
    monthlyNote: 'Jederzeit kündbar',
    buy: 'Weiter zur Zahlung',
    signedOut: 'Öffne diese Seite aus der App, der Erweiterung oder deiner Wortsammlung, damit sie weiß, wer du bist.',
    done: 'Danke. Dein Konto ist jetzt Director’s Cut – Handy, Browser und Computer erfahren es bei der nächsten Anfrage. Nirgends muss etwas wiederhergestellt werden.',
    cancelled: 'Es wurde nichts berechnet. Das kostenlose Konto bleibt unverändert.',
    manage: 'Ändern oder kündigen',
    already: 'Dieses Konto ist Director’s Cut.',
    working: 'Weiter zu Stripe…',
    back: 'Zurück zu deinen Wörtern',
    haveHead: 'Du hast Director’s Cut',
    haveBody: 'Dieses Konto hat keine Tagesgrenze: Jede Lesung ist vollständig, und das langsame, gründliche Modell ist da, wann immer du es willst. Es funktioniert im Browser, auf dem Handy und am Computer gleich, weil es zum Konto gehört und nicht zu einem Gerät.',
    haveManage: 'Ändern oder kündigen',
    haveNote: 'Nach der Kündigung bleibt Director’s Cut bis zum Ende des bezahlten Zeitraums.',
    perMonth: '/Monat',
    perYear: '/Jahr',
  },
  fr: {
    title: 'Subtitle Notes Director’s Cut',
    lede: 'Tout reste gratuit. Director’s Cut lève les plafonds.',
    freeHead: 'Ce qui reste gratuit, toujours',
    freeBody: 'Le geste, la lecture en contexte, l’enregistrement, votre bibliothèque, la révision programmée et l’export vers Anki. Rien de tout cela ne passera derrière un mur – ni maintenant, ni plus tard.',
    ceilingHead: 'Le plafond',
    ceilingBody: 'Un compte gratuit a droit à {n} lectures par jour. Au-delà, la carte est quand même créée, avec le dictionnaire plutôt que le modèle, et elle le dit. Rien ne s’arrête en pleine scène et rien ne vous demande de payer pendant une pause.',
    devicesBody: 'Un compte gratuit peut être connecté sur deux appareils à la fois – le téléphone et le navigateur, par exemple. Se connecter sur un troisième demande d’abord d’en déconnecter un ; les mots restent dans le compte dans tous les cas.',
    proHead: 'Ce que Director’s Cut ajoute',
    proOne: 'Pas de plafond quotidien.',
    proThree: 'Ou votre propre clé API, si vous préférez payer le modèle directement – sans plafond non plus, et c’est gratuit.',
    proFour: 'Autant d’appareils que vous voulez en même temps : téléphone, navigateur, ordinateur et ce qui viendra ensuite.',
    proFive: 'Des voix naturelles pour tout ce que vous écoutez – celles de Microsoft, dans n’importe quel navigateur, pour quelque quatre-vingts langues.',
    yearly: 'Un an',
    monthly: 'Un mois',
    yearlyNote: 'Deux mois de moins qu’au mois',
    monthlyNote: 'Résiliable à tout moment',
    buy: 'Continuer vers le paiement',
    signedOut: 'Ouvrez cette page depuis l’appli, l’extension ou votre bibliothèque, pour qu’elle sache qui vous êtes.',
    done: 'Merci. Votre compte est Director’s Cut – le téléphone, le navigateur et l’ordinateur le sauront à leur prochaine requête. Rien à restaurer nulle part.',
    cancelled: 'Rien n’a été débité. Le compte gratuit n’a pas changé.',
    manage: 'Modifier ou résilier',
    already: 'Ce compte est Director’s Cut.',
    working: 'Direction Stripe…',
    back: 'Retour à vos mots',
    haveHead: 'Vous avez Director’s Cut',
    haveBody: 'Ce compte n’a pas de plafond quotidien : chaque lecture est complète, et le modèle lent et soigneux est là quand vous le demandez. Cela marche pareil dans le navigateur, sur le téléphone et sur l’ordinateur, parce que cela appartient au compte et non à un appareil.',
    haveManage: 'Modifier ou résilier',
    haveNote: 'Après résiliation, Director’s Cut reste actif jusqu’à la fin de la période payée.',
    perMonth: '/mois',
    perYear: '/an',
  },
  es: {
    title: 'Subtitle Notes Director’s Cut',
    lede: 'Todo sigue siendo gratis. Director’s Cut quita los límites.',
    freeHead: 'Lo que es gratis, siempre',
    freeBody: 'El gesto, la lectura en contexto, guardar, tu biblioteca, el repaso programado y la exportación a Anki. Nada de eso quedará tras un muro de pago, ni ahora ni después.',
    ceilingHead: 'El límite',
    ceilingBody: 'Una cuenta gratuita tiene {n} lecturas al día. Después la tarjeta se crea igual, con el diccionario en lugar del modelo, y lo dice. Nada se corta a mitad de escena y nadie te pide pagar con la película en pausa.',
    devicesBody: 'Una cuenta gratuita puede tener la sesión iniciada en dos dispositivos a la vez, por ejemplo el teléfono y el navegador. Al entrar en un tercero se te pedirá desconectar antes uno de ellos; las palabras siguen en la cuenta en cualquier caso.',
    proHead: 'Lo que añade Director’s Cut',
    proOne: 'Sin límite diario.',
    proThree: 'O tu propia clave de API, si prefieres pagar al modelo directamente: tampoco tiene límite y es gratis.',
    proFour: 'Cualquier número de dispositivos a la vez: teléfono, navegador, ordenador y lo que venga después.',
    proFive: 'Voces naturales para todo lo que escuchas: las de Microsoft, en cualquier navegador, para unos ochenta idiomas.',
    yearly: 'Un año',
    monthly: 'Un mes',
    yearlyNote: 'Dos meses menos que pagando al mes',
    monthlyNote: 'Cancela cuando quieras',
    buy: 'Continuar al pago',
    signedOut: 'Abre esta página desde la app, la extensión o tu biblioteca para que sepa quién eres.',
    done: 'Gracias. Tu cuenta es Director’s Cut: el teléfono, el navegador y el ordenador lo sabrán en su próxima solicitud. No hay nada que restaurar.',
    cancelled: 'No se ha cobrado nada. La cuenta gratuita no ha cambiado.',
    manage: 'Cambiar o cancelar',
    already: 'Esta cuenta es Director’s Cut.',
    working: 'Llevándote a Stripe…',
    back: 'Volver a tus palabras',
    haveHead: 'Tienes Director’s Cut',
    haveBody: 'Esta cuenta no tiene límite diario: cada lectura es completa y el modelo lento y cuidadoso está ahí cuando lo pides. Funciona igual en el navegador, en el teléfono y en el ordenador, porque pertenece a la cuenta y no a un dispositivo.',
    haveManage: 'Cambiar o cancelar',
    haveNote: 'Si cancelas, Director’s Cut sigue hasta el final del periodo pagado.',
    perMonth: '/mes',
    perYear: '/año',
  },
  it: {
    title: 'Subtitle Notes Director’s Cut',
    lede: 'Tutto resta gratuito. Director’s Cut toglie i limiti.',
    freeHead: 'Cosa resta gratis, sempre',
    freeBody: 'Il gesto, la lettura nel contesto, il salvataggio, la tua raccolta, il ripasso programmato e l’esportazione in Anki. Niente di tutto questo finirà dietro un muro, né ora né dopo.',
    ceilingHead: 'Il limite',
    ceilingBody: 'Un account gratuito ha {n} letture al giorno. Oltre, la scheda viene creata lo stesso, con il dizionario invece del modello, e lo dice. Niente si interrompe a metà scena e nessuno ti chiede di pagare a film in pausa.',
    devicesBody: 'Un account gratuito può essere connesso su due dispositivi alla volta, per esempio telefono e browser. Accedendo da un terzo ti verrà chiesto di scollegarne prima uno; le parole restano comunque nell’account.',
    proHead: 'Cosa aggiunge Director’s Cut',
    proOne: 'Nessun limite giornaliero.',
    proThree: 'Oppure la tua chiave API, se preferisci pagare il modello direttamente: anche lì nessun limite, ed è gratis.',
    proFour: 'Dispositivi illimitati allo stesso tempo: telefono, browser, computer e tutto ciò che verrà.',
    proFive: 'Voci naturali per tutto ciò che ascolti: quelle di Microsoft, in qualsiasi browser, per circa ottanta lingue.',
    yearly: 'Un anno',
    monthly: 'Un mese',
    yearlyNote: 'Due mesi in meno rispetto al mensile',
    monthlyNote: 'Disdici quando vuoi',
    buy: 'Vai al pagamento',
    signedOut: 'Apri questa pagina dall’app, dall’estensione o dalla tua raccolta, così sa chi sei.',
    done: 'Grazie. Il tuo account è Director’s Cut: telefono, browser e computer lo sapranno alla prossima richiesta. Non c’è niente da ripristinare.',
    cancelled: 'Non è stato addebitato nulla. L’account gratuito non è cambiato.',
    manage: 'Modifica o disdici',
    already: 'Questo account è Director’s Cut.',
    working: 'Ti porto su Stripe…',
    back: 'Torna alle tue parole',
    haveHead: 'Hai Director’s Cut',
    haveBody: 'Questo account non ha limiti giornalieri: ogni lettura è completa e il modello lento e accurato c’è quando lo chiedi. Funziona allo stesso modo nel browser, sul telefono e sul computer, perché appartiene all’account e non a un dispositivo.',
    haveManage: 'Modifica o disdici',
    haveNote: 'Dopo la disdetta Director’s Cut resta attivo fino alla fine del periodo pagato.',
    perMonth: '/mese',
    perYear: '/anno',
  },
  pt: {
    title: 'Subtitle Notes Director’s Cut',
    lede: 'Tudo continua gratuito. O Director’s Cut tira os limites.',
    freeHead: 'O que é gratuito, sempre',
    freeBody: 'O gesto, a leitura no contexto, guardar, a sua biblioteca, a revisão programada e a exportação para o Anki. Nada disto vai ficar atrás de um muro, nem agora nem depois.',
    ceilingHead: 'O limite',
    ceilingBody: 'Uma conta gratuita tem {n} leituras por dia. Depois disso o cartão é criado na mesma, pelo dicionário em vez do modelo, e isso é indicado. Nada para a meio da cena e ninguém pede pagamento com o filme em pausa.',
    devicesBody: 'Uma conta gratuita pode ter sessão iniciada em dois dispositivos ao mesmo tempo, por exemplo o telemóvel e o navegador. Para iniciar sessão num terceiro, é preciso terminar primeiro a sessão num deles; as palavras ficam na conta de qualquer forma.',
    proHead: 'O que o Director’s Cut acrescenta',
    proOne: 'Sem limite diário.',
    proThree: 'Ou a sua própria chave de API, se preferir pagar o modelo diretamente – também sem limite, e é gratuito.',
    proFour: 'Quantos dispositivos quiser ao mesmo tempo: telemóvel, navegador, computador e o que vier depois.',
    proFive: 'Vozes naturais para tudo o que ouve – as da Microsoft, em qualquer navegador, para cerca de oitenta línguas.',
    yearly: 'Um ano',
    monthly: 'Um mês',
    yearlyNote: 'Dois meses mais barato do que o mensal',
    monthlyNote: 'Cancele quando quiser',
    buy: 'Continuar para o pagamento',
    signedOut: 'Abra esta página a partir da aplicação, da extensão ou da sua biblioteca, para que saiba quem é.',
    done: 'Obrigado. A sua conta é agora Director’s Cut – o telemóvel, o navegador e o computador ficam a saber no próximo pedido. Não há nada a restaurar.',
    cancelled: 'Nada foi cobrado. A conta gratuita não mudou.',
    manage: 'Alterar ou cancelar',
    already: 'Esta conta é Director’s Cut.',
    working: 'A abrir o Stripe…',
    back: 'Voltar às suas palavras',
    haveHead: 'Tem o Director’s Cut',
    haveBody: 'Esta conta não tem limite diário: todas as leituras são completas, e o modelo lento e cuidadoso está lá quando o pede. Funciona da mesma forma no navegador, no telemóvel e no computador, porque pertence à conta e não a um dispositivo.',
    haveManage: 'Alterar ou cancelar',
    haveNote: 'Depois de cancelar, o Director’s Cut continua até ao fim do período pago.',
    perMonth: '/mês',
    perYear: '/ano',
  },
  pl: {
    title: 'Subtitle Notes Director’s Cut',
    lede: 'Wszystko zostaje darmowe. Director’s Cut znosi limity.',
    freeHead: 'Co zawsze jest darmowe',
    freeBody: 'Gest, czytanie w kontekście, zapisywanie, Twoja biblioteka, powtórki według planu i eksport do Anki. Nic z tego nie trafi za paywall – ani teraz, ani później.',
    ceilingHead: 'Limit',
    ceilingBody: 'Darmowe konto ma {n} odczytań dziennie. Potem karta i tak powstaje, ze słownika zamiast z modelu, i jest to uczciwie powiedziane. Nic nie urywa się w połowie sceny i nikt nie prosi o pieniądze, gdy film jest zatrzymany.',
    devicesBody: 'Darmowe konto może być zalogowane na dwóch urządzeniach jednocześnie – na przykład w telefonie i przeglądarce. Przy logowaniu na trzecim trzeba najpierw odłączyć jedno z nich; słowa i tak zostają na koncie.',
    proHead: 'Co dodaje Director’s Cut',
    proOne: 'Brak dziennego limitu.',
    proThree: 'Albo własny klucz API, jeśli wolisz płacić za model bezpośrednio – tam też nie ma limitu i to jest darmowe.',
    proFour: 'Dowolna liczba urządzeń naraz: telefon, przeglądarka, komputer i wszystko, co przyjdzie później.',
    proFive: 'Naturalne głosy do wszystkiego, czego słuchasz – głosy Microsoftu, w każdej przeglądarce, dla około osiemdziesięciu języków.',
    yearly: 'Rok',
    monthly: 'Miesiąc',
    yearlyNote: 'Dwa miesiące taniej niż miesięcznie',
    monthlyNote: 'Anuluj w dowolnej chwili',
    buy: 'Przejdź do płatności',
    signedOut: 'Otwórz tę stronę z aplikacji, rozszerzenia lub swojej biblioteki, aby wiedziała, kim jesteś.',
    done: 'Dziękujemy. Twoje konto jest teraz Director’s Cut – telefon, przeglądarka i komputer dowiedzą się o tym przy następnym zapytaniu. Nigdzie nie trzeba niczego przywracać.',
    cancelled: 'Nic nie zostało pobrane. Darmowe konto się nie zmieniło.',
    manage: 'Zmień lub anuluj',
    already: 'To konto jest Director’s Cut.',
    working: 'Przechodzę do Stripe…',
    back: 'Wróć do swoich słów',
    haveHead: 'Masz Director’s Cut',
    haveBody: 'To konto nie ma dziennego limitu: każde odczytanie jest pełne, a wolny, staranny model jest dostępny, kiedy o niego poprosisz. Działa tak samo w przeglądarce, w telefonie i na komputerze, bo należy do konta, a nie do urządzenia.',
    haveManage: 'Zmień lub anuluj',
    haveNote: 'Po anulowaniu Director’s Cut działa do końca opłaconego okresu.',
    perMonth: '/mies.',
    perYear: '/rok',
  },
  uk: {
    title: 'Subtitle Notes Director’s Cut',
    lede: 'Усе залишається безкоштовним. Director’s Cut знімає обмеження.',
    freeHead: 'Що безкоштовно завжди',
    freeBody: 'Жест, розбір репліки, збереження, ваша бібліотека, повторення за розкладом і експорт в Anki. Ніщо з цього не піде за паркан – ні зараз, ні потім.',
    ceilingHead: 'Обмеження',
    ceilingBody: 'Безкоштовний акаунт має {n} розборів на день. Далі картка однаково створюється, тільки словником, а не моделлю, і чесно про це каже. Ніщо не обривається посеред сцени, і ніхто не просить грошей на паузі.',
    devicesBody: 'Безкоштовний акаунт можна підключити до двох пристроїв одночасно – наприклад, до телефона й браузера. Під час входу на третьому попросять спершу відключити один із них; слова в будь-якому разі залишаються в акаунті.',
    proHead: 'Що додає Director’s Cut',
    proOne: 'Без денного обмеження.',
    proThree: 'Або власний ключ API, якщо зручніше платити моделі напряму – там теж немає обмежень, і це безкоштовно.',
    proFour: 'Будь-яка кількість пристроїв одночасно: телефон, браузер, комп’ютер і все, що з’явиться потім.',
    proFive: 'Природні голоси для всього, що ви слухаєте, - голоси Microsoft у будь-якому браузері, приблизно для вісімдесяти мов.',
    yearly: 'Рік',
    monthly: 'Місяць',
    yearlyNote: 'На два місяці дешевше, ніж помісячно',
    monthlyNote: 'Скасування будь-коли',
    buy: 'Перейти до оплати',
    signedOut: 'Відкрийте цю сторінку із застосунку, розширення чи бібліотеки, щоб вона знала, хто ви.',
    done: 'Дякуємо. Ваш акаунт тепер Director’s Cut – телефон, браузер і комп’ютер дізнаються про це під час наступного запиту. Нічого ніде відновлювати не потрібно.',
    cancelled: 'Нічого не списано. Безкоштовний акаунт не змінився.',
    manage: 'Змінити або скасувати',
    already: 'Цей акаунт – Director’s Cut.',
    working: 'Відкриваю Stripe…',
    back: 'Назад до своїх слів',
    haveHead: 'У вас є Director’s Cut',
    haveBody: 'Цей акаунт не має денного обмеження: кожен розбір повний, а повільна, уважна модель доступна, коли попросите. Однаково працює в браузері, на телефоні й на комп’ютері, бо належить акаунту, а не пристрою.',
    haveManage: 'Змінити або скасувати',
    haveNote: 'Після скасування Director’s Cut діє до кінця оплаченого періоду.',
    perMonth: '/міс.',
    perYear: '/рік',
  },
  nl: {
    title: 'Subtitle Notes Director’s Cut',
    lede: 'Alles blijft gratis. Director’s Cut haalt de grenzen weg.',
    freeHead: 'Wat altijd gratis blijft',
    freeBody: 'Het gebaar, het lezen in context, bewaren, je woordenlijst, herhalen volgens schema en export naar Anki. Niets daarvan verdwijnt achter een betaalmuur – nu niet en later niet.',
    ceilingHead: 'De grens',
    ceilingBody: 'Een gratis account heeft {n} lezingen per dag. Daarna wordt de kaart toch gemaakt, met het woordenboek in plaats van het model, en dat wordt ook gezegd. Niets stopt midden in een scène en niemand vraagt om geld terwijl de film op pauze staat.',
    devicesBody: 'Een gratis account kan op twee apparaten tegelijk ingelogd zijn – de telefoon en de browser bijvoorbeeld. Wie op een derde inlogt, wordt gevraagd er eerst één los te koppelen; de woorden blijven hoe dan ook in het account.',
    proHead: 'Wat Director’s Cut toevoegt',
    proOne: 'Geen daggrens.',
    proThree: 'Of je eigen API-sleutel, als je het model liever direct betaalt – ook zonder grens, en dat is gratis.',
    proFour: 'Onbeperkt veel apparaten tegelijk: telefoon, browser, computer en wat er nog komt.',
    proFive: 'Natuurlijke stemmen voor alles wat je beluistert – die van Microsoft, in elke browser, voor zo’n tachtig talen.',
    yearly: 'Een jaar',
    monthly: 'Een maand',
    yearlyNote: 'Twee maanden minder dan per maand',
    monthlyNote: 'Altijd opzegbaar',
    buy: 'Verder naar betalen',
    signedOut: 'Open deze pagina vanuit de app, de extensie of je woordenlijst, zodat ze weet wie je bent.',
    done: 'Dank je. Je account is nu Director’s Cut – de telefoon, de browser en de computer weten het bij hun volgende verzoek. Nergens hoeft iets hersteld te worden.',
    cancelled: 'Er is niets afgeschreven. Het gratis account is niet veranderd.',
    manage: 'Wijzigen of opzeggen',
    already: 'Dit account is Director’s Cut.',
    working: 'Op weg naar Stripe…',
    back: 'Terug naar je woorden',
    haveHead: 'Je hebt Director’s Cut',
    haveBody: 'Dit account heeft geen daggrens: elke lezing is volledig en het trage, zorgvuldige model is er wanneer je erom vraagt. Het werkt hetzelfde in de browser, op de telefoon en op de computer, omdat het bij het account hoort en niet bij een apparaat.',
    haveManage: 'Wijzigen of opzeggen',
    haveNote: 'Na opzeggen blijft Director’s Cut actief tot het einde van de betaalde periode.',
    perMonth: '/mnd',
    perYear: '/jaar',
  },
  sv: {
    title: 'Subtitle Notes Director’s Cut',
    lede: 'Allt förblir gratis. Director’s Cut tar bort taken.',
    freeHead: 'Det som alltid är gratis',
    freeBody: 'Gesten, läsningen i sitt sammanhang, att spara, ditt ordförråd, repetition enligt schema och export till Anki. Inget av det hamnar bakom en betalvägg – varken nu eller senare.',
    ceilingHead: 'Taket',
    ceilingBody: 'Ett gratiskonto har {n} läsningar om dagen. Efter det skapas kortet ändå, med ordboken i stället för modellen, och det sägs rakt ut. Inget avbryts mitt i en scen och ingen ber dig betala medan filmen är pausad.',
    devicesBody: 'Ett gratiskonto kan vara inloggat på två enheter samtidigt – till exempel telefonen och webbläsaren. Loggar du in på en tredje ombeds du först koppla från en av dem; orden finns kvar i kontot i vilket fall.',
    proHead: 'Det här lägger Director’s Cut till',
    proOne: 'Inget dagligt tak.',
    proThree: 'Eller din egen API-nyckel, om du hellre betalar modellen direkt – inget tak där heller, och det är gratis.',
    proFour: 'Obegränsat antal enheter samtidigt: telefon, webbläsare, dator och det som kommer sedan.',
    proFive: 'Naturliga röster för allt du lyssnar på – Microsofts, i alla webbläsare, för ett åttiotal språk.',
    yearly: 'Ett år',
    monthly: 'En månad',
    yearlyNote: 'Två månader billigare än per månad',
    monthlyNote: 'Avsluta när du vill',
    buy: 'Fortsätt till betalning',
    signedOut: 'Öppna den här sidan från appen, tillägget eller ditt ordförråd så att den vet vem du är.',
    done: 'Tack. Ditt konto är nu Director’s Cut – telefonen, webbläsaren och datorn får veta det vid nästa förfrågan. Inget behöver återställas någonstans.',
    cancelled: 'Inget drogs. Gratiskontot är oförändrat.',
    manage: 'Ändra eller avsluta',
    already: 'Det här kontot är Director’s Cut.',
    working: 'Tar dig till Stripe…',
    back: 'Tillbaka till dina ord',
    haveHead: 'Du har Director’s Cut',
    haveBody: 'Det här kontot har inget dagligt tak: varje läsning är fullständig, och den långsamma, noggranna modellen finns där när du ber om den. Det fungerar likadant i webbläsaren, på telefonen och på datorn, eftersom det hör till kontot och inte till en enhet.',
    haveManage: 'Ändra eller avsluta',
    haveNote: 'Efter uppsägning gäller Director’s Cut till slutet av den betalda perioden.',
    perMonth: '/mån',
    perYear: '/år',
  },
  fi: {
    title: 'Subtitle Notes Director’s Cut',
    lede: 'Kaikki pysyy ilmaisena. Director’s Cut poistaa rajat.',
    freeHead: 'Mikä pysyy aina ilmaisena',
    freeBody: 'Ele, lauseen lukeminen asiayhteydessä, tallentaminen, sanastosi, kertaus aikataulun mukaan ja vienti Ankiin. Mikään näistä ei siirry maksumuurin taakse – ei nyt eikä myöhemmin.',
    ceilingHead: 'Raja',
    ceilingBody: 'Ilmaisella tilillä on {n} lukua päivässä. Sen jälkeen kortti tehdään silti, sanakirjalla mallin sijaan, ja se kerrotaan suoraan. Mikään ei katkea kesken kohtauksen, eikä kukaan pyydä maksua elokuvan ollessa tauolla.',
    devicesBody: 'Ilmainen tili voi olla kirjautuneena kahdella laitteella kerrallaan – vaikkapa puhelimella ja selaimella. Kolmannelle kirjautuessa pyydetään ensin poistamaan yksi niistä; sanat pysyvät tilillä joka tapauksessa.',
    proHead: 'Mitä Director’s Cut tuo lisää',
    proOne: 'Ei päivärajaa.',
    proThree: 'Tai oma API-avaimesi, jos maksat mallista mieluummin suoraan – siinäkään ei ole rajaa, ja se on ilmaista.',
    proFour: 'Rajaton määrä laitteita samaan aikaan: puhelin, selain, tietokone ja mitä tuleekaan.',
    proFive: 'Luonnolliset äänet kaikkeen, mitä kuuntelet – Microsoftin äänet missä tahansa selaimessa, noin kahdeksallekymmenelle kielelle.',
    yearly: 'Vuosi',
    monthly: 'Kuukausi',
    yearlyNote: 'Kaksi kuukautta halvempi kuin kuukausittain',
    monthlyNote: 'Peru milloin vain',
    buy: 'Jatka maksamaan',
    signedOut: 'Avaa tämä sivu sovelluksesta, laajennuksesta tai sanastostasi, jotta se tietää, kuka olet.',
    done: 'Kiitos. Tilisi on nyt Director’s Cut – puhelin, selain ja tietokone saavat tietää seuraavalla pyynnöllä. Mitään ei tarvitse palauttaa missään.',
    cancelled: 'Mitään ei veloitettu. Ilmainen tili on ennallaan.',
    manage: 'Muuta tai peru',
    already: 'Tämä tili on Director’s Cut.',
    working: 'Siirrytään Stripeen…',
    back: 'Takaisin sanoihisi',
    haveHead: 'Sinulla on Director’s Cut',
    haveBody: 'Tällä tilillä ei ole päivärajaa: jokainen luku on täydellinen, ja hidas, huolellinen malli on käytössä, kun pyydät. Se toimii samoin selaimessa, puhelimessa ja tietokoneella, koska se kuuluu tilille eikä laitteelle.',
    haveManage: 'Muuta tai peru',
    haveNote: 'Perumisen jälkeen Director’s Cut on voimassa maksetun jakson loppuun.',
    perMonth: '/kk',
    perYear: '/v',
  },
  tr: {
    title: 'Subtitle Notes Director’s Cut',
    lede: 'Her şey ücretsiz kalır. Director’s Cut sınırları kaldırır.',
    freeHead: 'Her zaman ücretsiz olanlar',
    freeBody: 'Hareket, cümlenin bağlamında okunması, kaydetme, kelime arşiviniz, planlı tekrar ve Anki’ye aktarma. Bunların hiçbiri ödeme duvarının arkasına geçmeyecek – ne şimdi ne sonra.',
    ceilingHead: 'Sınır',
    ceilingBody: 'Ücretsiz hesabın günde {n} okuması var. Sonrasında kart yine de oluşturulur; model yerine sözlükle, ve bu açıkça söylenir. Hiçbir şey sahnenin ortasında kesilmez, film duraklatılmışken kimse ödeme istemez.',
    devicesBody: 'Ücretsiz bir hesap aynı anda iki cihazda açık olabilir – örneğin telefonda ve tarayıcıda. Üçüncü bir cihazda giriş yaparken önce birinin bağlantısını kesmeniz istenir; kelimeler her durumda hesapta kalır.',
    proHead: 'Director’s Cut neler ekler',
    proOne: 'Günlük sınır yok.',
    proThree: 'Ya da modele doğrudan ödemeyi tercih ederseniz kendi API anahtarınız – orada da sınır yok ve ücretsiz.',
    proFour: 'Aynı anda istediğiniz kadar cihaz: telefon, tarayıcı, bilgisayar ve sonra gelecek her şey.',
    proFive: 'Dinlediğiniz her şey için doğal sesler – Microsoft’un sesleri, her tarayıcıda, yaklaşık seksen dilde.',
    yearly: 'Bir yıl',
    monthly: 'Bir ay',
    yearlyNote: 'Aylığa göre iki ay daha ucuz',
    monthlyNote: 'İstediğiniz zaman iptal edin',
    buy: 'Ödemeye devam et',
    signedOut: 'Kim olduğunuzu bilmesi için bu sayfayı uygulamadan, uzantıdan ya da kelime arşivinizden açın.',
    done: 'Teşekkürler. Hesabınız artık Director’s Cut – telefon, tarayıcı ve bilgisayar bir sonraki istekte bunu öğrenecek. Hiçbir yerde geri yüklenecek bir şey yok.',
    cancelled: 'Hiçbir ücret alınmadı. Ücretsiz hesap değişmedi.',
    manage: 'Değiştir veya iptal et',
    already: 'Bu hesap Director’s Cut.',
    working: 'Stripe’a götürülüyorsunuz…',
    back: 'Kelimelerinize dönün',
    haveHead: 'Director’s Cut’nuz var',
    haveBody: 'Bu hesabın günlük sınırı yok: her okuma eksiksizdir ve yavaş, özenli model istediğiniz zaman oradadır. Tarayıcıda, telefonda ve bilgisayarda aynı şekilde çalışır, çünkü bir cihaza değil hesaba aittir.',
    haveManage: 'Değiştir veya iptal et',
    haveNote: 'İptalden sonra Director’s Cut, ödenen dönemin sonuna kadar sürer.',
    perMonth: '/ay',
    perYear: '/yıl',
  },
};

const esc = (s: string) => String(s).replace(/[&<>"]/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));

export function proPage(
  lang: string,
  state: { done: boolean; cancelled: boolean; smartPerDay: number },
): string {
  const t = TEXT[lang] ?? TEXT.en;
  const note = state.done ? t.done : state.cancelled ? t.cancelled : '';

  return `<!doctype html>
<html lang="${esc(lang)}"><head>
<meta charset="utf-8">
<link rel="canonical" href="https://subtitlenotes.com/pro${lang === 'en' ? '' : `?lang=${esc(lang)}`}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="${brandFavicon}">
<title>${esc(t.title)}</title>
<style>
  :root {
    --paper: #faf8f4; --ink: #14201c; --soft: #5d6d67; --hair: #e4dfd5;
    --accent: #1e7a4c; --wash: #e7f2ea; --card: #ffffff;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --paper: #101614; --ink: #eaf1ed; --soft: #93a49c; --hair: #26332e;
      --accent: #64c795; --wash: #17241f; --card: #151d1a;
    }
  }
  * { box-sizing: border-box; }
  body {
    margin: 0; background: var(--paper); color: var(--ink);
    font: 16px/1.6 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .page { max-width: 46rem; margin: 0 auto; padding: 3.5rem 1.25rem 4rem; }
  header { display: flex; align-items: center; gap: .7rem; margin-bottom: 3rem; }
  .glyph { width:30px; height:30px; }
  .glyph svg { display:block; width:100%; height:100%; }
  .wordmark { font-weight: 700; letter-spacing: -.02em; font-size: 1.05rem; }
  h1 { margin: 0 0 .8rem; font-size: clamp(1.9rem, 5vw, 2.7rem); line-height: 1.1;
       letter-spacing: -.035em; font-weight: 700; text-wrap: balance; }
  .lede { margin: 0 0 2.6rem; font-size: 1.15rem; color: var(--soft); max-width: 40ch; }
  h2 { font-size: .95rem; letter-spacing: .06em; text-transform: uppercase;
       color: var(--soft); font-weight: 650; margin: 2.8rem 0 .9rem; }
  p { margin: 0 0 1rem; }
  .note {
    background: var(--wash); border: 1px solid var(--hair); border-radius: 12px;
    padding: 1rem 1.2rem; margin-bottom: 2.4rem;
  }
  ul { margin: 0; padding-left: 1.15rem; display: grid; gap: .45rem; }

  .plans { display: grid; gap: .9rem; grid-template-columns: 1fr; margin-top: 1.2rem; }
  @media (min-width: 34rem) { .plans { grid-template-columns: 1fr 1fr; } }
  .plan {
    position: relative; display: block; width: 100%; text-align: left; cursor: pointer;
    background: var(--card); border: 1px solid var(--hair); border-radius: 14px;
    padding: 1.15rem 3rem 1.25rem 1.25rem; color: inherit; font: inherit;
    /* The same easing the rest of the product uses when something is pressed:
       a short ease-out, and a press that actually moves. A choice that does
       not move under the finger reads as a choice that did not register. */
    transition: border-color .18s ease, background .18s ease, box-shadow .18s ease,
                transform .18s cubic-bezier(.16, 1, .3, 1);
  }
  .plan:hover { border-color: var(--soft); }
  .plan:active { transform: translateY(1px) scale(.985); }
  .plan:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .plan[data-on="1"] {
    border-color: var(--accent); background: var(--wash);
    transform: translateY(-1px);
    box-shadow: 0 0 0 1px var(--accent), 0 10px 22px -16px rgba(0, 0, 0, .5);
  }
  .plan[data-on="1"]:active { transform: translateY(0) scale(.99); }

  /* The mark that says which one is chosen. It grows rather than appearing,
     which is the difference between a state that changed and a state that was
     always like that. */
  .dot {
    position: absolute; top: 1.2rem; right: 1.2rem; width: 18px; height: 18px;
    border-radius: 50%; border: 1.5px solid var(--hair);
    transition: border-color .18s ease;
  }
  .dot::after {
    content: ""; position: absolute; inset: 3px; border-radius: 50%;
    background: var(--accent); transform: scale(0);
    transition: transform .24s cubic-bezier(.16, 1, .3, 1);
  }
  .plan[data-on="1"] .dot { border-color: var(--accent); }
  .plan[data-on="1"] .dot::after { transform: scale(1); }

  @media (prefers-reduced-motion: reduce) {
    .plan, .dot, .dot::after, button.go { transition: none; }
    .plan:active, .plan[data-on="1"] { transform: none; }
  }
  .plan .amount { font-size: 1.7rem; font-weight: 700; letter-spacing: -.03em; }
  .plan .amount span { font-size: 1rem; font-weight: 400; color: var(--soft); }
  .plan .name { font-size: .8rem; letter-spacing: .08em; text-transform: uppercase; color: var(--soft); }
  .plan .sub { color: var(--soft); font-size: .92rem; margin-top: .3rem; }

  button.go {
    margin-top: 1.4rem; width: 100%; padding: .95rem 1rem; border: 0; cursor: pointer;
    border-radius: 12px; background: var(--accent); color: #fff;
    font: 600 1.02rem/1 system-ui, sans-serif; letter-spacing: -.01em;
  }
  button.go {
    transition: transform .18s cubic-bezier(.16, 1, .3, 1), filter .18s ease;
  }
  button.go:hover { filter: brightness(1.06); }
  button.go:active { transform: translateY(1px) scale(.99); }
  button.go[disabled] { opacity: .55; cursor: default; transform: none; filter: none; }
  button.go[data-busy="1"] { cursor: progress; animation: breathe 1.1s ease-in-out infinite; }
  @keyframes breathe { 0%, 100% { filter: brightness(1) } 50% { filter: brightness(1.13) } }
  @media (prefers-reduced-motion: reduce) { button.go[data-busy="1"] { animation: none; opacity: .8 } }
  .fine { color: var(--soft); font-size: .9rem; margin-top: 1rem; }
  .back {
    display: inline-flex; align-items: center; gap: .45rem; margin-top: 1.6rem;
    color: var(--soft); text-decoration: none; font-size: .95rem;
    transition: color .16s ease, gap .16s ease;
  }
  .back:hover { color: var(--ink); gap: .65rem; }
  .back:active { transform: translateY(1px); }
  header a { color: inherit; text-decoration: none; display: flex; align-items: center; gap: .7rem; }
  @media (prefers-reduced-motion: reduce) { .back { transition: none } }
  a { color: var(--accent); }
</style></head>
<body><div class="page">
  <header><a href="/library"><div class="glyph">${brandIcon()}</div><div class="wordmark">Subtitle Notes</div></a></header>

  <h1>${esc(t.title)}</h1>
  <p class="lede">${esc(t.lede)}</p>

  ${note ? `<div class="note">${esc(note)}</div>` : ''}

  <h2>${esc(t.freeHead)}</h2>
  <p>${esc(t.freeBody)}</p>

  <h2>${esc(t.ceilingHead)}</h2>
  <p>${esc(t.ceilingBody.replace('{n}', String(state.smartPerDay)))}</p>
  <p>${esc(t.devicesBody)}</p>

  <h2>${esc(t.proHead)}</h2>
  <ul>
    <li>${esc(t.proOne)}</li>
    <li>${esc(t.proThree)}</li>
    <li>${esc(t.proFour)}</li>
<li>${esc(t.proFive)}</li>
  </ul>

  <div id="have" hidden>
    <h2>${esc(t.haveHead)}</h2>
    <p>${esc(t.haveBody)}</p>
    <button class="go" id="manage">${esc(t.haveManage)}</button>
    <p class="fine">${esc(t.haveNote)}</p>
  </div>

  <div id="offer" hidden>
  <div class="plans">
    <button class="plan" data-period="yearly" data-on="1">
      <span class="dot"></span>
      <div class="name">${esc(t.yearly)}</div>
      <div class="amount">24 €<span>${esc(t.perYear)}</span></div>
      <div class="sub">${esc(t.yearlyNote)}</div>
    </button>
    <button class="plan" data-period="monthly">
      <span class="dot"></span>
      <div class="name">${esc(t.monthly)}</div>
      <div class="amount">3 €<span>${esc(t.perMonth)}</span></div>
      <div class="sub">${esc(t.monthlyNote)}</div>
    </button>
  </div>

  <button class="go" id="go">${esc(t.buy)}</button>
  <p class="fine" id="fine"></p>
  </div>
  <a class="back" href="/library">&larr; ${esc(t.back)}</a>
</div>

<script>
(function () {
  // The session arrives in the fragment, the way the library already receives
  // it: a fragment is never sent to a server, so it cannot end up in a log or
  // in a referrer on the way to Stripe.
  var token = new URLSearchParams(location.hash.slice(1)).get('t') || '';
  var period = 'yearly';
  var plans = [].slice.call(document.querySelectorAll('.plan'));
  plans.forEach(function (b) {
    b.onclick = function () {
      period = b.dataset.period;
      plans.forEach(function (x) { x.removeAttribute('data-on'); });
      b.dataset.on = '1';
    };
  });

  var go = document.getElementById('go');
  var fine = document.getElementById('fine');
  if (!token) {
    document.getElementById('offer').hidden = false;
    go.disabled = true;
    fine.textContent = ${JSON.stringify(TEXT[lang]?.signedOut ?? TEXT.en.signedOut)};
    return;
  }

  // Neither half of the page is shown until the account has said which one it
  // is. Offering a subscription to somebody who already has one is the same
  // mistake as showing the sign-in screen to somebody already signed in.
  function showOffer() { document.getElementById('offer').hidden = false; }
  function showHave() { document.getElementById('have').hidden = false; }

  fetch('/v1/me', { headers: { Authorization: 'Bearer ' + token } })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (me) {
      if (me && me.plan === 'pro') { showHave(); } else { showOffer(); }
    })
    .catch(showOffer);

  document.getElementById('manage').addEventListener('click', function (event) {
    var button = event.currentTarget;
    if (button.dataset.busy) return;
    button.dataset.busy = '1';
    fetch('/v1/billing/portal', {
      method: 'POST', headers: { Authorization: 'Bearer ' + token },
    }).then(function (r) { return r.json(); })
      .then(function (d) {
        if (d.url) { location.href = d.url; return; }
        button.dataset.busy = '';
      })
      .catch(function () { button.dataset.busy = ''; });
  });

  go.addEventListener('click', function () {
    if (go.dataset.busy) return;
    go.dataset.busy = '1';
    var said = go.textContent;
    go.textContent = ${JSON.stringify(TEXT[lang]?.working ?? TEXT.en.working)};
    fetch('/v1/billing/checkout', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ period: period }),
    }).then(function (r) { return r.json(); })
      .then(function (d) {
        if (d.url) { location.href = d.url; return; }
        fine.textContent = d.detail || 'Something went wrong';
        go.dataset.busy = '';
        go.textContent = said;
      })
      .catch(function () { go.dataset.busy = ''; go.textContent = said; });
  });
})();
</script>
</body></html>`;
}
