import 'dart:async';
import 'dart:convert';
import 'dart:io' show Platform;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_sign_in/google_sign_in.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

// OAuth client IDs are public identifiers, not secrets. The server checks the
// signed Google ID token against this web client before it creates a session.
const googleServerClientId =
    '151185018789-tjda40ks4kb2vo8s30f9359n2b9o4dlb.apps.googleusercontent.com';

// Permanent public API. This is a Cloudflare Worker, so it does not depend on
// the creator's computer, a home IP address, or a short-lived tunnel.
const defaultApiBase = 'https://subtitlenotes.com/v1';

/// Addresses the product answered on before it had a domain of its own. Both
/// were the same Worker, and the Worker issues the token rather than the
/// hostname, so a stored session survives being moved to the new address.
const retiredApiHosts = [
  'andreas-sultseng228.workers.dev',
  'app.subtitlenotes.workers.dev',
];

bool isRetiredApiBase(String url) =>
    retiredApiHosts.any((host) => url.contains(host));

class IncomingText {
  static const _channel = MethodChannel('com.subtitlenotes/selection');
  static final value = ValueNotifier<String?>(null);

  /// Set when the phone's camera opened a `subtitlenotes://pair` link.
  static final pairCode = ValueNotifier<String?>(null);

  static void initialize() {
    _channel.setMethodCallHandler((call) async {
      if (call.method == 'incomingText' && call.arguments is String) {
        value.value = (call.arguments as String).trim();
      }
      if (call.method == 'incomingPairCode' && call.arguments is String) {
        pairCode.value = (call.arguments as String).trim();
      }
    });
  }

  static Future<void> takeInitial() async {
    final text = await _channel.invokeMethod<String>('takeInitialText');
    if (text?.trim().isNotEmpty == true) value.value = text!.trim();
    final code = await _channel.invokeMethod<String>('takeInitialPairCode');
    if (code?.trim().isNotEmpty == true) pairCode.value = code!.trim();
  }
}

class Session {
  const Session({
    required this.baseUrl,
    required this.token,
    required this.email,
  });
  final String baseUrl;
  final String token;
  final String email;
}

class SessionStore {
  static const _baseKey = 'api_base';
  static const _tokenKey = 'api_token';
  static const _emailKey = 'email';

  static Future<Session?> load() async {
    final data = await SharedPreferences.getInstance();
    final base = data.getString(_baseKey) ?? '';
    final token = data.getString(_tokenKey) ?? '';
    // Sessions issued by the old temporary tunnel cannot be used by the
    // permanent cloud API. Keep cached learning cards, but require one safe
    // Google re-sign-in to issue a cloud session.
    if (base.contains('.trycloudflare.com')) {
      await data.setString(_baseKey, defaultApiBase);
      await data.remove(_tokenKey);
      return null;
    }
    // The address moved twice: off the Workers subdomain that carried the
    // owner's e-mail, and then onto the product's own domain. Only the address
    // moved; it is rewritten here and whether there is a session at all is
    // decided below, as for anyone else. Handing back a session with an empty
    // token made the app believe it was signed in and refuse every request it
    // then made.
    final resolved = isRetiredApiBase(base) ? defaultApiBase : base;
    if (resolved != base) await data.setString(_baseKey, resolved);
    if (resolved.isEmpty || token.isEmpty) return null;
    return Session(
      baseUrl: resolved,
      token: token,
      email: data.getString(_emailKey) ?? '',
    );
  }

  static Future<void> save(Session session) async {
    final data = await SharedPreferences.getInstance();
    await data.setString(_baseKey, session.baseUrl);
    await data.setString(_tokenKey, session.token);
    await data.setString(_emailKey, session.email);
  }

  static Future<void> clear() async {
    final data = await SharedPreferences.getInstance();
    await data.remove(_tokenKey);
  }
}

enum CaptureMode { review, saveImmediately }

enum LibraryLayout { list, grid }

class AppSettings {
  const AppSettings({
    this.captureMode = CaptureMode.saveImmediately,
    this.showOriginal = true,
    this.compactCards = false,
    this.confirmDelete = true,
    this.libraryLayout = LibraryLayout.list,
    this.themeMode = ThemeMode.system,
    this.tipDismissed = false,
    this.simpleMode = false,
    this.interfaceLanguage = 'auto',
    this.tourSeen = false,
    this.phoneTourSeenV3 = false,
    this.tapZone = TapZone.normal,
    this.rewindSeconds = 1,
    this.tapTranslationMode = TapTranslationMode.careful,
    this.tapTranslationLayout = TapTranslationLayout.card,
    this.tapHoldAction = TapHoldAction.pick,
    this.tapTopZone = true,
    this.tapSaveChoiceSeen = false,
    this.tapDisclosureAcceptedV3 = false,
  });

  final CaptureMode captureMode;
  final bool showOriginal, compactCards;

  /// Whether a swipe to delete asks first. Turned off from the tick in the
  /// question itself, back on from Settings.
  final bool confirmDelete;
  final LibraryLayout libraryLayout;
  final ThemeMode themeMode;

  /// `auto` follows Android/Windows; any supported two-letter code is a
  /// deliberate per-app override for readers who use a different phone UI.
  final String interfaceLanguage;

  /// The library hint stays gone once it has been closed.
  final bool tipDismissed;

  /// Whether the four screens explaining the app have been through once.
  /// They come before the sign-in screen, and never again after it.
  final bool tourSeen;

  /// Versioned so existing Android users see the new phone-specific tutorial
  /// once, even if they completed the older browser-oriented one.
  final bool phoneTourSeenV3;

  /// Words and nothing else: no friends, no games, no achievements. Someone
  /// who came here to collect vocabulary should not have to walk past four
  /// other things to reach it.
  final bool simpleMode;

  /// Read by the Android helper straight from these preferences ("tap_zone").
  final TapZone tapZone;

  /// How far a double tap on the edge rewinds. Read by the Android helper
  /// ("rewind_seconds").
  final int rewindSeconds;

  /// The edge reader finishes one mode before it reveals a result. Showing a
  /// quick answer and replacing it with another answer is disorienting.
  final TapTranslationMode tapTranslationMode;

  /// The edge reader can keep the full card or reduce the answer to one
  /// compact translation line over the video.
  final TapTranslationLayout tapTranslationLayout;

  /// What holding the edge does on its own: wait for a second finger to pick
  /// words, or translate the whole subtitle line straight away. Read by the
  /// Android helper ("tap_hold_action").
  final TapHoldAction tapHoldAction;

  /// Upright videos (TikTok, Reels, Shorts): the zone is the middle of the
  /// top edge, by the camera. Read by the Android helper ("tap_top_zone").
  final bool tapTopZone;

  /// The first trip to Android's Accessibility switch includes a clear choice
  /// about whether selected subtitles are kept automatically.  Keep the
  /// acknowledgement separately from the choice itself so changing the
  /// setting later never causes a surprise prompt again.
  final bool tapSaveChoiceSeen;

  /// Accessibility screen access stays inactive until the current, accurate
  /// disclosure has been affirmatively accepted (including on upgrades).
  final bool tapDisclosureAcceptedV3;

  AppSettings copyWith({
    CaptureMode? captureMode,
    bool? showOriginal,
    bool? compactCards,
    bool? confirmDelete,
    LibraryLayout? libraryLayout,
    ThemeMode? themeMode,
    String? interfaceLanguage,
    bool? tipDismissed,
    bool? simpleMode,
    bool? tourSeen,
    bool? phoneTourSeenV3,
    TapZone? tapZone,
    int? rewindSeconds,
    TapTranslationMode? tapTranslationMode,
    TapTranslationLayout? tapTranslationLayout,
    TapHoldAction? tapHoldAction,
    bool? tapTopZone,
    bool? tapSaveChoiceSeen,
    bool? tapDisclosureAcceptedV3,
  }) => AppSettings(
    captureMode: captureMode ?? this.captureMode,
    showOriginal: showOriginal ?? this.showOriginal,
    compactCards: compactCards ?? this.compactCards,
    confirmDelete: confirmDelete ?? this.confirmDelete,
    libraryLayout: libraryLayout ?? this.libraryLayout,
    themeMode: themeMode ?? this.themeMode,
    interfaceLanguage: interfaceLanguage ?? this.interfaceLanguage,
    tipDismissed: tipDismissed ?? this.tipDismissed,
    simpleMode: simpleMode ?? this.simpleMode,
    tourSeen: tourSeen ?? this.tourSeen,
    phoneTourSeenV3: phoneTourSeenV3 ?? this.phoneTourSeenV3,
    tapZone: tapZone ?? this.tapZone,
    rewindSeconds: rewindSeconds ?? this.rewindSeconds,
    tapTranslationMode: tapTranslationMode ?? this.tapTranslationMode,
    tapTranslationLayout: tapTranslationLayout ?? this.tapTranslationLayout,
    tapHoldAction: tapHoldAction ?? this.tapHoldAction,
    tapTopZone: tapTopZone ?? this.tapTopZone,
    tapSaveChoiceSeen: tapSaveChoiceSeen ?? this.tapSaveChoiceSeen,
    tapDisclosureAcceptedV3:
        tapDisclosureAcceptedV3 ?? this.tapDisclosureAcceptedV3,
  );

