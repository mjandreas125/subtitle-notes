import 'package:flutter/material.dart';

import '../data.dart';
import '../design/components.dart';
import '../design/tokens.dart';
import '../i18n.dart';
import 'gesture_film.dart';
import 'phone_copy.dart';
import 'setup_mocks.dart';

/// Turning the edge reader on: consent, then Android's three switches, one
/// screen at a time. Android owns every switch; this page says which one,
/// shows what the screen will look like with Android's own words for it, and
/// re-reads the real state each time the person comes back from Settings.
///
/// A sideloaded APK on Android 13+ has to go through restricted settings
/// first: Android refuses the Accessibility switch once, only then offers
/// "Allow restricted settings" in App info, and only after that lets the
/// switch be turned on. The page follows that state (NativeBridge
/// .restrictedSettings) instead of describing all of it at once.
class PhoneSetupPage extends StatefulWidget {
  const PhoneSetupPage({
    required this.settings,
    required this.onSettingsChanged,
    super.key,
  });

  final AppSettings settings;
  final ValueChanged<AppSettings> onSettingsChanged;

  @override
  State<PhoneSetupPage> createState() => _PhoneSetupPageState();
}

enum _Stage { consent, access, media, battery, ready }

/// The Accessibility step, as restricted settings shape it.
enum _Access { plain, refuse, unlock, turnOn }

