// The first run on a phone.
//
// Three pages over one stage. The stage stays where it is and only the words
// beneath it are swiped: the film in the landscape phone tells the edge
// gesture in two halves, then gives way to the library the saved line went
// to. Nothing restarts between pages - the second page picks the film up on
// the frame the first one stopped it on, and the library rises as the film
// recedes, in step with the reader's finger.

import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../design/components.dart';
import '../design/tokens.dart';
import '../i18n.dart';
import 'gesture_film.dart';
import 'phone_copy.dart';

class PhoneTourPage extends StatefulWidget {
  const PhoneTourPage({required this.onDone, super.key});

  /// Called when the tour is finished or skipped.
  final VoidCallback onDone;

  @override
  State<PhoneTourPage> createState() => _PhoneTourPageState();
}

class _PhoneTourPageState extends State<PhoneTourPage> {
  static const _count = 3;
  final _pages = PageController();
  int _at = 0;

  @override
  void dispose() {
    _pages.dispose();
    super.dispose();
  }

  double get _position {
    if (!_pages.hasClients || !_pages.position.haveDimensions) {
      return _at.toDouble();
    }
    return _pages.page ?? _at.toDouble();
  }

  void _next() {
    if (_at >= _count - 1) {
      widget.onDone();
      return;
    }
    _pages.nextPage(
      duration: const Duration(milliseconds: 440),
      curve: Curves.easeOutQuart,
    );
  }

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final last = _at == _count - 1;
    final words = [
      (
        phoneCopy(context, PhoneCopy.holdTitle),
        phoneCopy(context, PhoneCopy.holdBody),
      ),
      (
        phoneCopy(context, PhoneCopy.traceTitle),
        phoneCopy(context, PhoneCopy.traceBody),
      ),
      (
        context.t('Words come back until they stay'),
        context.t(
          'First after a day, then after three, then after a week. What you forget is shown more often.',
        ),
      ),
    ];

