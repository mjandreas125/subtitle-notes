import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:url_launcher/url_launcher.dart';

import '../data.dart';
import '../design/components.dart';
import '../design/pro_celebration.dart';
import '../pro_store.dart';
import '../design/tokens.dart';
import 'plan.dart';
import 'pro_offers.dart';
import 'tour.dart';
import 'phone_tour.dart';
import '../i18n.dart';
import 'phone_setup.dart';
import 'scan_code.dart';

/// Profile, study totals and every preference in one scroll. Sign-out sits
/// alone at the very bottom, away from the switches it should never be
/// confused with.
class SettingsTab extends StatefulWidget {
  const SettingsTab({
    required this.session,
    required this.settings,
    required this.stats,
    required this.cards,
    required this.api,
    required this.profile,
    required this.onSettingsChanged,
    required this.onProfileChanged,
    required this.onEditNickname,
    required this.onSignOut,
    super.key,
  });

  final Session session;
  final AppSettings settings;
  final StudyStats stats;
  final List<StudyCard> cards;
  final SyncApi api;
  final Profile? profile;
  final ValueChanged<AppSettings> onSettingsChanged;
  final ValueChanged<Profile> onProfileChanged;
  final VoidCallback onEditNickname;
  final Future<void> Function() onSignOut;

  @override
  State<SettingsTab> createState() => _SettingsTabState();
}

class _SettingsTabState extends State<SettingsTab> with WidgetsBindingObserver {
  bool _widgetBusy = false;
  bool? _tapEnabled;
  bool _batteryOk = true;
  bool _mediaOk = true;
  int _devicesVersion = 0;
  bool _deleteBusy = false;
  bool _languageBusy = false;
  bool _keyBusy = false;
  bool _cardLanguagesOpen = false;
  bool _interfaceLanguagesOpen = false;
  Usage? _usage;