  static Future<AppSettings> load() async {
    final data = await SharedPreferences.getInstance();
    return AppSettings(
      captureMode: data.getString('capture_mode') == 'review'
          ? CaptureMode.review
          : CaptureMode.saveImmediately,
      showOriginal: data.getBool('show_original') ?? true,
      compactCards: data.getBool('compact_cards') ?? false,
      confirmDelete: data.getBool('confirm_delete') ?? true,
      libraryLayout: data.getString('library_layout') == 'grid'
          ? LibraryLayout.grid
          : LibraryLayout.list,
      themeMode: switch (data.getString('theme_mode')) {
        'light' => ThemeMode.light,
        'dark' => ThemeMode.dark,
        _ => ThemeMode.system,
      },
      tipDismissed: data.getBool('tip_dismissed') ?? false,
      simpleMode: data.getBool('simple_mode') ?? false,
      tourSeen: data.getBool('tour_seen') ?? false,
      phoneTourSeenV3: data.getBool('phone_tour_seen_v3') ?? false,
      interfaceLanguage: data.getString('interface_language') ?? 'auto',
      tapZone:
          TapZone.values.asNameMap()[data.getString('tap_zone')] ??
          TapZone.normal,
      rewindSeconds: data.getInt('rewind_seconds') ?? 1,
      tapTranslationMode:
          TapTranslationMode.values.asNameMap()[data.getString(
            'tap_translation_mode',
          )] ??
          TapTranslationMode.careful,
      tapTranslationLayout:
          TapTranslationLayout.values.asNameMap()[data.getString(
            'tap_translation_layout',
          )] ??
          TapTranslationLayout.card,
      tapHoldAction: data.getString('tap_hold_action') == 'line'
          ? TapHoldAction.line
          : TapHoldAction.pick,
      tapTopZone: data.getBool('tap_top_zone') ?? true,
      tapSaveChoiceSeen: data.getBool('tap_save_choice_seen') ?? false,
      tapDisclosureAcceptedV3:
          data.getBool('tap_disclosure_accepted_v3') ?? false,
    );
  }

  Future<void> save() async {
    final data = await SharedPreferences.getInstance();
    await data.setString(
      'capture_mode',
      captureMode == CaptureMode.saveImmediately ? 'instant' : 'review',
    );
    await data.setBool('show_original', showOriginal);
    await data.setBool('compact_cards', compactCards);
    await data.setBool('confirm_delete', confirmDelete);
    await data.setString(
      'library_layout',
      libraryLayout == LibraryLayout.grid ? 'grid' : 'list',
    );
    await data.setString('theme_mode', switch (themeMode) {
      ThemeMode.light => 'light',
      ThemeMode.dark => 'dark',
      ThemeMode.system => 'system',
    });
    await data.setBool('tip_dismissed', tipDismissed);
    await data.setBool('simple_mode', simpleMode);
    await data.setBool('tour_seen', tourSeen);
    await data.setBool('phone_tour_seen_v3', phoneTourSeenV3);
    await data.setString('interface_language', interfaceLanguage);
    await data.setString('tap_zone', tapZone.name);
    await data.setInt('rewind_seconds', rewindSeconds);
    await data.setString('tap_translation_mode', tapTranslationMode.name);
    await data.setString('tap_translation_layout', tapTranslationLayout.name);
    await data.setString(
      'tap_hold_action',
      tapHoldAction == TapHoldAction.line ? 'line' : 'select',
    );
    await data.setBool('tap_top_zone', tapTopZone);
    await data.setBool('tap_save_choice_seen', tapSaveChoiceSeen);
    await data.setBool('tap_disclosure_accepted_v3', tapDisclosureAcceptedV3);
  }
}

/// Android 13+ restricted settings, as far as this install is concerned.
enum RestrictedSettings {
  /// Nothing is locked.
  open,

  /// Locked; Android has not shown its warning yet, so App info does not
  /// offer "Allow restricted settings" yet.
  guarded,

  /// The warning has been shown; App info now offers the unlock.
  acknowledged,
}

class NativeBridge {
  static const _channel = MethodChannel('com.subtitlenotes/companion');

  static Future<void> syncCompanionCards(List<StudyCard> cards) async {
    await _channel.invokeMethod<void>('syncCompanionContent', {
      'cards': cards.map((card) => card.companionMap).toList(),
    });
  }

  /// Asks the launcher to place the home-screen widget. False means the
  /// launcher does not support pinning and the user has to add it by hand.
  static Future<bool> pinWidget() async =>
      await _channel.invokeMethod<bool>('pinWidget') ?? false;

  /// Whether the "any player" helper is switched on in the phone's
  /// accessibility settings. Only the phone can switch it, never the app.
  static Future<bool> tapServiceEnabled() async {
    try {
      return await _channel.invokeMethod<bool>('tapServiceEnabled') ?? false;
    } on MissingPluginException {
      return false;
    }
  }

  static Future<bool> openTapServiceSettings() async =>
      await _channel.invokeMethod<bool>('openTapServiceSettings') ?? false;

  static Future<bool> openAppInfo() async =>
      await _channel.invokeMethod<bool>('openAppInfo') ?? false;

  static Future<bool> openAppsList() async =>
      await _channel.invokeMethod<bool>('openAppsList') ?? false;

  /// Where Android's restricted settings stand for this install. A sideloaded
  /// APK on Android 13+ cannot switch on Accessibility until Android has
  /// shown its warning once and the person has allowed it in App info.
  static Future<RestrictedSettings> restrictedSettings() async {
    try {
      return switch (await _channel.invokeMethod<String>(
        'restrictedSettings',
      )) {
        'guarded' => RestrictedSettings.guarded,
        'acknowledged' => RestrictedSettings.acknowledged,
        _ => RestrictedSettings.open,
      };
    } on MissingPluginException {
      return RestrictedSettings.open;
    }
  }

  /// Android Settings' own labels on this phone (see MainActivity), keyed
  /// `service`, `ok`, `allowRestricted`, `restricted`, `use`,
  /// `notification`, `accessibility`, `allow`. Any may be missing.
  static Future<Map<String, String>> systemLabels() async {
    try {
      final raw = await _channel.invokeMethod<Map<Object?, Object?>>(
        'systemLabels',
      );
      return {
        for (final entry in (raw ?? const {}).entries)
          if (entry.key is String && entry.value is String)
            entry.key! as String: entry.value! as String,
      };
    } on MissingPluginException {
      return const {};
    }
  }

  static Future<bool> installedFromPlay() async {
    try {
      return await _channel.invokeMethod<bool>('installedFromPlay') ?? false;
    } on MissingPluginException {
      return false;
    }
  }

  /// Samsung and others freeze background apps within seconds; a frozen
  /// helper cannot feel the edge being held.
  static Future<bool> batteryExempt() async {
    try {
      return await _channel.invokeMethod<bool>('batteryExempt') ?? true;
    } on MissingPluginException {
      return true;
    }
  }

  static Future<bool> requestBatteryExempt() async =>
      await _channel.invokeMethod<bool>('requestBatteryExempt') ?? false;

  /// Rewinding another app's player is only allowed to a notification
  /// listener; the listener itself does nothing else.
  static Future<bool> mediaAccess() async {
    try {
      return await _channel.invokeMethod<bool>('mediaAccess') ?? false;
    } on MissingPluginException {
      return false;
    }
  }

  static Future<bool> openMediaAccess() async =>
      await _channel.invokeMethod<bool>('openMediaAccess') ?? false;

  static Future<bool> openCaptionSettings() async =>
      await _channel.invokeMethod<bool>('openCaptionSettings') ?? false;
}

/// How wide the strip along the left edge is that stops the film.
enum TapZone { narrow, normal, wide }

/// Which single result the Android edge reader waits for before showing it.
enum TapTranslationMode { careful, fast }

/// What holding the edge does by itself.
enum TapHoldAction { pick, line }

enum TapTranslationLayout { card, minimal }

/// The signed-in account as the server sees it.
/// The languages a card can be written in, each named in itself: someone
/// looking for Estonian is looking for "Eesti", not for "Estonian".
const cardLanguages = <String, String>{
  'ru': 'Русский',
  'en': 'English',
  'et': 'Eesti',
  'de': 'Deutsch',
  'fr': 'Français',
  'es': 'Español',
  'it': 'Italiano',
  'pt': 'Português',
  'pl': 'Polski',
  'uk': 'Українська',
  'nl': 'Nederlands',
  'tr': 'Türkçe',
  'sv': 'Svenska',
  'fi': 'Suomi',
};

class Profile {
  const Profile({
    required this.id,
    required this.email,
    required this.displayName,
    required this.nickname,
    required this.shareFeed,
    required this.ageGateRequired,
    required this.childMode,
    required this.socialAvailable,
    required this.socialUnlockAt,
    required this.friendCount,
    required this.followerCount,
    required this.language,
    required this.plan,
    required this.planUntil,
    required this.ownKeyProvider,
    required this.ownKeyHint,
    required this.smartPerDay,
    this.playAccount = '',
    this.paysThroughPlay = false,
  });

  final String id, email, displayName;
  final String? nickname;
  final bool shareFeed;
  final bool ageGateRequired, childMode, socialAvailable;
  final DateTime? socialUnlockAt;
  final int friendCount, followerCount;

  /// The language new cards are explained in. Already saved cards keep the
  /// language they were written in.
  final String language;

  /// 'pro' while the subscription is paid up, 'free' otherwise. Only the
  /// server ever decides this - nothing in the app can promote itself, and a
  /// phone with no network shows what it was last told rather than guessing.
  final String plan;
  final DateTime? planUntil;