    return Scaffold(
      backgroundColor: c.bg,
      body: SafeArea(
        child: Column(
          children: [
            SizedBox(
              height: 52,
              child: Align(
                alignment: Alignment.centerRight,
                child: Padding(
                  padding: const EdgeInsets.only(right: AppSpace.sm),
                  child: AnimatedOpacity(
                    opacity: last ? 0 : 1,
                    duration: AppMotion.quick,
                    child: TextButton(
                      onPressed: last ? null : widget.onDone,
                      child: Text(
                        context.t('Skip'),
                        style: AppText.label(c.ink2),
                      ),
                    ),
                  ),
                ),
              ),
            ),
            Expanded(
              child: LayoutBuilder(
                builder: (context, box) {
                  final width = math.min(
                    box.maxWidth - AppSpace.gutter * 2,
                    440.0,
                  );
                  final height =
                      width *
                      GestureFilm.canvas.height /
                      GestureFilm.canvas.width;
                  // Stage and words sit as one group in the middle of a tall
                  // screen, and slide to the top of a short one. 160 is a
                  // typical page's title and paragraph; the stage must not
                  // move from page to page, so it is not measured per page.
                  final top = ((box.maxHeight - height - AppSpace.h1 - 160) / 2)
                      .clamp(AppSpace.sm, 150.0);
                  return Stack(
                    children: [
                      Positioned(
                        top: top,
                        left: 0,
                        right: 0,
                        height: height,
                        child: IgnorePointer(
                          child: Center(
                            child: SizedBox(
                              width: width,
                              height: height,
                              child: AnimatedBuilder(
                                animation: _pages,
                                builder: (context, _) => _Stage(
                                  position: _position,
                                  chapter: _at == 0
                                      ? GestureChapter.hold
                                      : GestureChapter.trace,
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                      PageView.builder(
                        controller: _pages,
                        itemCount: _count,
                        onPageChanged: (index) => setState(() => _at = index),
                        itemBuilder: (context, index) => _Words(
                          index: index,
                          pages: _pages,
                          top: top + height + AppSpace.h1,
                          title: words[index].$1,
                          body: words[index].$2,
                          note: index == 0
                              ? context.t(
                                  'Upright, the middle of the top edge by the camera works the same - in any app.',
                                )
                              : null,
                        ),
                      ),
                    ],
                  );
                },
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(
                AppSpace.gutter,
                AppSpace.sm,
                AppSpace.gutter,
                AppSpace.xl,
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  AnimatedBuilder(
                    animation: _pages,
                    builder: (context, _) =>
                        _Dots(count: _count, position: _position),
                  ),
                  const SizedBox(height: AppSpace.lg),
                  PushButton(
                    label: context.t(last ? 'Begin' : 'Next'),
                    icon: Icons.arrow_forward_rounded,
                    onPressed: _next,
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// The film and the library, one above the other in the same place. Both stay
/// mounted for the whole tour, so neither ever starts over.
class _Stage extends StatelessWidget {
  const _Stage({required this.position, required this.chapter});

  final double position;
  final GestureChapter chapter;

  @override
  Widget build(BuildContext context) {
    final library = (position - 1).clamp(0.0, 1.0);
    final eased = Curves.easeOutCubic.transform(library);
    // One hands over to the other rather than both showing through each
    // other: the film is mostly gone before the library is mostly there.
    final filmAlpha = (1 - library / .6).clamp(0.0, 1.0);
    final libraryAlpha = ((library - .4) / .6).clamp(0.0, 1.0);
    return Stack(
      fit: StackFit.expand,
      children: [
        Opacity(
          opacity: filmAlpha,
          child: Transform.translate(
            offset: Offset(0, -12 * eased),
            child: Transform.scale(
              scale: 1 - .07 * eased,
              child: GestureFilm(chapter: chapter, active: library < 1),
            ),
          ),
        ),
        Opacity(
          opacity: libraryAlpha,
          child: Transform.translate(
            offset: Offset(0, 16 * (1 - eased)),
            child: ReturnScene(active: library > 0),
          ),
        ),
      ],
    );
  }
}

class _Words extends StatelessWidget {
  const _Words({
    required this.index,
    required this.pages,
    required this.top,
    required this.title,
    required this.body,
    this.note,
  });

  final int index;
  final PageController pages;
  final double top;
  final String title, body;

  /// A quieter second line under the paragraph.
  final String? note;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return AnimatedBuilder(
      animation: pages,
      builder: (context, child) {
        final position = pages.hasClients && pages.position.haveDimensions
            ? pages.page ?? 0
            : 0.0;
        // Words leave a little ahead of the page, so two paragraphs are never
        // legible over each other mid-swipe.
        final distance = (position - index).abs();
        return Opacity(
          opacity: (1 - distance * 1.4).clamp(0.0, 1.0),
          child: child,
        );
      },
      child: SingleChildScrollView(
        padding: EdgeInsets.fromLTRB(
          AppSpace.gutter + AppSpace.sm,
          top,
          AppSpace.gutter + AppSpace.sm,
          AppSpace.lg,
        ),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 380),
            child: Column(
              children: [
                Text(
                  title,
                  textAlign: TextAlign.center,
                  style: AppText.heading(c.ink),
                ),
                const SizedBox(height: AppSpace.md),
                Text(
                  body,
                  textAlign: TextAlign.center,
                  style: AppText.bodySoft(c.ink2),
                ),
                if (note != null) ...[
                  const SizedBox(height: AppSpace.md),
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Padding(
                        padding: const EdgeInsets.only(top: 1),
                        child: Icon(
                          Icons.stay_current_portrait_rounded,
                          size: 17,
                          color: c.green,
                        ),
                      ),
                      const SizedBox(width: AppSpace.xs),
                      Flexible(
                        child: Text(
                          note!,
                          style: AppText.caption(c.ink2).copyWith(fontSize: 13),
                        ),
                      ),
                    ],
                  ),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _Dots extends StatelessWidget {
  const _Dots({required this.count, required this.position});

  final int count;
  final double position;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        for (var index = 0; index < count; index++)
          Builder(
            builder: (context) {
              final near = (1 - (position - index).abs()).clamp(0.0, 1.0);
              return Container(
                margin: const EdgeInsets.symmetric(horizontal: 3),
                height: 6,
                width: 6 + 16 * near,
                decoration: BoxDecoration(
                  color: Color.lerp(c.line, c.green, near),
                  borderRadius: BorderRadius.circular(AppRadius.chip),
                ),
              );
            },
          ),
      ],
    );
  }
}