  // Buying Pro through Google Play.
  List<ProOffer> _offers = const [];
  /// The chosen base plan's id; the yearly one until the reader picks.
  String? _plan;
  bool _buying = false;
  bool _restoring = false;
  bool _pending = false;
  StreamSubscription<ProEvent>? _proEvents;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _loadUsage();
    _checkTapService();
    _startStore();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _proEvents?.cancel();
    _scroll.dispose();
    super.dispose();
  }

  /// Asks Google Play what Pro costs here, and quietly picks up a purchase
  /// that cleared while the app was closed. On a phone without Google Play,
  /// or before the subscription exists, there is nothing to sell and the
  /// section stays as it was.
  void _startStore() {
    if (!ProStore.supported) return;
    final store = ProStore.instance..attach(widget.api);
    _proEvents = store.events.listen(_onProEvent);
    store.offers().then((offers) {
      if (!mounted) return;
      setState(() {
        _offers = offers;
        if (offers.isNotEmpty) {
          _plan ??= offers
              .firstWhere((item) => item.yearly, orElse: () => offers.first)
              .basePlan;
        }
      });
    });
    final profile = widget.profile;
    if (profile != null && !profile.isPro) {
      store.restore(account: profile.playAccount, quiet: true);
    }
  }

  void _onProEvent(ProEvent event) {
    if (!mounted) return;
    switch (event) {
      case ProPending():
        setState(() {
          _buying = false;
          _pending = true;
        });
      case ProConfirming():
        setState(() => _buying = true);
      case ProConfirmed(:final profile, :final fresh):
        setState(() {
          _buying = false;
          _restoring = false;
          _pending = false;
        });
        widget.onProfileChanged(profile);
        _loadUsage();
        if (fresh) showProCelebration(context);
      case ProCanceled():
        setState(() => _buying = false);
      case ProFailed(:final message):
        setState(() {
          _buying = false;
          _restoring = false;
        });
        _toast(
          message ?? context.t('The purchase did not go through.'),
          error: true,
        );
    }
  }

  Future<void> _buyPro() async {
    if (_offers.isEmpty || _buying) return;
    final offer = _offers.firstWhere(
      (item) => item.basePlan == _plan,
      orElse: () => _offers.first,
    );
    setState(() => _buying = true);
    try {
      await ProStore.instance.buy(
        offer,
        account: widget.profile?.playAccount ?? '',
      );
    } catch (_) {
      if (!mounted) return;
      setState(() => _buying = false);
      _toast(context.t('The purchase did not go through.'), error: true);
    }
  }

  /// Google answers a restore only when it finds something, so silence after
  /// a few seconds is the answer "nothing here".
  Future<void> _restorePro() async {
    setState(() => _restoring = true);
    await ProStore.instance.restore(account: widget.profile?.playAccount ?? '');
    await Future<void>.delayed(const Duration(seconds: 5));
    if (!mounted || !_restoring) return;
    setState(() => _restoring = false);
    _toast(context.t('No subscription was found on this Google account.'));
  }

  /// The switch lives in the phone's settings, so coming back from there is
  /// the moment to look again.
  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) _checkTapService();
  }

  Future<void> _checkTapService() async {
    final enabled = await NativeBridge.tapServiceEnabled();
    final battery = await NativeBridge.batteryExempt();
    final media = await NativeBridge.mediaAccess();
    if (mounted) {
      setState(() {
        _tapEnabled = enabled;
        _batteryOk = battery;
        _mediaOk = media;
      });
    }
  }

  Future<void> _enableTapService() async {
    await Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => PhoneSetupPage(
          settings: widget.settings,
          onSettingsChanged: widget.onSettingsChanged,
        ),
      ),
    );
    if (mounted) _checkTapService();
  }

  /// Quiet on failure. A phone out of signal should show the plan it last
  /// knew about, not an error where a number belongs.
  Future<void> _loadUsage() async {
    try {
      final value = await widget.api.usage();
      if (mounted) setState(() => _usage = value);
    } on Object {
      // Nothing to say. The section falls back to the profile.
    }
  }

  Future<void> _askForKey() async {
    final chosen = await askForKey(
      context,
      provider: widget.profile?.ownKeyProvider ?? 'openai',
    );
    if (chosen == null || !mounted) return;
    setState(() => _keyBusy = true);
    try {
      widget.onProfileChanged(
        await widget.api.setAiKey(provider: chosen.provider, key: chosen.key),
      );
      await _loadUsage();
      if (mounted) _toast(context.t('The key is in place.'));
    } on ApiException catch (error) {
      _toast(error.message, error: true);
    } finally {
      if (mounted) setState(() => _keyBusy = false);
    }
  }

  Future<void> _removeKey() async {
    setState(() => _keyBusy = true);
    try {
      widget.onProfileChanged(await widget.api.clearAiKey());
      await _loadUsage();
      if (mounted) _toast(context.t('The key is gone.'));
    } on ApiException catch (error) {
      _toast(error.message, error: true);
    } finally {
      if (mounted) setState(() => _keyBusy = false);
    }
  }

  void _apply(AppSettings value) => widget.onSettingsChanged(value);

  Future<void> _setShareFeed(bool value) async {
    if (value && widget.profile?.shareFeed != true) {
      final accepted = await _acceptCommunityRules();
      if (!accepted || !mounted) return;
      try {
        widget.onProfileChanged(
          await widget.api.updateProfile(shareFeed: true, acceptUgcTerms: true),
        );
      } on ApiException catch (error) {
        _toast(error.message, error: true);
      }
      return;
    }
    try {
      widget.onProfileChanged(await widget.api.updateProfile(shareFeed: value));
    } on ApiException catch (error) {
      _toast(error.message, error: true);
    }
  }

  Future<bool> _acceptCommunityRules() async =>
      await showDialog<bool>(
        context: context,
        builder: (context) => const _CommunityRulesDialog(),
      ) ??
      false;

  Future<void> _setLanguage(String code) async {
    if (code == (widget.profile?.language ?? 'ru')) return;
    setState(() => _languageBusy = true);
    // Read before the request: the failure message is needed after it, and by
    // then this screen may already be gone.
    final offline = context.t('No connection - the language was not changed.');
    final done = context.tf(r'New words will be explained in $language.', {
      r'$language': cardLanguages[code] ?? code,
    });
    try {
      widget.onProfileChanged(await widget.api.updateProfile(language: code));
      _toast(done);
    } on ApiException catch (error) {
      _toast(error.message, error: true);
    } catch (_) {
      _toast(offline, error: true);
    } finally {
      if (mounted) setState(() => _languageBusy = false);
    }
  }

  Future<void> _pinWidget() async {
    setState(() => _widgetBusy = true);
    try {
      final pinned = await NativeBridge.pinWidget();
      _toast(
        pinned
            ? 'Confirm the placement on your home screen.'
            : 'Your launcher cannot add it directly. Long-press the home '
                  'screen, choose Widgets, then Subtitle Notes.',
        error: !pinned,
      );
    } on PlatformException catch (error) {
      _toast(error.message ?? 'Could not add the widget.', error: true);
    } finally {
      if (mounted) setState(() => _widgetBusy = false);
    }
  }

  void _toast(String message, {bool error = false}) {
    if (!mounted) return;
    final c = context.c;
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(
        SnackBar(
          backgroundColor: error ? c.red : c.green,
          content: Text(
            context.t(message),
            style: font(
              size: 15,
              weight: 700,
              color: error ? c.onRed : c.onGreen,
              height: 1.3,
            ),
          ),
        ),
      );
  }

  static const _browserStore =
      'https://chromewebstore.google.com/detail/subtitle-notes/lkajlfbpeinegffgmmmiemknkhbklmca';
  static const _windowsDownload =
      'https://github.com/mjandreas125/subtitle-notes/releases/latest/download/SubtitleNotesSetup-1.9.2.exe';

  Future<void> _openLink(String address) async {
    final opened = await launchUrl(
      Uri.parse(address),
      mode: LaunchMode.externalApplication,
    );
    if (!opened && mounted) _toast('Could not open the link.', error: true);
  }

  Future<void> _copyLink(String address) async {
    await Clipboard.setData(ClipboardData(text: address));
    if (mounted) _toast('Link copied.');
  }

  Widget _downloadRow({
    required BuildContext context,
    required IconData icon,
    required String title,
    required String subtitle,
    required String address,
  }) {
    final c = context.c;
    return Container(
      padding: const EdgeInsets.all(AppSpace.md),
      decoration: BoxDecoration(
        color: c.surfaceAlt,
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: Border.all(color: c.line),
      ),
      child: Row(
        children: [
          IconTile(icon: icon, color: c.onBlue, background: c.blue, size: 40),
          const SizedBox(width: AppSpace.md),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  context.t(title),
                  style: font(size: 14.5, weight: 800, color: c.ink),
                ),
                const SizedBox(height: 2),
                Text(
                  context.t(subtitle),
                  style: font(
                    size: 12.5,
                    weight: 600,
                    color: c.ink3,
                    height: 1.3,
                  ),
                ),
              ],
            ),
          ),
          IconButton(
            tooltip: context.t('Copy link'),
            onPressed: () => _copyLink(address),
            icon: Icon(Icons.content_copy_rounded, size: 20, color: c.ink2),
          ),
          IconButton(
            tooltip: context.t('Open link'),
            onPressed: () => _openLink(address),
            icon: Icon(Icons.open_in_new_rounded, size: 20, color: c.blue),
          ),
        ],
      ),
    );
  }

  Future<void> _confirmSignOut() async {
    final confirmed = await confirmDestructive(
      context,
      icon: Icons.logout_rounded,
      title: context.t('Sign out on this phone?'),
      message: context.t(
        'Your words stay in the cloud. Signing back in restores them.',
      ),
      confirmLabel: context.t('Sign out'),
      cancelLabel: context.t('Stay signed in'),
    );
    if (confirmed) await widget.onSignOut();
  }

  /// Signing out and deleting the account sit next to each other, so the
  /// difference has to be unmistakable: one keeps the words in the cloud, the
  /// other burns them. Hence the count in the question and a confirm label
  /// that says what happens rather than "OK".
  Future<void> _confirmDeleteAccount() async {
    final saved = widget.cards.length;
    final confirmed = await confirmDestructive(
      context,
      icon: Icons.delete_forever_rounded,
      title: context.t('Delete your account?'),
      message: saved == 0
          ? 'Your account, and anything saved under it, is erased from the '
                'server for good. This cannot be undone.'
          : 'All $saved saved ${saved == 1 ? 'word' : 'words'}, your likes and '
                'your friends are erased from the server for good. This cannot '
                'be undone.',
      confirmLabel: context.t('Delete for good'),
      cancelLabel: context.t('Keep my account'),
    );
    if (!confirmed) return;
    setState(() => _deleteBusy = true);
    try {
      await widget.api.deleteAccount();
    } on ApiException catch (error) {
      if (mounted) setState(() => _deleteBusy = false);
      _toast(error.message, error: true);
      return;
    } catch (_) {
      if (mounted) setState(() => _deleteBusy = false);
      _toast('No connection. The account was not deleted.', error: true);
      return;
    }
    // The account is gone, so the session it belonged to is meaningless.
    await widget.onSignOut();
  }

  /// What this account is allowed, and the one lever a reader has over it.
  /// Deliberately near the top: somebody who wonders why a word came back
  /// thinner than usual should find the answer before the wallpaper switch.
  Widget _proSection(BuildContext context) {
    final c = context.c;
    final profile = widget.profile;
    final usage = _usage;
    final provider = profile?.ownKeyProvider;
    final onOwnKey = provider != null && provider.isNotEmpty;
    final pro = profile?.isPro ?? usage?.plan == 'pro';
    final perDay = usage?.perDay ?? profile?.smartPerDay ?? 10;
    final spent = usage?.smart ?? 0;

    return _Section(
      title: 'Subtitle Notes Director’s Cut',
      icon: Icons.auto_awesome_rounded,
      color: pro ? c.amber : c.green,
      children: [
        Row(
          children: [
            Pill(
              label: pro ? 'Director’s Cut' : context.t('Free'),
              icon: pro ? Icons.movie_filter_rounded : Icons.eco_outlined,
              color: pro ? c.onAmber : c.ink2,
              background: pro ? c.amber : null,
              dense: true,
            ),
            if (pro && profile?.planUntil != null) ...[
              const SizedBox(width: AppSpace.sm),
              Expanded(
                child: Text(
                  '${context.t('Works until')}: ${_day(profile!.planUntil!)}',
                  style: font(size: 13, weight: 700, color: c.ink2),
                ),
              ),
            ],
          ],
        ),
        const SizedBox(height: AppSpace.md),
        Text(
          pro
              ? context.t(
                  'No daily limit. Every word gets the careful reading, however many you save in a day.',
                )
              : onOwnKey
              ? context.t(
                  'You are reading on your own key, so nothing here is counted.',
                )
              : context.t(
                  'Ten readings a day are free. Words still save after that - the meaning comes from the dictionary instead of a reading of the whole line.',
                ),
          style: font(size: 14, weight: 600, color: c.ink2, height: 1.5),
        ),
        if (!pro && !onOwnKey && usage != null) ...[
          const SizedBox(height: AppSpace.md),
          ProgressTrack(
            value: perDay == 0 ? 0 : spent / perDay,
            color: spent >= perDay ? c.amber : c.green,
            height: 10,
          ),
          const SizedBox(height: AppSpace.sm),
          Text(
            '${context.t('Read today')}: $spent / $perDay',
            style: font(size: 13, weight: 700, color: c.ink3),
          ),
        ],
        if (!pro && _offers.isNotEmpty) ...[
          const SizedBox(height: AppSpace.lg),
          ProOffers(
            offers: _offers,
            plan: _plan ?? '',
            onPlan: (plan) => setState(() => _plan = plan),
            buying: _buying,
            restoring: _restoring,
            onBuy: _buyPro,
            onRestore: _restorePro,
          ),
        ],
        if (!pro && _pending) ...[
          const SizedBox(height: AppSpace.md),
          Text(
            context.t(
              'The payment is being processed. Director’s Cut turns on as soon as Google confirms it.',
            ),
            style: font(size: 13, weight: 700, color: c.amber, height: 1.45),
          ),
        ],
        if (pro && widget.profile?.paysThroughPlay == true) ...[
          const SizedBox(height: AppSpace.md),
          PushButton(
            label: context.t('Manage subscription'),
            icon: Icons.open_in_new_rounded,
            tone: PushTone.ghost,
            onPressed: () => launchUrl(
              Uri.parse(proManageUrl),
              mode: LaunchMode.externalApplication,
            ),
          ),
        ],
        const SizedBox(height: AppSpace.lg),
        Text(
          context.t('Your own key'),
          style: font(size: 14, weight: 800, color: c.ink),
        ),
        const SizedBox(height: 4),
        Text(
          onOwnKey
              ? '${providerName(provider)} · ${profile?.ownKeyHint ?? ''}'
              : context.t(
                  'A key of your own lifts the ceiling. It is sealed on the server the moment it arrives and is never shown again - not here, not anywhere.',
                ),
          style: font(size: 13, weight: 600, color: c.ink2, height: 1.5),
        ),
        const SizedBox(height: AppSpace.md),
        PushButton(
          label: onOwnKey
              ? context.t('Replace the key')
              : context.t('Use my own key'),
          icon: Icons.key_rounded,
          tone: PushTone.neutral,
          loading: _keyBusy,
          onPressed: _askForKey,
        ),
        if (onOwnKey) ...[
          const SizedBox(height: AppSpace.sm),
          PushButton(
            label: context.t('Remove the key'),
            icon: Icons.link_off_rounded,
            tone: PushTone.ghost,
            loading: _keyBusy,
            onPressed: _removeKey,
          ),
        ],
      ],
    );
  }

  static String _day(DateTime value) =>
      '${value.day.toString().padLeft(2, '0')}.'
      '${value.month.toString().padLeft(2, '0')}.${value.year}';

  /// Everything about the edge reader, in the order a person meets it: is
  /// it on, what the hold does, how the answer reads, what is kept.
  List<Widget> _playerPage(BuildContext context) {
    final c = context.c;
    final settings = widget.settings;
    final android = Theme.of(context).platform == TargetPlatform.android;
    final on = _tapEnabled == true && settings.tapDisclosureAcceptedV3;
    final note = font(size: 13.5, weight: 600, color: c.ink2, height: 1.3);
    final label = font(size: 14, weight: 800, color: c.ink);
    return [
      if (android)
        _Section(
          title: context.t('Translate in any player'),
          icon: Icons.touch_app_rounded,
          color: c.purple,
          description: context.t(
            'While a video plays in landscape, hold the left edge of the screen: the frame stops. Run another finger over the subtitle to see its translation. Let go and the video carries on.',
          ),
          children: [
            if (on)
              Row(
                children: [
                  Icon(Icons.check_circle_rounded, size: 20, color: c.green),
                  const SizedBox(width: AppSpace.sm),
                  Expanded(
                    child: Text(
                      context.t(
                        'On. Works in YouTube, VLC, browsers and most players; not in Netflix and other apps that block screenshots.',
                      ),
                      style: note.copyWith(fontWeight: FontWeight.w700),
                    ),
                  ),
                ],
              ),
            if (on && !_mediaOk) ...[
              const SizedBox(height: AppSpace.lg),
              Text(
                context.t(
                  'Silent pause and rewind need notification access. Subtitle Notes does not read or store your notifications.',
                ),
                style: note.copyWith(color: c.red, fontWeight: FontWeight.w700),
              ),
              const SizedBox(height: AppSpace.sm),
              PushButton(
                label: context.t('Allow playback control'),
                icon: Icons.play_circle_outline_rounded,
                tone: PushTone.blue,
                onPressed: _enableTapService,
              ),
            ],
            if (on && !_batteryOk) ...[
              const SizedBox(height: AppSpace.lg),
              Text(
                context.t(
                  'Your phone puts apps to sleep in the background, and then the edge stops working. Allow Subtitle Notes to keep running.',
                ),
                style: note.copyWith(color: c.red, fontWeight: FontWeight.w700),
              ),
              const SizedBox(height: AppSpace.sm),
              PushButton(
                label: context.t('Let it run in the background'),
                icon: Icons.battery_charging_full_rounded,
                tone: PushTone.amber,
                onPressed: _enableTapService,
              ),
            ],
            const SizedBox(height: AppSpace.md),
            if (on)
              PushButton(
                label: context.t('Turn off'),
                icon: Icons.settings_rounded,
                tone: PushTone.neutral,
                onPressed: NativeBridge.openTapServiceSettings,
              )
            else
              PushButton(
                label: context.t('Turn on'),
                icon: Icons.touch_app_rounded,
                tone: PushTone.green,
                onPressed: _enableTapService,
              ),
          ],
        ),

      if (android)
        _Section(
          title: context.t('Gesture'),
          icon: Icons.pan_tool_alt_rounded,
          color: c.blue,
          children: [
            Text(context.t('When you hold the edge'), style: label),
            const SizedBox(height: AppSpace.sm),
            _Choice<TapHoldAction>(
              value: settings.tapHoldAction,
              onChanged: (value) =>
                  _apply(settings.copyWith(tapHoldAction: value)),
              options: const [
                (TapHoldAction.pick, 'Pick words', Icons.gesture_rounded),
                (TapHoldAction.line, 'Whole line', Icons.subject_rounded),
              ],
            ),
            const SizedBox(height: AppSpace.sm),
            Text(
              context.t(
                settings.tapHoldAction == TapHoldAction.line
                    ? 'The whole subtitle line is translated as soon as the picture stops. You can still pick words with a second finger.'
                    : 'Run another finger over the words you want.',
              ),
              style: note,
            ),
            const SizedBox(height: AppSpace.xl),
            _Toggle(
              title: context.t('Top of the screen, in any app'),
              subtitle: context.t(
                'Hold the middle of the top edge, by the camera, and pick words in any app held upright. TikTok and YouTube pause by themselves; elsewhere, pause first.',
              ),
              value: settings.tapTopZone,
              onChanged: (value) =>
                  _apply(settings.copyWith(tapTopZone: value)),
            ),
            const SizedBox(height: AppSpace.xl),
            Text(context.t('Width of the edge'), style: label),
            const SizedBox(height: AppSpace.sm),
            _Choice<TapZone>(
              value: settings.tapZone,
              onChanged: (value) => _apply(settings.copyWith(tapZone: value)),
              options: const [
                (TapZone.narrow, 'Narrow', null),
                (TapZone.normal, 'Normal', null),
                (TapZone.wide, 'Wide', null),
              ],
            ),
            const SizedBox(height: AppSpace.xl),
            Text(context.t('Double tap on the edge rewinds by'), style: label),
            const SizedBox(height: AppSpace.sm),
            _Choice<int>(
              value: settings.rewindSeconds,
              onChanged: (value) =>
                  _apply(settings.copyWith(rewindSeconds: value)),
              options: const [
                (1, '1 s', null),
                (2, '2 s', null),
                (3, '3 s', null),
                (5, '5 s', null),
                (10, '10 s', null),
              ],
            ),
          ],
        ),

      if (android)
        _Section(
          title: context.t('Translation'),
          icon: Icons.translate_rounded,
          color: c.green,
          children: [
            Text(context.t('Translation mode'), style: label),
            const SizedBox(height: AppSpace.sm),
            _Choice<TapTranslationMode>(
              value: settings.tapTranslationMode,
              onChanged: (value) =>
                  _apply(settings.copyWith(tapTranslationMode: value)),
              options: const [
                (
                  TapTranslationMode.careful,
                  'Careful',
                  Icons.auto_awesome_rounded,
                ),
                (TapTranslationMode.fast, 'Fast', Icons.bolt_rounded),
              ],
            ),
            const SizedBox(height: AppSpace.sm),
            Text(
              context.t(
                settings.tapTranslationMode == TapTranslationMode.careful
                    ? 'Careful waits for the whole subtitle and then shows one context-aware translation.'
                    : 'Fast shows one immediate translation of the selected words.',
              ),
              style: note,
            ),
            const SizedBox(height: AppSpace.xl),
            Text(context.t('Translation appearance'), style: label),
            const SizedBox(height: AppSpace.sm),
            _Choice<TapTranslationLayout>(
              value: settings.tapTranslationLayout,
              onChanged: (value) =>
                  _apply(settings.copyWith(tapTranslationLayout: value)),
              options: const [
                (TapTranslationLayout.card, 'Card', Icons.style_rounded),
                (
                  TapTranslationLayout.minimal,
                  'Minimal',
                  Icons.short_text_rounded,
                ),
              ],
            ),
            const SizedBox(height: AppSpace.sm),
            Text(
              context.t(
                settings.tapTranslationLayout == TapTranslationLayout.minimal
                    ? 'Only the translation is shown.'
                    : 'Shows the selected text, translation and saving action.',
              ),
              style: note,
            ),
            const SizedBox(height: AppSpace.xl),
            Text(context.t('Subtitle size'), style: label),
            const SizedBox(height: AppSpace.sm),
            Text(
              context.t(
                'Caption size is player-specific. In YouTube: Profile > Settings > Captions > Caption size and style. Other players may use Android caption settings; websites set their own.',
              ),
              style: note,
            ),
            const SizedBox(height: AppSpace.sm),
            PushButton(
              label: context.t('Subtitle size'),
              icon: Icons.closed_caption_rounded,
              tone: PushTone.neutral,
              onPressed: NativeBridge.openCaptionSettings,
            ),
          ],
        ),

      _Section(
        title: context.t('Save selected subtitles'),
        icon: Icons.bolt_rounded,
        color: c.amber,
        description: settings.captureMode == CaptureMode.review
            ? context.t(
                'A preview opens first so you can edit the phrase and its source.',
              )
            : context.t(
                'Saved and translated instantly, without an extra tap.',
              ),
        children: [
          _Choice<CaptureMode>(
            value: settings.captureMode,
            onChanged: (value) => _apply(settings.copyWith(captureMode: value)),
            options: const [
              (CaptureMode.review, 'Review', Icons.edit_note_rounded),
              (CaptureMode.saveImmediately, 'Save now', Icons.bolt_rounded),
            ],
          ),
        ],
      ),
    ];
  }

  /// The language words are explained in, and the language of the app itself.
  List<Widget> _languagesPage(BuildContext context) {
    final c = context.c;
    final settings = widget.settings;
    return [
      _Section(
        title: context.t('Language of the cards'),
        icon: Icons.translate_rounded,
        color: c.blue,
        description: context.t(
          'New words are explained in this language. Ones already saved keep the language they were written in.',
        ),
        children: [
          _LanguageDisclosure(
            label: cardLanguages[widget.profile?.language ?? 'ru'] ?? 'Russian',
            expanded: _cardLanguagesOpen,
            onToggle: () =>
                setState(() => _cardLanguagesOpen = !_cardLanguagesOpen),
            child: _LanguagePicker(
              value: widget.profile?.language ?? 'ru',
              busy: _languageBusy,
              onChanged: (code) {
                setState(() => _cardLanguagesOpen = false);
                _setLanguage(code);
              },
            ),
          ),
        ],
      ),

      _Section(
        title: context.t('Interface language'),
        icon: Icons.language_rounded,
        color: c.green,
        description: context.t(
          'Follow your phone, or choose the language Subtitle Notes uses.',
        ),
        children: [
          _LanguageDisclosure(
            label: settings.interfaceLanguage == 'auto'
                ? context.t(interfaceLanguages['auto']!)
                : interfaceLanguages[settings.interfaceLanguage] ??
                      settings.interfaceLanguage,
            expanded: _interfaceLanguagesOpen,
            onToggle: () => setState(
              () => _interfaceLanguagesOpen = !_interfaceLanguagesOpen,
            ),
            child: _InterfaceLanguagePicker(
              value: settings.interfaceLanguage,
              onChanged: (value) {
                setState(() => _interfaceLanguagesOpen = false);
                _apply(settings.copyWith(interfaceLanguage: value));
              },
            ),
          ),
        ],
      ),
    ];
  }

  /// How the app and the library look.
  List<Widget> _appearancePage(BuildContext context) {
    final c = context.c;
    final settings = widget.settings;
    return [
      _Section(
        title: context.t('Interface'),
        icon: Icons.tune_rounded,
        color: c.green,
        description:
            'Keep only the words, or open up practice and friends too.',
        children: [
          _Toggle(
            title: context.t('Simple interface'),
            subtitle: context.t(
              'Just your words and a search box. Hides practice, friends and the achievement panel.',
            ),
            value: settings.simpleMode,
            onChanged: (value) => _apply(settings.copyWith(simpleMode: value)),
          ),
        ],
      ),

      _Section(
        title: context.t('Appearance'),
        icon: Icons.palette_rounded,
        color: c.purple,
        children: [
          _Choice<ThemeMode>(
            value: settings.themeMode,
            onChanged: (value) => _apply(settings.copyWith(themeMode: value)),
            options: const [
              (ThemeMode.system, 'Auto', Icons.brightness_auto_rounded),
              (ThemeMode.light, 'Light', Icons.light_mode_rounded),
              (ThemeMode.dark, 'Dark', Icons.dark_mode_rounded),
            ],
          ),
        ],
      ),

      _Section(
        title: context.t('Library'),
        icon: Icons.style_rounded,
        color: c.blue,
        children: [
          _Choice<LibraryLayout>(
            value: settings.libraryLayout,
            onChanged: (value) =>
                _apply(settings.copyWith(libraryLayout: value)),
            options: const [
              (LibraryLayout.list, 'List', Icons.view_agenda_rounded),
              (LibraryLayout.grid, 'Cards', Icons.grid_view_rounded),
            ],
          ),
          const SizedBox(height: AppSpace.lg),
          _Toggle(
            title: context.t('Show the original line'),
            subtitle: context.t('Keeps the scene around each meaning.'),
            value: settings.showOriginal,
            onChanged: (value) =>
                _apply(settings.copyWith(showOriginal: value)),
          ),
          const SizedBox(height: AppSpace.md),
          _Toggle(
            title: context.t('Compact cards'),
            subtitle: context.t('Fit more words on one screen.'),
            value: settings.compactCards,
            onChanged: (value) =>
                _apply(settings.copyWith(compactCards: value)),
          ),
          const SizedBox(height: AppSpace.md),
          _Toggle(
            title: context.t('Ask before deleting'),
            subtitle: context.t(
              'When off, swiping a card left deletes it straight away.',
            ),
            value: settings.confirmDelete,
            onChanged: (value) =>
                _apply(settings.copyWith(confirmDelete: value)),
          ),
        ],
      ),
    ];
  }

  /// The plan, friends, the other devices, and leaving.
  List<Widget> _accountPage(BuildContext context) {
    final c = context.c;
    return [
      _proSection(context),

      if (widget.profile?.socialAvailable == true)
        _Section(
          title: context.t('Friends'),
          icon: Icons.people_alt_rounded,
          color: c.purple,
          description: widget.profile?.nickname == null
              ? 'Pick a nickname so friends can find you.'
              : 'Friends find you as @${widget.profile!.nickname}.',
          children: [
            PushButton(
              label: widget.profile?.nickname == null
                  ? 'Pick a nickname'
                  : 'Change nickname',
              icon: Icons.alternate_email_rounded,
              tone: PushTone.neutral,
              onPressed: widget.onEditNickname,
            ),
            const SizedBox(height: AppSpace.lg),
            _Toggle(
              title: context.t('Show my words to friends'),
              subtitle: context.t(
                'Off keeps your library private; you can still see theirs.',
              ),
              value: widget.profile?.shareFeed ?? false,
              onChanged: _setShareFeed,
            ),
          ],
        )
      else if (widget.profile?.childMode == true)
        _Section(
          title: 'Private learning mode',
          icon: Icons.shield_outlined,
          color: c.blue,
          description:
              'Your words, practice and progress stay private. Friends and shared words unlock automatically when you are old enough.',
          children: [
            Text(
              widget.profile?.socialUnlockAt == null
                  ? ''
                  : 'Social features unlock on ${_day(widget.profile!.socialUnlockAt!)}.',
              style: AppText.bodySoft(c.ink2),
            ),
          ],
        ),

      _Section(
        title: context.t('Connected devices'),
        icon: Icons.devices_rounded,
        color: c.blue,
        description: context.t(
          'The computer and the browser can sign in with the same Google account themselves. Approving a code here is the other way in: scan or type the eight characters they show.',
        ),
        children: [
          PushButton(
            label: context.t('Connect a device'),
            icon: Icons.add_link_rounded,
            tone: PushTone.neutral,
            onPressed: () async {
              await Navigator.push(
                context,
                MaterialPageRoute(
                  builder: (_) => PairDevicePage(api: widget.api),
                ),
              );
              if (mounted) setState(() => _devicesVersion++);
            },
          ),
          const SizedBox(height: AppSpace.lg),
          _DeviceListView(key: ValueKey(_devicesVersion), api: widget.api),
        ],
      ),

      _Section(
        title: 'Use Subtitle Notes elsewhere',
        icon: Icons.devices_other_rounded,
        color: c.blue,
        description:
            'Open the installer now, or copy a link to send to yourself and finish on another device.',
        children: [
          _downloadRow(
            context: context,
            icon: Icons.language_rounded,
            title: 'In the browser',
            subtitle: 'Chrome extension for selecting subtitles and web text.',
            address: _browserStore,
          ),
          const SizedBox(height: AppSpace.md),
          _downloadRow(
            context: context,
            icon: Icons.desktop_windows_rounded,
            title: 'On a computer',
            subtitle:
                'Windows companion for VLC and selected text in desktop apps.',
            address: _windowsDownload,
          ),
        ],
      ),

      const SizedBox(height: AppSpace.sm),
      PushButton(
        label: context.t('Sign out on this phone'),
        icon: Icons.logout_rounded,
        tone: PushTone.ghost,
        onPressed: _confirmSignOut,
      ),
      const SizedBox(height: AppSpace.sm),
      PushButton(
        label: context.t('Delete account'),
        icon: Icons.delete_forever_rounded,
        tone: PushTone.red,
        loading: _deleteBusy,
        onPressed: _confirmDeleteAccount,
      ),
      const SizedBox(height: AppSpace.sm),
      Text(
        context.t(
          'Deleting erases your words from the server. Signing out leaves them there.',
        ),
        style: font(size: 13, weight: 600, color: c.ink2, height: 1.4),
      ),
    ];
  }

  /// Progress, the tour again, and the home-screen widget.
  List<Widget> _morePage(BuildContext context) {
    final c = context.c;
    final stats = widget.stats;
    return [
      _Section(
        title: context.t('Achievements'),
        icon: Icons.emoji_events_rounded,
        color: c.amber,
        description: context.t(
          'Nothing here expires. Every level is a running total of what you have already saved.',
        ),
        children: [
          for (var index = 0; index < stats.achievements.length; index++) ...[
            if (index > 0)
              Padding(
                padding: const EdgeInsets.symmetric(vertical: AppSpace.lg),
                child: Divider(color: c.line, height: 1.5, thickness: 1.5),
              ),
            AchievementRow(achievement: stats.achievements[index]),
          ],
        ],
      ),

      _Section(
        title: context.t('How it works'),
        icon: Icons.auto_stories_rounded,
        color: c.amber,
        description: context.t(
          'The four screens shown the first time, in case you went past them.',
        ),
        children: [
          PushButton(
            label: context.t('Show again'),
            icon: Icons.play_arrow_rounded,
            tone: PushTone.neutral,
            onPressed: () => Navigator.push(
              context,
              MaterialPageRoute(
                builder: (_) =>
                    Theme.of(context).platform == TargetPlatform.android
                    ? PhoneTourPage(onDone: () => Navigator.pop(context))
                    : TourPage(onDone: () => Navigator.pop(context)),
              ),
            ),
          ),
        ],
      ),

      _Section(
        title: context.t('Home-screen widget'),
        icon: Icons.widgets_rounded,
        color: c.green,
        description:
            'A card on your home screen that rotates through your saved words. Tap it to open the full explanation.',
        children: [
          PushButton(
            label: context.t('Add to home screen'),
            icon: Icons.add_to_home_screen_rounded,
            tone: PushTone.neutral,
            loading: _widgetBusy,
            onPressed: _pinWidget,
          ),
        ],
      ),
    ];
  }

  /// The first screen: who you are, how far you have come, and five doors.
  /// Each door names what is behind it and what it is set to now, so most
  /// visits end here without opening anything.
  List<Widget> _home(BuildContext context) {
    final c = context.c;
    final settings = widget.settings;
    final stats = widget.stats;
    final level = stats.level;
    final email = widget.session.email;
    final initial = email.isEmpty ? '?' : email.characters.first.toUpperCase();
    final android = Theme.of(context).platform == TargetPlatform.android;
    final tapOn = _tapEnabled == true && settings.tapDisclosureAcceptedV3;
    final pro = widget.profile?.isPro ?? _usage?.plan == 'pro';
    final themeLabel = switch (settings.themeMode) {
      ThemeMode.light => 'Light',
      ThemeMode.dark => 'Dark',
      ThemeMode.system => 'Auto',
    };
    return [
      AppCard(
        raised: true,
        padding: const EdgeInsets.all(AppSpace.lg),
        child: Row(
          children: [
            Container(
              height: 54,
              width: 54,
              decoration: BoxDecoration(
                color: c.greenWash,
                borderRadius: BorderRadius.circular(AppRadius.button),
                border: Border.all(
                  color: c.green.withValues(alpha: .35),
                  width: 1.5,
                ),
              ),
              alignment: Alignment.center,
              child: Text(
                initial,
                style: font(size: 24, weight: 900, color: c.green, height: 1),
              ),
            ),
            const SizedBox(width: AppSpace.lg),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    widget.profile?.nickname ??
                        (email.isEmpty ? 'Signed in' : email.split('@').first),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: AppText.word(c.ink),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    widget.profile?.nickname == null
                        ? email
                        : '${widget.profile!.friendCount} friends · '
                              '${widget.profile!.followerCount} added you',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: AppText.caption(c.ink3),
                  ),
                  const SizedBox(height: AppSpace.sm),
                  // The level, and how far into it. One line, no
                  // announcement, nothing that asks to be kept up:
                  // it is here when somebody looks and silent when
                  // they do not.
                  Row(
                    children: [
                      Text(
                        '${context.t('Level')} ${level.number}',
                        style: font(size: 12.5, weight: 800, color: c.green),
                      ),
                      const Spacer(),
                      Text(
                        '${level.into} / ${level.span}',
                        style: font(size: 12, weight: 700, color: c.ink3),
                      ),
                    ],
                  ),
                  const SizedBox(height: 5),
                  ProgressTrack(value: level.progress, height: 6),
                ],
              ),
            ),
            Squish(
              onTap: widget.onEditNickname,
              semanticLabel: context.t('Change your nickname'),
              child: SizedBox(
                height: 44,
                width: 44,
                child: Icon(Icons.edit_rounded, size: 19, color: c.ink3),
              ),
            ),
          ],
        ),
      ),
      const SizedBox(height: AppSpace.md),
      Row(
        children: [
          Expanded(
            child: _Metric(
              value: '${stats.total}',
              label: context.t('in library'),
              color: c.green,
            ),
          ),
          const SizedBox(width: AppSpace.md),
          Expanded(
            child: _Metric(
              value: '${stats.learned}',
              label: context.t('learned'),
              color: c.amber,
            ),
          ),
          const SizedBox(width: AppSpace.md),
          Expanded(
            child: _Metric(
              value: '${stats.sources}',
              label: context.t('sources'),
              color: c.purple,
            ),
          ),
        ],
      ),
      const SizedBox(height: AppSpace.xl),
      AppCard(
        padding: EdgeInsets.zero,
        child: Column(
          children: [
            if (android) ...[
              _MenuRow(
                icon: Icons.touch_app_rounded,
                color: c.purple,
                title: context.t('Translate in any player'),
                summary: tapOn
                    ? [
                        context.t('On'),
                        context.t(
                          settings.tapTranslationMode ==
                                  TapTranslationMode.careful
                              ? 'Careful'
                              : 'Fast',
                        ),
                        context.t(
                          settings.tapHoldAction == TapHoldAction.line
                              ? 'Whole line'
                              : 'Pick words',
                        ),
                      ].join(' · ')
                    : context.t('Not set up'),
                attention: !tapOn || !_mediaOk,
                onTap: () => _open(_Page.player),
              ),
              const _MenuDivider(),
            ],
            _MenuRow(
              icon: Icons.translate_rounded,
              color: c.blue,
              title: context.t('Languages'),
              summary: [
                cardLanguages[widget.profile?.language ?? 'ru'] ?? 'Russian',
                settings.interfaceLanguage == 'auto'
                    ? context.t(interfaceLanguages['auto']!)
                    : interfaceLanguages[settings.interfaceLanguage] ??
                          settings.interfaceLanguage,
              ].join(' · '),
              onTap: () => _open(_Page.languages),
            ),
            const _MenuDivider(),
            _MenuRow(
              icon: Icons.palette_rounded,
              color: c.green,
              title: context.t('Appearance and library'),
              summary: [
                context.t(themeLabel),
                context.t(
                  settings.libraryLayout == LibraryLayout.grid
                      ? 'Cards'
                      : 'List',
                ),
                if (settings.simpleMode) context.t('Simple interface'),
              ].join(' · '),
              onTap: () => _open(_Page.appearance),
            ),
            const _MenuDivider(),
            _MenuRow(
              icon: Icons.manage_accounts_rounded,
              color: pro ? c.amber : c.blue,
              title: context.t('Account and devices'),
              summary: [
                pro ? 'Director’s Cut' : context.t('Free'),
                context.t('Connected devices'),
              ].join(' · '),
              onTap: () => _open(_Page.account),
            ),
            const _MenuDivider(),
            _MenuRow(
              icon: Icons.more_horiz_rounded,
              color: c.amber,
              title: context.t('More'),
              summary: [
                context.t('Achievements'),
                context.t('How it works'),
                context.t('Home-screen widget'),
              ].join(' · '),
              onTap: () => _open(_Page.more),
            ),
          ],
        ),
      ),
    ];
  }

  _Page? _page;
  final _scroll = ScrollController();
  double _homeOffset = 0;

  void _open(_Page page) {
    if (_scroll.hasClients) _homeOffset = _scroll.offset;
    setState(() => _page = page);
    // A section starts at its top.
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scroll.hasClients) _scroll.jumpTo(0);
    });
  }

  void _back() {
    setState(() => _page = null);
    // Back on the list, where it was left.
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scroll.hasClients) {
        _scroll.jumpTo(_homeOffset.clamp(0, _scroll.position.maxScrollExtent));
      }
    });
  }

  String _pageTitle(BuildContext context, _Page page) => switch (page) {
    _Page.player => context.t('Translate in any player'),
    _Page.languages => context.t('Languages'),
    _Page.appearance => context.t('Appearance and library'),
    _Page.account => context.t('Account and devices'),
    _Page.more => context.t('More'),
  };

  List<Widget> _pageChildren(BuildContext context, _Page page) =>
      switch (page) {
        _Page.player => _playerPage(context),
        _Page.languages => _languagesPage(context),
        _Page.appearance => _appearancePage(context),
        _Page.account => _accountPage(context),
        _Page.more => _morePage(context),
      };

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final page = _page;

    return PopScope(
      // Android's back returns from a section to the list first.
      canPop: page == null,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop && _page != null) _back();
      },
      child: Column(
        children: [
          Container(
            padding: EdgeInsets.fromLTRB(
              page == null ? AppSpace.gutter : AppSpace.xs,
              AppSpace.md,
              AppSpace.gutter,
              AppSpace.md,
            ),
            decoration: BoxDecoration(
              color: c.surface,
              border: Border(bottom: BorderSide(color: c.line, width: 1.5)),
            ),
            child: Row(
              children: [
                if (page == null)
                  IconTile(
                    icon: Icons.person_rounded,
                    color: c.onBlue,
                    background: c.blue,
                    size: 36,
                  )
                else
                  IconButton(
                    tooltip: context.t('Back'),
                    onPressed: _back,
                    icon: Icon(Icons.arrow_back_rounded, color: c.ink),
                  ),
                const SizedBox(width: AppSpace.md),
                Expanded(
                  child: Text(
                    page == null ? context.t('You') : _pageTitle(context, page),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    // Section names are longer than "You"; a step smaller
                    // keeps "Translate in any player" whole in most languages.
                    style: page == null
                        ? AppText.heading(c.ink)
                        : AppText.word(c.ink),
                  ),
                ),
              ],
            ),
          ),
          Expanded(
            child: AnimatedSwitcher(
              duration: AppMotion.quick,
              switchInCurve: AppMotion.enter,
              switchOutCurve: AppMotion.leave,
              transitionBuilder: (child, animation) => FadeTransition(
                opacity: animation,
                child: SlideTransition(
                  position: Tween(
                    begin: Offset(page == null ? -.04 : .04, 0),
                    end: Offset.zero,
                  ).animate(animation),
                  child: child,
                ),
              ),
              child: ListView(
                key: ValueKey(page),
                controller: _scroll,
                padding: const EdgeInsets.fromLTRB(
                  AppSpace.gutter,
                  AppSpace.lg,
                  AppSpace.gutter,
                  AppSpace.h1,
                ),
                children: page == null
                    ? _home(context)
                    : _pageChildren(context, page),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _CommunityRulesDialog extends StatelessWidget {
  const _CommunityRulesDialog();

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return AlertDialog(
      backgroundColor: c.surface,
      shape: RoundedRectangleBorder(borderRadius: AppRadius.panelR),
      titlePadding: const EdgeInsets.fromLTRB(
        AppSpace.lg,
        AppSpace.lg,
        AppSpace.lg,
        0,
      ),
      contentPadding: const EdgeInsets.fromLTRB(
        AppSpace.lg,
        AppSpace.md,
        AppSpace.lg,
        0,
      ),
      title: Row(
        children: [
          IconTile(
            icon: Icons.shield_outlined,
            color: c.red,
            background: c.redWash,
            size: 42,
          ),
          const SizedBox(width: AppSpace.md),
          Expanded(
            child: Text(
              context.t('Share safely'),
              style: AppText.heading(c.ink),
            ),
          ),
        ],
      ),
      content: SizedBox(
        width: 420,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Sharing makes your saved words visible to people who add you. Keep the space useful and kind.',
              style: AppText.bodySoft(c.ink2),
            ),
            const SizedBox(height: AppSpace.md),
            _RuleLine(
              icon: Icons.do_not_disturb_on_outlined,
              text: 'No spam, scams, harassment, threats, or explicit content.',
            ),
            const SizedBox(height: AppSpace.sm),
            _RuleLine(
              icon: Icons.flag_outlined,
              text:
                  'People can report a word or block an account from the Friends screen.',
            ),
            const SizedBox(height: AppSpace.sm),
            _RuleLine(
              icon: Icons.gavel_outlined,
              text:
                  'Reported content or accounts may be removed to keep Subtitle Notes safe.',
            ),
            const SizedBox(height: AppSpace.md),
            Text(
              'By continuing, you accept the Subtitle Notes Terms of Service at subtitlenotes.com/terms.',
              style: AppText.caption(c.ink3),
            ),
          ],
        ),
      ),
      actionsPadding: const EdgeInsets.fromLTRB(
        AppSpace.md,
        AppSpace.md,
        AppSpace.md,
        AppSpace.md,
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context, false),
          child: Text(
            context.t('Not now'),
            style: font(size: 15, weight: 700, color: c.ink3),
          ),
        ),
        TextButton(
          onPressed: () => Navigator.pop(context, true),
          child: Text(
            context.t('Accept & share'),
            style: font(size: 15, weight: 800, color: c.green),
          ),
        ),
      ],
    );
  }
}

