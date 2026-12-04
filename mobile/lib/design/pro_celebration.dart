import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter/services.dart';

import '../i18n.dart';
import 'components.dart';
import 'tokens.dart';

/// The moment Pro turns on: the website's field of words in fourteen
/// languages rushes out of the medallion towards the reader, warm sparks
/// burst and drift away like embers, and then everything settles into a slow
/// drift behind the welcome. With reduced motion, the words simply stand
/// there and the medallion fades in.
Future<void> showProCelebration(BuildContext context) {
  HapticFeedback.mediumImpact();
  return Navigator.of(context).push(
    PageRouteBuilder<void>(
      opaque: false,
      barrierDismissible: false,
      transitionDuration: const Duration(milliseconds: 280),
      reverseTransitionDuration: const Duration(milliseconds: 240),
      pageBuilder: (_, _, _) => const ProCelebration(),
      transitionsBuilder: (_, animation, _, child) =>
          FadeTransition(opacity: animation, child: child),
    ),
  );
}

/// The same words the site's field is made of, in all fourteen languages.
const _fieldWords = <String>[
  'word', 'слово', 'sõna', 'Wort', 'mot', 'palabra', 'parola', 'palavra', 'słowo', 'woord', 'ord', 'sana', 'kelime',
  'meaning', 'смысл', 'tähendus', 'значення', 'Bedeutung', 'sens', 'sentido', 'significato', 'znaczenie', 'betekenis', 'betydelse', 'merkitys', 'anlam',
  'remember', 'помнить', 'mäletama', 'erinnern', 'se souvenir', 'recordar', 'ricordare', 'lembrar', 'pamiętać', 'onthouden', 'minnas', 'muistaa', 'hatırlamak',
  'story', 'история', 'lugu', 'Geschichte', 'histoire', 'historia', 'storia', 'história', 'verhaal', 'berättelse', 'tarina', 'hikâye',
  'understand', 'понимать', 'mõistma', 'розуміти', 'verstehen', 'comprendre', 'entender', 'capire', 'rozumieć', 'begrijpen', 'förstå', 'ymmärtää', 'anlamak',
  'voice', 'голос', 'hääl', 'Stimme', 'voix', 'voz', 'voce', 'głos', 'stem', 'röst', 'ääni', 'ses',
  'night', 'ночь', 'öö', 'ніч', 'Nacht', 'nuit', 'noche', 'notte', 'noite', 'noc', 'nacht', 'natt', 'yö', 'gece',
  'again', 'снова', 'jälle', 'знову', 'wieder', 'encore', 'otra vez', 'di nuovo', 'de novo', 'znowu', 'opnieuw', 'igen', 'taas', 'yine',
];

class ProCelebration extends StatefulWidget {
  const ProCelebration({super.key});

  @override
  State<ProCelebration> createState() => _ProCelebrationState();
}

