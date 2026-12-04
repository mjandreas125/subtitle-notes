/**
 * Guide: translating words in YouTube and Netflix subtitles, step by step,
 * on a computer and on a phone. The steps are the shipped gestures: Ctrl and
 * drag in Chrome, the left edge in landscape and the top centre in portrait
 * on Android, VLC on Windows. The accessibility permission is named and
 * explained rather than glossed over.
 */
import type { Guide } from './guides';

export const HOWTO_GUIDE: Guide = {
  slug: 'translate-subtitles-youtube-netflix',
  published: '2026-10-03',
  text: {
    en: {
      title: 'How to translate words in YouTube and Netflix subtitles on a computer and a phone',
      description: 'Step by step: see what a word in a subtitle means in that exact line, in Chrome, on an Android phone and in VLC on Windows, and keep it for later.',
      body: `
<p>You are watching in the original, a word goes by, and you want to know what it means here, in this line, without leaving the video for a dictionary. This is how to do it on each device.</p>
<h2>On a computer, in Chrome</h2>
<ol>
<li>Install the Subtitle Notes extension from the Chrome Web Store and sign in with Google.</li>
<li>In the player, turn on subtitles in the language of the video.</li>
<li>Hold <strong>Ctrl</strong> and drag across a word or a phrase in the subtitle. The video can pause while you read, and a card shows what the selection means in that line, with synonyms and a short note.</li>
<li>To keep it, hold <strong>Ctrl+Alt</strong> while you select, and it goes straight to your library. <strong>Alt</strong> alone gives a quick translation.</li>
</ol>
<p>It works on YouTube, Netflix and most other video players on the web. On any other page you simply highlight text; in Chrome's PDF viewer you save a word from the right-click menu.</p>
<h2>On an Android phone</h2>
<ol>
<li>Install Subtitle Notes and sign in with the same Google account.</li>
<li>The app asks you to turn on its service in the phone's settings. It needs it to see the words of the subtitle on the screen; nothing is read until you touch the edge.</li>
<li>With a video in landscape, hold the <strong>left edge</strong> of the screen with your thumb. The video pauses and the picture stops.</li>
<li>With another finger, run along the words of the subtitle. The meaning in that line appears, and you can save it.</li>
<li>In portrait, for short videos, hold the <strong>top centre</strong> of the screen, near the camera.</li>
</ol>
<h2>On Windows, in VLC</h2>
<p>The Subtitle Notes program for Windows reads subtitles in VLC and text in other programs, and saves into the same library as the phone and the browser.</p>
<h2>Tips</h2>
<ul>
<li>Select the whole phrase when it is an idiom: "spill the beans" means something its words do not.</li>
<li>Saved words come back for review on a schedule, and can be exported to Anki.</li>
<li>Ten careful translations a day are free; Director’s Cut removes the limit.</li>
</ul>`,
    },
    ru: {
      title: 'Как переводить слова в субтитрах YouTube и Netflix на компьютере и телефоне',
      description: 'По шагам: как узнать, что слово в субтитре значит именно в этой реплике, в Chrome, на телефоне с Android и в VLC в Windows, и сохранить его.',
      body: `
<p>Вы смотрите в оригинале, мелькает слово, и хочется понять, что оно значит здесь, в этой реплике, не уходя от видео в словарь. Вот как это сделать на каждом устройстве.</p>
<h2>На компьютере, в Chrome</h2>
<ol>
<li>Установите расширение Subtitle Notes из Chrome Web Store и войдите через Google.</li>
<li>В плеере включите субтитры на языке видео.</li>
<li>Зажмите <strong>Ctrl</strong> и протяните по слову или фразе в субтитре. Видео может встать на паузу, пока вы читаете, а карточка покажет, что выделенное значит в этой реплике, с синонимами и коротким объяснением.</li>
<li>Чтобы сохранить, зажмите <strong>Ctrl+Alt</strong> при выделении, и слово сразу попадёт в библиотеку. Одна клавиша <strong>Alt</strong> даёт быстрый перевод.</li>
</ol>
<p>Это работает на YouTube, Netflix и в большинстве других видеоплееров в интернете. На любой другой странице текст можно просто выделить, а в просмотрщике PDF в Chrome слово сохраняется через меню правой кнопки.</p>
<h2>На телефоне с Android</h2>
<ol>
<li>Установите Subtitle Notes и войдите тем же аккаунтом Google.</li>
<li>Приложение попросит включить его службу в настройках телефона. Она нужна, чтобы видеть слова субтитра на экране; ничего не читается, пока вы не коснулись края.</li>
<li>Когда видео идёт в горизонтальном положении, держите большим пальцем <strong>левый край</strong> экрана. Видео встанет на паузу, кадр замрёт.</li>
<li>Другим пальцем проведите по словам субтитра. Появится смысл в этой реплике, и его можно сохранить.</li>
<li>В вертикальном положении, для коротких видео, держите <strong>верх экрана по центру</strong>, рядом с камерой.</li>
</ol>
<h2>В Windows, в VLC</h2>
<p>Программа Subtitle Notes для Windows читает субтитры в VLC и текст в других программах и сохраняет в ту же библиотеку, что телефон и браузер.</p>
<h2>Советы</h2>
<ul>
<li>Если это идиома, выделяйте всю фразу: «spill the beans» значит не то, что значат её слова.</li>
<li>Сохранённые слова возвращаются на повторение по расписанию, их можно выгрузить в Anki.</li>
<li>Десять точных переводов в день бесплатно, Director’s Cut снимает ограничение.</li>
</ul>`,
    },
    et: {
      title: 'Kuidas tõlkida sõnu YouTube\'i ja Netflixi subtiitrites arvutis ja telefonis',
      description: 'Samm-sammult: vaata, mida sõna subtiitris just selles reas tähendab, Chrome\'is, Androidi telefonis ja Windowsi VLC-s, ning hoia see alles.',
      body: `
<p>Vaatad originaalkeeles, vilksatab sõna ja tahad teada, mida see siin, selles reas tähendab, ilma videost sõnaraamatusse minemata. Nii saad seda teha igas seadmes.</p>
<h2>Arvutis, Chrome'is</h2>
<ol>
<li>Paigalda Chrome'i veebipoest Subtitle Notesi laiendus ja logi sisse Google'iga.</li>
<li>Lülita pleieris sisse video keeles subtiitrid.</li>
<li>Hoia <strong>Ctrl</strong> all ja tõmba üle sõna või fraasi subtiitris. Video võib lugemise ajaks peatuda ning kaart näitab, mida valitud tekst selles reas tähendab, koos sünonüümide ja lühikese selgitusega.</li>
<li>Salvestamiseks hoia valides all <strong>Ctrl+Alt</strong> ja sõna läheb otse sinu kogusse. Ainult <strong>Alt</strong> annab kiirtõlke.</li>
</ol>
<p>See töötab YouTube'is, Netflixis ja enamikus teistes veebi videopleierites. Muul lehel märgi lihtsalt tekst; Chrome'i PDF-vaaturis salvesta sõna paremklõpsu menüüst.</p>
<h2>Androidi telefonis</h2>
<ol>
<li>Paigalda Subtitle Notes ja logi sisse sama Google'i kontoga.</li>
<li>Rakendus palub telefoni seadetes lülitada sisse oma teenuse. Seda on vaja, et näha subtiitri sõnu ekraanil; midagi ei loeta enne, kui puudutad serva.</li>
<li>Kui video on rõhtpaigutuses, hoia pöidlaga ekraani <strong>vasakut serva</strong>. Video peatub ja pilt jääb seisma.</li>
<li>Vii teise sõrmega üle subtiitri sõnade. Ilmub tähendus selles reas ja selle saab salvestada.</li>
<li>Püstpaigutuses, lühivideote puhul, hoia ekraani <strong>ülaosa keskelt</strong>, kaamera juurest.</li>
</ol>
<h2>Windowsis, VLC-s</h2>
<p>Subtitle Notesi Windowsi programm loeb VLC subtiitreid ja teiste programmide teksti ning salvestab samasse kogusse, kus on telefoni ja brauseri sõnad.</p>
<h2>Nõuanded</h2>
<ul>
<li>Kui tegu on idioomiga, märgi terve fraas: „spill the beans“ ei tähenda seda, mida tema sõnad.</li>
<li>Salvestatud sõnad tulevad kava järgi kordamisele ja neid saab eksportida Ankisse.</li>
<li>Kümme täpset tõlget päevas on tasuta, Director’s Cut kaotab piirangu.</li>
</ul>`,
    },
    uk: {
      title: 'Як перекладати слова в субтитрах YouTube і Netflix на комп’ютері й телефоні',
      description: 'Крок за кроком: як дізнатися, що слово в субтитрі означає саме в цій репліці, у Chrome, на телефоні з Android і у VLC у Windows, і зберегти його.',
      body: `
<p>Ви дивитеся в оригіналі, промайнуло слово, і хочеться зрозуміти, що воно означає тут, у цій репліці, не йдучи від відео до словника. Ось як це зробити на кожному пристрої.</p>
<h2>На комп’ютері, у Chrome</h2>
<ol>
<li>Установіть розширення Subtitle Notes із Chrome Web Store і увійдіть через Google.</li>
<li>У плеєрі ввімкніть субтитри мовою відео.</li>
<li>Затисніть <strong>Ctrl</strong> і протягніть по слову чи фразі в субтитрі. Відео може ставати на паузу, поки ви читаєте, а картка покаже, що виділене означає в цій репліці, із синонімами й коротким поясненням.</li>
<li>Щоб зберегти, затисніть <strong>Ctrl+Alt</strong> під час виділення, і слово одразу потрапить до бібліотеки. Одна клавіша <strong>Alt</strong> дає швидкий переклад.</li>
</ol>
<p>Це працює на YouTube, Netflix і в більшості інших відеоплеєрів в інтернеті. На будь-якій іншій сторінці текст можна просто виділити, а в переглядачі PDF у Chrome слово зберігається через меню правої кнопки.</p>
<h2>На телефоні з Android</h2>
<ol>
<li>Установіть Subtitle Notes і увійдіть тим самим акаунтом Google.</li>
<li>Застосунок попросить увімкнути його службу в налаштуваннях телефона. Вона потрібна, щоб бачити слова субтитру на екрані; нічого не читається, доки ви не торкнулися краю.</li>
<li>Коли відео йде в горизонтальному положенні, тримайте великим пальцем <strong>лівий край</strong> екрана. Відео стане на паузу, кадр завмре.</li>
<li>Іншим пальцем проведіть по словах субтитру. З’явиться зміст у цій репліці, і його можна зберегти.</li>
<li>У вертикальному положенні, для коротких відео, тримайте <strong>верх екрана посередині</strong>, біля камери.</li>
</ol>
<h2>У Windows, у VLC</h2>
<p>Програма Subtitle Notes для Windows читає субтитри у VLC і текст в інших програмах та зберігає до тієї самої бібліотеки, що й телефон і браузер.</p>
<h2>Поради</h2>
<ul>
<li>Якщо це ідіома, виділяйте всю фразу: «spill the beans» означає не те, що її слова.</li>
<li>Збережені слова повертаються на повторення за розкладом, їх можна вивантажити в Anki.</li>
<li>Десять точних перекладів на день безкоштовно, Director’s Cut знімає обмеження.</li>
</ul>`,
    },
    de: {
      title: 'Wörter in YouTube- und Netflix-Untertiteln übersetzen, am Computer und am Handy',
      description: 'Schritt für Schritt: sehen, was ein Wort im Untertitel genau in dieser Zeile bedeutet, in Chrome, auf einem Android-Handy und in VLC unter Windows, und es behalten.',
      body: `
<p>Sie schauen im Original, ein Wort huscht vorbei, und Sie möchten wissen, was es hier bedeutet, in genau dieser Zeile, ohne das Video für ein Wörterbuch zu verlassen. So geht es auf jedem Gerät.</p>
<h2>Am Computer, in Chrome</h2>
<ol>
<li>Installieren Sie die Erweiterung Subtitle Notes aus dem Chrome Web Store und melden Sie sich mit Google an.</li>
<li>Schalten Sie im Player die Untertitel in der Sprache des Videos ein.</li>
<li>Halten Sie <strong>Strg</strong> gedrückt und ziehen Sie über ein Wort oder einen Ausdruck im Untertitel. Das Video kann pausieren, während Sie lesen, und eine Karte zeigt, was die Auswahl in dieser Zeile bedeutet, mit Synonymen und einer kurzen Erklärung.</li>
<li>Zum Speichern halten Sie beim Markieren <strong>Strg+Alt</strong>, dann landet das Wort direkt in Ihrer Sammlung. <strong>Alt</strong> allein gibt eine schnelle Übersetzung.</li>
</ol>
<p>Das funktioniert auf YouTube, Netflix und in den meisten anderen Videoplayern im Web. Auf jeder anderen Seite markieren Sie einfach Text; im PDF-Viewer von Chrome speichern Sie ein Wort über das Rechtsklickmenü.</p>
<h2>Auf einem Android-Handy</h2>
<ol>
<li>Installieren Sie Subtitle Notes und melden Sie sich mit demselben Google-Konto an.</li>
<li>Die App bittet Sie, ihren Dienst in den Einstellungen des Handys einzuschalten. Sie braucht ihn, um die Wörter des Untertitels auf dem Bildschirm zu sehen; gelesen wird nichts, bevor Sie den Rand berühren.</li>
<li>Läuft das Video im Querformat, halten Sie mit dem Daumen den <strong>linken Rand</strong> des Bildschirms. Das Video pausiert und das Bild bleibt stehen.</li>
<li>Fahren Sie mit einem anderen Finger über die Wörter des Untertitels. Die Bedeutung in dieser Zeile erscheint, und Sie können sie speichern.</li>
<li>Im Hochformat, bei kurzen Videos, halten Sie den Bildschirm <strong>oben in der Mitte</strong>, bei der Kamera.</li>
</ol>
<h2>Unter Windows, in VLC</h2>
<p>Das Windows-Programm von Subtitle Notes liest Untertitel in VLC und Text in anderen Programmen und speichert in dieselbe Sammlung wie Handy und Browser.</p>
<h2>Tipps</h2>
<ul>
<li>Markieren Sie bei einer Redewendung den ganzen Ausdruck: „spill the beans“ bedeutet nicht, was seine Wörter sagen.</li>
<li>Gespeicherte Wörter kommen nach Plan zur Wiederholung zurück und lassen sich nach Anki exportieren.</li>
<li>Zehn sorgfältige Übersetzungen am Tag sind kostenlos, Director’s Cut hebt die Grenze auf.</li>
</ul>`,
    },
    fr: {
      title: 'Traduire les mots des sous-titres YouTube et Netflix sur ordinateur et téléphone',
      description: 'Pas à pas : voir ce qu\'un mot d\'un sous-titre veut dire dans cette réplique précise, dans Chrome, sur un téléphone Android et dans VLC sous Windows, et le garder.',
      body: `
<p>Vous regardez en VO, un mot passe, et vous voulez savoir ce qu'il veut dire ici, dans cette réplique, sans quitter la vidéo pour un dictionnaire. Voici comment faire sur chaque appareil.</p>
<h2>Sur ordinateur, dans Chrome</h2>
<ol>
<li>Installez l'extension Subtitle Notes depuis le Chrome Web Store et connectez-vous avec Google.</li>
<li>Dans le lecteur, activez les sous-titres dans la langue de la vidéo.</li>
<li>Maintenez <strong>Ctrl</strong> et faites glisser sur un mot ou une expression du sous-titre. La vidéo peut se mettre en pause pendant votre lecture, et une fiche montre ce que la sélection veut dire dans cette réplique, avec des synonymes et une courte explication.</li>
<li>Pour la garder, maintenez <strong>Ctrl+Alt</strong> pendant la sélection : le mot va directement dans votre bibliothèque. <strong>Alt</strong> seul donne une traduction rapide.</li>
</ol>
<p>Cela fonctionne sur YouTube, Netflix et la plupart des autres lecteurs vidéo du web. Sur n'importe quelle autre page, il suffit de sélectionner le texte ; dans le lecteur PDF de Chrome, on enregistre un mot depuis le menu du clic droit.</p>
<h2>Sur un téléphone Android</h2>
<ol>
<li>Installez Subtitle Notes et connectez-vous avec le même compte Google.</li>
<li>L'application vous demande d'activer son service dans les réglages du téléphone. Il lui sert à voir les mots du sous-titre à l'écran ; rien n'est lu avant que vous touchiez le bord.</li>
<li>Avec une vidéo à l'horizontale, tenez le <strong>bord gauche</strong> de l'écran avec le pouce. La vidéo se met en pause et l'image s'arrête.</li>
<li>Avec un autre doigt, passez sur les mots du sous-titre. Le sens dans cette réplique apparaît, et vous pouvez l'enregistrer.</li>
<li>À la verticale, pour les vidéos courtes, tenez le <strong>haut de l'écran au centre</strong>, près de la caméra.</li>
</ol>
<h2>Sous Windows, dans VLC</h2>
<p>Le programme Subtitle Notes pour Windows lit les sous-titres de VLC et le texte d'autres programmes, et enregistre dans la même bibliothèque que le téléphone et le navigateur.</p>
<h2>Conseils</h2>
<ul>
<li>Pour une expression, sélectionnez toute la phrase : « spill the beans » ne veut pas dire ce que disent ses mots.</li>
<li>Les mots enregistrés reviennent en révision selon un calendrier et peuvent être exportés vers Anki.</li>
<li>Dix traductions précises par jour sont gratuites ; Director’s Cut supprime la limite.</li>
</ul>`,
    },
    es: {
      title: 'Cómo traducir palabras de los subtítulos de YouTube y Netflix en el ordenador y el móvil',
      description: 'Paso a paso: ver qué significa una palabra de un subtítulo en esa frase concreta, en Chrome, en un móvil Android y en VLC en Windows, y guardarla.',
      body: `
<p>Estás viendo en versión original, pasa una palabra y quieres saber qué significa aquí, en esta frase, sin dejar el vídeo para ir a un diccionario. Así se hace en cada dispositivo.</p>
<h2>En el ordenador, en Chrome</h2>
<ol>
<li>Instala la extensión Subtitle Notes desde la Chrome Web Store e inicia sesión con Google.</li>
<li>En el reproductor, activa los subtítulos en el idioma del vídeo.</li>
<li>Mantén <strong>Ctrl</strong> y arrastra sobre una palabra o una expresión del subtítulo. El vídeo puede pausarse mientras lees, y una ficha muestra qué significa lo seleccionado en esa frase, con sinónimos y una breve explicación.</li>
<li>Para guardarla, mantén <strong>Ctrl+Alt</strong> al seleccionar y la palabra va directa a tu biblioteca. Solo <strong>Alt</strong> da una traducción rápida.</li>
</ol>
<p>Funciona en YouTube, Netflix y la mayoría de los demás reproductores de vídeo de la web. En cualquier otra página basta con seleccionar el texto; en el visor de PDF de Chrome se guarda una palabra desde el menú del botón derecho.</p>
<h2>En un móvil Android</h2>
<ol>
<li>Instala Subtitle Notes e inicia sesión con la misma cuenta de Google.</li>
<li>La app te pide activar su servicio en los ajustes del móvil. Lo necesita para ver las palabras del subtítulo en pantalla; no se lee nada hasta que tocas el borde.</li>
<li>Con el vídeo en horizontal, sujeta con el pulgar el <strong>borde izquierdo</strong> de la pantalla. El vídeo se pausa y la imagen se detiene.</li>
<li>Con otro dedo, pasa por las palabras del subtítulo. Aparece el sentido en esa frase y puedes guardarlo.</li>
<li>En vertical, para vídeos cortos, sujeta la <strong>parte superior central</strong> de la pantalla, junto a la cámara.</li>
</ol>
<h2>En Windows, en VLC</h2>
<p>El programa Subtitle Notes para Windows lee los subtítulos de VLC y el texto de otros programas, y guarda en la misma biblioteca que el móvil y el navegador.</p>
<h2>Consejos</h2>
<ul>
<li>Si es una expresión, selecciona la frase entera: «spill the beans» no significa lo que dicen sus palabras.</li>
<li>Las palabras guardadas vuelven a repaso según un calendario y se pueden exportar a Anki.</li>
<li>Diez traducciones precisas al día son gratis; Director’s Cut quita el límite.</li>
</ul>`,
    },
    it: {
      title: 'Come tradurre le parole dei sottotitoli di YouTube e Netflix su computer e telefono',
      description: 'Passo per passo: vedere cosa significa una parola di un sottotitolo in quella battuta, in Chrome, su un telefono Android e in VLC su Windows, e conservarla.',
      body: `
<p>Stai guardando in lingua originale, passa una parola e vuoi sapere cosa significa qui, in questa battuta, senza lasciare il video per un dizionario. Ecco come farlo su ogni dispositivo.</p>
<h2>Sul computer, in Chrome</h2>
<ol>
<li>Installa l'estensione Subtitle Notes dal Chrome Web Store e accedi con Google.</li>
<li>Nel lettore, attiva i sottotitoli nella lingua del video.</li>
<li>Tieni premuto <strong>Ctrl</strong> e trascina su una parola o un'espressione del sottotitolo. Il video può mettersi in pausa mentre leggi, e una scheda mostra cosa significa la selezione in quella battuta, con sinonimi e una breve spiegazione.</li>
<li>Per conservarla, tieni <strong>Ctrl+Alt</strong> mentre selezioni e la parola va subito nella tua raccolta. Solo <strong>Alt</strong> dà una traduzione veloce.</li>
</ol>
<p>Funziona su YouTube, Netflix e nella maggior parte degli altri lettori video sul web. Su qualsiasi altra pagina basta selezionare il testo; nel visualizzatore PDF di Chrome si salva una parola dal menu del tasto destro.</p>
<h2>Su un telefono Android</h2>
<ol>
<li>Installa Subtitle Notes e accedi con lo stesso account Google.</li>
<li>L'app ti chiede di attivare il suo servizio nelle impostazioni del telefono. Le serve per vedere le parole del sottotitolo sullo schermo; non viene letto nulla finché non tocchi il bordo.</li>
<li>Con il video in orizzontale, tieni con il pollice il <strong>bordo sinistro</strong> dello schermo. Il video si mette in pausa e l'immagine si ferma.</li>
<li>Con un altro dito, passa sulle parole del sottotitolo. Compare il senso in quella battuta e puoi salvarlo.</li>
<li>In verticale, per i video brevi, tieni la <strong>parte alta al centro</strong> dello schermo, vicino alla fotocamera.</li>
</ol>
<h2>Su Windows, in VLC</h2>
<p>Il programma Subtitle Notes per Windows legge i sottotitoli di VLC e il testo di altri programmi, e salva nella stessa raccolta del telefono e del browser.</p>
<h2>Consigli</h2>
<ul>
<li>Se è un modo di dire, seleziona tutta la frase: «spill the beans» non significa ciò che dicono le sue parole.</li>
<li>Le parole salvate tornano in ripasso secondo un calendario e si possono esportare in Anki.</li>
<li>Dieci traduzioni accurate al giorno sono gratis; Director’s Cut toglie il limite.</li>
</ul>`,
    },
    pt: {
      title: 'Como traduzir palavras das legendas do YouTube e da Netflix no computador e no telemóvel',
      description: 'Passo a passo: ver o que uma palavra de uma legenda significa nessa fala, no Chrome, num telemóvel Android e no VLC no Windows, e guardá-la.',
      body: `
<p>Está a ver na versão original, passa uma palavra e quer saber o que significa aqui, nesta fala, sem sair do vídeo para ir a um dicionário. Eis como fazer em cada aparelho.</p>
<h2>No computador, no Chrome</h2>
<ol>
<li>Instale a extensão Subtitle Notes a partir da Chrome Web Store e entre com o Google.</li>
<li>No leitor, ative as legendas no idioma do vídeo.</li>
<li>Mantenha <strong>Ctrl</strong> premido e arraste sobre uma palavra ou expressão da legenda. O vídeo pode pausar enquanto lê, e um cartão mostra o que a seleção significa nessa fala, com sinónimos e uma breve explicação.</li>
<li>Para a guardar, mantenha <strong>Ctrl+Alt</strong> ao selecionar e a palavra vai diretamente para a sua biblioteca. Só <strong>Alt</strong> dá uma tradução rápida.</li>
</ol>
<p>Funciona no YouTube, na Netflix e na maioria dos outros leitores de vídeo da web. Em qualquer outra página basta selecionar o texto; no leitor de PDF do Chrome guarda-se uma palavra pelo menu do botão direito.</p>
<h2>Num telemóvel Android</h2>
<ol>
<li>Instale o Subtitle Notes e entre com a mesma conta Google.</li>
<li>A app pede-lhe para ativar o serviço dela nas definições do telemóvel. Precisa dele para ver as palavras da legenda no ecrã; nada é lido antes de tocar na margem.</li>
<li>Com o vídeo na horizontal, segure com o polegar a <strong>margem esquerda</strong> do ecrã. O vídeo pausa e a imagem para.</li>
<li>Com outro dedo, passe pelas palavras da legenda. Aparece o sentido nessa fala e pode guardá-lo.</li>
<li>Na vertical, para vídeos curtos, segure o <strong>topo do ecrã ao centro</strong>, junto à câmara.</li>
</ol>
<h2>No Windows, no VLC</h2>
<p>O programa Subtitle Notes para Windows lê as legendas do VLC e o texto de outros programas, e guarda na mesma biblioteca do telemóvel e do navegador.</p>
<h2>Dicas</h2>
<ul>
<li>Se for uma expressão, selecione a frase inteira: «spill the beans» não quer dizer o que dizem as suas palavras.</li>
<li>As palavras guardadas voltam para revisão segundo um calendário e podem ser exportadas para o Anki.</li>
<li>Dez traduções cuidadosas por dia são grátis; o Director’s Cut retira o limite.</li>
</ul>`,
    },
    pl: {
      title: 'Jak tłumaczyć słowa w napisach YouTube i Netflix na komputerze i telefonie',
      description: 'Krok po kroku: jak sprawdzić, co słowo w napisach znaczy właśnie w tej kwestii, w Chrome, na telefonie z Androidem i w VLC w Windows, i je zachować.',
      body: `
<p>Oglądasz w oryginale, mignie słowo i chcesz wiedzieć, co znaczy tutaj, w tej kwestii, bez wychodzenia z wideo do słownika. Tak zrobisz to na każdym urządzeniu.</p>
<h2>Na komputerze, w Chrome</h2>
<ol>
<li>Zainstaluj rozszerzenie Subtitle Notes z Chrome Web Store i zaloguj się przez Google.</li>
<li>W odtwarzaczu włącz napisy w języku wideo.</li>
<li>Przytrzymaj <strong>Ctrl</strong> i przeciągnij po słowie lub wyrażeniu w napisach. Wideo może się zatrzymać, gdy czytasz, a karta pokaże, co zaznaczenie znaczy w tej kwestii, z synonimami i krótkim wyjaśnieniem.</li>
<li>Żeby zapisać, przytrzymaj <strong>Ctrl+Alt</strong> podczas zaznaczania, a słowo trafi prosto do biblioteki. Sam <strong>Alt</strong> daje szybkie tłumaczenie.</li>
</ol>
<p>Działa na YouTube, Netflix i w większości innych odtwarzaczy wideo w internecie. Na każdej innej stronie wystarczy zaznaczyć tekst; w przeglądarce PDF w Chrome słowo zapisuje się z menu pod prawym przyciskiem myszy.</p>
<h2>Na telefonie z Androidem</h2>
<ol>
<li>Zainstaluj Subtitle Notes i zaloguj się tym samym kontem Google.</li>
<li>Aplikacja poprosi o włączenie jej usługi w ustawieniach telefonu. Potrzebuje jej, żeby widzieć słowa napisów na ekranie; nic nie jest czytane, dopóki nie dotkniesz krawędzi.</li>
<li>Gdy wideo jest w poziomie, przytrzymaj kciukiem <strong>lewą krawędź</strong> ekranu. Wideo się zatrzyma, a obraz stanie.</li>
<li>Drugim palcem przesuń po słowach napisów. Pojawi się znaczenie w tej kwestii i możesz je zapisać.</li>
<li>W pionie, przy krótkich filmach, przytrzymaj <strong>górę ekranu na środku</strong>, przy aparacie.</li>
</ol>
<h2>W Windows, w VLC</h2>
<p>Program Subtitle Notes dla Windows czyta napisy w VLC i tekst w innych programach i zapisuje do tej samej biblioteki co telefon i przeglądarka.</p>
<h2>Wskazówki</h2>
<ul>
<li>Jeśli to idiom, zaznaczaj całe wyrażenie: „spill the beans” nie znaczy tego, co jego słowa.</li>
<li>Zapisane słowa wracają do powtórki według harmonogramu i można je wyeksportować do Anki.</li>
<li>Dziesięć dokładnych tłumaczeń dziennie jest za darmo, Director’s Cut znosi limit.</li>
</ul>`,
    },
    nl: {
      title: 'Woorden in ondertitels van YouTube en Netflix vertalen op computer en telefoon',
      description: 'Stap voor stap: zien wat een woord in een ondertitel in precies die regel betekent, in Chrome, op een Android-telefoon en in VLC op Windows, en het bewaren.',
      body: `
<p>Je kijkt in de originele taal, er komt een woord voorbij en je wilt weten wat het hier betekent, in deze regel, zonder de video te verlaten voor een woordenboek. Zo doe je dat op elk apparaat.</p>
<h2>Op de computer, in Chrome</h2>
<ol>
<li>Installeer de extensie Subtitle Notes uit de Chrome Web Store en log in met Google.</li>
<li>Zet in de speler de ondertitels aan in de taal van de video.</li>
<li>Houd <strong>Ctrl</strong> ingedrukt en sleep over een woord of uitdrukking in de ondertitel. De video kan pauzeren terwijl je leest, en een kaart laat zien wat de selectie in die regel betekent, met synoniemen en een korte uitleg.</li>
<li>Om het te bewaren houd je <strong>Ctrl+Alt</strong> ingedrukt tijdens het selecteren; het woord gaat dan meteen naar je bibliotheek. Alleen <strong>Alt</strong> geeft een snelle vertaling.</li>
</ol>
<p>Het werkt op YouTube, Netflix en de meeste andere videospelers op het web. Op elke andere pagina selecteer je gewoon tekst; in de pdf-viewer van Chrome bewaar je een woord via het rechtermuisknopmenu.</p>
<h2>Op een Android-telefoon</h2>
<ol>
<li>Installeer Subtitle Notes en log in met hetzelfde Google-account.</li>
<li>De app vraagt je om haar service aan te zetten in de instellingen van de telefoon. Die is nodig om de woorden van de ondertitel op het scherm te zien; er wordt niets gelezen voordat je de rand aanraakt.</li>
<li>Met de video liggend houd je met je duim de <strong>linkerrand</strong> van het scherm vast. De video pauzeert en het beeld staat stil.</li>
<li>Ga met een andere vinger over de woorden van de ondertitel. De betekenis in die regel verschijnt en je kunt hem bewaren.</li>
<li>Staand, bij korte video's, houd je het scherm <strong>bovenaan in het midden</strong> vast, bij de camera.</li>
</ol>
<h2>Op Windows, in VLC</h2>
<p>Het Windows-programma van Subtitle Notes leest ondertitels in VLC en tekst in andere programma's, en bewaart in dezelfde bibliotheek als de telefoon en de browser.</p>
<h2>Tips</h2>
<ul>
<li>Selecteer bij een uitdrukking de hele zin: 'spill the beans' betekent niet wat de woorden zeggen.</li>
<li>Bewaarde woorden komen volgens een schema terug om te herhalen en zijn te exporteren naar Anki.</li>
<li>Tien zorgvuldige vertalingen per dag zijn gratis; Director’s Cut haalt de limiet weg.</li>
</ul>`,
    },
    sv: {
      title: 'Så översätter du ord i undertexter på YouTube och Netflix på datorn och mobilen',
      description: 'Steg för steg: se vad ett ord i en undertext betyder i just den repliken, i Chrome, på en Android-telefon och i VLC i Windows, och spara det.',
      body: `
<p>Du tittar på originalspråket, ett ord far förbi och du vill veta vad det betyder här, i den här repliken, utan att lämna videon för en ordbok. Så gör du på varje enhet.</p>
<h2>På datorn, i Chrome</h2>
<ol>
<li>Installera tillägget Subtitle Notes från Chrome Web Store och logga in med Google.</li>
<li>Slå på undertexter på videons språk i spelaren.</li>
<li>Håll ned <strong>Ctrl</strong> och dra över ett ord eller uttryck i undertexten. Videon kan pausas medan du läser, och ett kort visar vad markeringen betyder i den repliken, med synonymer och en kort förklaring.</li>
<li>För att spara håller du <strong>Ctrl+Alt</strong> när du markerar, så hamnar ordet direkt i ditt bibliotek. Bara <strong>Alt</strong> ger en snabb översättning.</li>
</ol>
<p>Det fungerar på YouTube, Netflix och de flesta andra videospelare på webben. På vilken annan sida som helst markerar du bara texten; i Chromes PDF-läsare sparar du ett ord från högerklicksmenyn.</p>
<h2>På en Android-telefon</h2>
<ol>
<li>Installera Subtitle Notes och logga in med samma Google-konto.</li>
<li>Appen ber dig slå på dess tjänst i telefonens inställningar. Den behövs för att se undertextens ord på skärmen; inget läses förrän du rör vid kanten.</li>
<li>Med videon liggande håller du tummen på skärmens <strong>vänstra kant</strong>. Videon pausas och bilden står stilla.</li>
<li>Dra ett annat finger över undertextens ord. Betydelsen i den repliken visas, och du kan spara den.</li>
<li>Stående, för korta videor, håller du skärmen <strong>upptill i mitten</strong>, vid kameran.</li>
</ol>
<h2>I Windows, i VLC</h2>
<p>Subtitle Notes program för Windows läser undertexter i VLC och text i andra program och sparar i samma bibliotek som telefonen och webbläsaren.</p>
<h2>Tips</h2>
<ul>
<li>Markera hela uttrycket när det är ett idiom: ”spill the beans” betyder inte vad orden säger.</li>
<li>Sparade ord kommer tillbaka för repetition enligt ett schema och kan exporteras till Anki.</li>
<li>Tio noggranna översättningar om dagen är gratis; Director’s Cut tar bort gränsen.</li>
</ul>`,
    },
    fi: {
      title: 'Näin käännät sanoja YouTuben ja Netflixin tekstityksissä tietokoneella ja puhelimella',
      description: 'Vaihe vaiheelta: näe, mitä tekstityksen sana tarkoittaa juuri siinä repliikissä, Chromessa, Android-puhelimessa ja Windowsin VLC:ssä, ja säilytä se.',
      body: `
<p>Katsot alkukielellä, ohi vilahtaa sana ja haluat tietää, mitä se tarkoittaa tässä repliikissä, lähtemättä videolta sanakirjaan. Näin se onnistuu jokaisella laitteella.</p>
<h2>Tietokoneella, Chromessa</h2>
<ol>
<li>Asenna Subtitle Notes -laajennus Chrome Web Storesta ja kirjaudu Googlella.</li>
<li>Laita soittimessa päälle tekstitys videon kielellä.</li>
<li>Pidä <strong>Ctrl</strong> pohjassa ja vedä tekstityksen sanan tai ilmauksen yli. Video voi pysähtyä lukemisen ajaksi, ja kortti näyttää, mitä valinta tarkoittaa siinä repliikissä, synonyymien ja lyhyen selityksen kanssa.</li>
<li>Tallentaaksesi pidä valitessa pohjassa <strong>Ctrl+Alt</strong>, niin sana menee suoraan kirjastoosi. Pelkkä <strong>Alt</strong> antaa nopean käännöksen.</li>
</ol>
<p>Tämä toimii YouTubessa, Netflixissä ja useimmissa muissa verkon videosoittimissa. Muilla sivuilla riittää maalata teksti; Chromen PDF-katselussa sana tallennetaan hiiren oikean painikkeen valikosta.</p>
<h2>Android-puhelimessa</h2>
<ol>
<li>Asenna Subtitle Notes ja kirjaudu samalla Google-tilillä.</li>
<li>Sovellus pyytää sinua laittamaan sen palvelun päälle puhelimen asetuksista. Sitä tarvitaan tekstityksen sanojen näkemiseen näytöllä; mitään ei lueta ennen kuin kosketat reunaa.</li>
<li>Kun video on vaakatasossa, pidä peukalolla kiinni näytön <strong>vasemmasta reunasta</strong>. Video pysähtyy ja kuva jää paikalleen.</li>
<li>Kuljeta toista sormea tekstityksen sanojen yli. Merkitys siinä repliikissä tulee näkyviin, ja voit tallentaa sen.</li>
<li>Pystytasossa, lyhyissä videoissa, pidä kiinni näytön <strong>yläreunan keskeltä</strong>, kameran vierestä.</li>
</ol>
<h2>Windowsissa, VLC:ssä</h2>
<p>Subtitle Notesin Windows-ohjelma lukee VLC:n tekstitykset ja muiden ohjelmien tekstin ja tallentaa samaan kirjastoon kuin puhelin ja selain.</p>
<h2>Vinkit</h2>
<ul>
<li>Jos kyse on sanonnasta, valitse koko ilmaus: ”spill the beans” ei tarkoita sitä, mitä sen sanat.</li>
<li>Tallennetut sanat palaavat kerrattaviksi aikataulun mukaan, ja ne voi viedä Ankiin.</li>
<li>Kymmenen tarkkaa käännöstä päivässä on ilmaisia; Director’s Cut poistaa rajan.</li>
</ul>`,
    },
    tr: {
      title: 'YouTube ve Netflix altyazılarındaki kelimeler bilgisayarda ve telefonda nasıl çevrilir',
      description: 'Adım adım: bir altyazıdaki kelimenin tam o replikte ne anlama geldiğini Chrome\'da, Android telefonda ve Windows\'ta VLC\'de gör ve sakla.',
      body: `
<p>Orijinal dilinde izliyorsun, bir kelime geçiyor ve videodan çıkıp sözlüğe gitmeden burada, bu replikte ne anlama geldiğini öğrenmek istiyorsun. Her cihazda bunu şöyle yaparsın.</p>
<h2>Bilgisayarda, Chrome'da</h2>
<ol>
<li>Subtitle Notes eklentisini Chrome Web Store'dan kur ve Google ile giriş yap.</li>
<li>Oynatıcıda videonun dilinde altyazıyı aç.</li>
<li><strong>Ctrl</strong> tuşunu basılı tut ve altyazıdaki bir kelimenin ya da ifadenin üzerinde sürükle. Sen okurken video duraklayabilir; bir kart, seçtiğin şeyin o replikte ne anlama geldiğini eş anlamlılar ve kısa bir açıklamayla gösterir.</li>
<li>Kaydetmek için seçerken <strong>Ctrl+Alt</strong> tuşlarını basılı tut; kelime doğrudan kitaplığına gider. Yalnızca <strong>Alt</strong> hızlı çeviri verir.</li>
</ol>
<p>YouTube, Netflix ve web'deki diğer video oynatıcıların çoğunda çalışır. Başka herhangi bir sayfada metni seçmen yeterli; Chrome'un PDF görüntüleyicisinde bir kelimeyi sağ tık menüsünden kaydedersin.</p>
<h2>Android telefonda</h2>
<ol>
<li>Subtitle Notes'u kur ve aynı Google hesabıyla giriş yap.</li>
<li>Uygulama, telefonun ayarlarında kendi hizmetini açmanı ister. Bu, altyazının kelimelerini ekranda görebilmesi için gerekir; kenara dokunana kadar hiçbir şey okunmaz.</li>
<li>Video yatay oynarken başparmağınla ekranın <strong>sol kenarını</strong> tut. Video durur ve görüntü donar.</li>
<li>Başka bir parmakla altyazının kelimelerinin üzerinden geç. O replikteki anlam görünür ve onu kaydedebilirsin.</li>
<li>Dikey konumda, kısa videolar için ekranın <strong>üst ortasını</strong>, kameranın yanını tut.</li>
</ol>
<h2>Windows'ta, VLC'de</h2>
<p>Subtitle Notes'un Windows programı VLC altyazılarını ve diğer programlardaki metni okur, telefon ve tarayıcıyla aynı kitaplığa kaydeder.</p>
<h2>İpuçları</h2>
<ul>
<li>Bir deyimse ifadenin tamamını seç: "spill the beans", kelimelerinin söylediği anlama gelmez.</li>
<li>Kaydedilen kelimeler bir takvime göre tekrara döner ve Anki'ye aktarılabilir.</li>
<li>Günde on dikkatli çeviri ücretsizdir; Director’s Cut sınırı kaldırır.</li>
</ul>`,
    },
  },
};
