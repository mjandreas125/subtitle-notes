import 'package:flutter/material.dart';

import '../design/components.dart';
import '../design/tokens.dart';
import '../i18n.dart';
import '../pro_store.dart';

/// What Pro gives, the two prices Google Play shows in the reader's own
/// currency, and one button. The terms of renewal sit right under it, where
/// a person deciding can read them - not behind a link.
class ProOffers extends StatelessWidget {
  const ProOffers({
    required this.offers,
    required this.plan,
    required this.onPlan,
    required this.buying,
    required this.restoring,
    required this.onBuy,
    required this.onRestore,
    super.key,
  });

  final List<ProOffer> offers;

  /// The chosen base plan's id.
  final String plan;
  final ValueChanged<String> onPlan;
  final bool buying, restoring;
  final VoidCallback onBuy, onRestore;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    ProOffer? find(bool yearly) {
      for (final offer in offers) {
        if (offer.yearly == yearly) return offer;
      }
      return null;
    }

    final monthly = find(false), yearly = find(true);
    // The saving is worked out from Google's own prices for this reader, so
    // it is true in every currency rather than a number written here.
    final saving = monthly != null && yearly != null && monthly.details.rawPrice > 0
        ? (100 * (1 - yearly.details.rawPrice / (monthly.details.rawPrice * 12))).round()
        : 0;

    return AppCard(
      color: c.amberWash,
      borderColor: c.amber.withValues(alpha: 0.45),
      padding: const EdgeInsets.all(AppSpace.lg),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          for (final line in const [
            'No daily limit on careful translations',
            'Any number of devices at once',
            'The same Director’s Cut in the browser and on the computer',
          ]) ...[
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Padding(
                  padding: const EdgeInsets.only(top: 1),
                  child: Icon(Icons.check_circle_rounded, size: 20, color: c.amber),
                ),
                const SizedBox(width: AppSpace.sm),
                Expanded(
                  child: Text(
                    context.t(line),
                    style: font(size: 14, weight: 700, color: c.ink, height: 1.4),
                  ),
                ),
              ],
            ),
            const SizedBox(height: AppSpace.sm),
          ],
          const SizedBox(height: AppSpace.xs),
          Row(
            children: [
              if (yearly != null)
                Expanded(
                  child: _PlanTile(
                    title: context.t('Yearly'),
                    price: yearly.price,
                    period: context.t('a year'),
                    badge: saving >= 5 ? '−$saving%' : null,
                    selected: plan == yearly.basePlan,
                    onTap: () => onPlan(yearly.basePlan),
                  ),
                ),
              if (yearly != null && monthly != null)
                const SizedBox(width: AppSpace.sm),
              if (monthly != null)
                Expanded(
                  child: _PlanTile(
                    title: context.t('Monthly'),
                    price: monthly.price,
                    period: context.t('a month'),
                    selected: plan == monthly.basePlan || yearly == null,
                    onTap: () => onPlan(monthly.basePlan),
                  ),
                ),
            ],
          ),
          const SizedBox(height: AppSpace.lg),
          PushButton(
            label: context.t('Get Director’s Cut'),
            icon: Icons.movie_filter_rounded,
            tone: PushTone.amber,
            loading: buying,
            onPressed: buying ? null : onBuy,
          ),
          const SizedBox(height: AppSpace.sm),
          Text(
            context.t(
              'Renews automatically until you cancel. Cancel any time in Google Play.',
            ),
            textAlign: TextAlign.center,
            style: font(size: 12, weight: 600, color: c.ink3, height: 1.4),
          ),
          Center(
            child: TextButton(
              onPressed: restoring ? null : onRestore,
              child: Text(
                context.t('Restore purchase'),
                style: font(size: 13, weight: 800, color: c.ink2),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _PlanTile extends StatelessWidget {
  const _PlanTile({
    required this.title,
    required this.price,
    required this.period,
    required this.selected,
    required this.onTap,
    this.badge,
  });

  final String title, price, period;
  final String? badge;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Squish(
      onTap: onTap,
      child: Semantics(
        selected: selected,
        button: true,
        label: '$title, $price $period',
        child: AnimatedContainer(
          duration: AppMotion.quick,
          curve: AppMotion.enter,
          padding: const EdgeInsets.fromLTRB(14, 12, 14, 14),
          decoration: BoxDecoration(
            color: selected ? c.surface : c.surface.withValues(alpha: 0.55),
            borderRadius: AppRadius.cardR,
            border: Border.all(
              color: selected ? c.amber : c.line,
              width: selected ? 2.4 : 1.2,
            ),
            boxShadow: selected
                ? [
                    BoxShadow(
                      color: c.amber.withValues(alpha: 0.28),
                      blurRadius: 18,
                      offset: const Offset(0, 6),
                    ),
                  ]
                : const [],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Expanded(
                    child: Text(
                      title,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: font(size: 14, weight: 800, color: c.ink2),
                    ),
                  ),
                  if (badge != null)
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                      decoration: BoxDecoration(
                        color: c.amber,
                        borderRadius: BorderRadius.circular(AppRadius.chip),
                      ),
                      child: Text(
                        badge!,
                        style: font(size: 11, weight: 900, color: c.onAmber),
                      ),
                    ),
                ],
              ),
              const SizedBox(height: 6),
              FittedBox(
                fit: BoxFit.scaleDown,
                alignment: Alignment.centerLeft,
                child: Text(
                  price,
                  style: font(size: 22, weight: 900, color: c.ink, height: 1.1),
                ),
              ),
              Text(
                period,
                style: font(size: 12, weight: 700, color: c.ink3),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
