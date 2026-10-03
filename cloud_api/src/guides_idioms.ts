/**
 * Guide: why idioms in subtitles come out wrong, and how to read them.
 *
 * An English reader is shown French, Spanish and German lines; everybody
 * else is shown English ones, each explained with the reader's own
 * equivalent. Every example is one the product reads correctly, checked on
 * real cards; the equivalents are the ones a native speaker would say.
 */
import type { Guide } from './guides';

export const IDIOMS_GUIDE: Guide = {
  slug: 'idioms-in-subtitles',
  published: '2026-10-03',
  text: {
    en: {
      title: 'Why translators get idioms in subtitles wrong, and how to read them',
      description: 'Word-by-word translation turns idioms into nonsense. Five real subtitle lines, what they really mean, and how to recognise an idiom when you meet one.',
      body: `
<p>Most of what you do not understand in a series is not a rare word. It is ordinary words used in a way no dictionary entry explains. A word-by-word translator reads them one at a time and hands back something grammatical and wrong.</p>
<h2>Five lines a word-by-word translator gets wrong</h2>
<ul>
<li><strong>«Il n'est pas dans son assiette.»</strong> Literally "he is not in his plate". It means <em>he is not himself, he feels off</em>.</li>
<li><strong>«¿Me estás tomando el pelo?»</strong> Literally "are you taking my hair?". It means <em>are you pulling my leg?</em></li>
<li><strong>«Ich drück dir die Daumen!»</strong> Literally "I press my thumbs for you". It means <em>fingers crossed</em>.</li>
<li><strong>«Depuis qu'elle est partie, j'ai le cafard.»</strong> Literally "I have the cockroach". It means <em>I have been feeling down</em>.</li>
<li><strong>«Me importa un pepino.»</strong> Literally "it matters a cucumber to me". It means <em>I couldn't care less</em>.</li>
</ul>
<h2>How to tell that you are looking at an idiom</h2>
<p>The words make a picture that does not fit the scene: nobody is near a plate or a cucumber. The phrase sounds fixed, like something people say rather than something this person made up. And the translation of each word is clear while the sentence is not. When that happens, look up the whole phrase, not the word.</p>
<h2>What to do with one</h2>
<p>Read the whole line, because the same words can be literal elsewhere. Learn the picture as well as the meaning: "not in his plate" is much easier to remember than an abstract definition. Save the phrase with its line, so you meet it again in the same scene.</p>
<h2>How Subtitle Notes reads idioms</h2>
<p>Subtitle Notes reads the whole subtitle line before it answers, the way a dubbing translator would. For an idiom it gives the meaning in that scene, synonyms for that sense, and the literal picture behind it, then keeps the phrase with its line in your library. It works in Chrome, on Android and on Windows, and ten careful translations a day are free.</p>`,
    },
    ru: {
      title: 'Почему переводчики ошибаются на идиомах в субтитрах и как их понимать',
      description: 'Дословный перевод превращает идиомы в бессмыслицу. Пять реальных реплик из сериалов, что они значат на самом деле и как узнать идиому, когда встречаете её.',
      body: `
<p>Почти всё, что непонятно в сериале, — это не редкие слова. Это обычные слова в таком сочетании, которое не объясняет ни одна словарная статья. Дословный переводчик читает их по одному и выдаёт что-то грамматически правильное и неверное по смыслу.</p>
<h2>Пять реплик, на которых ошибается дословный перевод</h2>
<ul>
<li><strong>«No one wants a record.»</strong> Сказано в полицейском участке. Это не «никто не хочет рекорд», а <em>никто не хочет судимости</em>.</li>
<li><strong>«Come on, spill the beans.»</strong> Буквально «рассыпь бобы». На самом деле <em>ну же, выкладывай, что знаешь</em>.</li>
<li><strong>«I'm all ears.»</strong> Буквально «я весь уши». Значит <em>я весь во внимании</em>.</li>
<li><strong>«Break a leg tonight!»</strong> Буквально «сломай ногу». Это пожелание удачи перед выступлением, наше <em>ни пуха ни пера</em>.</li>
<li><strong>«That's the last straw.»</strong> Буквально «последняя соломинка». По-русски это <em>последняя капля</em>.</li>
</ul>
<h2>Как понять, что перед вами идиома</h2>
<p>Слова рисуют картинку, которая не подходит к сцене: никто не рассыпает бобы и не ломает ногу. Фраза звучит как устойчивая, как то, что люди обычно говорят, а не придумали только что. И каждое слово по отдельности понятно, а вся фраза — нет. В таком случае ищите значение всей фразы, а не отдельного слова.</p>
<h2>Что с ней делать</h2>
<p>Читайте всю реплику: те же слова в другом месте могут значить буквально то, что написано. Запоминайте не только смысл, но и картинку: «последнюю соломинку» помнить легче, чем отвлечённое определение. Сохраняйте выражение вместе с репликой, чтобы встретить его снова в той же сцене.</p>
<h2>Как Subtitle Notes читает идиомы</h2>
<p>Subtitle Notes перед ответом читает всю реплику целиком, как переводчик дубляжа. Для идиомы он даёт смысл в этой сцене, синонимы в этом значении и буквальный образ, а потом сохраняет выражение вместе с репликой в вашей библиотеке. Работает в Chrome, на Android и в Windows, десять точных переводов в день бесплатно.</p>`,
    },
    et: {
      title: 'Miks tõlkijad eksivad subtiitrite idioomidega ja kuidas neid mõista',
      description: 'Sõnasõnaline tõlge muudab idioomid jaburaks. Viis päris subtiitririda, mida need tegelikult tähendavad ja kuidas idioomi ära tunda.',
      body: `
<p>Suurem osa sellest, mis sarjas arusaamatuks jääb, ei ole haruldased sõnad. Need on tavalised sõnad sellises seoses, mida ükski sõnaraamatu artikkel ei selgita. Sõnasõnaline tõlkija loeb neid ükshaaval ja annab tagasi midagi grammatiliselt õiget ja sisuliselt valet.</p>
<h2>Viis rida, millega sõnasõnaline tõlge eksib</h2>
<ul>
<li><strong>„No one wants a record.“</strong> Öeldakse politseijaoskonnas. See ei ole „keegi ei taha rekordit“, vaid <em>keegi ei taha kannet karistusregistrisse</em>.</li>
<li><strong>„Come on, spill the beans.“</strong> Sõna-sõnalt „puista oad maha“. Tegelikult <em>räägi nüüd välja, mida tead</em>.</li>
<li><strong>„I'm all ears.“</strong> Sõna-sõnalt „ma olen kõik kõrvad“. Tähendab <em>olen üks suur kõrv</em>.</li>
<li><strong>„Break a leg tonight!“</strong> Sõna-sõnalt „murra jalg“. See on soov enne esinemist, meie <em>kivi kotti</em>.</li>
<li><strong>„That's the last straw.“</strong> Sõna-sõnalt „viimane õlekõrs“. Eesti keeles <em>viimane piisk karikasse</em>.</li>
</ul>
<h2>Kuidas idioomi ära tunda</h2>
<p>Sõnad loovad pildi, mis stseeni ei sobi: keegi ei puista ube ega murra jalga. Fraas kõlab püsiväljendina, nagu midagi, mida inimesed ikka ütlevad, mitte äsja välja mõeldud. Ja iga sõna eraldi on selge, aga terve lause mitte. Siis otsi kogu fraasi tähendust, mitte üksiku sõna oma.</p>
<h2>Mida sellega teha</h2>
<p>Loe kogu rida, sest samad sõnad võivad mujal tähendada täpselt seda, mis kirjas. Jäta meelde ka pilt, mitte ainult tähendus: „viimast õlekõrt“ on lihtsam mäletada kui abstraktset definitsiooni. Salvesta väljend koos reaga, et kohtad seda uuesti samas stseenis.</p>
<h2>Kuidas Subtitle Notes idioome loeb</h2>
<p>Subtitle Notes loeb enne vastamist läbi kogu subtiitrirea, nagu dublaažitõlkija. Idioomi puhul annab see tähenduse selles stseenis, sünonüümid selles tähenduses ja sõnasõnalise pildi ning hoiab väljendi koos reaga sinu kogus. Töötab Chrome'is, Androidis ja Windowsis, kümme täpset tõlget päevas on tasuta.</p>`,
    },
    uk: {
      title: 'Чому перекладачі помиляються на ідіомах у субтитрах і як їх розуміти',
      description: 'Дослівний переклад перетворює ідіоми на нісенітницю. П’ять реальних реплік із серіалів, що вони означають насправді і як упізнати ідіому.',
      body: `
<p>Майже все, що незрозуміло в серіалі, — це не рідкісні слова. Це звичайні слова в такому поєднанні, якого не пояснює жодна словникова стаття. Дослівний перекладач читає їх по одному й видає щось граматично правильне та неправильне за змістом.</p>
<h2>П’ять реплік, на яких помиляється дослівний переклад</h2>
<ul>
<li><strong>«No one wants a record.»</strong> Сказано в поліцейській дільниці. Це не «ніхто не хоче рекорду», а <em>ніхто не хоче судимості</em>.</li>
<li><strong>«Come on, spill the beans.»</strong> Буквально «розсип боби». Насправді <em>ну ж бо, викладай, що знаєш</em>.</li>
<li><strong>«I'm all ears.»</strong> Буквально «я весь вуха». Означає <em>я весь увага</em>.</li>
<li><strong>«Break a leg tonight!»</strong> Буквально «зламай ногу». Це побажання успіху перед виступом, наше <em>ні пуху ні пера</em>.</li>
<li><strong>«That's the last straw.»</strong> Буквально «остання соломинка». Українською це <em>остання крапля</em>.</li>
</ul>
<h2>Як зрозуміти, що перед вами ідіома</h2>
<p>Слова малюють картинку, яка не пасує до сцени: ніхто не розсипає боби й не ламає ногу. Фраза звучить як стала, як те, що люди зазвичай кажуть, а не вигадали щойно. І кожне слово окремо зрозуміле, а вся фраза — ні. Тоді шукайте значення всієї фрази, а не окремого слова.</p>
<h2>Що з нею робити</h2>
<p>Читайте всю репліку: ті самі слова деінде можуть означати буквально те, що написано. Запам’ятовуйте не лише зміст, а й картинку: «останню соломинку» пам’ятати легше, ніж абстрактне визначення. Зберігайте вираз разом із реплікою, щоб зустріти його знову в тій самій сцені.</p>
<h2>Як Subtitle Notes читає ідіоми</h2>
<p>Subtitle Notes перед відповіддю читає всю репліку цілком, як перекладач дубляжу. Для ідіоми він дає зміст у цій сцені, синоніми в цьому значенні та буквальний образ, а потім зберігає вираз разом із реплікою у вашій бібліотеці. Працює в Chrome, на Android і у Windows, десять точних перекладів на день безкоштовно.</p>`,
    },
    de: {
      title: 'Warum Übersetzer Redewendungen in Untertiteln falsch übersetzen',
      description: 'Wort-für-Wort-Übersetzung macht Redewendungen zu Unsinn. Fünf echte Untertitelzeilen, was sie wirklich bedeuten und wie Sie eine Redewendung erkennen.',
      body: `
<p>Das meiste, was Sie in einer Serie nicht verstehen, sind keine seltenen Wörter. Es sind gewöhnliche Wörter in einer Verbindung, die kein Wörterbucheintrag erklärt. Ein Wort-für-Wort-Übersetzer liest sie einzeln und liefert etwas grammatisch Richtiges und inhaltlich Falsches.</p>
<h2>Fünf Zeilen, an denen Wort-für-Wort scheitert</h2>
<ul>
<li><strong>„No one wants a record.“</strong> Gesagt auf einer Polizeiwache. Nicht „niemand will einen Rekord“, sondern <em>niemand will eine Vorstrafe</em>.</li>
<li><strong>„Come on, spill the beans.“</strong> Wörtlich „verschütte die Bohnen“. Gemeint ist <em>jetzt rück schon raus damit</em>.</li>
<li><strong>„I'm all ears.“</strong> Wörtlich „ich bin alles Ohren“. Auf Deutsch <em>ich bin ganz Ohr</em>.</li>
<li><strong>„Break a leg tonight!“</strong> Wörtlich „brich dir ein Bein“. Ein Glückwunsch vor dem Auftritt, unser <em>Hals- und Beinbruch</em>.</li>
<li><strong>„That's the last straw.“</strong> Wörtlich „der letzte Strohhalm“. Auf Deutsch <em>der Tropfen, der das Fass zum Überlaufen bringt</em>.</li>
</ul>
<h2>Woran Sie eine Redewendung erkennen</h2>
<p>Die Wörter malen ein Bild, das nicht zur Szene passt: Niemand verschüttet Bohnen oder bricht sich ein Bein. Der Satz klingt fest, wie etwas, das man eben so sagt, nicht wie etwas gerade Erfundenes. Und jedes Wort ist für sich klar, der Satz aber nicht. Dann schlagen Sie den ganzen Ausdruck nach, nicht das einzelne Wort.</p>
<h2>Was Sie damit tun</h2>
<p>Lesen Sie die ganze Zeile, denn dieselben Wörter können anderswo wörtlich gemeint sein. Merken Sie sich auch das Bild, nicht nur die Bedeutung: Der „letzte Strohhalm“ bleibt leichter hängen als eine abstrakte Definition. Speichern Sie den Ausdruck mit seiner Zeile, damit Sie ihm in derselben Szene wieder begegnen.</p>
<h2>Wie Subtitle Notes Redewendungen liest</h2>
<p>Subtitle Notes liest vor der Antwort die ganze Untertitelzeile, wie ein Synchronübersetzer. Bei einer Redewendung nennt es die Bedeutung in dieser Szene, Synonyme für genau diesen Sinn und das wörtliche Bild und behält den Ausdruck mit seiner Zeile in Ihrer Sammlung. Es funktioniert in Chrome, auf Android und unter Windows, zehn sorgfältige Übersetzungen am Tag sind kostenlos.</p>`,
    },
    fr: {
      title: 'Pourquoi les traducteurs se trompent sur les expressions dans les sous-titres',
      description: 'La traduction mot à mot transforme les expressions en non-sens. Cinq vraies répliques de séries, ce qu\'elles veulent vraiment dire et comment reconnaître une expression.',
      body: `
<p>L'essentiel de ce qu'on ne comprend pas dans une série, ce ne sont pas des mots rares. Ce sont des mots ordinaires assemblés d'une façon qu'aucune entrée de dictionnaire n'explique. Un traducteur mot à mot les lit un par un et rend quelque chose de grammatical et de faux.</p>
<h2>Cinq répliques où le mot à mot se trompe</h2>
<ul>
<li><strong>« No one wants a record. »</strong> Dit dans un commissariat. Ce n'est pas « personne ne veut de record », mais <em>personne ne veut de casier judiciaire</em>.</li>
<li><strong>« Come on, spill the beans. »</strong> Littéralement « renverse les haricots ». En réalité <em>allez, crache le morceau</em>.</li>
<li><strong>« I'm all ears. »</strong> Littéralement « je suis toutes oreilles ». En français <em>je suis tout ouïe</em>.</li>
<li><strong>« Break a leg tonight! »</strong> Littéralement « casse-toi une jambe ». C'est un vœu de chance avant de monter sur scène, notre <em>merde !</em> de théâtre.</li>
<li><strong>« That's the last straw. »</strong> Littéralement « le dernier brin de paille ». En français <em>la goutte d'eau qui fait déborder le vase</em>.</li>
</ul>
<h2>Comment reconnaître une expression</h2>
<p>Les mots dessinent une image qui ne colle pas à la scène : personne ne renverse de haricots ni ne se casse la jambe. La phrase sonne figée, comme une chose qu'on dit, pas une chose inventée sur le moment. Et chaque mot est clair alors que la phrase ne l'est pas. Dans ce cas, cherchez le sens de toute l'expression, pas du mot.</p>
<h2>Qu'en faire</h2>
<p>Lisez toute la réplique, car les mêmes mots peuvent être pris au pied de la lettre ailleurs. Retenez l'image autant que le sens : « le dernier brin de paille » se retient mieux qu'une définition abstraite. Enregistrez l'expression avec sa réplique pour la retrouver dans la même scène.</p>
<h2>Comment Subtitle Notes lit les expressions</h2>
<p>Subtitle Notes lit toute la réplique avant de répondre, comme un traducteur de doublage. Pour une expression, il donne le sens dans cette scène, des synonymes pour ce sens et l'image littérale, puis garde l'expression avec sa réplique dans votre bibliothèque. Il fonctionne dans Chrome, sur Android et sous Windows, et dix traductions précises par jour sont gratuites.</p>`,
    },
    es: {
      title: 'Por qué los traductores fallan con las expresiones en los subtítulos',
      description: 'La traducción palabra por palabra convierte las expresiones en disparates. Cinco frases reales de series, qué significan de verdad y cómo reconocer una expresión.',
      body: `
<p>Casi todo lo que no entiendes en una serie no son palabras raras. Son palabras normales juntas de una forma que ninguna entrada del diccionario explica. Un traductor palabra por palabra las lee una a una y devuelve algo gramatical y equivocado.</p>
<h2>Cinco frases en las que falla el palabra por palabra</h2>
<ul>
<li><strong>«No one wants a record.»</strong> Dicho en una comisaría. No es «nadie quiere un récord», sino <em>nadie quiere tener antecedentes penales</em>.</li>
<li><strong>«Come on, spill the beans.»</strong> Literalmente «derrama las judías». En realidad <em>venga, suelta lo que sabes</em>.</li>
<li><strong>«I'm all ears.»</strong> Literalmente «soy todo orejas». En español <em>soy todo oídos</em>.</li>
<li><strong>«Break a leg tonight!»</strong> Literalmente «rómpete una pierna». Es un deseo de suerte antes de salir a escena, nuestro <em>¡mucha mierda!</em> de teatro.</li>
<li><strong>«That's the last straw.»</strong> Literalmente «la última paja». En español <em>la gota que colma el vaso</em>.</li>
</ul>
<h2>Cómo saber que es una expresión</h2>
<p>Las palabras pintan una imagen que no encaja en la escena: nadie derrama judías ni se rompe una pierna. La frase suena hecha, como algo que se dice, no como algo inventado en el momento. Y cada palabra se entiende mientras la frase no. Entonces busca el sentido de toda la expresión, no el de la palabra.</p>
<h2>Qué hacer con ella</h2>
<p>Lee la frase entera, porque las mismas palabras pueden ser literales en otro sitio. Aprende la imagen además del sentido: «la última paja» se recuerda mejor que una definición abstracta. Guarda la expresión con su frase para volver a encontrarla en la misma escena.</p>
<h2>Cómo lee Subtitle Notes las expresiones</h2>
<p>Subtitle Notes lee toda la frase antes de responder, como un traductor de doblaje. Para una expresión te da el sentido en esa escena, sinónimos para ese sentido y la imagen literal, y guarda la expresión con su frase en tu biblioteca. Funciona en Chrome, en Android y en Windows, y diez traducciones precisas al día son gratis.</p>`,
    },
    it: {
      title: 'Perché i traduttori sbagliano i modi di dire nei sottotitoli',
      description: 'La traduzione parola per parola trasforma i modi di dire in assurdità. Cinque battute vere di serie, cosa significano davvero e come riconoscere un modo di dire.',
      body: `
<p>Quasi tutto ciò che non capisci in una serie non sono parole rare. Sono parole comuni messe insieme in un modo che nessuna voce di dizionario spiega. Un traduttore parola per parola le legge una alla volta e restituisce qualcosa di grammaticale e sbagliato.</p>
<h2>Cinque battute su cui sbaglia il parola per parola</h2>
<ul>
<li><strong>«No one wants a record.»</strong> Detto in un commissariato. Non è «nessuno vuole un record», ma <em>nessuno vuole la fedina penale sporca</em>.</li>
<li><strong>«Come on, spill the beans.»</strong> Letteralmente «rovescia i fagioli». In realtà <em>dai, vuota il sacco</em>.</li>
<li><strong>«I'm all ears.»</strong> Letteralmente «sono tutto orecchie». In italiano <em>sono tutt'orecchi</em>.</li>
<li><strong>«Break a leg tonight!»</strong> Letteralmente «rompiti una gamba». È un augurio prima di andare in scena, il nostro <em>in bocca al lupo</em>.</li>
<li><strong>«That's the last straw.»</strong> Letteralmente «l'ultima pagliuzza». In italiano <em>la goccia che fa traboccare il vaso</em>.</li>
</ul>
<h2>Come capire che è un modo di dire</h2>
<p>Le parole disegnano un'immagine che non c'entra con la scena: nessuno rovescia fagioli o si rompe una gamba. La frase suona fissa, come qualcosa che si dice, non inventata lì per lì. E ogni parola è chiara mentre la frase no. Allora cerca il senso dell'intera espressione, non della parola.</p>
<h2>Cosa farne</h2>
<p>Leggi tutta la battuta, perché le stesse parole altrove possono essere letterali. Impara l'immagine oltre al senso: «l'ultima pagliuzza» si ricorda meglio di una definizione astratta. Salva l'espressione con la sua battuta per ritrovarla nella stessa scena.</p>
<h2>Come Subtitle Notes legge i modi di dire</h2>
<p>Subtitle Notes legge l'intera battuta prima di rispondere, come un traduttore di doppiaggio. Per un modo di dire ti dà il senso in quella scena, sinonimi per quel senso e l'immagine letterale, e conserva l'espressione con la sua battuta nella tua raccolta. Funziona in Chrome, su Android e su Windows, e dieci traduzioni accurate al giorno sono gratis.</p>`,
    },
    pt: {
      title: 'Porque é que os tradutores erram as expressões nas legendas',
      description: 'A tradução palavra a palavra transforma expressões em disparates. Cinco falas reais de séries, o que querem mesmo dizer e como reconhecer uma expressão.',
      body: `
<p>Quase tudo o que não percebe numa série não são palavras raras. São palavras comuns juntas de uma forma que nenhuma entrada de dicionário explica. Um tradutor palavra a palavra lê-as uma a uma e devolve algo gramatical e errado.</p>
<h2>Cinco falas em que o palavra a palavra erra</h2>
<ul>
<li><strong>«No one wants a record.»</strong> Dito numa esquadra de polícia. Não é «ninguém quer um recorde», mas <em>ninguém quer ter registo criminal</em>.</li>
<li><strong>«Come on, spill the beans.»</strong> Literalmente «entorna os feijões». Na verdade <em>vá, desembucha</em>.</li>
<li><strong>«I'm all ears.»</strong> Literalmente «sou todo orelhas». Em português <em>sou todo ouvidos</em>.</li>
<li><strong>«Break a leg tonight!»</strong> Literalmente «parte uma perna». É um voto de sorte antes de entrar em cena, o nosso <em>merda!</em> de teatro.</li>
<li><strong>«That's the last straw.»</strong> Literalmente «a última palha». Em português <em>a gota de água que fez transbordar o copo</em>.</li>
</ul>
<h2>Como perceber que é uma expressão</h2>
<p>As palavras pintam uma imagem que não encaixa na cena: ninguém entorna feijões nem parte uma perna. A frase soa fixa, como algo que se diz, não inventado na hora. E cada palavra é clara enquanto a frase não é. Nesse caso, procure o sentido da expressão inteira, não da palavra.</p>
<h2>O que fazer com ela</h2>
<p>Leia a fala inteira, porque as mesmas palavras podem ser literais noutro sítio. Aprenda a imagem além do sentido: «a última palha» lembra-se melhor do que uma definição abstrata. Guarde a expressão com a sua fala para a voltar a encontrar na mesma cena.</p>
<h2>Como o Subtitle Notes lê expressões</h2>
<p>O Subtitle Notes lê a fala inteira antes de responder, como um tradutor de dobragem. Para uma expressão dá o sentido nessa cena, sinónimos para esse sentido e a imagem literal, e guarda a expressão com a sua fala na sua biblioteca. Funciona no Chrome, no Android e no Windows, e dez traduções cuidadosas por dia são grátis.</p>`,
    },
    pl: {
      title: 'Dlaczego tłumacze mylą się na idiomach w napisach i jak je rozumieć',
      description: 'Tłumaczenie słowo po słowie zamienia idiomy w bzdury. Pięć prawdziwych kwestii z seriali, co naprawdę znaczą i jak rozpoznać idiom.',
      body: `
<p>Większość tego, czego nie rozumiesz w serialu, to nie rzadkie słowa. To zwykłe słowa połączone tak, że żadne hasło w słowniku tego nie wyjaśnia. Tłumacz słowo po słowie czyta je pojedynczo i oddaje coś poprawnego gramatycznie i błędnego w treści.</p>
<h2>Pięć kwestii, na których myli się tłumaczenie słowo po słowie</h2>
<ul>
<li><strong>„No one wants a record.”</strong> Powiedziane na komisariacie. To nie „nikt nie chce rekordu”, tylko <em>nikt nie chce być notowany</em>.</li>
<li><strong>„Come on, spill the beans.”</strong> Dosłownie „rozsyp fasolę”. Naprawdę <em>no dalej, wyduś to z siebie</em>.</li>
<li><strong>„I'm all ears.”</strong> Dosłownie „jestem cały uszami”. Po polsku <em>zamieniam się w słuch</em>.</li>
<li><strong>„Break a leg tonight!”</strong> Dosłownie „złam nogę”. To życzenie powodzenia przed występem, nasze <em>połamania nóg</em>.</li>
<li><strong>„That's the last straw.”</strong> Dosłownie „ostatnie źdźbło”. Po polsku <em>kropla, która przepełniła czarę</em>.</li>
</ul>
<h2>Jak rozpoznać idiom</h2>
<p>Słowa malują obraz, który nie pasuje do sceny: nikt nie rozsypuje fasoli ani nie łamie nogi. Zdanie brzmi jak stały zwrot, coś, co się mówi, a nie wymyśla na poczekaniu. A każde słowo z osobna jest jasne, choć całe zdanie nie. Wtedy sprawdzaj znaczenie całego wyrażenia, nie pojedynczego słowa.</p>
<h2>Co z nim zrobić</h2>
<p>Czytaj całą kwestię, bo te same słowa gdzie indziej mogą znaczyć dosłownie to, co napisano. Zapamiętuj obraz, nie tylko znaczenie: „ostatnie źdźbło” łatwiej zapamiętać niż abstrakcyjną definicję. Zapisuj wyrażenie razem z kwestią, żeby spotkać je znów w tej samej scenie.</p>
<h2>Jak Subtitle Notes czyta idiomy</h2>
<p>Subtitle Notes przed odpowiedzią czyta całą kwestię, jak tłumacz dubbingu. Przy idiomie podaje znaczenie w tej scenie, synonimy dla tego znaczenia i dosłowny obraz, a potem zachowuje wyrażenie z kwestią w twojej bibliotece. Działa w Chrome, na Androidzie i w Windows, dziesięć dokładnych tłumaczeń dziennie jest za darmo.</p>`,
    },
    nl: {
      title: 'Waarom vertalers uitdrukkingen in ondertitels verkeerd vertalen',
      description: 'Woord-voor-woordvertaling maakt van uitdrukkingen onzin. Vijf echte ondertitelregels, wat ze echt betekenen en hoe je een uitdrukking herkent.',
      body: `
<p>Het meeste wat je in een serie niet begrijpt, zijn geen zeldzame woorden. Het zijn gewone woorden in een combinatie die geen woordenboekartikel uitlegt. Een woord-voor-woordvertaler leest ze één voor één en geeft iets terug dat grammaticaal klopt en inhoudelijk niet.</p>
<h2>Vijf regels waarop woord voor woord misgaat</h2>
<ul>
<li><strong>'No one wants a record.'</strong> Gezegd op een politiebureau. Niet 'niemand wil een record', maar <em>niemand wil een strafblad</em>.</li>
<li><strong>'Come on, spill the beans.'</strong> Letterlijk 'mors de bonen'. In werkelijkheid <em>kom op, vertel wat je weet</em>.</li>
<li><strong>'I'm all ears.'</strong> Letterlijk 'ik ben allemaal oren'. In het Nederlands <em>ik ben een en al oor</em>.</li>
<li><strong>'Break a leg tonight!'</strong> Letterlijk 'breek je been'. Een wens voor geluk voor een optreden, ons <em>toi toi toi</em>.</li>
<li><strong>'That's the last straw.'</strong> Letterlijk 'de laatste strohalm'. In het Nederlands <em>de druppel die de emmer doet overlopen</em>.</li>
</ul>
<h2>Hoe je een uitdrukking herkent</h2>
<p>De woorden schetsen een beeld dat niet bij de scène past: niemand morst bonen of breekt een been. De zin klinkt vast, als iets wat mensen zeggen, niet als iets wat ter plekke bedacht is. En elk woord is apart duidelijk, terwijl de zin dat niet is. Zoek dan de betekenis van de hele uitdrukking op, niet van het woord.</p>
<h2>Wat je ermee doet</h2>
<p>Lees de hele regel, want dezelfde woorden kunnen elders letterlijk bedoeld zijn. Onthoud het beeld en niet alleen de betekenis: 'de laatste strohalm' blijft beter hangen dan een abstracte definitie. Bewaar de uitdrukking met haar regel, zodat je haar in dezelfde scène terugziet.</p>
<h2>Hoe Subtitle Notes uitdrukkingen leest</h2>
<p>Subtitle Notes leest de hele ondertitelregel voordat het antwoordt, zoals een vertaler voor nasynchronisatie. Bij een uitdrukking geeft het de betekenis in die scène, synoniemen voor die betekenis en het letterlijke beeld, en het bewaart de uitdrukking met haar regel in je bibliotheek. Het werkt in Chrome, op Android en op Windows, en tien zorgvuldige vertalingen per dag zijn gratis.</p>`,
    },
    sv: {
      title: 'Varför översättare får idiom i undertexter fel, och hur du läser dem',
      description: 'Ord-för-ord-översättning gör idiom till nonsens. Fem riktiga repliker från serier, vad de egentligen betyder och hur du känner igen ett idiom.',
      body: `
<p>Det mesta du inte förstår i en serie är inte ovanliga ord. Det är vanliga ord satta ihop på ett sätt som ingen ordboksartikel förklarar. En ord-för-ord-översättare läser dem ett i taget och lämnar tillbaka något som är grammatiskt rätt och innehållsligt fel.</p>
<h2>Fem repliker där ord för ord går fel</h2>
<ul>
<li><strong>”No one wants a record.”</strong> Sagt på en polisstation. Inte ”ingen vill ha ett rekord”, utan <em>ingen vill hamna i belastningsregistret</em>.</li>
<li><strong>”Come on, spill the beans.”</strong> Ordagrant ”spill ut bönorna”. Egentligen <em>kom igen, berätta vad du vet</em>.</li>
<li><strong>”I'm all ears.”</strong> Ordagrant ”jag är bara öron”. På svenska <em>jag är idel öra</em>.</li>
<li><strong>”Break a leg tonight!”</strong> Ordagrant ”bryt ett ben”. En lyckönskan före ett uppträdande, vårt <em>lycka till</em>.</li>
<li><strong>”That's the last straw.”</strong> Ordagrant ”det sista strået”. På svenska <em>droppen som får bägaren att rinna över</em>.</li>
</ul>
<h2>Så känner du igen ett idiom</h2>
<p>Orden målar en bild som inte passar scenen: ingen spiller bönor eller bryter benet. Frasen låter fast, som något man säger, inte något som hittas på i stunden. Och varje ord för sig är begripligt medan meningen inte är det. Slå då upp hela uttrycket, inte ordet.</p>
<h2>Vad du gör med det</h2>
<p>Läs hela repliken, eftersom samma ord kan vara bokstavliga någon annanstans. Lär dig bilden och inte bara betydelsen: ”det sista strået” fastnar lättare än en abstrakt definition. Spara uttrycket med sin replik, så möter du det igen i samma scen.</p>
<h2>Så läser Subtitle Notes idiom</h2>
<p>Subtitle Notes läser hela repliken innan det svarar, som en dubbningsöversättare. För ett idiom ger det betydelsen i scenen, synonymer för just den betydelsen och den bokstavliga bilden, och sparar uttrycket med sin replik i ditt bibliotek. Det fungerar i Chrome, på Android och i Windows, och tio noggranna översättningar om dagen är gratis.</p>`,
    },
    fi: {
      title: 'Miksi kääntäjät kääntävät tekstitysten sanonnat väärin',
      description: 'Sana sanalta käännös tekee sanonnoista hölynpölyä. Viisi oikeaa repliikkiä sarjoista, mitä ne todella tarkoittavat ja miten sanonnan tunnistaa.',
      body: `
<p>Suurin osa siitä, mitä sarjasta ei ymmärrä, ei ole harvinaisia sanoja. Ne ovat tavallisia sanoja sellaisessa yhdistelmässä, jota mikään sanakirja-artikkeli ei selitä. Sana sanalta kääntäjä lukee ne yksitellen ja antaa takaisin jotain kieliopillisesti oikeaa ja sisällöltään väärää.</p>
<h2>Viisi repliikkiä, joissa sana sanalta menee pieleen</h2>
<ul>
<li><strong>”No one wants a record.”</strong> Sanottu poliisiasemalla. Ei ”kukaan ei halua ennätystä”, vaan <em>kukaan ei halua merkintää rikosrekisteriin</em>.</li>
<li><strong>”Come on, spill the beans.”</strong> Sanatarkasti ”läikytä pavut”. Todellisuudessa <em>no, kerro jo mitä tiedät</em>.</li>
<li><strong>”I'm all ears.”</strong> Sanatarkasti ”olen pelkkiä korvia”. Suomeksi <em>olen pelkkänä korvana</em>.</li>
<li><strong>”Break a leg tonight!”</strong> Sanatarkasti ”katkaise jalkasi”. Onnentoivotus ennen esiintymistä, meidän <em>onnea matkaan</em>.</li>
<li><strong>”That's the last straw.”</strong> Sanatarkasti ”viimeinen olki”. Suomeksi <em>viimeinen pisara</em>.</li>
</ul>
<h2>Miten sanonnan tunnistaa</h2>
<p>Sanat piirtävät kuvan, joka ei sovi kohtaukseen: kukaan ei läikytä papuja eikä katkaise jalkaansa. Lause kuulostaa vakiintuneelta, joltain mitä sanotaan, ei hetkessä keksityltä. Ja jokainen sana erikseen on selvä, vaikka lause ei ole. Etsi silloin koko ilmauksen merkitys, älä yksittäisen sanan.</p>
<h2>Mitä sille tehdä</h2>
<p>Lue koko repliikki, koska samat sanat voivat muualla tarkoittaa kirjaimellisesti sitä, mitä niissä lukee. Opettele merkityksen lisäksi kuva: ”viimeinen olki” jää mieleen paremmin kuin abstrakti määritelmä. Tallenna ilmaus repliikkinsä kanssa, niin kohtaat sen uudelleen samassa kohtauksessa.</p>
<h2>Miten Subtitle Notes lukee sanontoja</h2>
<p>Subtitle Notes lukee koko repliikin ennen kuin vastaa, kuten dubbauksen kääntäjä. Sanonnasta se kertoo merkityksen siinä kohtauksessa, synonyymit juuri sille merkitykselle ja kirjaimellisen kuvan, ja säilyttää ilmauksen repliikkinsä kanssa kirjastossasi. Se toimii Chromessa, Androidilla ja Windowsissa, ja kymmenen tarkkaa käännöstä päivässä on ilmaisia.</p>`,
    },
    tr: {
      title: 'Çevirmenler altyazılardaki deyimleri neden yanlış çeviriyor',
      description: 'Kelime kelime çeviri deyimleri saçmalığa çevirir. Dizilerden beş gerçek replik, gerçekte ne anlama geldikleri ve bir deyimi nasıl tanıyacağın.',
      body: `
<p>Bir dizide anlamadığın şeylerin çoğu nadir kelimeler değil. Hiçbir sözlük maddesinin açıklamadığı biçimde bir araya gelmiş sıradan kelimeler. Kelime kelime çeviren bir araç onları tek tek okur ve dil bilgisi doğru ama anlamı yanlış bir şey verir.</p>
<h2>Kelime kelime çevirinin yanıldığı beş replik</h2>
<ul>
<li><strong>"No one wants a record."</strong> Karakolda söyleniyor. "Kimse rekor istemez" değil, <em>kimse sabıka kaydı istemez</em>.</li>
<li><strong>"Come on, spill the beans."</strong> Kelimesi kelimesine "fasulyeleri dök". Aslında <em>hadi, baklayı ağzından çıkar</em>.</li>
<li><strong>"I'm all ears."</strong> Kelimesi kelimesine "baştan aşağı kulağım". Türkçede <em>can kulağıyla dinliyorum</em>.</li>
<li><strong>"Break a leg tonight!"</strong> Kelimesi kelimesine "bacağını kır". Sahneye çıkmadan önce iyi şans dileği, bizim <em>bol şans</em>.</li>
<li><strong>"That's the last straw."</strong> Kelimesi kelimesine "son saman çöpü". Türkçede <em>bardağı taşıran son damla</em>.</li>
</ul>
<h2>Bir deyimi nasıl tanırsın</h2>
<p>Kelimeler sahneye uymayan bir resim çizer: kimse fasulye dökmüyor ya da bacağını kırmıyor. Cümle kalıplaşmış gibi durur, anında uydurulmuş değil, insanların söylediği bir şey gibi. Ve her kelime tek başına açıkken cümle açık değildir. O zaman kelimenin değil, bütün ifadenin anlamına bak.</p>
<h2>Onunla ne yapmalı</h2>
<p>Bütün repliği oku, çünkü aynı kelimeler başka yerde düz anlamıyla kullanılabilir. Anlamın yanında resmi de öğren: "son saman çöpü", soyut bir tanımdan daha kolay akılda kalır. İfadeyi repliğiyle birlikte kaydet ki aynı sahnede yeniden karşılaş.</p>
<h2>Subtitle Notes deyimleri nasıl okur</h2>
<p>Subtitle Notes cevap vermeden önce bir dublaj çevirmeni gibi bütün repliği okur. Bir deyim için o sahnedeki anlamı, o anlamdaki eş anlamlıları ve düz anlamdaki resmi verir, ifadeyi de repliğiyle birlikte kitaplığında saklar. Chrome'da, Android'de ve Windows'ta çalışır; günde on dikkatli çeviri ücretsizdir.</p>`,
    },
  },
};