class _RuleLine extends StatelessWidget {
  const _RuleLine({required this.icon, required this.text});

  final IconData icon;
  final String text;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(icon, size: 18, color: c.red),
        const SizedBox(width: AppSpace.sm),
        Expanded(
          child: Text(
            text,
            style: font(size: 13, weight: 600, color: c.ink2, height: 1.4),
          ),
        ),
      ],
    );
  }
}

class _Metric extends StatelessWidget {
  const _Metric({
    required this.value,
    required this.label,
    required this.color,
  });
  final String value, label;
  final Color color;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return AppCard(
      padding: const EdgeInsets.symmetric(
        horizontal: AppSpace.sm,
        vertical: AppSpace.md,
      ),
      child: Column(
        children: [
          Text(
            value,
            style: font(
              size: 22,
              weight: 900,
              color: color,
              height: 1,
              tabular: true,
            ),
          ),
          const SizedBox(height: AppSpace.xs),
          Text(
            label,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: font(size: 12, weight: 700, color: c.ink3, height: 1.2),
          ),
        ],
      ),
    );
  }
}

/// Where the account is signed in. A free account has two places; this is
/// how a person gives one up, and sees which device is the one in hand.
class _DeviceListView extends StatefulWidget {
  const _DeviceListView({required this.api, super.key});
  final SyncApi api;