  /// Which service the reader's own key is for, and its last few characters.
  /// The key itself is sealed on the server and never comes back, so there is
  /// nothing here worth stealing off a phone.
  final String? ownKeyProvider;
  final String? ownKeyHint;

  /// The free ceiling, as the server counts it. Read from the server rather
  /// than written here, so the number in the app can never disagree with the
  /// number that is actually enforced.
  final int smartPerDay;

  /// What Google Play keeps with a purchase instead of the account: the
  /// phone passes it when buying, so the purchase cannot be claimed by
  /// another account. Empty from an older server, and then nothing is sold.
  final String playAccount;

  /// Pro is paid for through Google Play on this account, so the app offers
  /// to manage that subscription rather than to buy another.
  final bool paysThroughPlay;

  bool get isPro => plan == 'pro';

  /// What other people see. Falls back to the Google name until a nickname is
  /// chosen, so nobody ever appears as a blank row.
  String get handle => nickname?.isNotEmpty == true
      ? nickname!
      : displayName.isNotEmpty
      ? displayName
      : email.split('@').first;

  bool get needsNickname =>
      socialAvailable && (nickname == null || nickname!.isEmpty);

  factory Profile.fromJson(Map<String, dynamic> json) {
    final profile = Profile._fromJson(json);
    // The edge reader translates on the phone itself for its first, instant
    // answer, and has to know into which language. It reads this preference.
    SharedPreferences.getInstance()
        .then((prefs) => prefs.setString('card_language', profile.language))
        .catchError((Object _) => false);
    return profile;
  }

  factory Profile._fromJson(Map<String, dynamic> json) => Profile(
    id: json['id'] as String? ?? '',
    email: json['email'] as String? ?? '',
    displayName: json['display_name'] as String? ?? '',
    nickname: (json['nickname'] as String?)?.trim().isEmpty == true
        ? null
        : json['nickname'] as String?,
    // Sharing is always opt-in. A missing value can only mean an older server,
    // and treating that as private is the safe direction.
    shareFeed: json['share_feed'] as bool? ?? false,
    ageGateRequired: json['age_gate_required'] as bool? ?? true,
    childMode: json['child_mode'] as bool? ?? false,
    socialAvailable: json['social_available'] as bool? ?? false,
    socialUnlockAt: DateTime.tryParse(
      (json['social_unlock_at'] as String?) ?? '',
    )?.toLocal(),
    friendCount: json['friend_count'] as int? ?? 0,
    followerCount: json['follower_count'] as int? ?? 0,
    language: (json['language'] as String?)?.trim().isNotEmpty == true
        ? json['language'] as String
        : 'ru',
    plan: (json['plan'] as String?) == 'pro' ? 'pro' : 'free',
    planUntil: DateTime.tryParse(
      (json['plan_until'] as String?) ?? '',
    )?.toLocal(),
    ownKeyProvider:
        (json['own_key'] as Map<String, dynamic>?)?['provider'] as String?,
    ownKeyHint: (json['own_key'] as Map<String, dynamic>?)?['hint'] as String?,
    smartPerDay:
        (json['limits'] as Map<String, dynamic>?)?['smart_per_day'] as int? ??
        10,
    playAccount: json['play_account'] as String? ?? '',
    paysThroughPlay: json['pays_through_play'] as bool? ?? false,
  );
}

/// What today has cost so far. Its own request on purpose: a screen that
/// wants nothing but the number should not have to fetch a whole profile for
/// it, and the number changes far more often than the profile does.
class Usage {
  const Usage({
    required this.plan,
    required this.smart,
    required this.perDay,
    required this.ownKey,
  });

  final String plan;
  final int smart;
  final int perDay;
  final String? ownKey;

  /// A paid account and an account reading on its own key both sit above the
  /// ceiling - the ceiling exists to cap what this service pays for.
  bool get unlimited => plan == 'pro' || ownKey != null;
  int get left => unlimited ? -1 : (perDay - smart).clamp(0, perDay);

  factory Usage.fromJson(Map<String, dynamic> json) => Usage(
    plan: (json['plan'] as String?) == 'pro' ? 'pro' : 'free',
    smart: json['smart'] as int? ?? 0,
    perDay: json['smart_per_day'] as int? ?? 10,
    ownKey: json['own_key'] as String?,
  );
}

/// Someone else, in a search result or a friends list.
class Person {
  const Person({
    required this.id,
    required this.nickname,
    required this.displayName,
    required this.wordCount,
    required this.following,
  });

  final String id;
  final String? nickname;
  final String displayName;
  final int wordCount;
  final bool following;

  String get handle => nickname?.isNotEmpty == true ? nickname! : displayName;

  Person copyWith({bool? following}) => Person(
    id: id,
    nickname: nickname,
    displayName: displayName,
    wordCount: wordCount,
    following: following ?? this.following,
  );

  factory Person.fromJson(Map<String, dynamic> json) => Person(
    id: json['id'] as String? ?? '',
    nickname: json['nickname'] as String?,
    displayName: json['display_name'] as String? ?? '',
    wordCount: json['word_count'] as int? ?? 0,
    following: json['following'] as bool? ?? false,
  );
}

/// A word somebody saved, as it appears in the shared feed.
class FeedItem {
  const FeedItem({
    required this.id,
    required this.authorId,
    required this.authorHandle,
    required this.mediaTitle,
    required this.word,
    required this.meaning,
    required this.line,
    required this.createdAt,
    required this.likeCount,
    required this.liked,
    required this.mine,
  });

  final String id, authorId, authorHandle, mediaTitle, word, meaning;
  final String? line;
  final DateTime createdAt;
  final int likeCount;
  final bool liked, mine;

  FeedItem copyWith({int? likeCount, bool? liked}) => FeedItem(
    id: id,
    authorId: authorId,
    authorHandle: authorHandle,
    mediaTitle: mediaTitle,
    word: word,
    meaning: meaning,
    line: line,
    createdAt: createdAt,
    likeCount: likeCount ?? this.likeCount,
    liked: liked ?? this.liked,
    mine: mine,
  );

  factory FeedItem.fromJson(Map<String, dynamic> json) {
    final selected = json['selected_text'] as String? ?? '';
    final word = RegExp(r'\S+\s+\S+').hasMatch(selected.trim())
        ? selected
        : (json['focus_phrase'] as String?)?.isNotEmpty == true
        ? json['focus_phrase'] as String
        : (json['focus_word'] as String?)?.isNotEmpty == true
        ? json['focus_word'] as String
        : selected;
    final whole = json['translation'] as String? ?? '';
    final focus = (json['focus_translation'] as String? ?? '').trim();
    // A phrase of several words keeps its whole meaning, as on a card.
    final phrase =
        word.trim().contains(' ') &&
        StudyCard.bare(word) == StudyCard.bare(selected);
    final meaning = RegExp(r'\S+\s+\S+').hasMatch(selected.trim())
        ? whole
        : focus.isNotEmpty &&
              !(phrase && !focus.contains(' ') && whole.isNotEmpty)
        ? focus
        : whole;
    final nickname = json['author_nickname'] as String?;
    final name = json['author_name'] as String? ?? '';
    return FeedItem(
      id: json['id'] as String? ?? '',
      authorId: json['author_id'] as String? ?? '',
      authorHandle: nickname?.isNotEmpty == true ? nickname! : name,
      mediaTitle: json['media_title'] as String? ?? '',
      word: word,
      meaning: meaning,
      line: StudyCard.bare(selected) == StudyCard.bare(word) ? null : selected,
      createdAt:
          DateTime.tryParse(json['created_at'] as String? ?? '')?.toLocal() ??
          DateTime.now(),
      likeCount: json['like_count'] as int? ?? 0,
      liked: json['liked'] as bool? ?? false,
      mine: json['mine'] as bool? ?? false,
    );
  }

  /// "2 h", "3 d" - short enough to sit at the end of a header row.
  String get age {
    final gap = DateTime.now().difference(createdAt);
    if (gap.inMinutes < 1) return 'now';
    if (gap.inMinutes < 60) return '${gap.inMinutes} min';
    if (gap.inHours < 24) return '${gap.inHours} h';
    if (gap.inDays < 7) return '${gap.inDays} d';
    return '${(gap.inDays / 7).floor()} w';
  }
}

/// A pending device pairing. The secret proves to the server that the poller
/// is the same program that asked for the code.
class PairingRequest {
  const PairingRequest({
    required this.baseUrl,
    required this.id,
    required this.code,
    required this.secret,
  });

  final String baseUrl, id, code, secret;

  /// What the QR encodes. The phone accepts this link or a typed code, so a
  /// scanner that mangles the URL still leaves the manual path working.
  String get qrPayload =>
      'subtitlenotes://pair?code=$code'
      '&api=${Uri.encodeComponent(baseUrl)}';

  /// Reads a scanned payload back into a code. Accepts the full link and a
  /// bare eight-character code.
  static String? codeFrom(String scanned) {
    final value = scanned.trim();
    if (value.isEmpty) return null;
    final uri = Uri.tryParse(value);
    final fromQuery = uri?.queryParameters['code'];
    final candidate = (fromQuery ?? value).trim().toUpperCase();
    return RegExp(r'^[A-Z0-9]{6,12}$').hasMatch(candidate) ? candidate : null;
  }

  /// The server address carried by a scanned link, when it has one.
  static String? apiFrom(String scanned) {
    final api = Uri.tryParse(scanned.trim())?.queryParameters['api'];
    if (api == null || api.isEmpty) return null;
    return api.startsWith('http') ? api : null;
  }
}

