import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_sign_in/google_sign_in.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../data.dart';
import '../design/components.dart';
import '../design/tokens.dart';
import '../i18n.dart';
import 'friends.dart';
import 'games.dart';
import 'learned.dart';
import 'library.dart';
import 'nickname_sheet.dart';
import 'settings.dart';

/// Owns the active card list so the library, the learned archive and the
/// profile stats all read from one source instead of each fetching its own.
class HomeShell extends StatefulWidget {
  const HomeShell({
    required this.session,
    required this.settings,
    required this.onSettingsChanged,
    required this.onSignOut,
    required this.onSessionRenewed,
    super.key,
  });

  final Session session;
  final AppSettings settings;
  final ValueChanged<AppSettings> onSettingsChanged;
  final VoidCallback onSignOut;
  final ValueChanged<Session> onSessionRenewed;

  @override
  State<HomeShell> createState() => HomeShellState();
}

class HomeShellState extends State<HomeShell> {
  // Not `late final`: a renewed session is a different token, and everything
  // that talks to the server has to pick it up.
  SyncApi get api => SyncApi(widget.session);

  final _friendsKey = GlobalKey<FriendsTabState>();

  List<StudyCard> _cards = const [];
  List<StudyCard> _learned = const [];
  Profile? _profile;
  bool _askNickname = false;
  Object? _error;
  bool _loading = true;
  bool _offline = false;
  bool _renewing = false;
  bool _askingForCardLanguage = false;
  int _tab = 0;