  @override
  State<_DeviceListView> createState() => _DeviceListViewState();
}

class _DeviceListViewState extends State<_DeviceListView> {
  DeviceList? _list;
  String? _error;
  String? _removing;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final list = await widget.api.devices();
      if (mounted) setState(() => _list = list);
    } on Object catch (error) {
      if (mounted) setState(() => _error = error.toString());
    }
  }

  Future<void> _remove(DeviceRecord device) async {
    setState(() => _removing = device.id);
    try {
      await widget.api.removeDevice(device.id);
    } on Object {
      // The list below is the truth either way.
    }
    _removing = null;
    await _load();
  }

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final list = _list;
    if (list == null) {
      return Text(
        _error ?? '…',
        style: font(size: 13.5, weight: 600, color: c.ink3),
      );
    }
    final summary = list.limit == null
        ? context.t('Director’s Cut: any number of devices.')
        : context.tf(r'In use: $used of $limit. Director’s Cut has no limit.', {
            r'$used': list.used,
            r'$limit': list.limit!,
          });
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(summary, style: font(size: 13.5, weight: 700, color: c.ink2)),
        const SizedBox(height: AppSpace.sm),
        for (final device in list.devices)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 6),
            child: Row(
              children: [
                Icon(
                  device.current
                      ? Icons.smartphone_rounded
                      : Icons.devices_other_rounded,
                  size: 20,
                  color: device.current ? c.green : c.ink3,
                ),
                const SizedBox(width: AppSpace.sm),
                Expanded(
                  child: Text(
                    device.current
                        ? '${device.name} · ${context.t('this device')}'
                        : device.name,
                    style: font(size: 14.5, weight: 700, color: c.ink),
                  ),
                ),
                if (!device.current)
                  TextButton(
                    onPressed: _removing == null ? () => _remove(device) : null,
                    child: Text(
                      _removing == device.id ? '…' : context.t('Disconnect'),
                      style: font(size: 14, weight: 800, color: c.red),
                    ),
                  ),
              ],
            ),
          ),
      ],
    );
  }
}