class ApiException implements Exception {
  ApiException(this.message, {this.expired = false, this.code = ''});
  final String message;

  /// The server's own name for the refusal. device_limit means a free
  /// account is already signed in on as many devices as it may be.
  final String code;
  bool get deviceLimit => code == 'device_limit';

  /// The server refused the session rather than the request. Everything else
  /// is worth showing to the reader; this one is worth acting on, because no
  /// amount of retrying will fix it.
  final bool expired;

  @override
  String toString() => message;
}

class SyncApi {
  const SyncApi(this.session);
  final Session session;

  Uri _uri(String path) =>
      Uri.parse('${session.baseUrl.replaceFirst(RegExp(r'/+$'), '')}$path');

  /// The interface language, so the server answers errors in it too. Set by
  /// the app whenever the language it shows changes.
  static String language = 'en';

  /// What every request says about itself: JSON, and in which language a
  /// refusal should come back.
  static Map<String, String> get plainHeaders => {
    'Content-Type': 'application/json',
    'X-App-Language': language,
  };

  Map<String, String> get _headers => {
    ...plainHeaders,
    'Authorization': 'Bearer ${session.token}',
  };

  static Future<Session> authenticate({
    required String baseUrl,
    required String email,
    required String password,
    required bool register,
    String displayName = '',
  }) async {
    final normalized = baseUrl.replaceFirst(RegExp(r'/+$'), '');
    if (!normalized.startsWith('https://')) {
      throw ApiException('Server address must start with https://');
    }
    try {
      final response = await http
          .post(
            Uri.parse('$normalized/auth/${register ? 'register' : 'login'}'),
            headers: plainHeaders,
            body: jsonEncode({
              'email': email.trim(),
              'password': password,
              'display_name': displayName.trim(),
            }),
          )
          .timeout(const Duration(seconds: 12));
      final body = _readMap(response);
      if (response.statusCode < 200 || response.statusCode >= 300) {
        throw _fail(body, response.statusCode);
      }
      final token = body['token'] as String? ?? '';
      if (token.isEmpty) {
        throw ApiException('The server did not return a session.');
      }
      return Session(baseUrl: normalized, token: token, email: email.trim());
    } catch (error) {
      if (error is ApiException) rethrow;
      throw ApiException(
        'Cannot reach the server. Check the address and Wi-Fi.',
      );
    }
  }

  /// How this device appears in the account's list of devices.
  static String get deviceName => Platform.isAndroid
      ? 'Android phone'
      : Platform.isWindows
      ? 'Windows computer'
      : Platform.isIOS
      ? 'iPhone'
      : 'Device';

  static Future<Session> authenticateGoogle({
    required String baseUrl,
    required String idToken,
    bool replaceOldest = false,
  }) async {
    final normalized = baseUrl.replaceFirst(RegExp(r'/+$'), '');
    if (!normalized.startsWith('https://')) {
      throw ApiException('Server address must start with https://');
    }
    try {
      final response = await http
          .post(
            Uri.parse('$normalized/auth/google'),
            headers: plainHeaders,
            body: jsonEncode({
              'id_token': idToken,
              'device_name': deviceName,
              if (replaceOldest) 'replace_oldest': true,
            }),
          )
          .timeout(const Duration(seconds: 12));
      final body = _readMap(response);
      if (response.statusCode < 200 || response.statusCode >= 300) {
        throw _fail(body, response.statusCode);
      }
      final token = body['token'] as String? ?? '';
      final user = body['user'] is Map ? body['user'] as Map : const {};
      if (token.isEmpty) {
        throw ApiException('The server did not return a session.');
      }
      return Session(
        baseUrl: normalized,
        token: token,
        email: user['email']?.toString() ?? '',
      );
    } catch (error) {
      if (error is ApiException) rethrow;
      throw ApiException(
        'Cannot reach the server. Check the address and Wi-Fi.',
      );
    }
  }

  Future<List<StudyCard>> cards({bool archived = false}) async {
    final response = await http
        .get(_uri('/selections?archived=$archived'), headers: _headers)
        .timeout(const Duration(seconds: 12));
    final value = jsonDecode(response.body);
    if (response.statusCode != 200 || value is! List) {
      throw _fail(value, response.statusCode);
    }
    return value
        .whereType<Map<String, dynamic>>()
        .map(StudyCard.fromJson)
        .toList();
  }

  Future<StudyDetail> detail(String id) async {
    final response = await http
        .get(_uri('/selections/$id'), headers: _headers)
        .timeout(const Duration(seconds: 12));
    final body = _readMap(response);
    if (response.statusCode != 200) {
      throw _fail(body, response.statusCode);
    }
    // Kept so the same card can be opened on the underground later.
    unawaited(DetailCache.save(id, body));
    return StudyDetail.fromJson(body);
  }

  /// Reads the saved line again with the server's slower, better model. The
  /// subtitle itself is never touched - only what was worked out from it.
  Future<StudyDetail> reread(String id) async {
    final response = await http
        .post(_uri('/selections/$id/reenrich'), headers: _headers)
        // The slow model on a long passage takes half a minute.
        .timeout(const Duration(seconds: 90));
    final body = _readMap(response);
    if (response.statusCode != 200) {
      throw _fail(body, response.statusCode);
    }
    unawaited(DetailCache.save(id, body));
    return StudyDetail.fromJson(body);
  }

  /// The reader's own wording for a card.
  ///
  /// It replaces the meaning on their own card at once and counts as a vote:
  /// when enough different people write the same thing for the same
  /// expression, the server starts giving it to everybody.
  Future<({StudyDetail card, int votes, int quorum})> suggest(
    String id,
    String text,
  ) async {
    final response = await http
        .post(
          _uri('/selections/$id/suggest'),
          headers: _headers,
          body: jsonEncode({'text': text.trim()}),
        )
        .timeout(const Duration(seconds: 15));
    final body = _readMap(response);
    if (response.statusCode != 200) throw _fail(body, response.statusCode);
    return (
      card: StudyDetail.fromJson(body),
      votes: body['votes'] as int? ?? 1,
      quorum: body['quorum'] as int? ?? 3,
    );
  }

  /// The words due to be met again, soonest first.
  Future<List<StudyCard>> due() async =>
      (await _getList('/review')).map(StudyCard.fromJson).toList();

  /// Records how a word went. "again" sends it back to the start of the
  /// ladder, "good" moves it one rung up, "easy" two.
  Future<void> reviewed(String id, String result) async {
    final response = await http
        .post(
          _uri('/selections/$id/review'),
          headers: _headers,
          body: jsonEncode({'result': result}),
        )
        .timeout(const Duration(seconds: 12));
    if (response.statusCode != 200) {
      throw _fail(_readMap(response), response.statusCode);
    }
  }

  Future<void> delete(String id) async {
    final response = await http
        .delete(_uri('/selections/$id'), headers: _headers)
        .timeout(const Duration(seconds: 12));
    if (response.statusCode != 204) {
      throw _fail(_readMap(response), response.statusCode);
    }
  }

  Future<void> setArchived(String id, {required bool archived}) async {
    final response = await http
        .patch(
          _uri('/selections/$id/archive'),
          headers: _headers,
          body: jsonEncode({'archived': archived}),
        )
        .timeout(const Duration(seconds: 12));
    if (response.statusCode != 200) {
      throw _fail(_readMap(response), response.statusCode);
    }
  }

