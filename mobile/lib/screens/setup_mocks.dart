// Small moving pictures of the Android screens the setup sends people to.
//
// Each one shows the single place to tap, with the words Android itself will
// show on this phone (SystemWords), so the person recognises the screen when
// they arrive on it. Everything else on those screens is drawn as quiet
// placeholder bars: inventing their text would only give people something
// else to look for that is not there.

import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../design/tokens.dart';
import 'phone_copy.dart';

enum SetupMock {
  /// The Accessibility list: tap the service, Android refuses, tap OK.
  refuse,

  /// App info: ⋮, "Allow restricted settings", confirm with the screen lock.
  unlock,

  /// The service's page: turn its switch on, confirm with Allow.
  turnOn,

  /// The notification-access page: turn it on, confirm with Allow.
  notification,

  /// Android's own battery question: Allow.
  battery,
}

class SetupMockView extends StatefulWidget {
  const SetupMockView({required this.kind, required this.words, super.key});

  final SetupMock kind;
  final SystemWords words;

  static const Size canvas = Size(300, 170);

  @override
  State<SetupMockView> createState() => _SetupMockViewState();
}

double _p(
  double t,
  double from,
  double to, [
  Curve curve = Curves.easeOutCubic,
]) => curve.transform(((t - from) / (to - from)).clamp(0.0, 1.0));

class _SetupMockViewState extends State<SetupMockView>
    with SingleTickerProviderStateMixin {
  static const _length = 3.8;
  late final AnimationController _beat = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 3800),
  );
  bool _still = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _still = MediaQuery.disableAnimationsOf(context);
    if (_still) {
      _beat.stop();
    } else if (!_beat.isAnimating) {
      _beat.repeat();
    }
  }

  @override
  void didUpdateWidget(covariant SetupMockView oldWidget) {
    super.didUpdateWidget(oldWidget);
    // A new screen starts its story from the beginning.
    if (oldWidget.kind != widget.kind && !_still) {
      _beat
        ..value = 0
        ..repeat();
    }
  }

  @override
  void dispose() {
    _beat.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return ExcludeSemantics(
      child: MediaQuery.withNoTextScaling(
        child: AspectRatio(
          aspectRatio: SetupMockView.canvas.width / SetupMockView.canvas.height,
          child: FittedBox(
            child: SizedBox.fromSize(
              size: SetupMockView.canvas,
              child: AnimatedBuilder(
                animation: _beat,
                builder: (context, _) {
                  // Animation off: the moment of the tap that matters.
                  final t = _still ? _keyFrame : _beat.value * _length;
                  return _Screen(child: _scene(context, t));
                },
              ),
            ),
          ),
        ),
      ),
    );
  }

  double get _keyFrame => switch (widget.kind) {
    SetupMock.refuse => 1.8,
    SetupMock.unlock => 1.3,
    SetupMock.turnOn || SetupMock.notification => 1.6,
    SetupMock.battery => 1.0,
  };

  Widget _scene(BuildContext context, double t) {
    final w = widget.words;
    return switch (widget.kind) {
      SetupMock.refuse => _Refuse(t: t, words: w),
      SetupMock.unlock => _Unlock(t: t, words: w),
      SetupMock.turnOn => _TurnOn(
        t: t,
        title: w.service,
        row: w.use,
        allow: w.allow,
      ),
      SetupMock.notification => _TurnOn(
        t: t,
        title: null,
        row: w.notification,
        allow: w.allow,
      ),
      SetupMock.battery => _Battery(t: t, allow: w.allow),
    };
  }
}

/// The phone's screen: a rounded panel in the app's own surface colours.
class _Screen extends StatelessWidget {
  const _Screen({required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Container(
      decoration: BoxDecoration(
        color: c.surface,
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: Border.all(color: c.line, width: 1.5),
        boxShadow: [
          BoxShadow(color: c.lip, offset: const Offset(0, AppLip.card)),
        ],
      ),
      clipBehavior: Clip.antiAlias,
      child: child,
    );
  }
}

TextStyle _text(Color color, {double size = 12.5, double weight = 700}) =>
    font(size: size, weight: weight, color: color, height: 1.2);

class _Bar extends StatelessWidget {
  const _Bar({required this.width, this.height = 7});

  final double width, height;

  @override
  Widget build(BuildContext context) => Container(
    width: width,
    height: height,
    decoration: BoxDecoration(
      color: context.c.line,
      borderRadius: BorderRadius.circular(height),
    ),
  );
}

class _Header extends StatelessWidget {
  const _Header({this.title, this.trailing});