/// The five doors on the settings list.
enum _Page { player, languages, appearance, account, more }

/// One door: what is behind it, and what it is set to now.
class _MenuRow extends StatelessWidget {
  const _MenuRow({
    required this.icon,
    required this.color,
    required this.title,
    required this.summary,
    required this.onTap,
    this.attention = false,
  });

  final IconData icon;
  final Color color;
  final String title;
  final String summary;
  final VoidCallback onTap;

  /// Something here still needs doing; a dot says so without shouting.
  final bool attention;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Material(
      type: MaterialType.transparency,
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.symmetric(
            horizontal: AppSpace.lg,
            vertical: AppSpace.md + 2,
          ),
          child: Row(
            children: [
              IconTile(
                icon: icon,
                color: color,
                background: color.withValues(alpha: .14),
                size: 40,
              ),
              const SizedBox(width: AppSpace.md),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
                      style: AppText.label(c.ink).copyWith(fontSize: 15),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      summary,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: AppText.caption(c.ink2),
                    ),
                  ],
                ),
              ),
              if (attention) ...[
                const SizedBox(width: AppSpace.sm),
                Container(
                  width: 8,
                  height: 8,
                  decoration: BoxDecoration(
                    color: c.amber,
                    shape: BoxShape.circle,
                  ),
                ),
              ],
              const SizedBox(width: AppSpace.sm),
              Icon(Icons.chevron_right_rounded, color: c.ink3),
            ],
          ),
        ),
      ),
    );
  }
}

