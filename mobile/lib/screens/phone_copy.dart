import 'dart:ui' show PlatformDispatcher;

import 'package:flutter/widgets.dart';

/// Short phone-only instructions. Keep every entry complete in all 14 app
/// languages: the setup screen must never switch to English halfway through.
enum PhoneCopy { holdTitle, holdBody, traceTitle, traceBody }

String phoneCopy(BuildContext context, PhoneCopy key) {
  final language = Localizations.localeOf(context).languageCode;
  return (_phoneCopy[language] ?? _phoneCopy['en']!)[key.index];
}

const _phoneCopy = <String, List<String>>{
  'en': [
    'Hold the left edge',
    'Turn the phone sideways while a video plays and rest your thumb on the left edge of the screen. The picture stops on that exact frame.',
    'Run a finger along the subtitle',
    'Keep your thumb in place and run another finger over the words. What they mean in this scene appears right above them, ready to save with one tap. Lift your thumb and the video plays on.',
  ],
  'ru': [
    'Зажми левый край',
    'Поверни телефон боком, пока идёт видео, и положи большой палец на левый край экрана. Картинка замрёт ровно на этом кадре.',
    'Проведи пальцем по субтитру',
    'Не отпуская большой палец, проведи другим пальцем по словам. Прямо над ними появится их смысл в этой сцене — сохранить можно одним касанием. Отпусти край, и видео пойдёт дальше.',
  ],
  'et': [
    'Hoia vasakut serva',
    'Pööra telefon video ajal külili ja aseta pöial ekraani vasakule servale. Pilt peatub täpselt sellel kaadril.',
    'Libista sõrm üle subtiitri',
    'Hoia pöialt paigal ja libista teise sõrmega üle sõnade. Otse nende kohale ilmub, mida need selles stseenis tähendavad – salvestamiseks piisab ühest puudutusest. Tõsta pöial ja video jätkub.',
  ],
  'de': [
    'Halte den linken Rand',
    'Dreh das Handy quer, während ein Video läuft, und leg den Daumen an den linken Bildschirmrand. Das Video hält genau an dieser Stelle an.',
    'Fahr mit dem Finger über den Untertitel',
    'Lass den Daumen liegen und fahr mit einem anderen Finger über die Wörter. Direkt darüber erscheint, was sie in dieser Szene bedeuten – speichern geht mit einem Tipp. Heb den Daumen, und das Video läuft weiter.',
  ],
  'es': [
    'Mantén pulsado el borde izquierdo',
    'Mientras se reproduce un vídeo, gira el teléfono en horizontal y apoya el pulgar en el borde izquierdo de la pantalla. La imagen se detiene justo en ese fotograma.',
    'Desliza un dedo por el subtítulo',
    'Sin mover el pulgar, desliza otro dedo por las palabras. Justo encima aparece lo que significan en esta escena, y puedes guardarlo con un toque. Levanta el pulgar y el vídeo continúa.',
  ],
  'fi': [
    'Pidä vasenta reunaa',
    'Käännä puhelin vaakaan videon aikana ja aseta peukalo näytön vasempaan reunaan. Kuva pysähtyy juuri siihen ruutuun.',
    'Vedä sormella tekstityksen yli',
    'Pidä peukalo paikallaan ja vedä toisella sormella sanojen yli. Niiden yläpuolelle ilmestyy, mitä ne tarkoittavat juuri tässä kohtauksessa, ja yksi napautus tallentaa sen. Nosta peukalo, niin video jatkuu.',
  ],
  'fr': [
    'Maintenez le bord gauche',
    'Pendant une vidéo, tournez le téléphone à l’horizontale et posez le pouce sur le bord gauche de l’écran. L’image se fige exactement sur ce plan.',
    'Glissez un doigt sur le sous-titre',
    'Gardez le pouce en place et glissez un autre doigt sur les mots. Leur sens dans cette scène apparaît juste au-dessus, prêt à être enregistré d’une pression. Levez le pouce et la vidéo reprend.',
  ],
  'it': [
    'Tieni premuto il bordo sinistro',
    'Mentre guardi un video, gira il telefono in orizzontale e appoggia il pollice sul bordo sinistro dello schermo. L’immagine si ferma esattamente su quel fotogramma.',
    'Scorri un dito sul sottotitolo',
    'Tieni fermo il pollice e scorri un altro dito sulle parole. Appena sopra compare il loro significato in questa scena, da salvare con un tocco. Solleva il pollice e il video riprende.',
  ],
  'nl': [
    'Houd de linkerrand vast',
    'Draai je telefoon tijdens een video op zijn kant en leg je duim op de linkerrand van het scherm. Het beeld stopt precies op dat frame.',
    'Veeg met een vinger over de ondertitel',
    'Houd je duim op zijn plek en veeg met een andere vinger over de woorden. Direct erboven verschijnt wat ze in deze scène betekenen, met één tik te bewaren. Til je duim op en de video speelt verder.',
  ],
  'pl': [
    'Przytrzymaj lewą krawędź',
    'Podczas oglądania obróć telefon poziomo i połóż kciuk na lewej krawędzi ekranu. Obraz zatrzyma się dokładnie na tej klatce.',
    'Przesuń palcem po napisie',
    'Nie ruszając kciuka, przesuń drugim palcem po słowach. Tuż nad nimi pojawi się ich znaczenie w tej scenie – zapiszesz je jednym dotknięciem. Unieś kciuk, a film ruszy dalej.',
  ],
  'pt': [
    'Mantenha o polegar no lado esquerdo',
    'Durante um vídeo, rode o telemóvel na horizontal e pouse o polegar no lado esquerdo do ecrã. A imagem para exatamente nesse fotograma.',
    'Passe um dedo pela legenda',
    'Mantenha o polegar no sítio e passe outro dedo pelas palavras. Logo acima aparece o que significam nesta cena, pronto a guardar com um toque. Levante o polegar e o vídeo continua.',
  ],
  'sv': [
    'Håll vänsterkanten',
    'Vänd telefonen på sidan medan en video spelas och lägg tummen på skärmens vänsterkant. Bilden stannar exakt på den rutan.',
    'Dra ett finger över undertexten',
    'Håll kvar tummen och dra ett annat finger över orden. Precis ovanför visas vad de betyder i just den här scenen, och ett tryck sparar det. Lyft tummen så fortsätter videon.',
  ],
  'tr': [
    'Sol kenarı basılı tut',
    'Video oynarken telefonu yan çevir ve başparmağını ekranın sol kenarına koy. Görüntü tam o karede durur.',
    'Altyazının üzerinden parmağını geçir',
    'Başparmağını kaldırmadan başka bir parmağını kelimelerin üzerinden geçir. Hemen üstünde bu sahnedeki anlamları belirir; tek dokunuşla kaydedebilirsin. Başparmağını kaldır, video devam etsin.',
  ],
  'uk': [
    'Затисни лівий край',
    'Поверни телефон боком, поки йде відео, і поклади великий палець на лівий край екрана. Зображення завмре саме на цьому кадрі.',
    'Проведи пальцем по субтитру',
    'Не відпускаючи великий палець, проведи іншим пальцем по словах. Просто над ними з’явиться їхній зміст у цій сцені — зберегти можна одним дотиком. Відпусти край, і відео піде далі.',
  ],
};

