import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:in_app_purchase_android/billing_client_wrappers.dart';
import 'package:in_app_purchase_android/in_app_purchase_android.dart';
import 'package:translated_vlc_mobile/design/pro_celebration.dart';
import 'package:translated_vlc_mobile/design/tokens.dart';
import 'package:translated_vlc_mobile/pro_store.dart';
import 'package:translated_vlc_mobile/screens/pro_offers.dart';

/// A base plan the way Google Play describes it to the app.
ProOffer offer(String plan, String price, int micros) {
  final wrapper = ProductDetailsWrapper(
    description: '',
    name: 'Pro',
    productId: proProductId,
    productType: ProductType.subs,
    title: 'Pro',
    subscriptionOfferDetails: [
      SubscriptionOfferDetailsWrapper(
        basePlanId: plan,
        offerTags: const [],
        offerIdToken: 'token-$plan',
        pricingPhases: [
          PricingPhaseWrapper(
            billingCycleCount: 0,
            billingPeriod: plan == 'monthly' ? 'P1M' : 'P1Y',
            formattedPrice: price,
            priceAmountMicros: micros,
            priceCurrencyCode: 'EUR',
            recurrenceMode: RecurrenceMode.infiniteRecurring,
          ),
        ],
      ),
    ],
  );
  return ProOffer(
    details: GooglePlayProductDetails.fromProductDetails(wrapper).first,
    basePlan: plan,
  );
}

Widget host(Widget child) => MaterialApp(
  theme: buildTheme(AppColors.light, Brightness.light),
  home: Scaffold(body: SingleChildScrollView(child: child)),
);

void main() {
  final offers = [
    offer('monthly', '3,00 €', 3000000),
    offer('yearly', '24,00 €', 24000000),
  ];

  testWidgets('the card shows both prices, the saving and the terms', (
    tester,
  ) async {
    var plan = 'yearly';
    var bought = 0;
    var restored = 0;
    await tester.pumpWidget(
      host(
        StatefulBuilder(
          builder: (context, setState) => ProOffers(
            offers: offers,
            plan: plan,
            onPlan: (value) => setState(() => plan = value),
            buying: false,
            restoring: false,
            onBuy: () => bought++,
            onRestore: () => restored++,
          ),
        ),
      ),
    );
    expect(find.text('24,00 €'), findsOneWidget);
    expect(find.text('3,00 €'), findsOneWidget);
    // 24 a year against 3 a month is a third off, worked out from Google's
    // prices rather than written down.
    expect(find.text('−33%'), findsOneWidget);
    expect(
      find.text(
        'Renews automatically until you cancel. Cancel any time in Google Play.',
      ),
      findsOneWidget,
    );

    await tester.tap(find.text('Monthly'));
    await tester.pump();
    expect(plan, 'monthly');

    await tester.tap(find.text('Get Pro'));
    await tester.tap(find.text('Restore purchase'));
    expect(bought, 1);
    expect(restored, 1);
  });

  testWidgets('the yearly plan is found by its period, whatever its id', (
    tester,
  ) async {
    var plan = 'annual';
    await tester.pumpWidget(
      host(
        StatefulBuilder(
          builder: (context, setState) => ProOffers(
            offers: [offers.first, offer('annual', '24,00 €', 24000000)],
            plan: plan,
            onPlan: (value) => setState(() => plan = value),
            buying: false,
            restoring: false,
            onBuy: () {},
            onRestore: () {},
          ),
        ),
      ),
    );
    expect(find.text('Yearly'), findsOneWidget);
    expect(find.text('−33%'), findsOneWidget);
    await tester.tap(find.text('Monthly'));
    await tester.pump();
    expect(plan, 'monthly');
    await tester.tap(find.text('Yearly'));
    await tester.pump();
    expect(plan, 'annual');
  });

  testWidgets('a single plan shows without a saving badge', (tester) async {
    await tester.pumpWidget(
      host(
        ProOffers(
          offers: [offers.first],
          plan: 'yearly',
          onPlan: (_) {},
          buying: false,
          restoring: false,
          onBuy: () {},
          onRestore: () {},
        ),
      ),
    );
    expect(find.text('3,00 €'), findsOneWidget);
    expect(find.textContaining('%'), findsNothing);
  });

  testWidgets('the celebration plays through and Continue closes it', (
    tester,
  ) async {
    await tester.pumpWidget(
      MaterialApp(
        theme: buildTheme(AppColors.dark, Brightness.dark),
        home: Builder(
          builder: (context) => Center(
            child: TextButton(
              onPressed: () => showProCelebration(context),
              child: const Text('open'),
            ),
          ),
        ),
      ),
    );
    await tester.tap(find.text('open'));
    for (var i = 0; i < 40; i++) {
      await tester.pump(const Duration(milliseconds: 100));
    }
    // The last two words of the title never part.
    expect(find.text('Welcome to Pro'), findsOneWidget);
    await tester.tap(find.text('Continue'));
    await tester.pumpAndSettle(const Duration(milliseconds: 100));
    expect(find.text('Continue'), findsNothing);
    expect(find.text('open'), findsOneWidget);
  });

  testWidgets('with reduced motion the welcome is there at once', (
    tester,
  ) async {
    await tester.pumpWidget(
      MediaQuery(
        data: const MediaQueryData(disableAnimations: true),
        child: MaterialApp(
          theme: buildTheme(AppColors.dark, Brightness.dark),
          home: const ProCelebration(),
        ),
      ),
    );
    await tester.pump(const Duration(milliseconds: 16));
    expect(find.text('Continue'), findsOneWidget);
    expect(find.text('Welcome to Pro'), findsOneWidget);
  });
}