class _MenuDivider extends StatelessWidget {
  const _MenuDivider();

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(left: AppSpace.lg + 40 + AppSpace.md),
    child: Divider(color: context.c.line, height: 1.5, thickness: 1.5),
  );
}

class _Section extends StatelessWidget {
  const _Section({
    required this.title,
    required this.icon,
    required this.color,
    required this.children,
    this.description,
  });

  final String title;
  final IconData icon;
  final Color color;
  final List<Widget> children;
  final String? description;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Padding(
      padding: const EdgeInsets.only(top: AppSpace.xxl),
      child: AppCard(
        padding: const EdgeInsets.all(AppSpace.lg),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(icon, size: 18, color: color),
                const SizedBox(width: AppSpace.sm),
                Expanded(
                  child: Text(
                    context.t(title),
                    style: font(
                      size: 16,
                      weight: 800,
                      color: c.ink,
                      height: 1.2,
                    ),
                  ),
                ),
              ],
            ),
            if (description != null) ...[
              const SizedBox(height: AppSpace.sm),
              Text(
                context.t(description!),
                style: font(size: 14, weight: 600, color: c.ink2, height: 1.5),
              ),
            ],
            if (children.isNotEmpty) ...[
              const SizedBox(height: AppSpace.lg),
              ...children,
            ],
          ],
        ),
      ),
    );
  }
}