/// The steps of turning the edge reader on. `{name}` placeholders are filled
/// with Android's own words for this phone (see [SystemWords]).
enum SetupCopy {
  accessTitle,
  accessBody,
  refuseTitle,
  refuseBody,
  refuseAgain,
  unlockTitle,
  unlockBody,
  unlockElsewhere,
  turnOnTitle,
  mediaBody,
  openAccessibility,
  openAppInfo,
  openNotificationAccess,
  stepOf,
  cardBody,
}

String setupCopy(
  BuildContext context,
  SetupCopy key, [
  Map<String, Object> fill = const {},
]) {
  final language = Localizations.localeOf(context).languageCode;
  var line = (_setupCopy[language] ?? _setupCopy['en']!)[key.index];
  fill.forEach((name, value) => line = line.replaceAll('{$name}', '$value'));
  return line;
}

const _setupCopy = <String, List<String>>{
  'en': [
    'Switch on Subtitle Notes',
    'Android keeps this switch in Accessibility. Tap “{service}”, turn on its switch and confirm with “{allow}”.',
    'First, let Android say no',
    'Android locks this switch for apps installed outside Google Play and unlocks it only after warning you once. Tap “{service}”. When “{restricted}” appears, tap {ok} and come back here.',
    'No warning yet? Open Accessibility again and tap “{service}” itself.',
    'Unlock it in App info',
    'Tap ⋮ in the top right corner, choose “{allowRestricted}” and confirm with your screen lock. On some phones this line sits at the bottom of App info instead of in the menu.',
    'Not there? Open the list of apps',
    'Unlocked. Now switch it on',
    'So the player pauses quietly, without showing its controls. Turn on “{notification}” and confirm with “{allow}”. Subtitle Notes does not read or store your notifications.',
    'Open Accessibility',
    'Open App info',
    'Open notification access',
    'Step {n} of {total}',
    'Three switches in Android, about a minute. The app shows you each one.',
  ],
  'ru': [
    'Включи Subtitle Notes',
    'Этот переключатель Android держит в специальных возможностях. Нажми «{service}», включи переключатель и подтверди кнопкой «{allow}».',
    'Сначала дай Android отказать',
    'Для приложений не из Google Play Android блокирует этот переключатель и открывает его, только один раз предупредив. Нажми «{service}». Когда появится «{restricted}», нажми {ok} и вернись сюда.',
    'Предупреждения не было? Открой специальные возможности ещё раз и нажми именно на «{service}».',
    'Разблокируй в сведениях о приложении',
    'Нажми ⋮ в правом верхнем углу, выбери «{allowRestricted}» и подтверди блокировкой экрана. На некоторых телефонах этот пункт не в меню, а внизу страницы.',
    'Нет такого пункта? Открой список приложений',
    'Разблокировано. Теперь включи',
    'Так плеер встаёт на паузу тихо, не показывая свои кнопки. Включи «{notification}» и подтверди кнопкой «{allow}». Subtitle Notes не читает и не хранит твои уведомления.',
    'Открыть спец. возможности',
    'Открыть сведения о приложении',
    'Открыть доступ к уведомлениям',
    'Шаг {n} из {total}',
    'Три переключателя в Android, около минуты. Приложение покажет каждый.',
  ],
  'et': [
    'Lülita Subtitle Notes sisse',
    'Android hoiab seda lülitit juurdepääsetavuse seadetes. Puuduta „{service}“, lülita lüliti sisse ja kinnita nupuga „{allow}“.',
    'Esmalt lase Androidil keelduda',
    'Väljaspool Google Playd paigaldatud rakendustel lukustab Android selle lüliti ja avab selle alles pärast ühekordset hoiatust. Puuduta „{service}“. Kui ilmub „{restricted}“, puuduta {ok} ja tule siia tagasi.',
    'Hoiatust ei tulnud? Ava juurdepääsetavus uuesti ja puuduta just „{service}“.',
    'Ava lukk rakenduse teabes',
    'Puuduta paremas ülanurgas ⋮, vali „{allowRestricted}“ ja kinnita ekraaniluku abil. Mõnel telefonil on see rida menüü asemel rakenduse teabe lehe allosas.',
    'Pole seal? Ava rakenduste loend',
    'Lukk avatud. Nüüd lülita sisse',
    'Nii peatub mängija vaikselt, oma nuppe näitamata. Lülita sisse „{notification}“ ja kinnita nupuga „{allow}“. Subtitle Notes ei loe ega salvesta sinu märguandeid.',
    'Ava juurdepääsetavus',
    'Ava rakenduse teave',
    'Ava juurdepääs märguannetele',
    '{n}. samm {total}-st',
    'Kolm lülitit Androidis, umbes minut. Rakendus näitab igaüht.',
  ],
  'de': [
    'Schalte Subtitle Notes ein',
    'Android hat diesen Schalter in den Bedienungshilfen. Tippe auf „{service}“, schalte den Schalter ein und bestätige mit „{allow}“.',
    'Lass Android zuerst Nein sagen',
    'Bei Apps, die nicht aus Google Play stammen, sperrt Android diesen Schalter und gibt ihn erst nach einer Warnung frei. Tippe auf „{service}“. Wenn „{restricted}“ erscheint, tippe auf {ok} und komm hierher zurück.',
    'Keine Warnung? Öffne die Bedienungshilfen noch einmal und tippe direkt auf „{service}“.',
    'Entsperre es in den App-Infos',
    'Tippe oben rechts auf ⋮, wähle „{allowRestricted}“ und bestätige mit deiner Displaysperre. Auf manchen Handys steht dieser Eintrag nicht im Menü, sondern unten in den App-Infos.',
    'Nicht da? Öffne die App-Liste',
    'Entsperrt. Jetzt einschalten',
    'So pausiert der Player leise, ohne seine Steuerung einzublenden. Schalte „{notification}“ ein und bestätige mit „{allow}“. Subtitle Notes liest und speichert deine Benachrichtigungen nicht.',
    'Bedienungshilfen öffnen',
    'App-Infos öffnen',
    'Benachrichtigungszugriff öffnen',
    'Schritt {n} von {total}',
    'Drei Schalter in Android, etwa eine Minute. Die App zeigt dir jeden einzelnen.',
  ],
  'es': [
    'Activa Subtitle Notes',
    'Android guarda este interruptor en Accesibilidad. Toca «{service}», activa el interruptor y confirma con «{allow}».',
    'Primero, deja que Android diga que no',
    'Android bloquea este interruptor en las apps instaladas fuera de Google Play y solo lo desbloquea tras avisarte una vez. Toca «{service}». Cuando aparezca «{restricted}», toca {ok} y vuelve aquí.',
    '¿No apareció el aviso? Abre Accesibilidad otra vez y toca justo «{service}».',
    'Desbloquéalo en la información de la app',
    'Toca ⋮ arriba a la derecha, elige «{allowRestricted}» y confirma con el bloqueo de pantalla. En algunos teléfonos esa opción está al final de la información de la app y no en el menú.',
    '¿No está? Abre la lista de apps',
    'Desbloqueado. Ahora actívalo',
    'Así el reproductor se pausa sin mostrar sus controles. Activa «{notification}» y confirma con «{allow}». Subtitle Notes no lee ni guarda tus notificaciones.',
    'Abrir Accesibilidad',
    'Abrir información de la app',
    'Abrir acceso a notificaciones',
    'Paso {n} de {total}',
    'Tres interruptores en Android, alrededor de un minuto. La app te enseña cada uno.',
  ],
  'fi': [
    'Ota Subtitle Notes käyttöön',
    'Android pitää tämän kytkimen Saavutettavuus-asetuksissa. Napauta ”{service}”, laita kytkin päälle ja vahvista valitsemalla ”{allow}”.',
    'Anna Androidin ensin kieltäytyä',
    'Muualta kuin Google Playsta asennetuilta sovelluksilta Android lukitsee tämän kytkimen ja avaa sen vasta yhden varoituksen jälkeen. Napauta ”{service}”. Kun ”{restricted}” tulee näkyviin, napauta {ok} ja palaa tänne.',
    'Eikö varoitusta tullut? Avaa Saavutettavuus uudelleen ja napauta nimenomaan ”{service}”.',
    'Avaa lukitus sovelluksen tiedoissa',
    'Napauta oikeasta yläkulmasta ⋮, valitse ”{allowRestricted}” ja vahvista näytön lukituksella. Joissakin puhelimissa rivi on valikon sijaan sovelluksen tietojen alareunassa.',
    'Eikö sitä ole? Avaa sovellusluettelo',
    'Lukitus avattu. Ota se nyt käyttöön',
    'Näin soitin pysähtyy hiljaa näyttämättä säätimiään. Laita ”{notification}” päälle ja vahvista valitsemalla ”{allow}”. Subtitle Notes ei lue eikä tallenna ilmoituksiasi.',
    'Avaa Saavutettavuus',
    'Avaa sovelluksen tiedot',
    'Avaa ilmoitusten käyttöoikeus',
    'Vaihe {n}/{total}',
    'Kolme kytkintä Androidissa, noin minuutti. Sovellus näyttää jokaisen.',
  ],
  'fr': [
    'Activez Subtitle Notes',
    'Android range ce bouton dans Accessibilité. Touchez « {service} », activez le bouton et confirmez avec « {allow} ».',
    'Laissez d’abord Android refuser',
    'Pour les applis installées hors de Google Play, Android verrouille ce bouton et ne le débloque qu’après vous avoir averti une fois. Touchez « {service} ». Quand « {restricted} » s’affiche, touchez {ok} et revenez ici.',
    'Pas d’avertissement ? Rouvrez Accessibilité et touchez bien « {service} ».',
    'Débloquez-le dans les infos de l’appli',
    'Touchez ⋮ en haut à droite, choisissez « {allowRestricted} » et confirmez avec le verrouillage de l’écran. Sur certains téléphones, cette ligne se trouve en bas des infos de l’appli plutôt que dans le menu.',
    'Introuvable ? Ouvrez la liste des applis',
    'Débloqué. Activez-le maintenant',
    'Ainsi, le lecteur se met en pause discrètement, sans afficher ses commandes. Activez « {notification} » et confirmez avec « {allow} ». Subtitle Notes ne lit ni ne conserve vos notifications.',
    'Ouvrir Accessibilité',
    'Ouvrir les infos de l’appli',
    'Ouvrir l’accès aux notifications',
    'Étape {n} sur {total}',
    'Trois boutons dans Android, environ une minute. L’appli vous montre chacun.',
  ],
  'it': [
    'Attiva Subtitle Notes',
    'Android tiene questo interruttore in Accessibilità. Tocca «{service}», attiva l’interruttore e conferma con «{allow}».',
    'Prima lascia che Android dica di no',
    'Per le app installate fuori da Google Play, Android blocca questo interruttore e lo sblocca solo dopo averti avvisato una volta. Tocca «{service}». Quando compare «{restricted}», tocca {ok} e torna qui.',
    'Nessun avviso? Riapri Accessibilità e tocca proprio «{service}».',
    'Sbloccalo nelle informazioni dell’app',
    'Tocca ⋮ in alto a destra, scegli «{allowRestricted}» e conferma con il blocco schermo. Su alcuni telefoni questa voce è in fondo alle informazioni dell’app invece che nel menu.',
    'Non c’è? Apri l’elenco delle app',
    'Sbloccato. Ora attivalo',
    'Così il player va in pausa senza mostrare i suoi comandi. Attiva «{notification}» e conferma con «{allow}». Subtitle Notes non legge né conserva le tue notifiche.',
    'Apri Accessibilità',
    'Apri informazioni app',
    'Apri accesso alle notifiche',
    'Passaggio {n} di {total}',
    'Tre interruttori in Android, circa un minuto. L’app ti mostra ognuno.',
  ],
  'nl': [
    'Zet Subtitle Notes aan',
    'Android bewaart deze schakelaar bij Toegankelijkheid. Tik op ‘{service}’, zet de schakelaar aan en bevestig met ‘{allow}’.',
    'Laat Android eerst nee zeggen',
    'Bij apps die niet uit Google Play komen, vergrendelt Android deze schakelaar en geeft hem pas vrij na één waarschuwing. Tik op ‘{service}’. Als ‘{restricted}’ verschijnt, tik je op {ok} en kom je hier terug.',
    'Geen waarschuwing? Open Toegankelijkheid opnieuw en tik precies op ‘{service}’.',
    'Ontgrendel het in de app-info',
    'Tik rechtsboven op ⋮, kies ‘{allowRestricted}’ en bevestig met je schermvergrendeling. Op sommige telefoons staat deze regel onderaan de app-info in plaats van in het menu.',
    'Staat het er niet? Open de lijst met apps',
    'Ontgrendeld. Zet het nu aan',
    'Zo pauzeert de speler stil, zonder zijn bediening te tonen. Zet ‘{notification}’ aan en bevestig met ‘{allow}’. Subtitle Notes leest en bewaart je meldingen niet.',
    'Toegankelijkheid openen',
    'App-info openen',
    'Meldingstoegang openen',
    'Stap {n} van {total}',
    'Drie schakelaars in Android, ongeveer een minuut. De app laat je ze een voor een zien.',
  ],
  'pl': [
    'Włącz Subtitle Notes',
    'Android trzyma ten przełącznik w Ułatwieniach dostępu. Kliknij „{service}”, włącz przełącznik i potwierdź przyciskiem „{allow}”.',
    'Najpierw pozwól Androidowi odmówić',
    'W aplikacjach spoza Google Play Android blokuje ten przełącznik i odblokowuje go dopiero po jednym ostrzeżeniu. Kliknij „{service}”. Gdy pojawi się „{restricted}”, kliknij {ok} i wróć tutaj.',
    'Nie było ostrzeżenia? Otwórz Ułatwienia dostępu jeszcze raz i kliknij właśnie „{service}”.',
    'Odblokuj w informacjach o aplikacji',
    'Kliknij ⋮ w prawym górnym rogu, wybierz „{allowRestricted}” i potwierdź blokadą ekranu. Na niektórych telefonach ta opcja jest na dole strony z informacjami, a nie w menu.',
    'Nie ma jej? Otwórz listę aplikacji',
    'Odblokowane. Teraz włącz',
    'Dzięki temu odtwarzacz zatrzymuje się po cichu, bez pokazywania swoich przycisków. Włącz „{notification}” i potwierdź przyciskiem „{allow}”. Subtitle Notes nie czyta ani nie przechowuje Twoich powiadomień.',
    'Otwórz Ułatwienia dostępu',
    'Otwórz informacje o aplikacji',
    'Otwórz dostęp do powiadomień',
    'Krok {n} z {total}',
    'Trzy przełączniki w Androidzie, około minuty. Aplikacja pokaże każdy z nich.',
  ],
  'pt': [
    'Ative o Subtitle Notes',
    'O Android guarda este interruptor em Acessibilidade. Toque em “{service}”, ative o interruptor e confirme com “{allow}”.',
    'Primeiro, deixe o Android recusar',
    'Nas apps instaladas fora do Google Play, o Android bloqueia este interruptor e só o desbloqueia depois de avisar uma vez. Toque em “{service}”. Quando aparecer “{restricted}”, toque em {ok} e volte aqui.',
    'Não apareceu o aviso? Abra Acessibilidade outra vez e toque mesmo em “{service}”.',
    'Desbloqueie nas informações da app',
    'Toque em ⋮ no canto superior direito, escolha “{allowRestricted}” e confirme com o bloqueio do ecrã. Em alguns telemóveis esta opção fica no fundo das informações da app e não no menu.',
    'Não está lá? Abra a lista de apps',
    'Desbloqueado. Agora ative',
    'Assim o leitor faz pausa sem mostrar os controlos. Ative “{notification}” e confirme com “{allow}”. O Subtitle Notes não lê nem guarda as suas notificações.',
    'Abrir Acessibilidade',
    'Abrir informações da app',
    'Abrir acesso a notificações',
    'Passo {n} de {total}',
    'Três interruptores no Android, cerca de um minuto. A app mostra-lhe cada um.',
  ],
  'sv': [
    'Slå på Subtitle Notes',
    'Android har det här reglaget under Tillgänglighet. Tryck på ”{service}”, slå på reglaget och bekräfta med ”{allow}”.',
    'Låt Android säga nej först',
    'För appar som inte kommer från Google Play låser Android det här reglaget och låser upp det först efter en varning. Tryck på ”{service}”. När ”{restricted}” visas trycker du på {ok} och kommer tillbaka hit.',
    'Ingen varning? Öppna Tillgänglighet igen och tryck just på ”{service}”.',
    'Lås upp det i appinfo',
    'Tryck på ⋮ uppe till höger, välj ”{allowRestricted}” och bekräfta med skärmlåset. På vissa telefoner ligger raden längst ned i appinfo i stället för i menyn.',
    'Finns den inte? Öppna applistan',
    'Upplåst. Slå på det nu',
    'Då pausar spelaren tyst, utan att visa sina kontroller. Slå på ”{notification}” och bekräfta med ”{allow}”. Subtitle Notes läser inte och sparar inte dina aviseringar.',
    'Öppna Tillgänglighet',
    'Öppna appinfo',
    'Öppna aviseringsåtkomst',
    'Steg {n} av {total}',
    'Tre reglage i Android, ungefär en minut. Appen visar vart och ett.',
  ],
  'tr': [
    'Subtitle Notes’u aç',
    'Android bu anahtarı Erişilebilirlik bölümünde tutar. “{service}” öğesine dokun, anahtarı aç ve “{allow}” ile onayla.',
    'Önce Android’in reddetmesine izin ver',
    'Google Play dışından yüklenen uygulamalarda Android bu anahtarı kilitler ve yalnızca bir kez uyardıktan sonra açar. “{service}” öğesine dokun. “{restricted}” göründüğünde {ok} düğmesine dokun ve buraya dön.',
    'Uyarı çıkmadı mı? Erişilebilirlik’i yeniden aç ve doğrudan “{service}” öğesine dokun.',
    'Uygulama bilgisinde kilidi aç',
    'Sağ üst köşedeki ⋮ simgesine dokun, “{allowRestricted}” seçeneğini seç ve ekran kilidinle onayla. Bazı telefonlarda bu satır menüde değil, uygulama bilgisi sayfasının en altındadır.',
    'Orada yok mu? Uygulama listesini aç',
    'Kilit açıldı. Şimdi etkinleştir',
    'Böylece oynatıcı, kontrollerini göstermeden sessizce durur. “{notification}” seçeneğini aç ve “{allow}” ile onayla. Subtitle Notes bildirimlerini okumaz ve saklamaz.',
    'Erişilebilirlik’i aç',
    'Uygulama bilgisini aç',
    'Bildirim erişimini aç',
    'Adım {n}/{total}',
    'Android’de üç anahtar, yaklaşık bir dakika. Uygulama her birini gösterir.',
  ],
  'uk': [
    'Увімкни Subtitle Notes',
    'Цей перемикач Android тримає в розділі «Доступність». Натисни «{service}», увімкни перемикач і підтвердь кнопкою «{allow}».',
    'Спершу дай Android відмовити',
    'Для застосунків не з Google Play Android блокує цей перемикач і відкриває його лише після одного попередження. Натисни «{service}». Коли з’явиться «{restricted}», натисни {ok} і повернися сюди.',
    'Попередження не було? Відкрий «Доступність» ще раз і натисни саме на «{service}».',
    'Розблокуй у відомостях про застосунок',
    'Натисни ⋮ у правому верхньому куті, вибери «{allowRestricted}» і підтвердь блокуванням екрана. На деяких телефонах цей пункт не в меню, а внизу сторінки.',
    'Немає такого пункту? Відкрий список застосунків',
    'Розблоковано. Тепер увімкни',
    'Так плеєр стає на паузу тихо, не показуючи свої кнопки. Увімкни «{notification}» і підтвердь кнопкою «{allow}». Subtitle Notes не читає й не зберігає твої сповіщення.',
    'Відкрити «Доступність»',
    'Відкрити відомості про застосунок',
    'Відкрити доступ до сповіщень',
    'Крок {n} з {total}',
    'Три перемикачі в Android, приблизно хвилина. Застосунок покаже кожен.',
  ],
};