  Future<void> capture({
    required String text,
    required String mediaTitle,
  }) async {
    final response = await http
        .post(
          _uri('/captures'),
          headers: _headers,
          body: jsonEncode({
            'client_key':
                'android-${DateTime.now().microsecondsSinceEpoch}-${text.hashCode}',
            'selected_text': text,
            'media_title': mediaTitle.isEmpty
                ? 'Android selection'
                : mediaTitle,
          }),
        )
        .timeout(const Duration(seconds: 15));
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw _fail(_readMap(response), response.statusCode);
    }
  }

  /// Desktop side of pairing: ask the server for a code, then wait for the
  /// phone to approve it. No account credentials ever touch this computer.
  static Future<PairingRequest> startPairing({
    required String baseUrl,
    required String deviceName,
  }) async {
    final normalized = baseUrl.replaceFirst(RegExp(r'/+$'), '');
    try {
      final response = await http
          .post(
            Uri.parse('$normalized/pairings/start'),
            headers: plainHeaders,
            body: jsonEncode({'device_name': deviceName}),
          )
          .timeout(const Duration(seconds: 12));
      final body = _readMap(response);
      if (response.statusCode < 200 || response.statusCode >= 300) {
        throw _fail(body, response.statusCode);
      }
      final id = body['pairing_id'] as String? ?? '';
      final code = body['code'] as String? ?? '';
      final secret = body['request_secret'] as String? ?? '';
      if (id.isEmpty || code.isEmpty || secret.isEmpty) {
        throw ApiException('The server did not create a pairing code.');
      }
      return PairingRequest(
        baseUrl: normalized,
        id: id,
        code: code,
        secret: secret,
      );
    } catch (error) {
      if (error is ApiException) rethrow;
      throw ApiException('Cannot reach the server. Check your connection.');
    }
  }

  /// Returns the session once the phone has approved, or null while waiting.
  static Future<Session?> pollPairing(PairingRequest request) async {
    final response = await http
        .post(
          Uri.parse('${request.baseUrl}/pairings/poll'),
          headers: plainHeaders,
          body: jsonEncode({
            'pairing_id': request.id,
            'request_secret': request.secret,
          }),
        )
        .timeout(const Duration(seconds: 12));
    final body = _readMap(response);
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw _fail(body, response.statusCode);
    }
    if (body['status'] != 'connected') return null;
    final user = body['user'] is Map ? body['user'] as Map : const {};
    return Session(
      baseUrl: request.baseUrl,
      token: body['token'] as String? ?? '',
      email: user['email']?.toString() ?? '',
    );
  }

  /// Posts an already-prepared selection payload. Used to drain the desktop
  /// outbox; the server deduplicates by client key, so a resend is harmless.
  /// Sends a selection the VLC helper parked while this computer was offline.
  ///
  /// `/captures`, not `/selections`: the cloud detects which language the
  /// subtitle was in and derives the card itself, where `/selections` would
  /// store whatever the local dictionary made of it - which is how an English
  /// line could end up filed as its own translation. The Python side has sent
  /// these to `/captures` for a while; this one had not caught up.
  Future<void> postSelection(Map<String, dynamic> payload) async {
    final response = await http
        .post(_uri('/captures'), headers: _headers, body: jsonEncode(payload))
        .timeout(const Duration(seconds: 15));
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw _fail(_readMap(response), response.statusCode);
    }
  }

  // ---- profile, people and the shared feed --------------------------------

  Future<Profile> me() async => Profile.fromJson(await _get('/me'));

  Future<Profile> updateProfile({
    String? nickname,
    bool? shareFeed,
    bool acceptUgcTerms = false,
    String? language,
  }) async {
    final response = await http
        .patch(
          _uri('/me'),
          headers: _headers,
          // Only the fields actually being changed are sent, so updating the
          // sharing switch can never overwrite a nickname.
          body: jsonEncode({
            if (nickname != null) 'nickname': nickname.trim(),
            'share_feed': ?shareFeed,
            'accept_ugc_terms': acceptUgcTerms,
            'language': ?language,
          }),
        )
        .timeout(const Duration(seconds: 12));
    final body = _readMap(response);
    if (response.statusCode != 200) {
      throw _fail(body, response.statusCode);
    }
    return Profile.fromJson(body);
  }

  /// The server derives and stores the future social-access date, rather than
  /// retaining this birthday. Child learning mode also records a guardian's
  /// acknowledgement before the private account is enabled.
  Future<Profile> completeAgeGate({
    required DateTime birthDate,
    required bool guardianAcknowledged,
  }) async {
    final day =
        '${birthDate.year.toString().padLeft(4, '0')}-'
        '${birthDate.month.toString().padLeft(2, '0')}-'
        '${birthDate.day.toString().padLeft(2, '0')}';
    final response = await http
        .post(
          _uri('/me/age-gate'),
          headers: _headers,
          body: jsonEncode({
            'birth_date': day,
            'guardian_acknowledged': guardianAcknowledged,
          }),
        )
        .timeout(const Duration(seconds: 12));
    final body = _readMap(response);
    if (response.statusCode != 200) throw _fail(body, response.statusCode);
    return Profile.fromJson(body);
  }

  Future<Usage> usage() async => Usage.fromJson(await _get('/usage'));

  /// Hands over a key the reader owns. It is sealed on the server the moment
  /// it arrives and never comes back - what returns is the service it belongs
  /// to and its last few characters, which is all a person needs to recognise
  /// which key is in place.
  Future<Profile> setAiKey({
    required String provider,
    required String key,
  }) async {
    final response = await http
        .put(
          _uri('/ai-key'),
          headers: _headers,
          body: jsonEncode({'provider': provider, 'key': key}),
        )
        .timeout(const Duration(seconds: 15));
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw _fail(_readMap(response), response.statusCode);
    }
    return me();
  }

  /// A purchase Google Play just reported. The server asks Google what the
  /// token is - the phone's word for it is never enough - and answers with
  /// the account as it now stands.
  Future<Profile> confirmPlayPurchase(String purchaseToken) async {
    final response = await http
        .post(
          _uri('/billing/play'),
          headers: _headers,
          body: jsonEncode({'purchase_token': purchaseToken}),
        )
        .timeout(const Duration(seconds: 30));
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw _fail(_readMap(response), response.statusCode);
    }
    return me();
  }

  Future<Profile> clearAiKey() async {
    final response = await http
        .delete(_uri('/ai-key'), headers: _headers)
        .timeout(const Duration(seconds: 15));
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw _fail(_readMap(response), response.statusCode);
    }
    return me();
  }

  Future<List<Person>> searchPeople(String query) async => (await _getList(
    '/users/search?q=${Uri.encodeQueryComponent(query)}',
  )).map(Person.fromJson).toList();

  Future<List<Person>> friends() async =>
      (await _getList('/friends')).map(Person.fromJson).toList();

  /// This is private to the signed-in person and gives them a way to undo a
  /// safety block. Blocked people never appear in the ordinary people search.
  Future<List<Person>> blockedPeople() async =>
      (await _getList('/blocks')).map(Person.fromJson).toList();

  /// Erases the account and everything stored under it. There is no copy kept
  /// on the server afterwards, so nothing is left to restore.
  Future<void> deleteAccount() async {
    final response = await http
        .delete(_uri('/me'), headers: _headers)
        .timeout(const Duration(seconds: 20));
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw _fail(_readMap(response), response.statusCode);
    }
  }

  Future<void> setFriend(String id, {required bool add}) async {
    final uri = _uri('/friends/$id');
    final response =
        await (add
                ? http.post(uri, headers: _headers)
                : http.delete(uri, headers: _headers))
            .timeout(const Duration(seconds: 12));
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw _fail(_readMap(response), response.statusCode);
    }
  }

  /// Blocking is enforced by the server in search, friend actions and the
  /// shared feed. The app only removes the result immediately for a calmer UI.
  Future<void> setBlocked(String id, {required bool blocked}) async {
    final uri = _uri('/users/$id/block');
    final response =
        await (blocked
                ? http.post(uri, headers: _headers)
                : http.delete(uri, headers: _headers))
            .timeout(const Duration(seconds: 12));
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw _fail(_readMap(response), response.statusCode);
    }
  }

  /// A report carries only its reason and the public item/person the reader
  /// chose. It never sends the reporter's library or Google identity.
  Future<void> reportSafety({
    required String userId,
    String? selectionId,
    required String reason,
  }) async {
    final response = await http
        .post(
          _uri('/reports'),
          headers: _headers,
          body: jsonEncode({
            'user_id': userId,
            'selection_id': ?selectionId,
            'reason': reason,
          }),
        )
        .timeout(const Duration(seconds: 12));
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw _fail(_readMap(response), response.statusCode);
    }
  }

  Future<List<FeedItem>> feed() async =>
      (await _getList('/feed')).map(FeedItem.fromJson).toList();

  /// Returns the new like count.
  Future<int> setLike(String selectionId, {required bool liked}) async {
    final uri = _uri('/selections/$selectionId/like');
    final response =
        await (liked
                ? http.post(uri, headers: _headers)
                : http.delete(uri, headers: _headers))
            .timeout(const Duration(seconds: 12));
    final body = _readMap(response);
    if (response.statusCode != 200) {
      throw _fail(body, response.statusCode);
    }
    return body['like_count'] as int? ?? 0;
  }

  Future<Map<String, dynamic>> _get(String path) async {
    final response = await http
        .get(_uri(path), headers: _headers)
        .timeout(const Duration(seconds: 12));
    final body = _readMap(response);
    if (response.statusCode != 200) {
      throw _fail(body, response.statusCode);
    }
    return body;
  }

  Future<List<Map<String, dynamic>>> _getList(String path) async {
    final response = await http
        .get(_uri(path), headers: _headers)
        .timeout(const Duration(seconds: 12));
    final value = jsonDecode(response.body.isEmpty ? '[]' : response.body);
    if (response.statusCode != 200 || value is! List) {
      throw _fail(value, response.statusCode);
    }
    return value.whereType<Map<String, dynamic>>().toList();
  }

  Future<void> approvePairing(String code, {bool replaceOldest = false}) async {
    final response = await http
        .post(
          _uri('/pairings/approve'),
          headers: _headers,
          body: jsonEncode({
            'code': code.trim().toUpperCase(),
            if (replaceOldest) 'replace_oldest': true,
          }),
        )
        .timeout(const Duration(seconds: 12));
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw _fail(_readMap(response), response.statusCode);
    }
  }

  /// Where this account is signed in, and how many places a free one has.
  Future<DeviceList> devices() async =>
      DeviceList.fromJson(await _get('/devices'));

  Future<void> removeDevice(String id) async {
    final response = await http
        .delete(_uri('/devices/${Uri.encodeComponent(id)}'), headers: _headers)
        .timeout(const Duration(seconds: 12));
    if (response.statusCode != 200) {
      throw _fail(_readMap(response), response.statusCode);
    }
  }

  /// Gives this device's place back before signing out. Quiet on failure:
  /// signing out must work offline too.
  Future<void> leaveDevice() async {
    try {
      await http
          .post(_uri('/devices/leave'), headers: _headers)
          .timeout(const Duration(seconds: 6));
    } on Object {
      // The place frees itself after a long enough silence anyway.
    }
  }

  static Map<String, dynamic> _readMap(http.Response response) {
    final value = jsonDecode(response.body.isEmpty ? '{}' : response.body);
    return value is Map<String, dynamic> ? value : <String, dynamic>{};
  }

  /// Raised instead of a plain failure whenever the server says the session is
  /// no longer good, so the app can quietly sign in again rather than showing
  /// "Unauthorized" over an empty library.
  static ApiException _fail(dynamic body, int status) {
    final detail = _detail(body, status);
    return ApiException(
      detail,
      // A device disconnected on purpose must not sign itself straight back
      // in, so that refusal is not treated as a session that ran out.
      expired:
          status == 401 &&
          !(body is Map && body['code'] == 'device_disconnected'),
      code: body is Map ? (body['code']?.toString() ?? '') : '',
    );
  }

  static String _detail(dynamic value, int status) =>
      value is Map && value['detail'] != null
      ? value['detail'].toString()
      : 'Server error ($status)';
}

