// The edge gesture, performed on a drawn phone.
//
// A landscape phone plays a night scene. Two touch points do what a person's
// hands do: a thumb comes to rest on the left edge and the picture stops dead,
// a second finger runs along the subtitle and the line lights word by word,
// the reading card rises over it exactly as the real one does, Save is tapped,
// the thumb lifts and the film carries on.
//
// It is one film, not a set of clips. The scene runs on its own clock, which
// only advances while the film is playing, so the dust in the lamp light and
// the grain freeze the instant the thumb lands - that stillness is the thing
// being taught. Switching chapter never restarts the stage: the film plays on
// (a little faster) until it reaches a frame both chapters share.
//
// Touch is shown the way Android shows taps, as soft discs. A drawn hand is
// always either a cartoon or uncanny; a disc is just where the finger is.

import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';

import '../design/tokens.dart';
import '../i18n.dart';

/// Which half of the edge gesture the film is showing.
enum GestureChapter { hold, trace }

class GestureFilm extends StatefulWidget {
  const GestureFilm({required this.chapter, this.active = true, super.key});

  final GestureChapter chapter;

  /// False while the film is out of sight; its clock stops with it.
  final bool active;

  /// The stage is laid out at this size and scaled to whatever it is given.
  static const Size canvas = Size(372, 188);

  @override
  State<GestureFilm> createState() => _GestureFilmState();
}

// The phone, in canvas units. The screen is a little over 2:1, like a modern
// phone turned on its side.
const double _bezel = 8;
const double _sw = 356;
const double _sh = 172;

/// The thumb rests here, on the real app's edge strip.
const double _edgeX = 10;

/// Inside the film the accent brightens: it is sitting on near-black.
const Color _filmGreen = Color(0xff46d68f);

// The reading card uses the native card's own palette (FreezeView.kt), so the
// first real card a person sees is one they already recognise.
const Color _cardSurface = Color(0xf218262b);
const Color _cardLine = Color(0xff2c4149);
const Color _cardInk = Color(0xffeaf3f0);
const Color _cardInk2 = Color(0xff92a7ad);
const Color _cardGreen = Color(0xff35be58);

/// The film's subtitles. A reader of English is shown a French film: an
/// English line answered in English would translate nothing in front of them.
const _englishLines = [
  'Just take the deal.',
  'No one wants a record.',
  'Then we fight it.',
];
const _frenchLines = [
  'Où est Paul ce soir ?',
  'Il n’est pas dans son assiette.',
  'Il reste à la maison.',
];

/// The line the gesture is performed on, in the film's language.
String filmLine(BuildContext context) =>
    (_readsEnglish(context) ? _frenchLines : _englishLines)[1];

/// What that line means in the scene, in the reader's language.
String filmMeaning(BuildContext context) {
  var meaning = context.t('No one wants a criminal record.').trim();
  if (meaning.isEmpty) return meaning;
  meaning = meaning[0].toUpperCase() + meaning.substring(1);
  if (!RegExp(r'[.!?…]$').hasMatch(meaning)) meaning = '$meaning.';
  return meaning;
}

bool _readsEnglish(BuildContext context) =>
    Localizations.localeOf(context).languageCode == 'en';

double _p(
  double t,
  double from,
  double to, [
  Curve curve = Curves.easeOutCubic,
]) => curve.transform(((t - from) / (to - from)).clamp(0.0, 1.0));

/// The hold chapter, in seconds. Seamless: it ends playing, as it begins.
abstract final class _Hold {
  static const length = 5.2;
  static const lineB = .9;
  static const lineC = 4.55;
  static const press = 1.35;
  static const lift = 3.8;
  static const resume = 3.9;
}

/// The trace chapter. It opens on the held frame - the very frame the hold
/// chapter arrives at - and closes with a short fade to black, a film cut.
abstract final class _Trace {
  static const length = 6.4;
  static const enter = .55;
  static const sweepFrom = .9;
  static const sweepTo = 2.0;
  static const card = 2.05;
  static const answer = 2.6;
  static const tapIn = 3.1;
  static const tap = 3.4;
  static const saved = 3.48;
  static const lift = 4.6;
  static const resume = 4.7;
  static const lineC = 5.3;
  static const fadeOut = 6.05;
}

