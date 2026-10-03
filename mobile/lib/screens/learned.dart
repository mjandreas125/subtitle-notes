import 'package:flutter/material.dart';

import '../data.dart';
import '../design/components.dart';
import '../design/tokens.dart';
import '../i18n.dart';
import 'library.dart';

/// Words retired from active study. Kept as a first-class tab rather than an
/// icon in a header, so the reward for learning something is visible.
class LearnedTab extends StatelessWidget {
  const LearnedTab({
    required this.cards,
    required this.loading,
    required this.error,
    required this.onReload,
    required this.onRestore,
    required this.onRestoreCollapsed,
    super.key,
  });

  final List<StudyCard> cards;
  final bool loading;
  final Object? error;
  final Future<void> Function() onReload;
  final Future<bool> Function(StudyCard) onRestore;
  final Future<void> Function(StudyCard) onRestoreCollapsed;

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Column(
      children: [
        Container(
          padding: const EdgeInsets.fromLTRB(
            AppSpace.gutter,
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
              IconTile(
                icon: Icons.workspace_premium_rounded,
                color: c.onAmber,
                background: c.amber,
                size: 36,
              ),
              const SizedBox(width: AppSpace.md),
              Expanded(
                child: Text(
                  context.t('Learned'),
                  style: AppText.heading(c.ink),
                ),
              ),
              if (cards.isNotEmpty)
                Pill(
                  label: '${cards.length}',
                  color: c.amberLip,
                  background: c.amberWash,
                ),
            ],
          ),
        ),
        Expanded(
          child: RefreshIndicator(
            onRefresh: onReload,
            color: c.green,
            backgroundColor: c.surface,
            child: loading && cards.isEmpty
                ? const SingleChildScrollView(
                    padding: EdgeInsets.fromLTRB(
                      AppSpace.gutter,
                      AppSpace.lg,
                      AppSpace.gutter,
                      AppSpace.xxl,
                    ),
                    child: CardSkeleton(count: 3),
                  )
                : error != null && cards.isEmpty
                ? _scrollable(
                    EmptyState(
                      icon: Icons.cloud_off_rounded,
                      title: context.t('No connection'),
                      message: context.t('Pull down once you are back online.'),
                      tone: c.blue,
                    ),
                  )
                : cards.isEmpty
                ? _scrollable(
                    EmptyState(
                      icon: Icons.workspace_premium_rounded,
                      title: context.t('Nothing retired yet'),
                      message: context.t(
                        'Swipe a card right when a word feels familiar. It moves here and stops crowding your library.',
                      ),
                      tone: c.amber,
                    ),
                  )
                : ListView.builder(
                    padding: const EdgeInsets.fromLTRB(
                      AppSpace.gutter,
                      AppSpace.lg,
                      AppSpace.gutter,
                      AppSpace.h1,
                    ),
                    itemCount: cards.length,
                    itemBuilder: (context, index) {
                      final card = cards[index];
                      return _LearnedRow(
                        key: ValueKey('learned-${card.id}'),
                        card: card,
                        onRestore: () => onRestore(card),
                        onRestoreCollapsed: () => onRestoreCollapsed(card),
                      );
                    },
                  ),
          ),
        ),
      ],
    );
  }

  Widget _scrollable(Widget child) => LayoutBuilder(
    builder: (context, constraints) => SingleChildScrollView(
      physics: const AlwaysScrollableScrollPhysics(),
      child: ConstrainedBox(
        constraints: BoxConstraints(minHeight: constraints.maxHeight),
        child: child,
      ),
    ),
  );
}

/// A learned card on its way back. The button and a swipe to the left leave
/// the same way a deleted card does, so the word visibly goes somewhere
/// instead of blinking out of the list.
class _LearnedRow extends StatefulWidget {
  const _LearnedRow({
    required this.card,
    required this.onRestore,
    required this.onRestoreCollapsed,
    super.key,
  });

  final StudyCard card;
  final Future<bool> Function() onRestore;
  final Future<void> Function() onRestoreCollapsed;

  @override
  State<_LearnedRow> createState() => _LearnedRowState();
}

class _LearnedRowState extends State<_LearnedRow> {
  final _swipe = GlobalKey<SwipeRowState>();

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final card = widget.card;
    return SwipeRow(
      key: _swipe,
      radius: AppRadius.card,
      gap: AppSpace.md,
      endAction: SwipeAction(
        icon: Icons.undo_rounded,
        label: context.t('Back to the library'),
        color: c.blue,
        onTriggered: widget.onRestore,
        onCollapsed: widget.onRestoreCollapsed,
      ),
      child: StudyCardTile(
        card: card,
        accent: c.accentFor(card.mediaTitle),
        compact: true,
        showContext: false,
        trailing: Squish(
          onTap: () => _swipe.currentState?.trigger(end: true),
          semanticLabel: 'Return ${card.learningLabel} to the library',
          child: Container(
            height: 34,
            width: 34,
            decoration: BoxDecoration(
              color: c.blueWash,
              borderRadius: BorderRadius.circular(AppRadius.small),
            ),
            child: Icon(Icons.undo_rounded, size: 18, color: c.blue),
          ),
        ),
      ),
    );
  }
}