class DeviceRecord {
  const DeviceRecord({
    required this.id,
    required this.name,
    required this.lastSeen,
    required this.current,
  });
  final String id, name;
  final DateTime? lastSeen;
  final bool current;
}

class DeviceList {
  const DeviceList({
    required this.used,
    required this.limit,
    required this.devices,
  });
  final int used;

  /// Null on Pro: there is no ceiling to show.
  final int? limit;
  final List<DeviceRecord> devices;

  factory DeviceList.fromJson(Map<String, dynamic> json) => DeviceList(
    used: (json['devices_used'] as num?)?.toInt() ?? 0,
    limit: (json['device_limit'] as num?)?.toInt(),
    devices: [
      for (final item
          in (json['devices'] as List? ?? const []).whereType<Map>())
        DeviceRecord(
          id: item['id']?.toString() ?? '',
          name: item['name']?.toString() ?? '',
          lastSeen: DateTime.tryParse(item['last_seen_at']?.toString() ?? ''),
          current: item['current'] == true,
        ),
    ],
  );
}

class StudyCard {
  const StudyCard({
    required this.id,
    required this.mediaTitle,
    required this.season,
    required this.episode,
    required this.timecodeMs,
    required this.selectedText,
    required this.translation,
    required this.focusWord,
    required this.focusPhrase,
    required this.focusTranslation,
    required this.synonyms,
    required this.senseNote,
    required this.archived,
    required this.createdAt,
    this.context,
    this.practice = const [],
    this.reviewStep = 0,
  });
  final String id, mediaTitle, selectedText, translation;

  /// Real sentences that use the expression in this card's sense, sent with
  /// the practice queue: a review can then show it in a sentence never seen
  /// before instead of the scene it was saved from.
  final List<LifeSentence> practice;

  /// How many times in a row the card has been remembered (0 = new or just
  /// missed). Practice starts from the scene and moves to new sentences.
  final int reviewStep;

  /// The sentence a review shows instead of the scene, or null for the scene.
  /// A new card, or one just missed, is practised in its own scene - that is
  /// where the meaning was met. Once it has been remembered there, each later
  /// review puts it in another real sentence, a different one each time.
  LifeSentence? get practiceSentence => reviewStep < 1 || practice.isEmpty
      ? null
      : practice[(reviewStep - 1) % practice.length];
  final String? season, episode, focusWord, focusPhrase, focusTranslation;

  /// Other Russian words for the same sense. A translation like
  /// "эксклюзивный" teaches nothing on its own; "особый, только для избранных"
  /// is what the word actually means.
  final List<String> synonyms;

  /// The literal image behind a figurative expression, when there is one:
  /// "буквально: бросили под автобус".
  final String? senseNote;
  final int? timecodeMs;
  final bool archived;
  final DateTime createdAt;

  /// The complete subtitle line, when the source sent one. It keeps a
  /// polysemous word tied to the meaning that is actually practised.
  final String? context;

  factory StudyCard.fromJson(Map<String, dynamic> json) => StudyCard(
    id: json['id'] as String,
    mediaTitle: json['media_title'] as String? ?? 'Unknown title',
    season: json['season'] as String?,
    episode: json['episode'] as String?,
    timecodeMs: json['timecode_ms'] as int?,
    selectedText: json['selected_text'] as String? ?? '',
    translation: json['translation'] as String? ?? '',
    focusWord: json['focus_word'] as String?,
    focusPhrase: json['focus_phrase'] as String?,
    focusTranslation: json['focus_translation'] as String?,
    synonyms: (json['synonyms'] as List? ?? [])
        .map((value) => value.toString())
        .where((value) => value.isNotEmpty)
        .toList(),
    senseNote: (json['sense_note'] as String?)?.trim().isNotEmpty == true
        ? (json['sense_note'] as String).trim()
        : null,
    archived: json['archived'] as bool? ?? false,
    createdAt:
        DateTime.tryParse(json['created_at'] as String? ?? '')?.toLocal() ??
        DateTime.now(),
    context: (json['context'] as String?)?.trim().isNotEmpty == true
        ? (json['context'] as String).trim()
        : null,
    practice: LifeSentence.listFrom(json['practice']),
    reviewStep: (json['review_step'] as num?)?.toInt() ?? 0,
  );

  Map<String, dynamic> toJson() => {
    'id': id,
    'media_title': mediaTitle,
    'season': season,
    'episode': episode,
    'timecode_ms': timecodeMs,
    'selected_text': selectedText,
    'translation': translation,
    'focus_word': focusWord,
    'focus_phrase': focusPhrase,
    'focus_translation': focusTranslation,
    'synonyms': synonyms,
    'sense_note': senseNote,
    'archived': archived,
    'created_at': createdAt.toIso8601String(),
    'context': context,
    if (practice.isNotEmpty)
      'practice': [for (final sentence in practice) sentence.toJson()],
    if (reviewStep > 0) 'review_step': reviewStep,
  };

  /// Season/episode/timecode as separate chips rather than one pipe-joined
  /// string, so the card can lay them out instead of printing a run-on line.
  List<String> get sourceChips => [
    if (season != null) 'S$season',
    if (episode != null) 'E$episode',
    if (timecodeMs != null) timecode(timecodeMs!),
  ];

  String get learningLabel => selectedText.trim().isNotEmpty
      ? selectedText
      : focusPhrase?.isNotEmpty == true
      ? focusPhrase!
      : focusWord ?? '';

  /// True when the saved selection is a full phrase rather than a single word.
  bool get isSentenceSelection =>
      RegExp(r'\S+\s+\S+').hasMatch(selectedText.trim());

  String get cardTitle => learningLabel;

  String get cardTranslation =>
      translation.trim().isNotEmpty ? translation : focusTranslation ?? '';

  /// A keyword is supporting metadata, never a reason to replace the exact
  /// subtitle and its translation. Reject grammatical glue returned by older
  /// server versions (for example "and" in "and basically goes like this").
  String? get usefulKeyword {
    final raw = focusWord?.trim() ?? '';
    if (raw.isEmpty || !RegExp(r'[\p{L}]', unicode: true).hasMatch(raw)) {
      return null;
    }
    // Older responses sometimes stored the entire selected sentence as a
    // "key word". That duplicates the subtitle and teaches no word at all.
    // Expressions belong in focusPhrase, not in the Key word section.
    if (RegExp(r'\S+\s+\S+').hasMatch(raw)) return null;
    const englishGlue = {
      'a',
      'an',
      'and',
      'as',
      'at',
      'be',
      'but',
      'by',
      'for',
      'from',
      'in',
      'is',
      'it',
      'its',
      'of',
      'on',
      'or',
      'the',
      'this',
      'to',
      'was',
      'were',
      'with',
    };
    if (englishGlue.contains(raw.toLowerCase())) {
      // Existing cards can carry a stop word as their saved keyword. Recover
      // only when the highlighted text itself gives an unambiguous English
      // content word; never guess from the movie title or translation.
      final candidates = RegExp(r"[A-Za-z]+(?:'[A-Za-z]+)?")
          .allMatches(selectedText)
          .map((match) => match.group(0)!)
          .where((word) => !englishGlue.contains(word.toLowerCase()))
          .toList();
      if (candidates.isEmpty) return null;
      candidates.sort((a, b) => b.length.compareTo(a.length));
      return candidates.first;
    }
    return raw;
  }

  /// A short phrase picked word by word ("disputed functionality"): the
  /// thing to learn is all of it, so its meaning has to be all of it too.
  bool get isChosenPhrase =>
      isSentenceSelection && bare(learningLabel) == bare(selectedText);

  /// The meaning shown directly under the headword.
  ///
  /// Cards saved before the server answered phrases whole carry a one-word
  /// meaning for a phrase ("спорный" under "disputed functionality"). The
  /// full reading of the phrase is already in [translation], so it is used.
  String get primaryMeaning {
    return cardTranslation;
  }

  /// The surrounding line, shown only when it adds something the headword and
  /// its meaning do not already say. Trailing punctuation and case are ignored
  /// in the comparison so a card does not quote "Explicitly." back at a
  /// headword that already reads "Explicitly".
  String? get contextLine {
    final text =
        (context?.trim().isNotEmpty == true ? context : selectedText)?.trim() ??
        '';
    if (text.isEmpty) return null;
    if (bare(text) == bare(learningLabel)) return null;
    return text;
  }

  /// Lower-cased, punctuation-free form used to tell two pieces of text apart
  /// for display purposes.
  static String bare(String value) => value
      .toLowerCase()
      .replaceAll(RegExp(r'''[\s.,!?;:'"«»„“”\---…()\[\]]+'''), ' ')
      .trim();