  final String? title;
  final Widget? trailing;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return SizedBox(
      height: 38,
      child: Row(
        children: [
          const SizedBox(width: 10),
          Icon(Icons.arrow_back_rounded, size: 17, color: c.ink2),
          const SizedBox(width: 10),
          Expanded(
            child: title == null
                ? const Align(
                    alignment: Alignment.centerLeft,
                    child: _Bar(width: 90, height: 8),
                  )
                : Text(
                    title!,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: _text(c.ink, size: 13.5, weight: 800),
                  ),
          ),
          ?trailing,
          const SizedBox(width: 6),
        ],
      ),
    );
  }
}

class _Switch extends StatelessWidget {
  const _Switch({required this.on, this.locked = false});

  final double on;
  final bool locked;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Opacity(
      opacity: locked ? .45 : 1,
      child: Container(
        width: 34,
        height: 20,
        padding: const EdgeInsets.all(2),
        decoration: BoxDecoration(
          color: Color.lerp(c.line, c.green, on),
          borderRadius: BorderRadius.circular(10),
        ),
        child: Align(
          alignment: Alignment(-1 + 2 * on, 0),
          child: Container(
            width: 16,
            height: 16,
            decoration: const BoxDecoration(
              color: Colors.white,
              shape: BoxShape.circle,
            ),
          ),
        ),
      ),
    );
  }
}

class _AppTile extends StatelessWidget {
  const _AppTile({this.size = 26});

  final double size;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        color: c.green,
        borderRadius: BorderRadius.circular(size * .28),
      ),
      child: Icon(Icons.subtitles_rounded, size: size * .6, color: c.onGreen),
    );
  }
}

/// A system dialog over a dimmed screen.
class _Dialog extends StatelessWidget {
  const _Dialog({required this.shown, required this.child});

