import 'package:flutter/material.dart';

import '../design/components.dart';
import '../design/tokens.dart';
import '../i18n.dart';
import 'phone_copy.dart';

/// A single invitation on the Library screen, not a surprise permission
/// dialog. The gesture itself was shown in the tour; this says what is left
/// to switch on and opens the guided setup.
class PhoneSetupCard extends StatelessWidget {
  const PhoneSetupCard({
    required this.disclosureAccepted,
    required this.accessibilityEnabled,
    required this.mediaEnabled,
    required this.onStart,
    super.key,
  });

  final bool disclosureAccepted;
  final bool accessibilityEnabled;
  final bool mediaEnabled;
  final VoidCallback onStart;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return AppCard(
      padding: const EdgeInsets.fromLTRB(
        AppSpace.lg,
        AppSpace.lg,
        AppSpace.lg,
        AppSpace.xl,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              IconTile(
                icon: Icons.subtitles_rounded,
                color: c.green,
                background: c.greenWash,
              ),
              const SizedBox(width: AppSpace.md),
              Expanded(
                child: Text(
                  context.t('Translate in any player'),
                  style: AppText.word(c.ink),
                ),
              ),
            ],
          ),
          const SizedBox(height: AppSpace.md),
          Text(
            setupCopy(context, SetupCopy.cardBody),
            style: AppText.bodySoft(c.ink2),
          ),
          const SizedBox(height: AppSpace.lg),
          _PermissionLine(
            complete: disclosureAccepted && accessibilityEnabled,
            index: 1,
            label: setupCopy(context, SetupCopy.accessTitle),
          ),
          const SizedBox(height: AppSpace.sm),
          _PermissionLine(
            complete: mediaEnabled,
            index: 2,
            label: context.t('Allow playback control'),
          ),
          const SizedBox(height: AppSpace.lg),
          PushButton(
            label: context.t('Continue'),
            icon: Icons.arrow_forward_rounded,
            onPressed: onStart,
          ),
        ],
      ),
    );
  }
}

class _PermissionLine extends StatelessWidget {
  const _PermissionLine({
    required this.complete,
    required this.index,
    required this.label,
  });

  final bool complete;
  final int index;
  final String label;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Row(
      children: [
        Container(
          width: 26,
          height: 26,
          alignment: Alignment.center,
          decoration: BoxDecoration(
            color: complete ? c.green : c.surfaceAlt,
            shape: BoxShape.circle,
            border: Border.all(color: complete ? c.green : c.line),
          ),
          child: complete
              ? Icon(Icons.check_rounded, size: 17, color: c.onGreen)
              : Text(
                  '$index',
                  style: font(size: 12, weight: 800, color: c.ink2),
                ),
        ),
        const SizedBox(width: AppSpace.sm),
        Expanded(child: Text(label, style: AppText.label(c.ink2))),
      ],
    );
  }
}