  Map<String, String> get companionMap => {
    'word': learningLabel,
    'translation': primaryMeaning,

    'source': mediaTitle,
  };
}

/// Getting a fresh session without bothering anybody.
///
/// A session eventually runs out. When it does, the phone is still signed in
/// to Google, so it can ask Google for a new identity token and trade that for
/// a new session - no screen, no interruption. Only if Google refuses does the
/// person see the sign-in screen again.
class SessionRenewal {
  static Future<Session?> attempt(Session old) async {
    try {
      await GoogleSignIn.instance.initialize(
        serverClientId: googleServerClientId,
      );
      final account = await GoogleSignIn.instance
          .attemptLightweightAuthentication();
      // `authentication` is already a value in google_sign_in 7.  Awaiting it
      // did nothing except leave the analyzer warning that stopped a release
      // build; a null account still means Google cannot restore this session.
      final idToken = account?.authentication.idToken;
      if (idToken == null || idToken.isEmpty) return null;
      final session = await SyncApi.authenticateGoogle(
        baseUrl: old.baseUrl,
        idToken: idToken,
      );
      await SessionStore.save(session);
      return session;
    } catch (_) {
      // Signed in with a code rather than Google, or offline: the sign-in
      // screen is the honest answer.
      return null;
    }
  }
}

class StudyCache {
  static String _key(Session session) =>
      'study_cards_${Uri.encodeComponent(session.email.toLowerCase())}';

  static Future<List<StudyCard>> load(Session session) async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_key(session));
    if (raw == null || raw.isEmpty) return const [];
    try {
      final value = jsonDecode(raw);
      if (value is! List) return const [];
      return value
          .whereType<Map>()
          .map((item) => StudyCard.fromJson(Map<String, dynamic>.from(item)))
          .toList();
    } catch (_) {
      return const [];
    }
  }

  static Future<void> save(Session session, List<StudyCard> cards) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(
      _key(session),
      jsonEncode(cards.map((card) => card.toJson()).toList()),
    );
  }
}

/// Everything a card holds, kept for the times there is no signal.
///
/// The list of words already survives offline; opening one of them used to say
/// "Details unavailable" and show nothing, which is exactly when someone on a
/// train wants to read the examples again. Every card that has been opened once
/// is kept, newest first, up to a few hundred - a few hundred kilobytes.
class DetailCache {
  static const _key = 'card_details';
  static const _limit = 300;

  static Future<Map<String, dynamic>?> load(String id) async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_key);
    if (raw == null || raw.isEmpty) return null;
    try {
      final value = jsonDecode(raw);
      if (value is! Map) return null;
      final item = value[id];
      return item is Map ? Map<String, dynamic>.from(item) : null;
    } catch (_) {
      return null;
    }
  }

  static Future<void> save(String id, Map<String, dynamic> detail) async {
    final prefs = await SharedPreferences.getInstance();
    Map<String, dynamic> all = {};
    try {
      final value = jsonDecode(prefs.getString(_key) ?? '{}');
      if (value is Map) all = Map<String, dynamic>.from(value);
    } catch (_) {
      all = {};
    }
    // Re-inserting moves the card to the end, so the oldest untouched ones are
    // the first to go when the cache is full.
    all.remove(id);
    all[id] = detail;
    while (all.length > _limit) {
      all.remove(all.keys.first);
    }
    await prefs.setString(_key, jsonEncode(all));
  }
}

/// An example sentence and, when the server could produce one, its Russian
/// translation. Older cards were stored as a bare string, so both shapes are
/// accepted and a card saved before the change still renders.
class StudyExample {
  const StudyExample({required this.text, this.translation, this.source});

  final String text;
  final String? translation;

  /// Where a real sentence lives (Tatoeba); null for one the model wrote.
  final Uri? source;

  factory StudyExample.fromJson(dynamic value) {
    if (value is Map) {
      final translation = value['translation']?.toString().trim();
      return StudyExample(
        text: value['text']?.toString().trim() ?? '',
        translation: translation?.isNotEmpty == true ? translation : null,
      );
    }
    // Legacy rows packed both halves into "sentence - перевод".
    final raw = value.toString().trim();
    for (final separator in const [' - ', ' - ', ' -- ']) {
      final index = raw.indexOf(separator);
      if (index > 0) {
        return StudyExample(
          text: raw.substring(0, index).trim(),
          translation: raw.substring(index + separator.length).trim(),
        );
      }
    }
    return StudyExample(text: raw);
  }
}

class StudyDetail extends StudyCard {
  const StudyDetail({
    required super.id,
    required super.mediaTitle,
    required super.season,
    required super.episode,
    required super.timecodeMs,
    required super.selectedText,
    required super.translation,
    required super.focusWord,
    required super.focusPhrase,
    required super.focusTranslation,
    required super.synonyms,
    required super.senseNote,
    required super.archived,
    required super.createdAt,
    super.context,
    super.practice,
    super.reviewStep,
    required this.variants,
    required this.examples,
    this.explain,
    this.contextTranslation,
    this.refining = false,
    this.examplesPending = false,
    this.lifeSame = const [],
    this.lifeOther = const [],
  });
  final List<String> variants;
  final List<StudyExample> examples;

  /// Sentences people wrote, from Tatoeba, that use the expression in the
  /// same sense as this scene - and ones that use the same words for
  /// something else, each with that other sense. Sorted by the server.
  final List<LifeSentence> lifeSame;
  final List<LifeSentence> lifeOther;

  /// The examples the card shows: real sentences in this scene's sense
  /// first, then the model's to make up three, never the same sentence
  /// twice. One list, so the card never shows two blocks of examples.
  List<StudyExample> get shownExamples {
    String key(String text) => text
        .toLowerCase()
        .replaceAll(RegExp(r'[^\p{L}\p{N}]+', unicode: true), ' ')
        .trim();
    final seen = <String>{};
    final shown = <StudyExample>[];
    for (final example in [
      for (final sentence in lifeSame)
        StudyExample(
          text: sentence.text,
          translation: sentence.translation,
          source: sentence.source,
        ),
      ...examples,
    ]) {
      if (shown.length == 3) break;
      if (seen.add(key(example.text))) shown.add(example);
    }
    return shown;
  }

  /// Why the meaning is the right one in this line, written by the server's
  /// slow pass. Null on cards it has not read again yet.
  final String? explain;

  /// The whole scene line, in the reader's language.
  final String? contextTranslation;

  /// The server is reading this card again right now; a second look in a few
  /// seconds finds the explanation and the examples.
  final bool refining;

  /// The reading is there, the real sentences are being sorted right now
  /// (they fill in after the reading, never before it). A look in a few
  /// seconds finds them; nothing has to be asked for.
  final bool examplesPending;

  factory StudyDetail.fromJson(Map<String, dynamic> json) {
    final card = StudyCard.fromJson(json);
    return StudyDetail(
      id: card.id,
      mediaTitle: card.mediaTitle,
      season: card.season,
      episode: card.episode,
      timecodeMs: card.timecodeMs,
      selectedText: card.selectedText,
      translation: card.translation,
      focusWord: card.focusWord,
      focusPhrase: card.focusPhrase,
      focusTranslation: card.focusTranslation,
      synonyms: card.synonyms,
      senseNote: card.senseNote,
      archived: card.archived,
      createdAt: card.createdAt,
      context: card.context,
      practice: card.practice,
      reviewStep: card.reviewStep,
      variants: (json['variants'] as List? ?? [])
          .map((e) => e.toString())
          .toList(),
      examples: (json['examples'] as List? ?? [])
          .map(StudyExample.fromJson)
          .where((example) => example.text.isNotEmpty)
          .toList(),
      explain: _text(json['explain']),
      contextTranslation: _text(json['context_translation']),
      refining: json['refining'] == true,
      examplesPending: json['examples_pending'] == true,
      lifeSame: LifeSentence.listFrom((json['life'] as Map?)?['same']),
      lifeOther: LifeSentence.listFrom((json['life'] as Map?)?['other']),
    );
  }

  static String? _text(Object? value) {
    final text = (value as String? ?? '').trim();
    return text.isEmpty ? null : text;
  }
}

/// One real sentence from Tatoeba, with a human translation, and for one
/// that uses the words differently, what they mean there.
class LifeSentence {
  const LifeSentence({
    required this.id,
    required this.text,
    required this.translation,
    this.sense,
  });

  final int id;
  final String text, translation;
  final String? sense;

  /// Where the sentence lives on Tatoeba, which its licence asks to show.
  Uri get source => Uri.parse('https://tatoeba.org/en/sentences/show/$id');

  Map<String, dynamic> toJson() => {
    'id': id,
    'text': text,
    'translation': translation,
    if (sense != null) 'sense': sense,
  };

  static List<LifeSentence> listFrom(Object? value) =>
      (value is List ? value : const [])
          .whereType<Map>()
          .map(
            (item) => LifeSentence(
              id: (item['id'] as num?)?.toInt() ?? 0,
              text: (item['text'] as String? ?? '').trim(),
              translation: (item['translation'] as String? ?? '').trim(),
              sense: (item['sense'] as String?)?.trim().isEmpty == true
                  ? null
                  : (item['sense'] as String?)?.trim(),
            ),
          )
          .where(
            (item) =>
                item.id > 0 &&
                item.text.isNotEmpty &&
                item.translation.isNotEmpty,
          )
          .toList();
}

