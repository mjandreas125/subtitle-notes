import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:translated_vlc_mobile/design/components.dart';

Widget _host(SwipeRow row) => MaterialApp(
  home: Scaffold(
    body: Center(child: SizedBox(width: 320, child: row)),
  ),
);

void main() {
  const cardKey = ValueKey('card');
  Widget card() => Container(key: cardKey, height: 100, color: Colors.white);

  testWidgets('the row waits open while asked, and a no slides it shut', (
    tester,
  ) async {
    final confirmation = Completer<bool>();
    var asked = false;
    var deleted = false;
    await tester.pumpWidget(
      _host(
        SwipeRow(
          radius: 20,
          endAction: SwipeAction(
            icon: Icons.delete,
            label: 'Delete',
            color: Colors.red,
            confirm: () {
              asked = true;
              return confirmation.future;
            },
            onTriggered: () async {
              deleted = true;
              return true;
            },
          ),
          child: card(),
        ),
      ),
    );
    final originalX = tester.getTopLeft(find.byKey(cardKey)).dx;
    await tester.drag(find.byKey(cardKey), const Offset(-180, 0));
    await tester.pumpAndSettle();
    expect(asked, isTrue);
    // Held on its action, not snapped back.
    expect(tester.getTopLeft(find.byKey(cardKey)).dx, lessThan(originalX - 60));
    confirmation.complete(false);
    await tester.pumpAndSettle();
    expect(tester.getTopLeft(find.byKey(cardKey)).dx, closeTo(originalX, .5));
    expect(deleted, isFalse);
  });

  testWidgets('without a question the swipe leaves in one motion', (
    tester,
  ) async {
    final server = Completer<bool>();
    var triggered = false;
    var collapsed = false;
    await tester.pumpWidget(
      _host(
        SwipeRow(
          radius: 20,
          gap: 12,
          endAction: SwipeAction(
            icon: Icons.delete,
            label: 'Delete',
            color: Colors.red,
            onTriggered: () {
              triggered = true;
              return server.future;
            },
            onCollapsed: () async => collapsed = true,
          ),
          child: card(),
        ),
      ),
    );
    final row = find.byType(SwipeRow);
    expect(tester.getSize(row).height, 112);
    await tester.drag(find.byKey(cardKey), const Offset(-180, 0));
    await tester.pump();
    // The server is asked at once, not after the animation.
    expect(triggered, isTrue);
    // Mid-way the card is still moving out and the row is already folding.
    await tester.pump(const Duration(milliseconds: 260));
    expect(tester.getSize(row).height, lessThan(112));
    expect(tester.getSize(row).height, greaterThan(0));
    await tester.pump(const Duration(milliseconds: 300));
    expect(tester.getSize(row).height, 0);
    expect(collapsed, isFalse);
    server.complete(true);
    await tester.pumpAndSettle();
    expect(collapsed, isTrue);
  });

  testWidgets('a refused action brings the card back', (tester) async {
    await tester.pumpWidget(
      _host(
        SwipeRow(
          radius: 20,
          endAction: SwipeAction(
            icon: Icons.delete,
            label: 'Delete',
            color: Colors.red,
            onTriggered: () async => false,
          ),
          child: card(),
        ),
      ),
    );
    final originalX = tester.getTopLeft(find.byKey(cardKey)).dx;
    await tester.drag(find.byKey(cardKey), const Offset(-180, 0));
    await tester.pumpAndSettle();
    expect(tester.getSize(find.byType(SwipeRow)).height, 100);
    expect(tester.getTopLeft(find.byKey(cardKey)).dx, closeTo(originalX, .5));
  });

  testWidgets('a button plays the same exit as the swipe', (tester) async {
    final key = GlobalKey<SwipeRowState>();
    var collapsed = false;
    await tester.pumpWidget(
      _host(
        SwipeRow(
          key: key,
          radius: 20,
          endAction: SwipeAction(
            icon: Icons.undo,
            label: 'Back',
            color: Colors.blue,
            onTriggered: () async => true,
            onCollapsed: () async => collapsed = true,
          ),
          child: card(),
        ),
      ),
    );
    key.currentState!.trigger(end: true);
    await tester.pumpAndSettle();
    expect(collapsed, isTrue);
    expect(tester.getSize(find.byType(SwipeRow)).height, 0);
  });
}