  final double shown;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    if (shown <= 0) return const SizedBox.shrink();
    return Positioned.fill(
      child: ColoredBox(
        color: c.scrim.withValues(alpha: .45 * shown),
        child: Center(
          child: Opacity(
            opacity: shown,
            child: Transform.scale(
              scale: .94 + .06 * shown,
              child: Container(
                width: 218,
                padding: const EdgeInsets.fromLTRB(16, 14, 16, 10),
                decoration: BoxDecoration(
                  color: c.surfaceAlt,
                  borderRadius: BorderRadius.circular(18),
                  border: Border.all(color: c.line),
                ),
                child: child,
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// Where a finger touches: a soft disc in the ink colour, so it reads on
/// light and dark screens alike.
class _Touch extends StatelessWidget {
  const _Touch({required this.at, required this.alpha, required this.pressAge});

  final Offset at;
  final double alpha;

  /// Seconds since the press, negative before it.
  final double pressAge;

  @override
  Widget build(BuildContext context) {
    if (alpha <= 0) return const SizedBox.shrink();
    final ink = context.c.ink;
    final pressed = pressAge >= 0 && pressAge < .25;
    final ring = pressAge >= 0 && pressAge < .5 ? pressAge / .5 : -1.0;
    const size = 24.0;
    return Positioned(
      left: at.dx - size / 2,
      top: at.dy - size / 2,
      width: size,
      height: size,
      child: Opacity(
        opacity: alpha.clamp(0.0, 1.0),
        child: Stack(
          clipBehavior: Clip.none,
          children: [
            if (ring >= 0)
              Positioned.fill(
                child: Transform.scale(
                  scale: 1 + Curves.easeOutCubic.transform(ring) * 1.3,
                  child: DecoratedBox(
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      border: Border.all(
                        color: ink.withValues(alpha: .4 * (1 - ring)),
                        width: 1.5,
                      ),
                    ),
                  ),
                ),
              ),
            Positioned.fill(
              child: Transform.scale(
                scale: pressed ? .86 : 1,
                child: DecoratedBox(
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: ink.withValues(alpha: pressed ? .3 : .16),
                    border: Border.all(
                      color: ink.withValues(alpha: .55),
                      width: 1.6,
                    ),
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

/// One finger's path through a scene: it arrives at each point, presses,
/// and moves on; it fades out after the last.
class _Path {
  const _Path(this.points);

  /// (where, when it presses). It arrives .3 s before each press.
  final List<(Offset, double)> points;

  Offset at(double t) {
    var where = points.first.$1;
    for (var i = 1; i < points.length; i++) {
      final (to, pressAt) = points[i];
      final move = _p(t, pressAt - .55, pressAt - .15, Curves.easeInOutCubic);
      where = Offset.lerp(where, to, move)!;
    }
    return where;
  }

  double alpha(double t) =>
      _p(t, points.first.$2 - .45, points.first.$2 - .2) *
      (1 - _p(t, points.last.$2 + .35, points.last.$2 + .55));

  double pressAge(double t) {
    double age = -1;
    for (final (_, pressAt) in points) {
      if (t >= pressAt) age = t - pressAt;
    }
    return age;
  }
}

class _Refuse extends StatelessWidget {
  const _Refuse({required this.t, required this.words});

  final double t;
  final SystemWords words;

  static const _path = _Path([
    (Offset(150, 64), .75),
    (Offset(236, 128), 2.15),
  ]);

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final dialog = _p(t, .9, 1.1) * (1 - _p(t, 2.3, 2.5));
    final rowLit = _p(t, .7, .8) * (1 - _p(t, 1.0, 1.4));
    return Stack(
      children: [
        Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _Header(title: words.accessibility),
            Container(
              height: 50,
              color: c.greenWash.withValues(alpha: rowLit),
              padding: const EdgeInsets.symmetric(horizontal: 14),
              child: Row(
                children: [
                  const _AppTile(),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Text(
                      words.service,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: _text(c.ink),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Icon(Icons.lock_outline_rounded, size: 14, color: c.ink3),
                  const SizedBox(width: 4),
                  const _Switch(on: 0, locked: true),
                ],
              ),
            ),
            const SizedBox(height: 14),
            const Padding(
              padding: EdgeInsets.only(left: 14),
              child: _Bar(width: 150),
            ),
            const SizedBox(height: 12),
            const Padding(
              padding: EdgeInsets.only(left: 14),
              child: _Bar(width: 110),
            ),
          ],
        ),
        _Dialog(
          shown: dialog,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                words.restricted,
                maxLines: 2,
                style: _text(c.ink, size: 13.5, weight: 800),
              ),
              const SizedBox(height: 8),
              const _Bar(width: 170),
              const SizedBox(height: 6),
              const _Bar(width: 120),
              const SizedBox(height: 10),
              Align(
                alignment: Alignment.centerRight,
                child: Text(words.ok, style: _text(c.green, weight: 800)),
              ),
            ],
          ),
        ),
        _Touch(
          at: _path.at(t),
          alpha: _path.alpha(t),
          pressAge: _path.pressAge(t),
        ),
      ],
    );
  }
}

class _Unlock extends StatelessWidget {
  const _Unlock({required this.t, required this.words});

  final double t;
  final SystemWords words;

  static const _path = _Path([(Offset(282, 19), .75), (Offset(200, 52), 1.6)]);

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final menu = _p(t, .85, 1.0) * (1 - _p(t, 1.75, 1.9));
    final lit = _p(t, 1.6, 1.7);
    final lock = _p(t, 1.95, 2.2) * (1 - _p(t, 3.0, 3.25));
    final done = _p(t, 2.45, 2.65);
    return Stack(
      children: [
        Column(
          children: [
            _Header(
              trailing: Icon(Icons.more_vert_rounded, size: 19, color: c.ink2),
            ),
            const SizedBox(height: 6),
            const _AppTile(size: 40),
            const SizedBox(height: 8),
            Text(
              'Subtitle Notes',
              style: _text(c.ink, size: 13.5, weight: 800),
            ),
            const SizedBox(height: 14),
            const Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                _Bar(width: 70, height: 22),
                SizedBox(width: 12),
                _Bar(width: 70, height: 22),
              ],
            ),
          ],
        ),
        if (menu > 0)
          Positioned(
            right: 8,
            top: 30,
            width: 196,
            child: Opacity(
              opacity: menu,
              child: Transform.scale(
                scale: .95 + .05 * menu,
                alignment: Alignment.topRight,
                child: Container(
                  padding: const EdgeInsets.symmetric(vertical: 6),
                  decoration: BoxDecoration(
                    color: c.surface,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: c.line),
                    boxShadow: [
                      BoxShadow(
                        color: c.scrim.withValues(alpha: .2),
                        blurRadius: 12,
                        offset: const Offset(0, 4),
                      ),
                    ],
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        width: double.infinity,
                        color: c.greenWash.withValues(alpha: .4 + .6 * lit),
                        padding: const EdgeInsets.symmetric(
                          horizontal: 12,
                          vertical: 7,
                        ),
                        child: Text(
                          words.allowRestricted,
                          maxLines: 2,
                          style: _text(c.ink),
                        ),
                      ),
                      const Padding(
                        padding: EdgeInsets.fromLTRB(12, 9, 12, 5),
                        child: _Bar(width: 90),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        if (lock > 0)
          Positioned.fill(
            child: ColoredBox(
              color: c.scrim.withValues(alpha: .4 * lock),
              child: Center(
                child: Opacity(
                  opacity: lock,
                  child: Container(
                    width: 64,
                    height: 64,
                    decoration: BoxDecoration(
                      color: c.surface,
                      shape: BoxShape.circle,
                    ),
                    child: Icon(
                      done > .5
                          ? Icons.check_rounded
                          : Icons.fingerprint_rounded,
                      size: 34,
                      color: c.green,
                    ),
                  ),
                ),
              ),
            ),
          ),
        _Touch(
          at: _path.at(t),
          alpha: _path.alpha(t),
          pressAge: _path.pressAge(t),
        ),
      ],
    );
  }
}

class _TurnOn extends StatelessWidget {
  const _TurnOn({
    required this.t,
    required this.title,
    required this.row,
    required this.allow,
  });

  final double t;
  final String? title;
  final String row;
  final String allow;

  static const _path = _Path([(Offset(262, 63), .75), (Offset(232, 126), 2.0)]);

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final on = _p(t, .8, .95) * (1 - _p(t, 3.4, 3.7));
    final dialog = _p(t, 1.0, 1.2) * (1 - _p(t, 2.15, 2.35));
    return Stack(
      children: [
        Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _Header(title: title),
            Container(
              margin: const EdgeInsets.symmetric(horizontal: 10),
              height: 50,
              padding: const EdgeInsets.symmetric(horizontal: 12),
              decoration: BoxDecoration(
                color: c.surfaceAlt,
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: c.line),
              ),
              child: Row(
                children: [
                  Expanded(
                    child: Text(
                      row,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: _text(c.ink, weight: 800),
                    ),
                  ),
                  const SizedBox(width: 10),
                  _Switch(on: on),
                ],
              ),
            ),
            const SizedBox(height: 14),
            const Padding(
              padding: EdgeInsets.only(left: 14),
              child: _Bar(width: 200),
            ),
            const SizedBox(height: 8),
            const Padding(
              padding: EdgeInsets.only(left: 14),
              child: _Bar(width: 160),
            ),
            const SizedBox(height: 8),
            const Padding(
              padding: EdgeInsets.only(left: 14),
              child: _Bar(width: 120),
            ),
          ],
        ),
        _Dialog(
          shown: dialog,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              const _AppTile(size: 22),
              const SizedBox(height: 8),
              const _Bar(width: 170, height: 8),
              const SizedBox(height: 6),
              const _Bar(width: 130),
              const SizedBox(height: 10),
              Row(
                mainAxisAlignment: MainAxisAlignment.end,
                children: [
                  const _Bar(width: 40),
                  const SizedBox(width: 16),
                  Text(allow, style: _text(c.green, weight: 800)),
                ],
              ),
            ],
          ),
        ),
        _Touch(
          at: _path.at(t),
          alpha: _path.alpha(t),
          pressAge: _path.pressAge(t),
        ),
      ],
    );
  }
}

class _Battery extends StatelessWidget {
  const _Battery({required this.t, required this.allow});

  final double t;
  final String allow;

  static const _path = _Path([(Offset(232, 120), 1.25)]);

  @override
  Widget build(BuildContext context) {
    final dialog = _p(t, .2, .45) * (1 - _p(t, 1.5, 1.7));
    final c = context.c;
    return Stack(
      children: [
        const Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _Header(),
            Padding(
              padding: EdgeInsets.only(left: 14, top: 8),
              child: _Bar(width: 200),
            ),
            Padding(
              padding: EdgeInsets.only(left: 14, top: 12),
              child: _Bar(width: 150),
            ),
            Padding(
              padding: EdgeInsets.only(left: 14, top: 12),
              child: _Bar(width: 180),
            ),
          ],
        ),
        _Dialog(
          shown: math.max(dialog, 0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Row(
                children: [
                  const _AppTile(size: 22),
                  const SizedBox(width: 8),
                  Icon(
                    Icons.battery_charging_full_rounded,
                    size: 18,
                    color: c.green,
                  ),
                ],
              ),
              const SizedBox(height: 8),
              const _Bar(width: 170, height: 8),
              const SizedBox(height: 6),
              const _Bar(width: 120),
              const SizedBox(height: 10),
              Row(
                mainAxisAlignment: MainAxisAlignment.end,
                children: [
                  const _Bar(width: 40),
                  const SizedBox(width: 16),
                  Text(allow, style: _text(c.green, weight: 800)),
                ],
              ),
            ],
          ),
        ),
        _Touch(
          at: _path.at(t),
          alpha: _path.alpha(t),
          pressAge: _path.pressAge(t),
        ),
      ],
    );
  }
}