class _PhoneSetupPageState extends State<PhoneSetupPage>
    with WidgetsBindingObserver {
  static const _steps = 4;

  late AppSettings _settings = widget.settings;
  late CaptureMode _saveMode = widget.settings.captureMode;
  bool _loading = true;
  bool _accessibility = false;
  bool _media = false;
  bool _battery = false;
  bool _batterySkipped = false;
  RestrictedSettings _restricted = RestrictedSettings.open;
  SystemWords _words = SystemWords(const {});

  // The switch was locked at some point while this page was open, so the
  // plain step is worded "Unlocked. Now switch it on".
  bool _wasLocked = false;
  // Accessibility was opened to be refused, and the person came back with
  // no warning shown.
  bool _refuseOpened = false;
  bool _refuseMissed = false;
  // The person's own word that a step is done, for the phones whose state
  // cannot be read: 1 = the warning was shown, 2 = it is unlocked.
  int _manual = 0;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _check();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) _check();
  }

  Future<void> _check() async {
    final access = await NativeBridge.tapServiceEnabled();
    final media = await NativeBridge.mediaAccess();
    final battery = await NativeBridge.batteryExempt();
    final restricted = await NativeBridge.restrictedSettings();
    final labels = _words.read.isEmpty
        ? await NativeBridge.systemLabels()
        : _words.read;
    if (!mounted) return;
    setState(() {
      _accessibility = access;
      _media = media;
      _battery = battery;
      _restricted = restricted;
      _words = SystemWords(labels);
      if (restricted != RestrictedSettings.open) _wasLocked = true;
      if (_refuseOpened) {
        _refuseMissed = restricted == RestrictedSettings.guarded;
        _refuseOpened = false;
      }
      _loading = false;
    });
  }

  _Stage get _stage {
    if (!_settings.tapDisclosureAcceptedV3) return _Stage.consent;
    if (!_accessibility) return _Stage.access;
    if (!_media) return _Stage.media;
    if (!_battery && !_batterySkipped) return _Stage.battery;
    return _Stage.ready;
  }

  _Access get _access {
    var state = _restricted;
    if (state == RestrictedSettings.guarded && _manual >= 1) {
      state = RestrictedSettings.acknowledged;
    }
    if (state != RestrictedSettings.open && _manual >= 2) {
      state = RestrictedSettings.open;
    }
    return switch (state) {
      RestrictedSettings.guarded => _Access.refuse,
      RestrictedSettings.acknowledged => _Access.unlock,
      RestrictedSettings.open => _wasLocked ? _Access.turnOn : _Access.plain,
    };
  }

  Future<void> _primary() async {
    switch (_stage) {
      case _Stage.consent:
        final value = _settings.copyWith(
          captureMode: _saveMode,
          tapSaveChoiceSeen: true,
          tapDisclosureAcceptedV3: true,
        );
        // The native reader refuses to look at the screen until this is on
        // disk. Android's switch is only opened by a later, explicit tap.
        await value.save();
        widget.onSettingsChanged(value);
        if (mounted) setState(() => _settings = value);
      case _Stage.access:
        if (_access == _Access.unlock) {
          await NativeBridge.openAppInfo();
        } else {
          if (_access == _Access.refuse) _refuseOpened = true;
          await NativeBridge.openTapServiceSettings();
        }
      case _Stage.media:
        await NativeBridge.openMediaAccess();
      case _Stage.battery:
        await NativeBridge.requestBatteryExempt();
      case _Stage.ready:
        if (mounted) Navigator.pop(context);
    }
  }

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final stage = _stage;
    final access = _access;
    final fill = _words.fill;

    final (title, body) = switch (stage) {
      _Stage.consent => (
        context.t('Why screen access is needed'),
        context.t(
          'Select subtitles over a video. See how screen access works before turning it on.',
        ),
      ),
      _Stage.access => switch (access) {
        _Access.plain => (
          setupCopy(context, SetupCopy.accessTitle),
          setupCopy(context, SetupCopy.accessBody, fill),
        ),
        _Access.refuse => (
          setupCopy(context, SetupCopy.refuseTitle),
          setupCopy(context, SetupCopy.refuseBody, fill),
        ),
        _Access.unlock => (
          setupCopy(context, SetupCopy.unlockTitle),
          setupCopy(context, SetupCopy.unlockBody, fill),
        ),
        _Access.turnOn => (
          setupCopy(context, SetupCopy.turnOnTitle),
          setupCopy(context, SetupCopy.accessBody, fill),
        ),
      },
      _Stage.media => (
        context.t('Allow playback control'),
        setupCopy(context, SetupCopy.mediaBody, fill),
      ),
      _Stage.battery => (
        context.t('Let it run in the background'),
        context.t(
          'Your phone puts apps to sleep in the background, and then the edge stops working. Allow Subtitle Notes to keep running.',
        ),
      ),
      _Stage.ready => (
        context.t('Translate in any player'),
        context.t(
          'On. Works in YouTube, VLC, browsers and most players; not in Netflix and other apps that block screenshots.',
        ),
      ),
    };

    final action = switch (stage) {
      _Stage.consent => context.t('I agree - continue'),
      _Stage.access =>
        access == _Access.unlock
            ? setupCopy(context, SetupCopy.openAppInfo)
            : setupCopy(context, SetupCopy.openAccessibility),
      _Stage.media => setupCopy(context, SetupCopy.openNotificationAccess),
      _Stage.battery => context.t('Let it run in the background'),
      _Stage.ready => context.t('Begin'),
    };

    final Widget picture = switch (stage) {
      _Stage.consent => const _Film(chapter: GestureChapter.hold),
      _Stage.access => SetupMockView(
        kind: switch (access) {
          _Access.refuse => SetupMock.refuse,
          _Access.unlock => SetupMock.unlock,
          _ => SetupMock.turnOn,
        },
        words: _words,
      ),
      _Stage.media => SetupMockView(
        kind: SetupMock.notification,
        words: _words,
      ),
      _Stage.battery => SetupMockView(kind: SetupMock.battery, words: _words),
      _Stage.ready => const _Film(chapter: GestureChapter.trace),
    };

    return Scaffold(
      backgroundColor: c.bg,
      body: SafeArea(
        child: Column(
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(
                AppSpace.xs,
                AppSpace.xs,
                AppSpace.gutter,
                0,
              ),
              child: Row(
                children: [
                  IconButton(
                    tooltip: context.t('Not now'),
                    onPressed: () => Navigator.pop(context),
                    icon: Icon(Icons.close_rounded, color: c.ink2),
                  ),
                  const SizedBox(width: AppSpace.xs),
                  Expanded(
                    child: _Progress(
                      done: _loading ? 0 : stage.index,
                      total: _steps,
                    ),
                  ),
                ],
              ),
            ),
            Expanded(
              child: _loading
                  ? Center(child: CircularProgressIndicator(color: c.green))
                  : AnimatedSwitcher(
                      duration: AppMotion.normal,
                      switchInCurve: AppMotion.enter,
                      switchOutCurve: AppMotion.leave,
                      transitionBuilder: (child, animation) => FadeTransition(
                        opacity: animation,
                        child: SlideTransition(
                          position: Tween(
                            begin: const Offset(0, .03),
                            end: Offset.zero,
                          ).animate(animation),
                          child: child,
                        ),
                      ),
                      child: SingleChildScrollView(
                        key: ValueKey('$stage/$access'),
                        padding: const EdgeInsets.fromLTRB(
                          AppSpace.gutter,
                          AppSpace.lg,
                          AppSpace.gutter,
                          AppSpace.xl,
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            if (stage != _Stage.ready)
                              Text(
                                setupCopy(context, SetupCopy.stepOf, {
                                  'n': stage.index + 1,
                                  'total': _steps,
                                }),
                                style: AppText.label(c.green),
                              ),
                            const SizedBox(height: AppSpace.sm),
                            Text(title, style: AppText.heading(c.ink)),
                            const SizedBox(height: AppSpace.md),
                            _Body(text: body),
                            if (stage == _Stage.access &&
                                access == _Access.refuse &&
                                _refuseMissed) ...[
                              const SizedBox(height: AppSpace.md),
                              _Note(
                                text: setupCopy(
                                  context,
                                  SetupCopy.refuseAgain,
                                  fill,
                                ),
                              ),
                            ],
                            const SizedBox(height: AppSpace.xl),
                            Center(
                              child: ConstrainedBox(
                                constraints: const BoxConstraints(
                                  maxWidth: 380,
                                  maxHeight: 190,
                                ),
                                child: picture,
                              ),
                            ),
                            if (stage == _Stage.consent) ..._consent(context),
                          ],
                        ),
                      ),
                    ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(
                AppSpace.gutter,
                AppSpace.sm,
                AppSpace.gutter,
                AppSpace.lg,
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  PushButton(
                    label: action,
                    icon: stage == _Stage.ready
                        ? Icons.check_rounded
                        : Icons.arrow_forward_rounded,
                    onPressed: _loading ? null : _primary,
                  ),
                  ..._secondary(context, stage, access),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  List<Widget> _secondary(BuildContext context, _Stage stage, _Access access) {
    final c = context.c;
    Widget link(String label, VoidCallback onPressed) => TextButton(
      onPressed: onPressed,
      child: Text(label, style: AppText.label(c.ink2)),
    );
    return switch (stage) {
      _Stage.consent => [
        link(context.t('Not now'), () => Navigator.pop(context)),
      ],
      _Stage.access when access == _Access.refuse => [
        link(context.t('Next'), () => setState(() => _manual = 1)),
      ],
      _Stage.access when access == _Access.unlock => [
        link(
          setupCopy(context, SetupCopy.unlockElsewhere),
          NativeBridge.openAppsList,
        ),
        if (_manual >= 1)
          link(context.t('Next'), () => setState(() => _manual = 2)),
      ],
      _Stage.battery => [
        link(
          context.t('Not now'),
          () => setState(() => _batterySkipped = true),
        ),
      ],
      _ => const [],
    };
  }

  List<Widget> _consent(BuildContext context) {
    final c = context.c;
    return [
      const SizedBox(height: AppSpace.xl),
      AppCard(
        padding: const EdgeInsets.all(AppSpace.lg),
        child: Column(
          children: [
            _Point(
              icon: Icons.visibility_outlined,
              text: context.t(
                'When you hold the left edge over a video, or the top edge by the camera in portrait, Subtitle Notes uses Accessibility access to read visible text or take a screenshot and recognise the words on your phone. It also checks which app is open, on the phone only, so the edge works only where it should.',
              ),
            ),
            _Point(
              icon: Icons.translate_rounded,
              text: context.t(
                'To translate, the words you select are sent from your phone to Google Translate and to the Subtitle Notes server. Careful mode also sends the surrounding subtitle line to the server for context. On the server, other translation providers may process this text. The screenshot itself stays on your phone.',
              ),
            ),
            _Point(
              icon: Icons.bookmark_outline_rounded,
              text: context.t(
                'If you save a selection, its text, subtitle context, translation and source app name are stored in your account. You can review before saving or save automatically.',
              ),
            ),
            _Point(
              icon: Icons.vertical_align_top_rounded,
              text: context.t(
                'In portrait, hold the middle of the top edge by the camera to translate text in any app. You can turn this off in Settings.',
              ),
            ),
            _Point(
              icon: Icons.touch_app_outlined,
              text: context.t(
                'To pause some players without their buttons showing, Subtitle Notes may tap the paused video once - the tap you would make yourself. It does not tap anything else.',
              ),
            ),
            _Point(
              icon: Icons.shield_outlined,
              text: context.t(
                'This screen access is not used for ads or analytics. You can decline and still use your library.',
              ),
              last: true,
            ),
          ],
        ),
      ),
      if (!_settings.tapSaveChoiceSeen) ...[
        const SizedBox(height: AppSpace.xxl),
        Text(context.t('Save selected subtitles'), style: AppText.label(c.ink)),
        const SizedBox(height: AppSpace.sm),
        SegmentedButton<CaptureMode>(
          segments: [
            ButtonSegment(
              value: CaptureMode.review,
              label: Text(context.t('Review')),
            ),
            ButtonSegment(
              value: CaptureMode.saveImmediately,
              label: Text(context.t('Save now')),
            ),
          ],
          selected: {_saveMode},
          onSelectionChanged: (value) =>
              setState(() => _saveMode = value.first),
        ),
      ],
    ];
  }
}

/// Step text, with "⋮" drawn as Android's own menu icon: the glyph is not in
/// every font, and the icon is what the person will actually be looking for.
class _Body extends StatelessWidget {
  const _Body({required this.text});

  final String text;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final style = AppText.bodySoft(c.ink2);
    final parts = text.split('⋮');
    return Text.rich(
      TextSpan(
        style: style,
        children: [
          for (var i = 0; i < parts.length; i++) ...[
            if (i > 0)
              WidgetSpan(
                alignment: PlaceholderAlignment.middle,
                child: Container(
                  margin: const EdgeInsets.symmetric(horizontal: 2),
                  padding: const EdgeInsets.all(1),
                  decoration: BoxDecoration(
                    color: c.surfaceAlt,
                    borderRadius: BorderRadius.circular(6),
                    border: Border.all(color: c.line),
                  ),
                  child: Icon(Icons.more_vert_rounded, size: 16, color: c.ink),
                ),
              ),
            TextSpan(text: parts[i]),
          ],
        ],
      ),
    );
  }
}

class _Film extends StatelessWidget {
  const _Film({required this.chapter});

  final GestureChapter chapter;

  @override
  Widget build(BuildContext context) => GestureFilm(chapter: chapter);
}

/// Four segments that fill as Android's switches really turn on.
class _Progress extends StatelessWidget {
  const _Progress({required this.done, required this.total});

  final int done, total;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Row(
      children: [
        for (var index = 0; index < total; index++) ...[
          Expanded(
            child: Container(
              height: 6,
              decoration: BoxDecoration(
                color: c.line,
                borderRadius: BorderRadius.circular(AppRadius.chip),
              ),
              alignment: Alignment.centerLeft,
              child: AnimatedFractionallySizedBox(
                duration: const Duration(milliseconds: 420),
                curve: Curves.easeOutQuart,
                widthFactor: index < done ? 1 : 0,
                child: Container(
                  decoration: BoxDecoration(
                    color: c.green,
                    borderRadius: BorderRadius.circular(AppRadius.chip),
                  ),
                ),
              ),
            ),
          ),
          if (index != total - 1) const SizedBox(width: AppSpace.xs),
        ],
      ],
    );
  }
}

class _Note extends StatelessWidget {
  const _Note({required this.text});

  final String text;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(AppSpace.md),
      decoration: BoxDecoration(
        color: c.amberWash,
        borderRadius: BorderRadius.circular(AppRadius.small),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(Icons.info_outline_rounded, size: 19, color: c.amber),
          const SizedBox(width: AppSpace.sm),
          Expanded(child: Text(text, style: AppText.bodySoft(c.ink))),
        ],
      ),
    );
  }
}

class _Point extends StatelessWidget {
  const _Point({required this.icon, required this.text, this.last = false});

  final IconData icon;
  final String text;
  final bool last;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Padding(
      padding: EdgeInsets.only(bottom: last ? 0 : AppSpace.lg),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, color: c.purple, size: 20),
          const SizedBox(width: AppSpace.md),
          Expanded(child: Text(text, style: AppText.bodySoft(c.ink2))),
        ],
      ),
    );
  }
}