/// Segmented selector built from the same surfaces as everything else, so it
/// does not drop a stock Material control into a custom screen.
class _Choice<T> extends StatelessWidget {
  const _Choice({
    required this.value,
    required this.onChanged,
    required this.options,
  });

  final T value;
  final ValueChanged<T> onChanged;
  final List<(T, String, IconData?)> options;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Container(
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(
        color: c.surfaceAlt,
        borderRadius: BorderRadius.circular(AppRadius.button),
        border: Border.all(color: c.line, width: 1.5),
      ),
      child: Row(
        children: [
          for (final option in options)
            Expanded(
              child: Squish(
                onTap: () => onChanged(option.$1),
                scale: .94,
                semanticLabel: context.t(option.$2),
                child: AnimatedContainer(
                  duration: AppMotion.quick,
                  curve: AppMotion.enter,
                  height: 44,
                  decoration: BoxDecoration(
                    color: option.$1 == value ? c.surface : Colors.transparent,
                    borderRadius: BorderRadius.circular(AppRadius.small),
                    border: option.$1 == value
                        ? Border.all(color: c.line, width: 1.5)
                        : null,
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      if (option.$3 != null) ...[
                        Icon(
                          option.$3,
                          size: 17,
                          color: option.$1 == value ? c.green : c.ink3,
                        ),
                        const SizedBox(width: 6),
                      ],
                      Flexible(
                        child: Text(
                          context.t(option.$2),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: font(
                            size: 14,
                            weight: 800,
                            color: option.$1 == value ? c.ink : c.ink3,
                            height: 1.2,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

/// One quiet closed row keeps settings scannable. Opening it reveals the same
/// stable language grid, so long native language names never shift its rows.
class _LanguageDisclosure extends StatelessWidget {
  const _LanguageDisclosure({
    required this.label,
    required this.expanded,
    required this.onToggle,
    required this.child,
  });

  final String label;
  final bool expanded;
  final VoidCallback onToggle;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Column(
      children: [
        Squish(
          onTap: onToggle,
          semanticLabel: label,
          child: AnimatedContainer(
            duration: AppMotion.quick,
            height: 48,
            padding: const EdgeInsets.symmetric(horizontal: AppSpace.md),
            decoration: BoxDecoration(
              color: expanded ? c.surfaceAlt : c.surface,
              borderRadius: BorderRadius.circular(AppRadius.button),
              border: Border.all(
                color: expanded ? c.green : c.line,
                width: 1.5,
              ),
            ),
            child: Row(
              children: [
                Icon(Icons.translate_rounded, size: 19, color: c.green),
                const SizedBox(width: AppSpace.sm),
                Expanded(
                  child: Text(
                    label,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: font(size: 15, weight: 800, color: c.ink),
                  ),
                ),
                AnimatedRotation(
                  turns: expanded ? .5 : 0,
                  duration: AppMotion.quick,
                  curve: AppMotion.enter,
                  child: Icon(Icons.keyboard_arrow_down_rounded, color: c.ink3),
                ),
              ],
            ),
          ),
        ),
        AnimatedSize(
          duration: AppMotion.normal,
          curve: AppMotion.enter,
          alignment: Alignment.topCenter,
          child: expanded
              ? Padding(
                  padding: const EdgeInsets.only(top: AppSpace.md),
                  child: child,
                )
              : const SizedBox.shrink(),
        ),
      ],
    );
  }
}

/// Fourteen languages, each written in itself, revealed only when needed.
class _LanguagePicker extends StatelessWidget {
  const _LanguagePicker({
    required this.value,
    required this.busy,
    required this.onChanged,
  });

  final String value;
  final bool busy;
  final ValueChanged<String> onChanged;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Opacity(
      opacity: busy ? .55 : 1,
      // Every language gets the same footprint. A Wrap lets long native
      // names move the chips beneath them, which makes the menu jump exactly
      // when a reader is trying to compare languages.
      child: GridView.builder(
        shrinkWrap: true,
        physics: const NeverScrollableScrollPhysics(),
        itemCount: cardLanguages.length,
        gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
          crossAxisCount: 2,
          mainAxisExtent: 44,
          mainAxisSpacing: AppSpace.sm,
          crossAxisSpacing: AppSpace.sm,
        ),
        itemBuilder: (context, index) {
          final entry = cardLanguages.entries.elementAt(index);
          final selected = entry.key == value;
          return Squish(
            onTap: busy ? null : () => onChanged(entry.key),
            semanticLabel: entry.value,
            child: AnimatedContainer(
              duration: AppMotion.quick,
              alignment: Alignment.centerLeft,
              padding: const EdgeInsets.symmetric(horizontal: AppSpace.md),
              decoration: BoxDecoration(
                color: selected ? c.green : c.surface,
                borderRadius: BorderRadius.circular(AppRadius.chip),
                border: Border.all(
                  color: selected ? c.green : c.line,
                  width: 1.5,
                ),
              ),
              child: Text(
                entry.value,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: font(
                  size: 14,
                  weight: selected ? 800 : 600,
                  color: selected ? c.onGreen : c.ink2,
                ),
              ),
            ),
          );
        },
      ),
    );
  }
}

/// Interface language is local-only: changing it must redraw immediately and
/// must not rewrite the language in which future word meanings are stored.
class _InterfaceLanguagePicker extends StatelessWidget {
  const _InterfaceLanguagePicker({
    required this.value,
    required this.onChanged,
  });

  final String value;
  final ValueChanged<String> onChanged;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return GridView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      itemCount: interfaceLanguages.length,
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        mainAxisExtent: 44,
        mainAxisSpacing: AppSpace.sm,
        crossAxisSpacing: AppSpace.sm,
      ),
      itemBuilder: (context, index) {
        final entry = interfaceLanguages.entries.elementAt(index);
        final selected = entry.key == value;
        final label = entry.key == 'auto'
            ? context.t(entry.value)
            : entry.value;
        return Squish(
          onTap: () => onChanged(entry.key),
          semanticLabel: label,
          child: AnimatedContainer(
            duration: AppMotion.quick,
            alignment: Alignment.centerLeft,
            padding: const EdgeInsets.symmetric(horizontal: AppSpace.md),
            decoration: BoxDecoration(
              color: selected ? c.green : c.surface,
              borderRadius: BorderRadius.circular(AppRadius.chip),
              border: Border.all(
                color: selected ? c.green : c.line,
                width: 1.5,
              ),
            ),
            child: Text(
              label,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: font(
                size: 14,
                weight: selected ? 800 : 600,
                color: selected ? c.onGreen : c.ink2,
              ),
            ),
          ),
        );
      },
    );
  }
}

class _Toggle extends StatelessWidget {
  const _Toggle({
    required this.title,
    required this.subtitle,
    required this.value,
    required this.onChanged,
  });

  final String title, subtitle;
  final bool value;
  final ValueChanged<bool> onChanged;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Semantics(
      toggled: value,
      label: context.t(title),
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTap: () {
          HapticFeedback.selectionClick();
          onChanged(!value);
        },
        child: Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    context.t(title),
                    style: font(
                      size: 15,
                      weight: 800,
                      color: c.ink,
                      height: 1.25,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    context.t(subtitle),
                    style: font(
                      size: 13,
                      weight: 600,
                      color: c.ink3,
                      height: 1.35,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(width: AppSpace.lg),
            AnimatedContainer(
              duration: AppMotion.quick,
              curve: AppMotion.enter,
              height: 32,
              width: 54,
              padding: const EdgeInsets.all(3),
              decoration: BoxDecoration(
                color: value ? c.green : c.line,
                borderRadius: BorderRadius.circular(AppRadius.chip),
              ),
              child: AnimatedAlign(
                duration: AppMotion.quick,
                curve: AppMotion.enter,
                alignment: value ? Alignment.centerRight : Alignment.centerLeft,
                child: Container(
                  height: 26,
                  width: 26,
                  decoration: BoxDecoration(
                    color: c.surface,
                    shape: BoxShape.circle,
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

class PairDevicePage extends StatefulWidget {
  const PairDevicePage({required this.api, super.key});
  final SyncApi api;

  @override
  State<PairDevicePage> createState() => _PairDevicePageState();
}

class _PairDevicePageState extends State<PairDevicePage> {
  final _code = TextEditingController();
  bool _busy = false;

  @override
  void initState() {
    super.initState();
    _code.addListener(() => setState(() {}));
  }

  @override
  void dispose() {
    _code.dispose();
    super.dispose();
  }

  /// Opens the camera, and connects as soon as a readable code comes back.
  Future<void> _scan() async {
    final scanned = await Navigator.push<String>(
      context,
      MaterialPageRoute(
        builder: (_) => const ScanCodePage(),
        fullscreenDialog: true,
      ),
    );
    final code = scanned == null ? null : PairingRequest.codeFrom(scanned);
    if (code == null || !mounted) return;
    _code.text = code;
    await _approve();
  }

  Future<void> _approve() async {
    if (_code.text.trim().length < 6) return;
    setState(() => _busy = true);
    try {
      try {
        await widget.api.approvePairing(_code.text);
      } on ApiException catch (error) {
        if (!error.deviceLimit ||
            !mounted ||
            !await askReplaceOldestDevice(context)) {
          rethrow;
        }
        await widget.api.approvePairing(_code.text, replaceOldest: true);
      }
      if (!mounted) return;
      final c = context.c;
      ScaffoldMessenger.of(context)
        ..hideCurrentSnackBar()
        ..showSnackBar(
          SnackBar(
            backgroundColor: c.green,
            content: Text(
              context.t('Device connected to your library'),
              style: font(size: 15, weight: 700, color: c.onGreen, height: 1.3),
            ),
          ),
        );
      Navigator.pop(context);
    } on ApiException catch (error) {
      if (!mounted) return;
      final c = context.c;
      ScaffoldMessenger.of(context)
        ..hideCurrentSnackBar()
        ..showSnackBar(
          SnackBar(
            backgroundColor: c.red,
            content: Text(
              error.message,
              style: font(size: 15, weight: 700, color: c.onRed, height: 1.3),
            ),
          ),
        );
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final ready = _code.text.trim().length >= 6;

    return Scaffold(
      backgroundColor: c.bg,
      body: SafeArea(
        child: Column(
          children: [
            Container(
              padding: const EdgeInsets.fromLTRB(
                AppSpace.sm,
                AppSpace.sm,
                AppSpace.gutter,
                AppSpace.sm,
              ),
              decoration: BoxDecoration(
                color: c.surface,
                border: Border(bottom: BorderSide(color: c.line, width: 1.5)),
              ),
              child: Row(
                children: [
                  Squish(
                    onTap: () => Navigator.maybePop(context),
                    semanticLabel: context.t('Back'),
                    child: SizedBox(
                      height: 48,
                      width: 48,
                      child: Icon(
                        Icons.arrow_back_rounded,
                        color: c.ink,
                        size: 24,
                      ),
                    ),
                  ),
                  Expanded(
                    child: Text(
                      context.t('Connect a device'),
                      style: font(
                        size: 17,
                        weight: 800,
                        color: c.ink,
                        height: 1.2,
                      ),
                    ),
                  ),
                ],
              ),
            ),
            Expanded(
              child: ListView(
                padding: const EdgeInsets.fromLTRB(
                  AppSpace.gutter,
                  AppSpace.xxl,
                  AppSpace.gutter,
                  AppSpace.h1,
                ),
                children: [
                  Center(
                    child: IconTile(
                      icon: Icons.laptop_mac_rounded,
                      color: c.blue,
                      background: c.blueWash,
                      size: 72,
                    ),
                  ),
                  const SizedBox(height: AppSpace.xl),
                  Text(
                    context.t('Type the code from your computer'),
                    textAlign: TextAlign.center,
                    style: AppText.heading(c.ink),
                  ),
                  const SizedBox(height: AppSpace.sm),
                  Text(
                    context.t(
                      'On Windows or in Chrome press Connect. The eight-character code expires in ten minutes and works only once.',
                    ),
                    textAlign: TextAlign.center,
                    style: AppText.bodySoft(c.ink2),
                  ),
                  const SizedBox(height: AppSpace.h1),
                  Container(
                    decoration: BoxDecoration(
                      color: c.surface,
                      borderRadius: BorderRadius.circular(AppRadius.panel),
                      border: Border.all(
                        color: ready ? c.green : c.line,
                        width: 2,
                      ),
                    ),
                    padding: const EdgeInsets.symmetric(
                      horizontal: AppSpace.lg,
                      vertical: AppSpace.sm,
                    ),
                    child: TextField(
                      controller: _code,
                      autofocus: true,
                      textCapitalization: TextCapitalization.characters,
                      maxLength: 8,
                      textAlign: TextAlign.center,
                      autocorrect: false,
                      enableSuggestions: false,
                      inputFormatters: [UpperCaseFormatter()],
                      style: font(
                        size: 30,
                        weight: 900,
                        color: c.ink,
                        height: 1.4,
                        letterSpacing: 8,
                        tabular: true,
                      ),
                      cursorColor: c.green,
                      decoration: InputDecoration(
                        counterText: '',
                        border: InputBorder.none,
                        hintText: context.t('ABCD2345'),
                        hintStyle: font(
                          size: 30,
                          weight: 900,
                          color: c.ink3.withValues(alpha: .4),
                          height: 1.4,
                          letterSpacing: 8,
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(height: AppSpace.xl),
                  PushButton(
                    label: context.t('Connect securely'),
                    icon: Icons.lock_rounded,
                    loading: _busy,
                    onPressed: ready ? _approve : null,
                  ),
                  const SizedBox(height: AppSpace.md),
                  PushButton(
                    label: context.t('Scan the QR code instead'),
                    icon: Icons.qr_code_scanner_rounded,
                    tone: PushTone.neutral,
                    onPressed: _busy ? null : _scan,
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

class UpperCaseFormatter extends TextInputFormatter {
  @override
  TextEditingValue formatEditUpdate(
    TextEditingValue oldValue,
    TextEditingValue newValue,
  ) => TextEditingValue(
    text: newValue.text.toUpperCase(),
    selection: newValue.selection,
  );
}
