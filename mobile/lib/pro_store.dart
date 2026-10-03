import 'dart:async';
import 'dart:io' show Platform;

import 'package:in_app_purchase/in_app_purchase.dart';
import 'package:in_app_purchase_android/in_app_purchase_android.dart';

import 'data.dart';

/// Pro bought inside the Android app, through Google Play.
///
/// Google takes the payment (Google Pay, a card on the Google account, a
/// carrier); the server then asks Google what the purchase is and turns Pro
/// on for the whole account, so the browser and the computer see it too. The
/// phone's own word for a purchase is never enough, and nothing here can make
/// an account Pro by itself.

/// The subscription and its two base plans, as set up in Play Console.
const proProductId = 'pro';
const proManageUrl =
    'https://play.google.com/store/account/subscriptions?sku=$proProductId&package=com.subtitlenotes';

/// One way to pay: a base plan with the price Google shows in the reader's
/// own currency.
class ProOffer {
  const ProOffer({required this.details, required this.basePlan});

  final GooglePlayProductDetails details;
  final String basePlan;

  /// Told apart by how often it bills (P1Y), not by its id: a base plan's
  /// period cannot be changed once it exists, so a wrong one is replaced by
  /// a new plan with a new id, and the app must not care what it is called.
  bool get yearly => _period == 'P1Y';

  String get _period {
    final index = details.subscriptionIndex;
    final all = details.productDetails.subscriptionOfferDetails;
    if (index == null || all == null) return '';
    final phases = all[index].pricingPhases;
    return phases.isEmpty ? '' : phases.last.billingPeriod;
  }

  String get price => details.price;
}

/// What happened to a purchase, for the screen that is showing it.
sealed class ProEvent {
  const ProEvent();
}

/// Google is waiting on the payment (a cash or bank method). Pro turns on
/// when Google confirms it, which can be minutes or days.
class ProPending extends ProEvent {
  const ProPending();
}

class ProConfirming extends ProEvent {
  const ProConfirming();
}

/// The server confirmed the purchase with Google. [fresh] is a purchase
/// just made (or restored on purpose), worth a celebration; a quiet
/// re-check of an old one is not.
class ProConfirmed extends ProEvent {
  const ProConfirmed(this.profile, {required this.fresh});
  final Profile profile;
  final bool fresh;
}

class ProCanceled extends ProEvent {
  const ProCanceled();
}

class ProFailed extends ProEvent {
  const ProFailed(this.message);
  final String? message;
}

class ProStore {
  ProStore._();
  static final instance = ProStore._();

  /// Only the Android app sells Pro; the computer has no store here.
  static bool get supported => Platform.isAndroid;

  final _events = StreamController<ProEvent>.broadcast();
  Stream<ProEvent> get events => _events.stream;

  StreamSubscription<List<PurchaseDetails>>? _purchases;
  SyncApi? _api;
  bool _restoreAsked = false;

  InAppPurchase get _iap => InAppPurchase.instance;

  /// Starts listening for purchases, including ones Google delivers late (a
  /// payment that cleared after the app was closed). Safe to call often.
  void attach(SyncApi api) {
    _api = api;
    if (!supported) return;
    _purchases ??= _iap.purchaseStream.listen(
      _handle,
      onError: (Object error) => _events.add(const ProFailed(null)),
    );
  }

  /// The base plans on sale, monthly first. Empty when Google Play is not
  /// there (an emulator without it, a phone without a Google account) or the
  /// subscription is not set up yet - and then the app simply sells nothing.
  Future<List<ProOffer>> offers() async {
    if (!supported) return const [];
    try {
      if (!await _iap.isAvailable()) return const [];
      final response = await _iap.queryProductDetails({proProductId});
      final offers = <ProOffer>[];
      for (final details
          in response.productDetails.whereType<GooglePlayProductDetails>()) {
        final index = details.subscriptionIndex;
        final all = details.productDetails.subscriptionOfferDetails;
        if (index == null || all == null) continue;
        final offer = all[index];
        // Base plans only. A promotional offer on top of one would show up
        // as a third, confusing price.
        if (offer.offerId != null) continue;
        offers.add(ProOffer(details: details, basePlan: offer.basePlanId));
      }
      offers.sort((a, b) => (a.yearly ? 1 : 0) - (b.yearly ? 1 : 0));
      return offers;
    } catch (_) {
      return const [];
    }
  }

  /// Opens Google's payment sheet. The answer arrives on [events].
  Future<void> buy(ProOffer offer, {required String account}) async {
    _restoreAsked = false;
    final started = await _iap.buyNonConsumable(
      purchaseParam: GooglePlayPurchaseParam(
        productDetails: offer.details,
        offerToken: offer.details.offerToken,
        applicationUserName: account.isEmpty ? null : account,
      ),
    );
    if (!started) _events.add(const ProFailed(null));
  }

  /// Finds a subscription this Google account already has. [quiet] is the
  /// check made whenever the Pro screen opens: it reports success but keeps
  /// its failures to itself, since nobody asked for it.
  Future<void> restore({required String account, bool quiet = false}) async {
    if (!supported) return;
    _restoreAsked = !quiet;
    try {
      await _iap.restorePurchases(
        applicationUserName: account.isEmpty ? null : account,
      );
    } catch (_) {
      if (!quiet) _events.add(const ProFailed(null));
    }
  }

  Future<void> _handle(List<PurchaseDetails> purchases) async {
    for (final purchase in purchases) {
      if (purchase.productID != proProductId) continue;
      switch (purchase.status) {
        case PurchaseStatus.pending:
          _events.add(const ProPending());
        case PurchaseStatus.canceled:
          if (purchase.pendingCompletePurchase) {
            await _iap.completePurchase(purchase);
          }
          _events.add(const ProCanceled());
        case PurchaseStatus.error:
          _events.add(ProFailed(purchase.error?.message));
        case PurchaseStatus.purchased:
        case PurchaseStatus.restored:
          await _confirm(purchase);
      }
    }
  }

  Future<void> _confirm(PurchaseDetails purchase) async {
    final api = _api;
    if (api == null) return;
    final fresh =
        purchase.status == PurchaseStatus.purchased || _restoreAsked;
    _events.add(const ProConfirming());
    try {
      final profile = await api.confirmPlayPurchase(
        purchase.verificationData.serverVerificationData,
      );
      // Acknowledged only once the server has the purchase on the account:
      // an unacknowledged purchase is refunded by Google after three days,
      // which is the right outcome if it never reached the account.
      if (purchase.pendingCompletePurchase) {
        await _iap.completePurchase(purchase);
      }
      _events.add(ProConfirmed(profile, fresh: fresh));
    } on ApiException catch (error) {
      if (fresh) _events.add(ProFailed(error.message));
    } catch (_) {
      if (fresh) _events.add(const ProFailed(null));
    }
  }
}