class _ProCelebrationState extends State<ProCelebration>
    with SingleTickerProviderStateMixin {
  late final Ticker _ticker;
  final _time = ValueNotifier<double>(0);
  late final _Scene _scene = _Scene(math.Random());
  final _medalKey = GlobalKey();

  @override
  void initState() {
    super.initState();
    _ticker = createTicker((elapsed) {
      // The burst comes out of the medallion, wherever the layout put it.
      final box = _medalKey.currentContext?.findRenderObject() as RenderBox?;
      if (box != null && box.hasSize) {
        _scene.center = box.localToGlobal(box.size.center(Offset.zero));
      }
      _time.value = elapsed.inMicroseconds / 1e6;
    })..start();
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _scene.prepare(MediaQuery.devicePixelRatioOf(context));
  }

  @override
  void dispose() {
    _ticker.dispose();
    _time.dispose();
    _scene.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final still = MediaQuery.disableAnimationsOf(context);
    return Material(
      type: MaterialType.transparency,
      child: Stack(
        fit: StackFit.expand,
        children: [
          RepaintBoundary(
            child: CustomPaint(
              painter: _CelebrationPainter(
                scene: _scene,
                time: _time,
                still: still,
                accent: c.amber,
                glow: c.green,
              ),
            ),
          ),
          SafeArea(
            child: ValueListenableBuilder<double>(
              valueListenable: _time,
              builder: (context, t, _) {
                double after(double start, double length) => still
                    ? 1
                    : ((t - start) / length).clamp(0.0, 1.0);
                final medal = Curves.easeOutBack.transform(after(0.05, 0.7));
                final title = Curves.easeOutCubic.transform(after(0.55, 0.6));
                final button = Curves.easeOutCubic.transform(after(1.15, 0.5));
                final pulse = still ? 0.0 : (math.sin(t * 2.2) + 1) / 2;
                return Center(
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 28),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Opacity(
                          opacity: medal.clamp(0.0, 1.0),
                          child: Transform.scale(
                            scale: 0.55 + 0.45 * medal,
                            child: _Medallion(key: _medalKey, pulse: pulse),
                          ),
                        ),
                        const SizedBox(height: 28),
                        Opacity(
                          opacity: title,
                          child: Transform.translate(
                            offset: Offset(0, 14 * (1 - title)),
                            child: Column(
                              children: [
                                Text(
                                  _keepLastWordsTogether(context.t('Welcome to Director’s Cut')),
                                  textAlign: TextAlign.center,
                                  style: font(
                                    size: 30,
                                    weight: 900,
                                    color: Colors.white,
                                    height: 1.15,
                                  ).copyWith(shadows: _shade),
                                ),
                                const SizedBox(height: 12),
                                Text(
                                  context.t(
                                    'No daily limit. Every word gets the careful reading, however many you save in a day.',
                                  ),
                                  textAlign: TextAlign.center,
                                  style: font(
                                    size: 16,
                                    weight: 600,
                                    color: Colors.white.withValues(alpha: 0.86),
                                    height: 1.45,
                                  ).copyWith(shadows: _shade),
                                ),
                                const SizedBox(height: 8),
                                Text(
                                  context.t(
                                    'Director’s Cut is on for this whole account: the phone, the browser and the computer.',
                                  ),
                                  textAlign: TextAlign.center,
                                  style: font(
                                    size: 14,
                                    weight: 600,
                                    color: Colors.white.withValues(alpha: 0.66),
                                    height: 1.45,
                                  ).copyWith(shadows: _shade),
                                ),
                              ],
                            ),
                          ),
                        ),
                        const SizedBox(height: 32),
                        IgnorePointer(
                          ignoring: button < 0.5,
                          child: Opacity(
                            opacity: button,
                            child: Transform.translate(
                              offset: Offset(0, 10 * (1 - button)),
                              child: SizedBox(
                                width: 260,
                                child: PushButton(
                                  label: context.t('Continue'),
                                  icon: Icons.arrow_forward_rounded,
                                  tone: PushTone.amber,
                                  onPressed: () => Navigator.of(context).pop(),
                                ),
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}

/// A dark halo around the letters, the way the site haloes its text in the
/// paper: a word drifting behind a sentence never shows through it.
const _shade = [
  Shadow(color: Color(0xCC070B09), blurRadius: 14),
  Shadow(color: Color(0x99070B09), blurRadius: 4),
];

/// "Добро пожаловать в Pro" must not end on a lone "Pro": the last two words
/// stay on one line.
String _keepLastWordsTogether(String text) {
  final last = text.lastIndexOf(' ');
  return last <= 0 ? text : '${text.substring(0, last)}\u00A0${text.substring(last + 1)}';
}

class _Medallion extends StatelessWidget {
  const _Medallion({required this.pulse, super.key});
  final double pulse;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Container(
      width: 132,
      height: 132,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        gradient: RadialGradient(
          colors: [
            Color.lerp(c.amber, Colors.white, 0.35)!,
            c.amber,
            c.amberLip,
          ],
          stops: const [0, 0.62, 1],
        ),
        boxShadow: [
          BoxShadow(
            color: c.amber.withValues(alpha: 0.55 + 0.25 * pulse),
            blurRadius: 42 + 18 * pulse,
            spreadRadius: 4 + 4 * pulse,
          ),
        ],
      ),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          // The plan is named after a film's full cut, so the medal is a
          // reel of film; the name takes two lines to fit the circle.
          Icon(Icons.movie_filter_rounded, size: 42, color: c.onAmber),
          const SizedBox(height: 4),
          Text(
            'Director’s\nCut',
            textAlign: TextAlign.center,
            style: font(size: 16, weight: 900, color: c.onAmber, height: 1.05),
          ),
        ],
      ),
    );
  }
}

/// Everything the painter draws, made once: the words as small images (one
/// sharp, one out of focus), and where every word and spark is headed.
class _Scene {
  _Scene(this.random) {
    final pool = [..._fieldWords]..shuffle(random);
    words = [
      for (final text in pool.take(34))
        _Word(
          text: text,
          angle: random.nextDouble() * math.pi * 2,
          spread: 0.35 + random.nextDouble() * 1.25,
          depth: 1.6 + random.nextDouble() * 5.2,
          delay: random.nextDouble() * 0.35,
          wobble: random.nextDouble() * math.pi * 2,
        ),
    ];
    sparks = [
      for (var i = 0; i < 90; i++)
        _Spark(
          angle: random.nextDouble() * math.pi * 2,
          speed: 260 + random.nextDouble() * 680,
          size: 1.2 + random.nextDouble() * 2.8,
          life: 1.1 + random.nextDouble() * 1.6,
          delay: random.nextDouble() * 0.18,
          hue: random.nextDouble(),
        ),
    ];
    motes = [
      for (var i = 0; i < 26; i++)
        _Mote(
          x: random.nextDouble(),
          y: random.nextDouble(),
          phase: random.nextDouble() * 8,
          size: 1 + random.nextDouble() * 1.8,
        ),
    ];
  }

  final math.Random random;
  late final List<_Word> words;
  /// The medallion's middle on screen; until the first layout, a guess.
  Offset? center;
  late final List<_Spark> sparks;
  late final List<_Mote> motes;
  double _ratio = 0;

  void prepare(double ratio) {
    if (ratio == _ratio) return;
    _ratio = ratio;
    for (final word in words) {
      word.render(ratio);
    }
  }

  void dispose() {
    for (final word in words) {
      word.sharp?.dispose();
      word.soft?.dispose();
    }
  }
}

class _Word {
  _Word({
    required this.text,
    required this.angle,
    required this.spread,
    required this.depth,
    required this.delay,
    required this.wobble,
  });

  final String text;
  final double angle, spread, depth, delay, wobble;
  ui.Image? sharp, soft;
  Size size = Size.zero;

  static const _fontSize = 44.0;

  /// Draws the word once, in white, at the screen's density. The painter
  /// only ever scales and fades these two.
  void render(double ratio) {
    sharp?.dispose();
    soft?.dispose();
    sharp = _image(ratio, 0);
    soft = _image(ratio, 7);
  }

  ui.Image _image(double ratio, double blur) {
    final painter = TextPainter(
      text: TextSpan(
        text: text,
        style: TextStyle(
          fontFamily: 'Nunito',
          fontSize: _fontSize,
          fontWeight: FontWeight.w700,
          foreground: Paint()
            ..color = Colors.white
            ..maskFilter = blur > 0
                ? MaskFilter.blur(BlurStyle.normal, blur)
                : null,
        ),
      ),
      textDirection: TextDirection.ltr,
    )..layout();
    final pad = blur * 2.5;
    size = Size(painter.width + pad * 2, painter.height + pad * 2);
    final recorder = ui.PictureRecorder();
    final canvas = Canvas(recorder)..scale(ratio);
    painter.paint(canvas, Offset(pad, pad));
    final picture = recorder.endRecording();
    final image = picture.toImageSync(
      (size.width * ratio).ceil(),
      (size.height * ratio).ceil(),
    );
    picture.dispose();
    painter.dispose();
    return image;
  }
}

class _Spark {
  const _Spark({
    required this.angle,
    required this.speed,
    required this.size,
    required this.life,
    required this.delay,
    required this.hue,
  });
  final double angle, speed, size, life, delay, hue;
}

class _Mote {
  const _Mote({
    required this.x,
    required this.y,
    required this.phase,
    required this.size,
  });
  final double x, y, phase, size;
}

class _CelebrationPainter extends CustomPainter {
  _CelebrationPainter({
    required this.scene,
    required this.time,
    required this.still,
    required this.accent,
    required this.glow,
  }) : super(repaint: time);

  final _Scene scene;
  final ValueNotifier<double> time;
  final bool still;
  final Color accent, glow;

  static double _ease(double x) => 1 - math.pow(1 - x.clamp(0.0, 1.0), 3).toDouble();

  @override
  void paint(Canvas canvas, Size size) {
    final t = still ? 4.0 : time.value;
    final center = scene.center ?? Offset(size.width / 2, size.height * 0.36);
    final reach = math.max(size.width, size.height);

    // The night the burst happens in: deep, with the medallion's warmth
    // spreading from the middle and settling.
    final warmth = still ? 0.55 : 0.55 + 0.45 * math.exp(-t * 1.6);
    canvas.drawRect(
      Offset.zero & size,
      Paint()
        ..shader = RadialGradient(
          center: Alignment(0, center.dy / size.height * 2 - 1),
          radius: 1.1,
          colors: [
            Color.lerp(const Color(0xFF2A1A08), accent, 0.30 * warmth)!,
            const Color(0xF20D1411),
            const Color(0xFA070B09),
          ],
          stops: const [0, 0.55, 1],
        ).createShader(Offset.zero & size),
    );

    _words(canvas, size, center, t);
    if (!still) {
      _rings(canvas, center, reach, t);
      _sparks(canvas, center, t);
    }
    _motes(canvas, size, t);
  }

  /// Rings of light leaving the medallion, the first one bright.
  void _rings(Canvas canvas, Offset center, double reach, double t) {
    for (var k = 0; k < 3; k++) {
      final local = t - 0.08 - k * 0.16;
      if (local <= 0 || local > 1.3) continue;
      final progress = _ease(local / 1.3);
      final alpha = (1 - progress) * (k == 0 ? 0.55 : 0.3);
      canvas.drawCircle(
        center,
        40 + progress * reach * 0.62,
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 2.2 + 10 * (1 - progress)
          ..color = Color.lerp(accent, Colors.white, 0.4)!.withValues(alpha: alpha)
          ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 6),
      );
    }
  }

  /// Embers: thrown out fast, slowed by the air, rising a little as they
  /// cool, a bright core inside a soft halo.
  void _sparks(Canvas canvas, Offset center, double t) {
    final halo = Paint()..maskFilter = const MaskFilter.blur(BlurStyle.normal, 5);
    final core = Paint();
    for (final spark in scene.sparks) {
      final local = t - spark.delay;
      if (local <= 0 || local > spark.life) continue;
      final travel = spark.speed * (1 - math.exp(-local * 2.6)) / 2.6;
      final rise = 26 * local * local;
      final position = center +
          Offset(math.cos(spark.angle), math.sin(spark.angle)) * travel -
          Offset(0, rise);
      final fade = (1 - local / spark.life);
      final alpha = (local < 0.06 ? local / 0.06 : 1) * fade * fade;
      final color = spark.hue < 0.62
          ? Color.lerp(accent, Colors.white, spark.hue * 0.6)!
          : spark.hue < 0.88
          ? const Color(0xFFFFF1D6)
          : glow;
      final radius = spark.size * (0.6 + 0.6 * fade);
      halo.color = color.withValues(alpha: 0.55 * alpha);
      canvas.drawCircle(position, radius * 3.2, halo);
      core.color = Colors.white.withValues(alpha: 0.9 * alpha);
      canvas.drawCircle(position, radius * 0.7, core);
    }
  }

  /// The words: they start inside the medallion, far away, and rush past
  /// the reader; then the field keeps drifting slowly, faint, behind the
  /// welcome - the way it drifts behind the website.
  void _words(Canvas canvas, Size size, Offset center, double t) {
    const near = 0.42, far = 7.0, span = far - near, focus = 2.2;
    final lens = math.min(size.width, size.height) * 0.9;
    final paint = Paint()..filterQuality = FilterQuality.medium;
    for (final word in scene.words) {
      final sharp = word.sharp, soft = word.soft;
      if (sharp == null || soft == null) continue;
      final local = math.max(0.0, t - word.delay);
      // A rush, then a drift: most of the distance in the first second and
      // a half, a slow glide after.
      final travel = still ? 0 : 5.2 * (1 - math.exp(-local * 1.9)) + 0.12 * local;
      final z = ((word.depth - travel - near) % span + span) % span + near;
      final burst = still ? 0 : math.exp(-local * 1.4);
      final x = math.cos(word.angle) * word.spread * 1.1;
      final y = math.sin(word.angle) * word.spread * 0.75;
      final wobbleX = still ? 0 : math.sin(t * 0.3 + word.wobble) * 0.04;
      final point = center + Offset(x + wobbleX, y) * lens / z;
      final scale = 0.62 / z;
      // Brighter in the burst, faint in the drift; faded out at both ends of
      // the depth so nothing pops in or out.
      final ends = (math.min(z - near, far - z) / 0.8).clamp(0.0, 1.0);
      final presence = (local < 0.12 ? local / 0.12 : 1) * ends;
      final alpha = (0.16 + 0.62 * burst) * presence;
      if (alpha < 0.01) continue;
      final blur = ((z - focus).abs() / 2.4).clamp(0.0, 1.0);
      final width = word.size.width * scale, height = word.size.height * scale;
      final rect = Rect.fromCenter(center: point, width: width, height: height);
      if (!rect.overlaps(Offset.zero & size)) continue;
      paint.color = Color.fromRGBO(255, 244, 226, alpha * (1 - blur));
      canvas.drawImageRect(sharp, Offset.zero & Size(sharp.width.toDouble(), sharp.height.toDouble()), rect, paint);
      paint.color = Color.fromRGBO(255, 236, 206, alpha * blur);
      canvas.drawImageRect(soft, Offset.zero & Size(soft.width.toDouble(), soft.height.toDouble()), rect, paint);
    }
  }

  /// Specks of light that keep floating up once the burst is over.
  void _motes(Canvas canvas, Size size, double t) {
    final paint = Paint()..maskFilter = const MaskFilter.blur(BlurStyle.normal, 2);
    final arrive = still ? 1.0 : ((t - 0.9) / 1.2).clamp(0.0, 1.0);
    if (arrive <= 0) return;
    for (final mote in scene.motes) {
      final cycle = still ? 0.5 : ((t + mote.phase) / 8) % 1;
      final position = Offset(
        mote.x * size.width - 26 * cycle,
        mote.y * size.height - 60 * cycle,
      );
      final alpha = math.sin(cycle * math.pi) * 0.7 * arrive;
      paint.color = const Color(0xFFFFDEB0).withValues(alpha: alpha);
      canvas.drawCircle(position, mote.size, paint);
    }
  }

  @override
  bool shouldRepaint(covariant _CelebrationPainter old) =>
      old.still != still || old.accent != accent;
}