  /// Turning on the simple interface while standing on Practice would leave
  /// the tab bar with nothing selected and no way back to that screen.
  @override
  void didUpdateWidget(covariant HomeShell oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.settings.simpleMode && _tab != 0 && _tab != 4) {
      setState(() => _tab = 0);
    }
  }

  Profile? get profile => _profile;

  List<StudyCard> get cards => _cards;

  /// Achievements count everything ever saved, so the archive is part of the
  /// picture and lives here rather than inside the Learned tab.
  StudyStats get stats => StudyStats.from(_cards, _learned);

  @override
  void initState() {
    super.initState();
    _hydrateThenLoad();
  }

  /// The profile drives the nickname prompt and the friends screens, so it is
  /// fetched alongside the cards rather than on first visit to a tab.
  Future<void> loadProfile() async {
    try {
      final profile = await api.me();
      if (!mounted) return;
      setState(() {
        _profile = profile;
        // Asked once, right after the first sign-in. Without a nickname the
        // account cannot be found by anyone.
        _askNickname = profile.needsNickname;
        if (!profile.socialAvailable && _tab == 3) _tab = 0;
      });
      _askForCardLanguage(profile);
    } catch (error) {
      if (await _renew(error)) return loadProfile();
      // Offline: the rest of the app works without it.
    }
  }

  /// The language is an account preference, not a phone preference. Ask once
  /// for this Google account on this installation, then write the answer to
  /// the profile so the browser, Windows app and the next phone all agree.
  Future<void> _askForCardLanguage(Profile value) async {
    if (value.ageGateRequired || value.id.isEmpty || _askingForCardLanguage) {
      return;
    }
    _askingForCardLanguage = true;
    try {
      final prefs = await SharedPreferences.getInstance();
      final key = 'language_choice_${value.id}';
      if (prefs.getBool(key) == true || !mounted) return;
      final choice = await showModalBottomSheet<String>(
        context: context,
        isScrollControlled: true,
        isDismissible: false,
        enableDrag: false,
        useSafeArea: true,
        backgroundColor: Colors.transparent,
        builder: (sheetContext) {
          var picked = cardLanguages.containsKey(value.language)
              ? value.language
              : 'ru';
          final screenHeight = MediaQuery.sizeOf(sheetContext).height;
          final sheetHeight = screenHeight * .86;
          return StatefulBuilder(
            builder: (sheetContext, setSheet) {
              final c = sheetContext.c;
              return SizedBox(
                height: sheetHeight,
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(
                    AppSpace.gutter,
                    0,
                    AppSpace.gutter,
                    AppSpace.sm,
                  ),
                  child: DecoratedBox(
                    decoration: BoxDecoration(
                      color: c.surface,
                      borderRadius: BorderRadius.circular(AppRadius.sheet),
                      border: Border.all(color: c.line),
                    ),
                    child: Padding(
                      padding: const EdgeInsets.fromLTRB(
                        AppSpace.xl,
                        AppSpace.xl,
                        AppSpace.xl,
                        AppSpace.md,
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            sheetContext.t(
                              'What language should new cards use?',
                            ),
                            style: AppText.title(c.ink),
                          ),
                          const SizedBox(height: AppSpace.sm),
                          Text(
                            sheetContext.t(
                              'This is saved to your Google account and follows you to the browser and computer.',
                            ),
                            style: AppText.bodySoft(c.ink2),
                          ),
                          const SizedBox(height: AppSpace.md),
                          Expanded(
                            child: GridView.builder(
                              padding: const EdgeInsets.symmetric(
                                vertical: AppSpace.xs,
                              ),
                              itemCount: cardLanguages.length,
                              gridDelegate:
                                  const SliverGridDelegateWithFixedCrossAxisCount(
                                    crossAxisCount: 2,
                                    mainAxisExtent: 54,
                                    mainAxisSpacing: AppSpace.sm,
                                    crossAxisSpacing: AppSpace.sm,
                                  ),
                              itemBuilder: (context, index) {
                                final entry = cardLanguages.entries.elementAt(
                                  index,
                                );
                                final selected = entry.key == picked;
                                return Material(
                                  color: selected ? c.greenWash : c.surfaceAlt,
                                  borderRadius: BorderRadius.circular(
                                    AppRadius.small,
                                  ),
                                  child: InkWell(
                                    borderRadius: BorderRadius.circular(
                                      AppRadius.small,
                                    ),
                                    onTap: () =>
                                        setSheet(() => picked = entry.key),
                                    child: Container(
                                      padding: const EdgeInsets.symmetric(
                                        horizontal: AppSpace.md,
                                      ),
                                      decoration: BoxDecoration(
                                        borderRadius: BorderRadius.circular(
                                          AppRadius.small,
                                        ),
                                        border: Border.all(
                                          color: selected ? c.green : c.line,
                                          width: selected ? 1.5 : 1,
                                        ),
                                      ),
                                      child: Row(
                                        children: [
                                          Expanded(
                                            child: Text(
                                              entry.value,
                                              maxLines: 1,
                                              overflow: TextOverflow.ellipsis,
                                              style: font(
                                                size: 14,
                                                weight: selected ? 800 : 650,
                                                color: selected
                                                    ? c.ink
                                                    : c.ink2,
                                              ),
                                            ),
                                          ),
                                          const SizedBox(width: AppSpace.sm),
                                          SizedBox(
                                            width: 20,
                                            child: selected
                                                ? Icon(
                                                    Icons.check_circle_rounded,
                                                    size: 19,
                                                    color: c.green,
                                                  )
                                                : null,
                                          ),
                                        ],
                                      ),
                                    ),
                                  ),
                                );
                              },
                            ),
                          ),
                          const SizedBox(height: AppSpace.md),
                          PushButton(
                            label: sheetContext.t('Continue'),
                            icon: Icons.check_rounded,
                            onPressed: () =>
                                Navigator.pop(sheetContext, picked),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              );
            },
          );
        },
      );
      if (choice == null || !mounted) return;
      final updated = await api.updateProfile(language: choice);
      if (mounted) setState(() => _profile = updated);
      await prefs.setBool(key, true);
    } catch (_) {
      // The prompt will return next time while the profile is still unchanged.
    } finally {
      _askingForCardLanguage = false;
    }
  }

  Future<void> _hydrateThenLoad() async {
    final cached = await StudyCache.load(widget.session);
    if (mounted && cached.isNotEmpty) {
      setState(() {
        _cards = cached;
        _loading = false;
        _offline = true;
      });
    }
    await reload();
    await loadProfile();
  }

  /// True once the session has been renewed and the caller should try again.
  ///
  /// Runs at most once per attempt: if Google cannot vouch for the phone
  /// either, the session is dropped and the sign-in screen comes back with a
  /// word about why, instead of the library showing "Unauthorized" for ever.
  Future<bool> _renew(Object error) async {
    // Disconnected on purpose from another device: back to the sign-in
    // screen, and no quiet signing back in behind the person's back.
    if (error is ApiException && error.code == 'device_disconnected') {
      await SessionStore.clear();
      if (mounted) widget.onSignOut();
      return false;
    }
    if (error is! ApiException || !error.expired || _renewing) return false;
    _renewing = true;
    final fresh = await SessionRenewal.attempt(widget.session);
    _renewing = false;
    if (fresh != null) {
      widget.onSessionRenewed(fresh);
      return true;
    }
    await SessionStore.clear();
    if (mounted) widget.onSignOut();
    return false;
  }

  Future<void> reload() async {
    setState(() {
      _loading = _cards.isEmpty;
      _error = null;
    });
    try {
      final results = await Future.wait([
        api.cards(),
        api.cards(archived: true),
      ]);
      _cards = results[0];
      _learned = results[1];
      await StudyCache.save(widget.session, _cards);
      await NativeBridge.syncCompanionCards(_cards);
      _offline = false;
    } catch (error) {
      if (await _renew(error)) {
        // The session was renewed; the api object below now carries the new
        // token, so one more attempt is all it takes.
        return reload();
      }
      _offline = true;
      if (_cards.isEmpty) _error = error;
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  /// Removes the card locally after the server has confirmed the change.
  ///
  /// The list updates immediately; the cache write and the widget refresh are
  /// deliberately not awaited. They used to run while the row was collapsing,
  /// which is exactly when a frame cannot be spared.
  Future<void> _forget(StudyCard card) async {
    setState(
      () => _cards = _cards.where((item) => item.id != card.id).toList(),
    );
    _persistInBackground();
  }

  void _persistInBackground() {
    final snapshot = List<StudyCard>.of(_cards);
    // After the current frame, so the removal animation owns the main thread
    // until it is done.
    WidgetsBinding.instance.addPostFrameCallback((_) async {
      // Long enough for the row to finish collapsing: encoding the library and
      // handing it to the home-screen widget is not free, and doing it in the
      // middle of the animation is what made it stutter to a stop.
      await Future<void>.delayed(AppMotion.normal);
      await StudyCache.save(widget.session, snapshot);
      try {
        await NativeBridge.syncCompanionCards(snapshot);
      } catch (_) {
        // The widget failing to refresh must not surface in the library.
      }
    });
  }

  /// Same pattern as deleting: the server is asked while the row leaves,
  /// and the card changes lists once it has gone ([finishArchive]).
  Future<bool> archive(StudyCard card) async {
    try {
      await api.setArchived(card.id, archived: true);
    } on ApiException catch (error) {
      _notify(error.message, tone: _Tone.error);
      return false;
    }
    _notify('“${card.learningLabel}” marked as learned', tone: _Tone.success);
    return true;
  }

  Future<void> finishArchive(StudyCard card) async {
    if (!mounted) return;
    await _forget(card);
    setState(
      () => _learned = [card, ..._learned.where((item) => item.id != card.id)],
    );
  }

  Future<bool> restore(StudyCard card) async {
    try {
      await api.setArchived(card.id, archived: false);
    } on ApiException catch (error) {
      _notify(error.message, tone: _Tone.error);
      return false;
    }
    _notify('“${card.learningLabel}” is back in your library');
    return true;
  }

  Future<void> finishRestore(StudyCard card) async {
    if (!mounted) return;
    setState(() {
      _learned = _learned.where((item) => item.id != card.id).toList();
      _cards = [card, ..._cards.where((item) => item.id != card.id)];
    });
    _persistInBackground();
  }

  /// The row goes at once; the server is told afterwards.
  ///
  /// Waiting for the round trip first is what left a deleted card sitting on
  /// screen with its animation half-played. If the server refuses, the card
  /// comes back where it was and says why.
  Future<bool> delete(StudyCard card) async {
    try {
      await api.delete(card.id);
    } on ApiException catch (error) {
      _notify(error.message, tone: _Tone.error);
      return false;
    }
    return true;
  }

  /// The swipe owns the exit animation.  Removing the model only after that
  /// animation completes prevents Flutter from replacing the card abruptly.
  Future<void> finishDelete(StudyCard card) async {
    if (!mounted) return;
    await _forget(card);
  }

  void _notify(String message, {_Tone tone = _Tone.plain}) {
    if (!mounted) return;
    final c = context.c;
    final background = switch (tone) {
      _Tone.success => c.green,
      _Tone.error => c.red,
      _Tone.plain => c.ink,
    };
    final ink = switch (tone) {
      _Tone.success => c.onGreen,
      _Tone.error => c.onRed,
      _Tone.plain => c.surface,
    };
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(
        SnackBar(
          backgroundColor: background,
          duration: const Duration(seconds: 3),
          content: Row(
            children: [
              Icon(
                switch (tone) {
                  _Tone.success => Icons.check_circle_rounded,
                  _Tone.error => Icons.error_rounded,
                  _Tone.plain => Icons.info_rounded,
                },
                color: ink,
                size: 20,
              ),
              const SizedBox(width: AppSpace.md),
              Expanded(
                child: Text(
                  message,
                  style: font(size: 15, weight: 700, color: ink, height: 1.3),
                ),
              ),
            ],
          ),
        ),
      );
  }

  Future<void> _openSignOut() async {
    // Gives this phone's place back, so signing in again later does not use
    // up a second one of a free account's two.
    await SyncApi(widget.session).leaveDevice();
    await SessionStore.clear();
    // The app has one active Subtitle Notes session, but a person should still
    // be able to pick any Google account on this phone after signing out.
    // Keep this best-effort: a code-paired or offline session must still exit.
    try {
      await GoogleSignIn.instance.signOut();
    } catch (_) {}
    widget.onSignOut();
  }

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final profile = _profile;
    final socialAvailable = profile?.socialAvailable ?? false;
    return Scaffold(
      backgroundColor: c.bg,
      body: Stack(
        children: [
          SafeArea(
            bottom: false,
            child: IndexedStack(
              index: _tab,
              children: [
                LibraryTab(
                  cards: _cards,
                  stats: stats,
                  settings: widget.settings,
                  loading: _loading,
                  error: _error,
                  offline: _offline,
                  api: api,
                  onReload: reload,
                  onArchive: archive,
                  onArchiveCollapsed: finishArchive,
                  onDelete: delete,
                  onDeleteCollapsed: finishDelete,
                  onSettingsChanged: widget.onSettingsChanged,
                ),
                LearnedTab(
                  cards: _learned,
                  loading: _loading,
                  error: _error,
                  onReload: reload,
                  onRestore: restore,
                  onRestoreCollapsed: finishRestore,
                ),
                GamesTab(cards: _cards),
                socialAvailable
                    ? FriendsTab(key: _friendsKey, api: api, profile: _profile)
                    : const SizedBox.shrink(),
                SettingsTab(
                  session: widget.session,
                  settings: widget.settings,
                  stats: stats,
                  cards: _cards,
                  api: api,
                  profile: _profile,
                  onSettingsChanged: widget.onSettingsChanged,
                  onProfileChanged: (value) => setState(() => _profile = value),
                  onEditNickname: () => setState(() => _askNickname = true),
                  onSignOut: _openSignOut,
                ),
              ],
            ),
          ),
          if (_askNickname && profile != null)
            NicknameSheet(
              api: api,
              profile: profile,
              firstTime: profile.needsNickname,
              onSaved: (value) => setState(() => _profile = value),
              onClose: () => setState(() => _askNickname = false),
            ),
          if (profile != null && profile.ageGateRequired)
            _AgeGateSheet(
              api: api,
              onCompleted: (value) {
                setState(() {
                  _profile = value;
                  _askNickname = value.needsNickname;
                });
                _askForCardLanguage(value);
              },
            ),
        ],
      ),
      bottomNavigationBar: _TabBar(
        index: _tab,
        // Simple mode is not a different app, only a shorter way through this
        // one: the same screens are still mounted, three of the five doors are
        // just not shown.
        visible: widget.settings.simpleMode
            ? const [0, 4]
            : socialAvailable
            ? const [0, 1, 2, 3, 4]
            : const [0, 1, 2, 4],
        onChanged: (value) {
          if (value == _tab) return;
          HapticFeedback.selectionClick();
          setState(() => _tab = value);
          if (value == 3 && socialAvailable) _friendsKey.currentState?.reload();
        },
      ),
    );
  }
}

class _AgeGateSheet extends StatefulWidget {
  const _AgeGateSheet({required this.api, required this.onCompleted});

  final SyncApi api;
  final ValueChanged<Profile> onCompleted;

  @override
  State<_AgeGateSheet> createState() => _AgeGateSheetState();
}

class _AgeGateSheetState extends State<_AgeGateSheet> {
  DateTime? _birthday;
  final _birthdayInput = TextEditingController();
  bool _guardianConfirmed = false;
  bool _saving = false;
  String? _error;

  bool get _childMode {
    final date = _birthday;
    if (date == null) return false;
    final now = DateTime.now();
    var age = now.year - date.year;
    if (DateTime(now.year, date.month, date.day).isAfter(now)) age -= 1;
    return age < 13;
  }

  // The interface language may be overridden inside Subtitle Notes, so its
  // Locale has no country. The device locale is the useful regional signal
  // here: an English-speaking American still gets month-first input.
  bool _monthFirst(BuildContext context) =>
      WidgetsBinding.instance.platformDispatcher.locale.countryCode
          ?.toUpperCase() ==
      'US';

  String _dateLabel(BuildContext context) {
    final date = _birthday;
    if (date == null) return 'Choose date';
    final first = _monthFirst(context) ? date.month : date.day;
    final second = _monthFirst(context) ? date.day : date.month;
    return '${first.toString().padLeft(2, '0')}.'
        '${second.toString().padLeft(2, '0')}.${date.year}';
  }

  String _formatBirthday(String raw) {
    final onlyDigits = raw.replaceAll(RegExp(r'[^0-9]'), '');
    final digits = onlyDigits.length > 8
        ? onlyDigits.substring(0, 8)
        : onlyDigits;
    if (digits.length <= 2) return digits;
    if (digits.length <= 4) {
      return '${digits.substring(0, 2)}.${digits.substring(2)}';
    }
    return '${digits.substring(0, 2)}.${digits.substring(2, 4)}.${digits.substring(4)}';
  }

  void _readBirthday(String raw) {
    final digits = raw.replaceAll(RegExp(r'[^0-9]'), '');
    final formatted = _formatBirthday(digits);
    if (_birthdayInput.text != formatted) {
      _birthdayInput.value = TextEditingValue(
        text: formatted,
        selection: TextSelection.collapsed(offset: formatted.length),
      );
    }
    DateTime? parsed;
    if (digits.length == 8) {
      final first = int.tryParse(digits.substring(0, 2));
      final second = int.tryParse(digits.substring(2, 4));
      final year = int.tryParse(digits.substring(4));
      final month = _monthFirst(context) ? first : second;
      final day = _monthFirst(context) ? second : first;
      if (day != null && month != null && year != null) {
        final candidate = DateTime(year, month, day);
        if (candidate.year == year &&
            candidate.month == month &&
            candidate.day == day &&
            !candidate.isAfter(DateTime.now())) {
          parsed = candidate;
        }
      }
    }
    setState(() {
      _birthday = parsed;
      if (parsed == null) _guardianConfirmed = false;
    });
  }

  Future<void> _pickDate() async {
    final now = DateTime.now();
    final picked = await showDatePicker(
      context: context,
      initialDate: _birthday ?? DateTime(now.year - 12, now.month, now.day),
      firstDate: DateTime(1900),
      lastDate: now,
      helpText: 'DATE OF BIRTH',
    );
    if (picked != null && mounted) {
      setState(() {
        _birthday = picked;
        _birthdayInput.text = _dateLabel(context);
      });
    }
  }

  Future<void> _continue() async {
    if (_birthday == null || (_childMode && !_guardianConfirmed)) return;
    setState(() {
      _saving = true;
      _error = null;
    });
    try {
      final profile = await widget.api.completeAgeGate(
        birthDate: _birthday!,
        guardianAcknowledged: _guardianConfirmed,
      );
      if (mounted) widget.onCompleted(profile);
    } on ApiException catch (error) {
      if (mounted) setState(() => _error = error.message);
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  @override
  void dispose() {
    _birthdayInput.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final enabled = _birthday != null && (!_childMode || _guardianConfirmed);
    return Positioned.fill(
      child: Material(
        color: c.bg.withValues(alpha: .94),
        child: SafeArea(
          child: Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(AppSpace.gutter),
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 470),
                child: AppCard(
                  raised: true,
                  padding: const EdgeInsets.all(AppSpace.xl),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      IconTile(
                        icon: Icons.auto_stories_rounded,
                        color: c.onBlue,
                        background: c.blue,
                        size: 48,
                      ),
                      const SizedBox(height: AppSpace.lg),
                      Text(
                        context.t('A learning space that grows with you'),
                        style: AppText.heading(c.ink),
                      ),
                      const SizedBox(height: AppSpace.sm),
                      Text(
                        'Before you start, choose your date of birth. Your private library and practice are always available. Social features appear only when they are age-appropriate.',
                        style: AppText.bodySoft(c.ink2),
                      ),
                      const SizedBox(height: AppSpace.lg),
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.symmetric(
                          horizontal: AppSpace.md,
                        ),
                        decoration: BoxDecoration(
                          color: c.surfaceAlt,
                          borderRadius: BorderRadius.circular(AppRadius.card),
                          border: Border.all(color: c.line, width: 1.5),
                        ),
                        child: Row(
                          children: [
                            Icon(Icons.cake_outlined, color: c.blue, size: 21),
                            const SizedBox(width: AppSpace.md),
                            Expanded(
                              child: TextField(
                                controller: _birthdayInput,
                                enabled: !_saving,
                                keyboardType: TextInputType.number,
                                inputFormatters: [
                                  FilteringTextInputFormatter.digitsOnly,
                                ],
                                onChanged: _readBirthday,
                                decoration: InputDecoration(
                                  hintText: _monthFirst(context)
                                      ? 'MMDDYYYY'
                                      : 'DDMMYYYY',
                                  hintStyle: font(
                                    size: 16,
                                    weight: 800,
                                    color: c.ink3,
                                  ),
                                  border: InputBorder.none,
                                  contentPadding: const EdgeInsets.symmetric(
                                    vertical: AppSpace.md,
                                  ),
                                ),
                                style: font(
                                  size: 16,
                                  weight: 800,
                                  color: _birthday == null ? c.ink3 : c.ink,
                                ),
                              ),
                            ),
                            IconButton(
                              tooltip: context.t('Choose from calendar'),
                              onPressed: _saving ? null : _pickDate,
                              icon: Icon(
                                Icons.calendar_month_rounded,
                                color: c.ink3,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: AppSpace.sm),
                      Text(
                        _monthFirst(context)
                            ? 'Type 06212003 or choose it from the calendar.'
                            : 'Type 21062003 or choose it from the calendar.',
                        style: font(size: 12.5, weight: 600, color: c.ink3),
                      ),
                      if (_childMode) ...[
                        const SizedBox(height: AppSpace.lg),
                        Container(
                          padding: const EdgeInsets.all(AppSpace.md),
                          decoration: BoxDecoration(
                            color: c.blueWash,
                            borderRadius: BorderRadius.circular(AppRadius.card),
                            border: Border.all(
                              color: c.blue.withValues(alpha: .28),
                              width: 1.5,
                            ),
                          ),
                          child: Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Checkbox(
                                value: _guardianConfirmed,
                                onChanged: _saving
                                    ? null
                                    : (value) => setState(
                                        () =>
                                            _guardianConfirmed = value ?? false,
                                      ),
                                activeColor: c.blue,
                              ),
                              const SizedBox(width: AppSpace.xs),
                              Expanded(
                                child: Text(
                                  'I am a parent or guardian. I understand that Subtitle Notes stores this child\'s Google sign-in, private learning library and translations. Friends, shared words, likes and people search remain off until age 13.',
                                  style: font(
                                    size: 13,
                                    weight: 600,
                                    color: c.ink2,
                                    height: 1.45,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                      if (_error != null) ...[
                        const SizedBox(height: AppSpace.md),
                        Text(
                          _error!,
                          style: font(
                            size: 13,
                            weight: 700,
                            color: c.red,
                            height: 1.4,
                          ),
                        ),
                      ],
                      const SizedBox(height: AppSpace.xl),
                      PushButton(
                        label: _childMode
                            ? 'Start private learning'
                            : 'Continue',
                        icon: _childMode
                            ? Icons.lock_outline_rounded
                            : Icons.arrow_forward_rounded,
                        loading: _saving,
                        onPressed: enabled ? _continue : null,
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

enum _Tone { plain, success, error }

class _TabBar extends StatelessWidget {
  const _TabBar({
    required this.index,
    required this.onChanged,
    required this.visible,
  });

  final int index;
  final ValueChanged<int> onChanged;
  final List<int> visible;

  static const _items = [
    (icon: Icons.style_rounded, label: 'Library'),
    (icon: Icons.workspace_premium_rounded, label: 'Learned'),
    (icon: Icons.sports_esports_rounded, label: 'Practice'),
    (icon: Icons.people_alt_rounded, label: 'Friends'),
    (icon: Icons.person_rounded, label: 'You'),
  ];

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Container(
      decoration: BoxDecoration(
        color: c.surface,
        border: Border(top: BorderSide(color: c.line, width: 1.5)),
      ),
      child: SafeArea(
        top: false,
        child: SizedBox(
          height: 62,
          child: Row(
            children: [
              for (final i in visible)
                Expanded(
                  child: _TabItem(
                    icon: _items[i].icon,
                    label: context.t(_items[i].label),
                    selected: i == index,
                    onTap: () => onChanged(i),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}

class _TabItem extends StatelessWidget {
  const _TabItem({
    required this.icon,
    required this.label,
    required this.selected,
    required this.onTap,
  });

  final IconData icon;
  final String label;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final tint = selected ? c.green : c.ink3;
    return Semantics(
      selected: selected,
      button: true,
      label: label,
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.symmetric(
            horizontal: AppSpace.xs,
            vertical: AppSpace.sm,
          ),
          child: AnimatedContainer(
            duration: AppMotion.quick,
            curve: AppMotion.enter,
            decoration: BoxDecoration(
              color: selected ? c.greenWash : Colors.transparent,
              borderRadius: BorderRadius.circular(AppRadius.button),
            ),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(icon, size: 23, color: tint),
                const SizedBox(height: 3),
                Text(
                  label,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: font(
                    size: 10.5,
                    weight: selected ? 800 : 700,
                    color: tint,
                    height: 1.1,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// Transient pill shown while a shared selection is being saved in the
/// background.
class SavingPill extends StatelessWidget {
  const SavingPill({super.key});

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Container(
      margin: const EdgeInsets.only(top: AppSpace.md),
      padding: const EdgeInsets.symmetric(
        horizontal: AppSpace.lg,
        vertical: AppSpace.md,
      ),
      decoration: BoxDecoration(
        color: c.ink,
        borderRadius: BorderRadius.circular(AppRadius.chip),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          SizedBox(
            width: 16,
            height: 16,
            child: CircularProgressIndicator(
              strokeWidth: 2.4,
              color: c.greenBright,
              strokeCap: StrokeCap.round,
            ),
          ),
          const SizedBox(width: AppSpace.md),
          Text(
            context.t('Saving to your library'),
            style: font(size: 14, weight: 800, color: c.surface, height: 1.2),
          ),
        ],
      ),
    );
  }
}