class _GestureFilmState extends State<GestureFilm>
    with SingleTickerProviderStateMixin {
  late final Ticker _ticker = createTicker(_tick);
  Duration _last = Duration.zero;
  late int _chapter = widget.chapter.index;
  double _t = 0;
  // Seconds of film watched. Advances only while the film plays.
  double _film = 0;
  // A fade up from black after a cut, 1 to 0.
  double _dip = 0;
  bool _still = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _still = MediaQuery.disableAnimationsOf(context);
    _sync();
  }

  @override
  void didUpdateWidget(covariant GestureFilm oldWidget) {
    super.didUpdateWidget(oldWidget);
    _sync();
  }

  void _sync() {
    final run = widget.active && !_still;
    if (run && !_ticker.isActive) {
      _last = Duration.zero;
      _ticker.start();
    } else if (!run && _ticker.isActive) {
      _ticker.stop();
    }
  }

  @override
  void dispose() {
    _ticker.dispose();
    super.dispose();
  }

  static bool _playing(int chapter, double t) =>
      chapter == 0 ? t < _Hold.press || t >= _Hold.resume : t >= _Trace.resume;

  void _tick(Duration now) {
    final dt = ((now - _last).inMicroseconds / 1e6).clamp(0.0, .05);
    _last = now;
    final want = widget.chapter.index;
    // Catching up with the other chapter is the film running faster for a
    // moment, never a jump to a different picture.
    final step = dt * (want == _chapter ? 1.0 : 2.2);
    if (_playing(_chapter, _t)) _film += step;
    _t += step;
    if (_dip > 0) _dip = math.max(0, _dip - dt / .32);

    if (want != _chapter) {
      if (_chapter == 0 && _t >= _Hold.press && _t < _Hold.lift - .05) {
        // Thumb down, frame held: identical in both chapters.
        _t = math.min(_t - _Hold.press, _Trace.enter - .05);
        _chapter = 1;
      } else if (_chapter == 1 && _t < _Trace.enter) {
        _t = _Hold.press + _t;
        _chapter = 0;
      }
    }

    final length = _chapter == 0 ? _Hold.length : _Trace.length;
    if (_t >= length) {
      _t -= length;
      if (_chapter == 1) {
        _dip = 1;
        if (want == 0) _chapter = 0;
      }
    }
    setState(() {});
  }

  @override
  Widget build(BuildContext context) {
    final chapter = _still ? widget.chapter.index : _chapter;
    // With animation off, each chapter is its conclusion: the frame held,
    // or the line lit with its card up and saved.
    final t = _still ? (chapter == 0 ? 2.4 : 3.9) : _t;
    final f = chapter == 0 ? _Frame.hold(t) : _Frame.trace(t);
    final film = _still ? 2.0 : _film;
    final darkness = math.max(f.dark, _still ? 0.0 : _dip);
    final lip = context.c.lip;
    final dark = Theme.of(context).brightness == Brightness.dark;

    final lines = _readsEnglish(context) ? _frenchLines : _englishLines;
    final line = lines[f.line];

    // The subtitle, laid out once, so the finger, the highlight and the card
    // all work from the same glyph positions.
    final subtitle = TextPainter(
      text: TextSpan(
        text: line,
        // Players draw subtitles in the system face, not in the app's type.
        style: const TextStyle(
          inherit: false,
          fontFamily: 'Roboto',
          color: Colors.white,
          fontSize: 14.5,
          fontWeight: FontWeight.w600,
          height: 1.2,
        ),
      ),
      textDirection: TextDirection.ltr,
      maxLines: 1,
    )..layout();
    const padH = 8.0;
    const padV = 4.0;
    final box = Rect.fromLTWH(
      (_sw - subtitle.width) / 2 - padH,
      _sh - 12 - subtitle.height - padV * 2,
      subtitle.width + padH * 2,
      subtitle.height + padV * 2,
    );
    final textAt = Offset(box.left + padH, box.top + padV);
    final lineY = textAt.dy + subtitle.height / 2;
    final fingerX = textAt.dx + subtitle.width * f.sweep;

    // Whole words light, as in the real reader: a word is taken once the
    // finger is a third of the way across it.
    final lit = <Rect>[];
    if (f.sweep > 0 && f.highlight > 0) {
      for (final word in RegExp(r'\S+').allMatches(line)) {
        final boxes = subtitle.getBoxesForSelection(
          TextSelection(baseOffset: word.start, extentOffset: word.end),
        );
        if (boxes.isEmpty) continue;
        final rect = boxes.first.toRect().shift(textAt);
        if (fingerX >= rect.left + rect.width * .35) lit.add(rect.inflate(2));
      }
    }

    // The card sits over the line, never on it, and grows upwards.
    const cardW = 214.0;
    const cardLeft = (_sw - cardW) / 2;
    const cardPad = EdgeInsets.fromLTRB(13, 10, 13, 11);
    final cardBottom = box.top - 10;
    final cardAlpha = f.cardIn * (1 - f.cardOut);
    final cardDy = (1 - f.cardIn) * 8 + f.cardOut * 4;
    final saveStyle = font(size: 11.5, weight: 800, color: Colors.white);
    final saveLabel = context.t('Save');
    final saveWidth =
        (TextPainter(
          text: TextSpan(text: saveLabel, style: saveStyle),
          textDirection: TextDirection.ltr,
          maxLines: 1,
        )..layout()).width +
        22;
    final saveCentre = Offset(
      cardLeft + cardPad.left + saveWidth / 2,
      cardBottom - cardPad.bottom - 11.5 + cardDy,
    );

    final flash = f.pressAge >= 0 && f.pressAge < .24
        ? .16 * (1 - f.pressAge / .24)
        : 0.0;

    final screen = Stack(
      children: [
        Positioned.fill(child: CustomPaint(painter: _ScenePainter(film))),
        // The real app's edge hint, lit while it is held.
        Positioned(
          left: 5,
          top: _sh / 2 - 24,
          child: Container(
            width: 3.5,
            height: 48,
            decoration: BoxDecoration(
              color: Color.lerp(
                Colors.white.withValues(alpha: .3),
                _filmGreen,
                f.held,
              ),
              borderRadius: BorderRadius.circular(2),
              boxShadow: [
                BoxShadow(
                  color: _filmGreen.withValues(alpha: .65 * f.held),
                  blurRadius: 9,
                ),
              ],
            ),
          ),
        ),
        Positioned.fill(
          child: CustomPaint(
            painter: _SubtitlePainter(
              text: subtitle,
              box: box,
              at: textAt,
              lit: lit,
              opacity: f.lineOpacity,
              highlight: f.highlight,
            ),
          ),
        ),
        if (cardAlpha > 0)
          Positioned(
            left: cardLeft,
            bottom: _sh - cardBottom,
            width: cardW,
            child: Opacity(
              opacity: cardAlpha,
              child: Transform.translate(
                offset: Offset(0, cardDy),
                child: Transform.scale(
                  scale: .97 + .03 * f.cardIn,
                  alignment: Alignment.bottomCenter,
                  child: _ReadingCard(
                    padding: cardPad,
                    chosen: lines[1],
                    meaning: filmMeaning(context),
                    answer: f.answer,
                    pulse: t,
                    saveLabel: saveLabel,
                    saveStyle: saveStyle,
                    saved: f.saved,
                  ),
                ),
              ),
            ),
          ),
        if (flash > 0)
          Positioned.fill(
            child: ColoredBox(color: Colors.white.withValues(alpha: flash)),
          ),
        if (darkness > 0)
          Positioned.fill(
            child: ColoredBox(color: Colors.black.withValues(alpha: darkness)),
          ),
      ],
    );

    // Touch points, in screen coordinates.
    final thumb = Offset(
      _lerp(-24, _edgeX, f.thumbIn) - f.thumbOut * 16,
      _sh / 2 + 6,
    );
    final tracer = f.tracerIn < 1
        ? Offset.lerp(
            Offset(textAt.dx - 18, _sh + 26),
            Offset(textAt.dx, lineY),
            f.tracerIn,
          )!
        : Offset(fingerX, lineY);

    return ExcludeSemantics(
      child: MediaQuery.withNoTextScaling(
        child: AspectRatio(
          aspectRatio: GestureFilm.canvas.width / GestureFilm.canvas.height,
          child: FittedBox(
            child: SizedBox.fromSize(
              size: GestureFilm.canvas,
              child: Stack(
                clipBehavior: Clip.none,
                children: [
                  Positioned.fill(
                    child: DecoratedBox(
                      decoration: BoxDecoration(
                        color: const Color(0xff0a0f12),
                        borderRadius: BorderRadius.circular(26),
                        // On a dark page the body needs a lit edge to be
                        // a phone at all; on a light page its own dark does.
                        border: Border.all(
                          color: dark
                              ? const Color(0xff3a4f58)
                              : const Color(0xff26343a),
                          width: 1.2,
                        ),
                        // The app's lip, not a blurred shadow.
                        boxShadow: [
                          BoxShadow(
                            color: lip,
                            offset: const Offset(0, AppLip.button),
                          ),
                        ],
                      ),
                    ),
                  ),
                  Positioned(
                    left: _bezel,
                    top: _bezel,
                    width: _sw,
                    height: _sh,
                    child: ClipRRect(
                      borderRadius: BorderRadius.circular(19),
                      child: screen,
                    ),
                  ),
                  _Touch(
                    centre: thumb,
                    alpha: f.thumbIn * (1 - f.thumbOut),
                    pressed: f.thumbIn >= 1 && f.thumbOut == 0,
                    scale: 1 + f.thumbOut * .12,
                    ripple: f.pressAge,
                  ),
                  _Touch(
                    centre: tracer,
                    alpha: f.tracerIn * (1 - f.tracerOut),
                    pressed: f.tracerIn >= 1 && f.tracerOut == 0,
                    scale: 1 + f.tracerOut * .15,
                    ripple: f.tracerIn >= 1 ? t - _Trace.sweepFrom + .05 : -1,
                  ),
                  _Touch(
                    centre: saveCentre,
                    alpha: f.tapIn * (1 - f.tapOut),
                    pressed: f.tapAge >= 0 && f.tapOut == 0,
                    scale: f.tapAge >= 0
                        ? 1 + f.tapOut * .12
                        : 1.25 - .25 * f.tapIn,
                    ripple: f.tapAge,
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  static double _lerp(double from, double to, double t) =>
      from + (to - from) * t;
}

/// Every moving value of one moment, derived from the chapter time alone.
class _Frame {
  _Frame.hold(double t)
    : line = t < _Hold.lineB
          ? 0
          : t < _Hold.lineC
          ? 1
          : 2,
      lineOpacity = t < _Hold.lineB
          ? _p(t, 0, .14, Curves.linear)
          : t < _Hold.lineC
          ? _p(t, _Hold.lineB, _Hold.lineB + .14, Curves.linear)
          : _p(t, _Hold.lineC, _Hold.lineC + .14, Curves.linear) *
                (1 - _p(t, _Hold.length - .16, _Hold.length, Curves.linear)),
      thumbIn = _p(t, _Hold.press - .38, _Hold.press),
      thumbOut = _p(t, _Hold.lift, _Hold.lift + .26),
      pressAge = t >= _Hold.press ? t - _Hold.press : -1,
      held =
          _p(t, _Hold.press, _Hold.press + .16) *
          (1 - _p(t, _Hold.lift, _Hold.lift + .2)),
      tracerIn = 0,
      sweep = 0,
      tracerOut = 0,
      highlight = 0,
      cardIn = 0,
      cardOut = 0,
      answer = 0,
      tapIn = 0,
      tapAge = -1,
      saved = false,
      tapOut = 0,
      dark = 0;

  _Frame.trace(double t)
    : line = t < _Trace.lineC ? 1 : 2,
      lineOpacity = t < _Trace.lineC
          ? 1
          : _p(t, _Trace.lineC, _Trace.lineC + .14, Curves.linear),
      thumbIn = 1,
      thumbOut = _p(t, _Trace.lift, _Trace.lift + .26),
      pressAge = t,
      held = 1 - _p(t, _Trace.lift, _Trace.lift + .2),
      tracerIn = _p(t, _Trace.enter, _Trace.sweepFrom - .05),
      sweep = _p(t, _Trace.sweepFrom, _Trace.sweepTo, Curves.easeInOutCubic),
      tracerOut = _p(t, _Trace.sweepTo, _Trace.sweepTo + .2),
      highlight = 1 - _p(t, _Trace.lift, _Trace.lift + .14, Curves.linear),
      cardIn = _p(t, _Trace.card, _Trace.card + .2, Curves.decelerate),
      cardOut = _p(t, _Trace.lift, _Trace.lift + .12, Curves.linear),
      answer = _p(t, _Trace.answer, _Trace.answer + .16, Curves.linear),
      tapIn = _p(t, _Trace.tapIn, _Trace.tap - .08),
      tapAge = t >= _Trace.tap ? t - _Trace.tap : -1,
      saved = t >= _Trace.saved,
      tapOut = _p(t, _Trace.tap + .18, _Trace.tap + .4),
      dark = _p(t, _Trace.fadeOut, _Trace.length, Curves.linear);

  final int line;
  final double lineOpacity;
  final double thumbIn, thumbOut, pressAge, held;
  final double tracerIn, sweep, tracerOut, highlight;
  final double cardIn, cardOut, answer;
  final double tapIn, tapAge, tapOut;
  final bool saved;
  final double dark;
}

/// A finger on glass: a soft disc, pressed a little smaller, with one ring
/// spreading from where it landed.
class _Touch extends StatelessWidget {
  const _Touch({
    required this.centre,
    required this.alpha,
    required this.pressed,
    required this.scale,
    required this.ripple,
  });

  final Offset centre;
  final double alpha;
  final bool pressed;
  final double scale;

  /// Seconds since the finger landed, or negative for no ring.
  final double ripple;

  static const _size = 26.0;

  @override
  Widget build(BuildContext context) {
    if (alpha <= 0) return const SizedBox.shrink();
    final ring = ripple >= 0 && ripple < .5 ? ripple / .5 : -1.0;
    return Positioned(
      left: _bezel + centre.dx - _size / 2,
      top: _bezel + centre.dy - _size / 2,
      width: _size,
      height: _size,
      child: Opacity(
        opacity: alpha.clamp(0.0, 1.0),
        child: Stack(
          clipBehavior: Clip.none,
          children: [
            if (ring >= 0)
              Positioned.fill(
                child: Transform.scale(
                  scale: 1 + Curves.easeOutCubic.transform(ring) * 1.4,
                  child: DecoratedBox(
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      border: Border.all(
                        color: Colors.white.withValues(alpha: .55 * (1 - ring)),
                        width: 1.5,
                      ),
                    ),
                  ),
                ),
              ),
            Positioned.fill(
              child: Transform.scale(
                scale: scale * (pressed ? .86 : 1),
                child: DecoratedBox(
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: Colors.white.withValues(alpha: pressed ? .5 : .3),
                    border: Border.all(
                      color: Colors.white.withValues(alpha: .95),
                      width: 1.8,
                    ),
                    boxShadow: const [
                      BoxShadow(
                        color: Color(0x66000000),
                        blurRadius: 10,
                        offset: Offset(0, 3),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// The native reading card, small: the chosen words, their meaning (a
/// pulsing ellipsis until it arrives), and Save.
class _ReadingCard extends StatelessWidget {
  const _ReadingCard({
    required this.padding,
    required this.chosen,
    required this.meaning,
    required this.answer,
    required this.pulse,
    required this.saveLabel,
    required this.saveStyle,
    required this.saved,
  });

  final EdgeInsets padding;
  final String chosen, meaning, saveLabel;
  final double answer, pulse;
  final TextStyle saveStyle;
  final bool saved;

  @override
  Widget build(BuildContext context) {
    final meaningStyle = font(
      size: 15.5,
      weight: 800,
      color: _cardInk,
      height: 1.18,
    );
    final waiting = .35 + .65 * (.5 + .5 * math.sin(pulse * math.pi * 2 / 1.3));
    return Container(
      padding: padding,
      decoration: BoxDecoration(
        color: _cardSurface,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: _cardLine),
        boxShadow: const [
          BoxShadow(
            color: Color(0x73000000),
            blurRadius: 18,
            offset: Offset(0, 8),
          ),
        ],
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            chosen,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: font(size: 10.5, weight: 700, color: _cardInk2),
          ),
          const SizedBox(height: 3),
          Stack(
            children: [
              Opacity(
                opacity: answer,
                child: Text(meaning, maxLines: 2, style: meaningStyle),
              ),
              if (answer < 1)
                Opacity(
                  opacity: (1 - answer) * waiting,
                  child: Text('···', style: meaningStyle),
                ),
            ],
          ),
          const SizedBox(height: 8),
          SizedBox(
            height: 23,
            child: saved
                ? Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      const Icon(
                        Icons.check_rounded,
                        size: 14,
                        color: _cardGreen,
                      ),
                      const SizedBox(width: 3),
                      Text(
                        context.t('Saved'),
                        style: saveStyle.copyWith(color: _cardGreen),
                      ),
                    ],
                  )
                : Align(
                    alignment: AlignmentDirectional.centerStart,
                    child: Container(
                      alignment: Alignment.center,
                      padding: const EdgeInsets.symmetric(horizontal: 11),
                      decoration: BoxDecoration(
                        color: _cardGreen,
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Text(saveLabel, maxLines: 1, style: saveStyle),
                    ),
                  ),
          ),
        ],
      ),
    );
  }
}

class _SubtitlePainter extends CustomPainter {
  const _SubtitlePainter({
    required this.text,
    required this.box,
    required this.at,
    required this.lit,
    required this.opacity,
    required this.highlight,
  });

  final TextPainter text;
  final Rect box;
  final Offset at;
  final List<Rect> lit;
  final double opacity, highlight;

  @override
  void paint(Canvas canvas, Size size) {
    if (opacity <= 0) return;
    canvas.saveLayer(
      box.inflate(8),
      Paint()..color = Colors.black.withValues(alpha: opacity.clamp(0.0, 1.0)),
    );
    canvas.drawRRect(
      RRect.fromRectAndRadius(box, const Radius.circular(5)),
      Paint()..color = const Color(0xa0000000),
    );
    for (final rect in lit) {
      final shape = RRect.fromRectAndRadius(rect, const Radius.circular(4));
      canvas.drawRRect(
        shape,
        Paint()..color = _filmGreen.withValues(alpha: .36 * highlight),
      );
      canvas.drawRRect(
        shape,
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 1.2
          ..color = _filmGreen.withValues(alpha: .85 * highlight),
      );
    }
    text.paint(canvas, at);
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant _SubtitlePainter old) => true;
}

/// A night interior: window light through blinds, a warm lamp, one figure
/// in silhouette with the lamp catching the edge of them. No face is drawn,
/// so nobody looks back out of the screen. Everything that moves is driven by
/// [film], which stops while the frame is held.
class _ScenePainter extends CustomPainter {
  const _ScenePainter(this.film);

  final double film;

  static double _hash(double seed) {
    final v = math.sin(seed) * 43758.5453;
    return v - v.floorToDouble();
  }

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;
    final all = Offset.zero & size;

    canvas.drawRect(
      all,
      Paint()
        ..shader = const LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color(0xff1d2b34), Color(0xff0f171c), Color(0xff0a0f13)],
          stops: [0, .55, 1],
        ).createShader(all),
    );

    // The camera breathes: a slow sideways drift shared, in depth order, by
    // the window, the lamp and the figure.
    final drift = math.sin(film * .35) * 4;

    final window = Rect.fromLTWH(30 + drift * .5, 14, 130, 94);
    final glow = window.inflate(30);
    canvas.drawRect(
      glow,
      Paint()
        ..shader = const RadialGradient(
          colors: [Color(0x338db8d0), Color(0x008db8d0)],
        ).createShader(glow),
    );
    canvas.save();
    canvas.clipRRect(RRect.fromRectAndRadius(window, const Radius.circular(3)));
    canvas.drawRect(window, Paint()..color = const Color(0xff1f3341));
    final slat = Paint()..color = const Color(0x3dc9dde8);
    for (var y = window.top + 3; y < window.bottom; y += 7) {
      canvas.drawRect(Rect.fromLTWH(window.left, y, window.width, 3.2), slat);
    }
    canvas.drawRect(
      Rect.fromLTWH(window.center.dx - 1.5, window.top, 3, window.height),
      Paint()..color = const Color(0xff16242d),
    );
    canvas.restore();

    final flicker = .94 + .06 * math.sin(film * 11) * math.sin(film * 3.7);
    final lamp = Offset(w * .88 + drift, h * .22);
    final pool = Rect.fromCircle(center: lamp, radius: 104);
    canvas.drawRect(
      pool,
      Paint()
        ..shader = RadialGradient(
          colors: [
            Color.fromRGBO(255, 178, 92, .42 * flicker),
            Color.fromRGBO(255, 154, 60, .14 * flicker),
            const Color.fromRGBO(255, 154, 60, 0),
          ],
          stops: const [0, .42, 1],
        ).createShader(pool),
    );
    canvas.drawCircle(
      lamp,
      4.5,
      Paint()
        ..color = const Color(0xffffe2b0)
        ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 2.5),
    );

    // Dust turning in the lamp light. The clearest sign the film is playing,
    // and the clearest sign, when it hangs still, that it is not.
    final mote = Paint();
    for (var i = 0; i < 24; i++) {
      final s = i * 12.9898;
      final speed = 3 + 5 * _hash(s * 1.7);
      final x = w * (.52 + .44 * _hash(s)) + math.sin(film * .7 + i) * 6;
      final y = h + 8 - ((film * speed + i * 31) % (h + 16));
      final near = 1 - ((Offset(x, y) - lamp).distance / 150).clamp(0.0, 1.0);
      mote.color = Color.fromRGBO(
        255,
        226,
        184,
        (.12 + .5 * _hash(s * 2.3)) * near,
      );
      canvas.drawCircle(Offset(x, y), .6 + .9 * _hash(s * 3.1), mote);
    }

    final cx = w * .66 + drift * .3;
    final bob = math.sin(film * 1.7) * .8;
    final lean = math.sin(film * .9) * 1.6;
    final figure = Path()
      ..moveTo(cx - 86, h + 4)
      ..cubicTo(
        cx - 84,
        h - 34 + bob,
        cx - 60,
        h - 52 + bob,
        cx - 26,
        h - 58 + bob,
      )
      ..quadraticBezierTo(
        cx - 14 + lean * .4,
        h - 62 + bob,
        cx - 12 + lean * .5,
        h - 76 + bob,
      )
      ..lineTo(cx + 12 + lean * .5, h - 76 + bob)
      ..quadraticBezierTo(
        cx + 14 + lean * .4,
        h - 62 + bob,
        cx + 26,
        h - 58 + bob,
      )
      ..cubicTo(cx + 60, h - 52 + bob, cx + 84, h - 34 + bob, cx + 86, h + 4)
      ..close()
      ..addOval(
        Rect.fromCenter(
          center: Offset(cx + lean, h - 98 + bob),
          width: 40,
          height: 48,
        ),
      );
    canvas.drawPath(figure, Paint()..color = const Color(0xff05080a));

    // Rim light. The lit band is the figure minus itself nudged away from the
    // light, so it is widest where the outline turns towards the source and
    // thins to nothing where it turns away. Its strength falls off with the
    // distance from the lamp, so there is no line where the light stops.
    final chest = Offset(cx, h - 74 + bob);
    Path rimFrom(Offset source, double depth) {
      final toward = source - chest;
      return Path.combine(
        PathOperation.difference,
        figure,
        figure.shift(toward / -toward.distance * depth),
      );
    }

    final warm = rimFrom(lamp, 3.4);
    final reach = Rect.fromCircle(center: lamp, radius: 230);
    Shader warmLight(double alpha) => RadialGradient(
      colors: [
        Color.fromRGBO(255, 206, 140, alpha * flicker),
        Color.fromRGBO(255, 172, 98, alpha * .5 * flicker),
        const Color.fromRGBO(255, 150, 70, 0),
      ],
      stops: const [0, .42, .92],
    ).createShader(reach);
    // A wide soft spill first, then the crisp edge on top of it.
    canvas.drawPath(
      warm,
      Paint()
        ..shader = warmLight(.4)
        ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 3.2),
    );
    canvas.drawPath(
      warm,
      Paint()
        ..shader = warmLight(.95)
        ..maskFilter = const MaskFilter.blur(BlurStyle.normal, .9),
    );
    // The window behind fills the far side with a faint cold edge, so the
    // shadow side reads as a shape instead of a hole.
    final pane = Offset(window.center.dx, window.bottom);
    canvas.drawPath(
      rimFrom(pane, 1.6),
      Paint()
        ..shader = RadialGradient(
          colors: const [Color(0x2e9cc4dc), Color(0x009cc4dc)],
        ).createShader(Rect.fromCircle(center: pane, radius: 260))
        ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 1.2),
    );

    // Grain, a new pattern every 1/24 s of film.
    final grain = Paint();
    final noise = math.Random((film * 24).floor());
    for (var i = 0; i < 150; i++) {
      grain.color = Color.fromRGBO(
        255,
        255,
        255,
        .03 + noise.nextDouble() * .045,
      );
      canvas.drawRect(
        Rect.fromLTWH(noise.nextDouble() * w, noise.nextDouble() * h, 1, 1),
        grain,
      );
    }

    canvas.drawRect(
      all,
      Paint()
        ..shader = const RadialGradient(
          center: Alignment(0, -.15),
          radius: 1.2,
          colors: [Color(0x00000000), Color(0x9e000000)],
          stops: [.5, 1],
        ).createShader(all),
    );
  }

  @override
  bool shouldRepaint(covariant _ScenePainter old) => old.film != film;
}

/// Where the saved line goes: the library, and the days it comes back on.
/// The paper world, not the film's - as on every other surface.
class ReturnScene extends StatefulWidget {
  const ReturnScene({this.active = true, super.key});

  final bool active;

  @override
  State<ReturnScene> createState() => _ReturnSceneState();
}

class _ReturnSceneState extends State<ReturnScene>
    with SingleTickerProviderStateMixin {
  static const _length = 4.8;
  static const _days = [1, 3, 7, 16];

  late final AnimationController _beat = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 4800),
  );
  bool _still = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _still = MediaQuery.disableAnimationsOf(context);
    _sync();
  }

  @override
  void didUpdateWidget(covariant ReturnScene oldWidget) {
    super.didUpdateWidget(oldWidget);
    _sync();
  }

  void _sync() {
    final run = widget.active && !_still;
    if (run && !_beat.isAnimating) {
      // Arrive at the start, with the line just saved.
      _beat.repeat();
    } else if (!run && _beat.isAnimating) {
      _beat
        ..stop()
        ..value = 0;
    }
  }

  @override
  void dispose() {
    _beat.dispose();
    super.dispose();
  }

  static double _reach(int index) => .6 + index * .9;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final line = filmLine(context);
    final meaning = filmMeaning(context);
    const left = 70.0;
    const right = 302.0; // canvas width less the same margin
    const trackY = 128.0;
    double markX(int index) =>
        left + index * (right - left) / (_days.length - 1);

    return ExcludeSemantics(
      child: MediaQuery.withNoTextScaling(
        child: AspectRatio(
          aspectRatio: GestureFilm.canvas.width / GestureFilm.canvas.height,
          child: FittedBox(
            child: SizedBox.fromSize(
              size: GestureFilm.canvas,
              child: AnimatedBuilder(
                animation: _beat,
                builder: (context, _) {
                  final t = _still ? 4.0 : _beat.value * _length;
                  final reset = _p(t, 4.3, 4.7, Curves.linear);
                  double lit(int i) =>
                      _p(t, _reach(i), _reach(i) + .22) * (1 - reset);
                  var bump = 0.0;
                  for (var i = 0; i < _days.length; i++) {
                    bump = math.max(
                      bump,
                      math.sin(
                        math.pi *
                            _p(t, _reach(i), _reach(i) + .5, Curves.linear),
                      ),
                    );
                  }
                  if (_still) bump = 0;
                  final walk = ((t - _reach(0)) / .9).clamp(
                    0.0,
                    _days.length - 1.0,
                  );
                  final step = walk.floor().clamp(0, _days.length - 2);
                  final along =
                      step +
                      Curves.easeInOutCubic.transform(
                        (walk - step).clamp(0.0, 1.0),
                      );
                  final ringX =
                      left + along * (right - left) / (_days.length - 1);
                  final ringAlpha = _p(t, .3, _reach(0)) * (1 - reset);

                  return Stack(
                    clipBehavior: Clip.none,
                    children: [
                      Positioned(
                        left: 44,
                        right: 44,
                        top: 8,
                        child: Transform.scale(
                          scale: 1 + .018 * bump,
                          child: Container(
                            padding: const EdgeInsets.fromLTRB(16, 12, 14, 12),
                            decoration: BoxDecoration(
                              color: c.surface,
                              borderRadius: BorderRadius.circular(
                                AppRadius.small + 4,
                              ),
                              border: Border.all(
                                color: Color.lerp(c.line, c.green, bump)!,
                                width: 1.5,
                              ),
                              boxShadow: [
                                BoxShadow(
                                  color: c.lip,
                                  offset: const Offset(0, AppLip.card),
                                ),
                              ],
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Expanded(
                                      child: Text(
                                        line,
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                        style: font(
                                          size: 15,
                                          weight: 800,
                                          color: c.ink,
                                        ),
                                      ),
                                    ),
                                    const SizedBox(width: 8),
                                    Icon(
                                      Icons.bookmark_rounded,
                                      size: 17,
                                      color: c.green,
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 3),
                                Text(
                                  meaning,
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: font(
                                    size: 13.5,
                                    weight: 700,
                                    color: c.green,
                                  ),
                                ),
                                const SizedBox(height: 8),
                                Row(
                                  children: [
                                    Icon(
                                      Icons.smart_display_rounded,
                                      size: 14,
                                      color: c.ink3,
                                    ),
                                    const SizedBox(width: 4),
                                    Text(
                                      'YouTube',
                                      style: AppText.caption(c.ink3),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                        ),
                      ),
                      Positioned(
                        left: left,
                        width: right - left,
                        top: trackY - 1,
                        height: 2,
                        child: ColoredBox(color: c.line),
                      ),
                      Positioned(
                        left: left,
                        width: math.max(0, ringX - left) * (1 - reset),
                        top: trackY - 1,
                        height: 2,
                        child: ColoredBox(color: c.green),
                      ),
                      for (var i = 0; i < _days.length; i++) ...[
                        Positioned(
                          left: markX(i) - 6,
                          top: trackY - 6,
                          child: Container(
                            width: 12,
                            height: 12,
                            decoration: BoxDecoration(
                              shape: BoxShape.circle,
                              color: Color.lerp(
                                c.line,
                                c.green,
                                _still ? 1 : lit(i),
                              ),
                            ),
                          ),
                        ),
                        Positioned(
                          left: markX(i) - 20,
                          width: 40,
                          top: trackY + 12,
                          child: Text(
                            '${_days[i]}',
                            textAlign: TextAlign.center,
                            style: font(
                              size: 13,
                              weight: 800,
                              color: Color.lerp(
                                c.ink3,
                                c.ink,
                                _still ? 1 : lit(i),
                              ),
                            ),
                          ),
                        ),
                      ],
                      if (ringAlpha > 0 && !_still)
                        Positioned(
                          left: ringX - 11,
                          top: trackY - 11,
                          child: Opacity(
                            opacity: ringAlpha,
                            child: Container(
                              width: 22,
                              height: 22,
                              decoration: BoxDecoration(
                                shape: BoxShape.circle,
                                border: Border.all(color: c.green, width: 2),
                              ),
                            ),
                          ),
                        ),
                      Positioned(
                        left: 0,
                        right: 0,
                        top: trackY + 34,
                        child: Text(
                          context.t('days between repeats'),
                          textAlign: TextAlign.center,
                          style: AppText.caption(c.ink3),
                        ),
                      ),
                    ],
                  );
                },
              ),
            ),
          ),
        ),
      ),
    );
  }
}