/// Where an expression stands in a sentence, as [start, end) - also when the
/// sentence inflects it, as long as each word keeps its beginning: "spill the
/// beans" is found in "He spilled the beans". A changed stem ("get" as "got")
/// is not found, and the sentence is shown without a highlight. Every word
/// of the expression must be there, in order, close together. Null when not.
(int, int)? expressionSpan(String sentence, String expression) {
  final lower = sentence.toLowerCase();
  final wanted = expression.trim().toLowerCase();
  if (wanted.isEmpty) return null;
  // As written, but whole words only: "cord" is not in "recorder".
  final letter = RegExp(r'[\p{L}\p{N}]', unicode: true);
  bool edge(int at) =>
      at < 0 || at >= lower.length || !letter.hasMatch(lower[at]);
  for (
    var exact = lower.indexOf(wanted);
    exact >= 0;
    exact = lower.indexOf(wanted, exact + 1)
  ) {
    if (edge(exact - 1) && edge(exact + wanted.length)) {
      return (exact, exact + wanted.length);
    }
  }
  final words = RegExp(r"[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*", unicode: true);
  final parts = words.allMatches(wanted).map((m) => m.group(0)!).toList();
  final tokens = words.allMatches(lower).toList();
  if (parts.isEmpty) return null;
  // A short word must be itself; a longer one keeps its beginning and may
  // change its last two letters or grow an ending ("spill" -> "spilled").
  bool fits(String token, String part) {
    if (part.length <= 3) return token == part;
    final stem = part.substring(0, part.length - 2 < 3 ? 3 : part.length - 2);
    return token.startsWith(stem) && token.length <= part.length + 4;
  }

  for (var first = 0; first < tokens.length; first++) {
    if (!fits(tokens[first].group(0)!, parts[0])) continue;
    var at = first;
    var matched = 1;
    // Each next word at most one word further on ("spill all the beans").
    while (matched < parts.length) {
      final next = [at + 1, at + 2].firstWhere(
        (index) =>
            index < tokens.length &&
            fits(tokens[index].group(0)!, parts[matched]),
        orElse: () => -1,
      );
      if (next < 0) break;
      at = next;
      matched++;
    }
    if (matched == parts.length) return (tokens[first].start, tokens[at].end);
  }
  return null;
}

String timecode(int milliseconds) {
  final seconds = milliseconds ~/ 1000;
  String pad(int number) => number.toString().padLeft(2, '0');
  final hours = seconds ~/ 3600;
  final rest = '${pad((seconds ~/ 60) % 60)}:${pad(seconds % 60)}';
  return hours == 0 ? rest : '${pad(hours)}:$rest';
}

enum AchievementTone { green, blue, amber, purple, red }

/// A cumulative goal with tiers. Nothing here expires or resets: progress only
/// ever moves forward, so putting the app down for a month costs nothing.
class Achievement {
  const Achievement({
    required this.id,
    required this.title,
    required this.icon,
    required this.tone,
    required this.tiers,
    required this.value,
    required this.goal,
  });

  final String id, title;
  final IconData icon;
  final AchievementTone tone;
  final List<int> tiers;
  final int value;

  /// The sentence shown under the title, as an English key with `%d` where
  /// the target goes. It is translated where it is drawn: this class has no
  /// widget tree to ask, and a sentence built here would be English forever.
  final String Function(int target) goal;

  /// Tiers already passed.
  int get level => tiers.where((tier) => value >= tier).length;
  bool get complete => level >= tiers.length;
  int get target => complete ? tiers.last : tiers[level];
  int get _floor => level == 0 ? 0 : tiers[level - 1];

  /// Fills from the previous tier to the next, so each level starts fresh
  /// instead of the bar crawling for the last hundred.
  double get progress =>
      complete ? 1 : ((value - _floor) / (target - _floor)).clamp(0.0, 1.0);

  String get description => goal(target);
}

/// One number for everything the library already knows: the words saved, the
/// ones retired to Learned, and the achievement tiers passed.
///
/// Deliberately not stored anywhere. A level held on the server would be one
/// more thing to keep in step with the words, one more thing to migrate and
/// one more thing that can disagree with what is on the screen; computed, it
/// is always exactly what the library says it is, and it costs a few additions
/// over a list that has just been built for the rest of the view.
///
/// Nothing about it nags. There is no streak to break, nothing expires, and a
/// month away costs nothing - the same promise the achievements already make.
class Level {
  const Level._({
    required this.number,
    required this.xp,
    required this.floor,
    required this.ceiling,
  });

  final int number, xp, floor, ceiling;

  int get into => xp - floor;
  int get span => ceiling - floor;
  double get progress => span <= 0 ? 1 : (into / span).clamp(0.0, 1.0);

  /// A word saved is the ordinary unit. Retiring one to Learned is worth three
  /// and a half of those, because that is the thing the app is actually for -
  /// and an achievement tier is worth six, so the long goals still move the
  /// number without a person ever having to chase them.
  static const perWord = 10;
  static const perLearned = 25;
  static const perTier = 60;

  /// Level L starts at 50·L·(L-1), so each level asks exactly a hundred more
  /// than the one before it: four or five arrive in the first evening, and the
  /// hundredth is still reachable rather than theatre.
  static int floorOf(int level) => 50 * level * (level - 1);

  factory Level.of(StudyStats stats) {
    final xp =
        stats.total * perWord +
        stats.learned * perLearned +
        stats.unlocked * perTier;
    var number = 1;
    // Bounded by the arithmetic itself: the gap grows by a hundred each time,
    // so even a library of tens of thousands settles in a few dozen steps.
    while (floorOf(number + 1) <= xp) {
      number++;
    }
    return Level._(
      number: number,
      xp: xp,
      floor: floorOf(number),
      ceiling: floorOf(number + 1),
    );
  }
}

/// Study statistics derived from the cards themselves. Every number is a plain
/// count of something the user actually saved.
class StudyStats {
  const StudyStats({
    required this.total,
    required this.active,
    required this.learned,
    required this.sources,
    required this.series,
    required this.phrases,
    required this.longestRun,
    required this.achievements,
  });

  final int total, active, learned, sources, series, phrases, longestRun;
  final List<Achievement> achievements;

  /// Closest achievement to its next tier - the one worth showing first.
  Achievement? get nextUp {
    final open = achievements.where((item) => !item.complete).toList()
      ..sort((a, b) => b.progress.compareTo(a.progress));
    return open.isEmpty ? null : open.first;
  }

  int get unlocked => achievements.fold(0, (sum, item) => sum + item.level);

  Level get level => Level.of(this);

  factory StudyStats.from(
    List<StudyCard> active, [
    List<StudyCard> archived = const [],
  ]) {
    final all = [...active, ...archived];
    final sources = all.map((card) => card.mediaTitle).toSet();
    final series = all
        .where((card) => card.season != null || card.episode != null)
        .map((card) => card.mediaTitle)
        .toSet();
    final phrases = all
        .where((card) => card.learningLabel.trim().contains(' '))
        .length;

    // Deepest single series: how many distinct episodes one show has given up.
    final episodesPerSeries = <String, Set<String>>{};
    for (final card in all) {
      if (card.season == null && card.episode == null) continue;
      (episodesPerSeries[card.mediaTitle] ??= {}).add(
        '${card.season ?? '-'}x${card.episode ?? '-'}',
      );
    }
    final longestRun = episodesPerSeries.values.fold<int>(
      0,
      (best, episodes) => episodes.length > best ? episodes.length : best,
    );

    return StudyStats(
      total: all.length,
      active: active.length,
      learned: archived.length,
      sources: sources.length,
      series: series.length,
      phrases: phrases,
      longestRun: longestRun,
      achievements: [
        Achievement(
          id: 'collector',
          title: 'Collector',
          icon: Icons.style_rounded,
          tone: AchievementTone.green,
          tiers: const [1, 10, 25, 50, 100, 250],
          value: all.length,
          goal: (target) =>
              target == 1 ? 'Save your first word' : 'Save %d words in total',
        ),
        Achievement(
          id: 'series',
          title: 'Channel surfer',
          icon: Icons.live_tv_rounded,
          tone: AchievementTone.purple,
          tiers: const [1, 3, 5, 10, 20],
          value: series.length,
          goal: (target) => target == 1
              ? 'Save a word from a series'
              : 'Take words from %d different series',
        ),
        Achievement(
          id: 'sources',
          title: 'Wide net',
          icon: Icons.movie_rounded,
          tone: AchievementTone.blue,
          tiers: const [2, 5, 10, 25],
          value: sources.length,
          goal: (target) => 'Catch words in %d different videos',
        ),
        Achievement(
          id: 'binge',
          title: 'Deep dive',
          icon: Icons.playlist_add_check_rounded,
          tone: AchievementTone.amber,
          tiers: const [3, 10, 25],
          value: longestRun,
          goal: (target) => 'Pick up words in %d episodes of one series',
        ),
        Achievement(
          id: 'phrases',
          title: 'Phrasebook',
          icon: Icons.format_quote_rounded,
          tone: AchievementTone.red,
          tiers: const [5, 15, 40],
          value: phrases,
          goal: (target) => 'Save %d expressions, not single words',
        ),
        Achievement(
          id: 'learned',
          title: 'Retired',
          icon: Icons.workspace_premium_rounded,
          tone: AchievementTone.green,
          tiers: const [1, 10, 30, 75],
          value: archived.length,
          goal: (target) => target == 1
              ? 'Move a word to Learned'
              : 'Move %d words to Learned',
        ),
      ],
    );
  }
}