/// The labels Android's Settings shows, in the phone's own language rather
/// than the app's - they are quoted so the person can find them on screen.
/// [read] are the strings MainActivity read out of the Settings app on this
/// very phone; whatever it could not read comes from AOSP's translations.
class SystemWords {
  SystemWords(this.read);

  final Map<String, String> read;

  static List<String> get _fallback {
    final locale = PlatformDispatcher.instance.locale;
    final code = locale.languageCode.toLowerCase();
    if (code == 'pt' && locale.countryCode?.toUpperCase() == 'PT') {
      return _systemWords['pt_PT']!;
    }
    return _systemWords[code] ?? _systemWords['en']!;
  }

  String _get(String key) => read[key] ?? _fallback[_systemKeys.indexOf(key)];

  String get service => read['service'] ?? 'Subtitle Notes';
  String get allowRestricted => _get('allowRestricted');
  String get restricted => _get('restricted');
  String get notification => _get('notification');
  String get accessibility => _get('accessibility');
  String get allow => _get('allow');
  String get ok => _get('ok');

  /// The service's own switch: "Use %s" with the service label.
  String get use => read['use'] ?? _fallback[2].replaceAll('%s', service);

  Map<String, Object> get fill => {
    'service': service,
    'use': use,
    'allow': allow,
    'ok': ok,
    'restricted': restricted,
    'allowRestricted': allowRestricted,
    'notification': notification,
  };
}

const _systemKeys = [
  'allowRestricted',
  'restricted',
  'use',
  'notification',
  'accessibility',
  'allow',
  'ok',
];

const _systemWords = <String, List<String>>{
  'en': [
    'Allow restricted settings',
    'Restricted setting',
    'Use %s',
    'Allow notification access',
    'Accessibility',
    'Allow',
    'OK',
  ],
  'ru': [
    'Разрешить доступ к настройкам',
    'Настройки с ограниченным доступом',
    '%s',
    'Доступ к уведомлениям',
    'Спец. возможности',
    'Разрешить',
    'ОК',
  ],
  'et': [
    'Piiratud seadete lubamine',
    'Piiratud seade',
    'Kasuta funktsiooni %s',
    'Luba juurdepääs märguannetele',
    'Juurdepääsetavus',
    'Luba',
    'OK',
  ],
  'uk': [
    'Дозволити налаштування з обмеженнями',
    'Налаштування з обмеженнями',
    'Використовувати %s',
    'Надати доступ до сповіщень',
    'Доступність',
    'Дозволити',
    'OK',
  ],
  'de': [
    'Eingeschränkte Einstellungen zulassen',
    'Eingeschränkte Einstellung',
    '%s verwenden',
    'Benachrichtigungszugriff erlauben',
    'Bedienungshilfen',
    'Zulassen',
    'OK',
  ],
  'fr': [
    'Autoriser les paramètres restreints',
    'Paramètre restreint',
    'Utiliser %s',
    'Autoriser l\'accès aux notifications',
    'Accessibilité',
    'Autoriser',
    'OK',
  ],
  'es': [
    'Permitir ajustes restringidos',
    'Ajuste restringido',
    'Usar %s',
    'Permitir acceso a las notificaciones',
    'Accesibilidad',
    'Permitir',
    'Aceptar',
  ],
  'it': [
    'Consenti impostazioni con limitazioni',
    'Impostazioni con limitazioni',
    'Usa %s',
    'Consenti l\'accesso alle notifiche',
    'Accessibilità',
    'Consenti',
    'OK',
  ],
  'pt': [
    'Permitir configurações restritas',
    'Configuração restrita',
    'Usar %s',
    'Permitir acesso às notificações',
    'Acessibilidade',
    'Permitir',
    'OK',
  ],
  'pt_PT': [
    'Permitir definições restritas',
    'Definição restrita',
    'Usar %s',
    'Permitir o acesso a notificações',
    'Acessibilidade',
    'Permitir',
    'OK',
  ],
  'pl': [
    'Zezwól na ustawienia z ograniczonym dostępem',
    'Ustawienia z ograniczonym dostępem',
    'Włącz usługę %s',
    'Zezwalaj na dostęp do powiadomień',
    'Ułatwienia dostępu',
    'Zezwól',
    'OK',
  ],
  'nl': [
    'Beperkte instellingen toestaan',
    'Beperkte instelling',
    '%s gebruiken',
    'Toegang tot meldingen toestaan',
    'Toegankelijkheid',
    'Toestaan',
    'OK',
  ],
  'sv': [
    'Tillåt blockerade inställningar',
    'Blockerad inställning',
    'Använd %s',
    'Tillåt åtkomst till aviseringar',
    'Tillgänglighet',
    'Tillåt',
    'OK',
  ],
  'fi': [
    'Salli rajoitetut asetukset',
    'Rajoitettu asetus',
    '%s päälle',
    'Salli pääsy ilmoituksiin',
    'Saavutettavuus',
    'Salli',
    'OK',
  ],
  'tr': [
    'Kısıtlanmış ayarlara izin verme',
    'Kısıtlanmış ayar',
    '%s özelliğini kullan',
    'Bildirimlere erişime izin ver',
    'Erişilebilirlik',
    'İzin ver',
    'Tamam',
  ],
};

bool phoneCopyComplete() =>
    _phoneCopy.length == 14 &&
    _setupCopy.length == 14 &&
    _phoneCopy.values.every(
      (items) =>
          items.length == PhoneCopy.values.length &&
          items.every((item) => item.trim().isNotEmpty),
    ) &&
    _setupCopy.values.every(
      (items) =>
          items.length == SetupCopy.values.length &&
          items.every((item) => item.trim().isNotEmpty),
    ) &&
    _systemWords.values.every((items) => items.length == _systemKeys.length);
