import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:roam_flutter/main.dart' as app;

void main() {
  for (final enhanced in [false, true]) {
    testWidgets('booking and validation enhanced=$enhanced', (t) async {
      app.main();
      await t.pumpAndSettle();
      Future<void> tap(String label) async {
        final target = find.text(label);
        await t.ensureVisible(target);
        await t.pumpAndSettle();
        await t.tap(target);
        await t.pumpAndSettle();
      }

      if (enhanced) await tap('Enhanced accessibility');
      await tap('Arashiyama');
      await tap('Lake Kawaguchi');
      await tap('10:30 Local');
      await tap('08:30 Express');
      expect(find.text('Review your trip'), findsOneWidget);
      await tap('Confirm trip');
      expect(find.text('Trip booked!'), findsOneWidget);
      await tap('Start over');
      await tap('Extended form');
      Future<void> enter(String id, String value) async {
        await t.enterText(find.byKey(ValueKey(id)), value);
        await t.pumpAndSettle();
      }

      await enter('destination', 'zzdemo');
      await tap('Search');
      expect(find.text('No trips found.'), findsOneWidget);
      await enter('destination', 'kawa');
      await tap('Search');
      expect(find.text('Nikko'), findsNothing);
      await tap('Lake Kawaguchi');
      await tap('08:30 Express');
      await tap('Review');
      expect(find.text('Enter a traveler name.'), findsOneWidget);
      await enter('name', 'Demo Birch');
      await enter('email', 'badmail');
      await tap('Review');
      expect(find.text('Enter a valid email address.'), findsOneWidget);
      await enter('email', 'birch@example.invalid');
      await tap('Review');
      expect(find.text('Enter a four-digit demo PIN.'), findsOneWidget);
      await enter('pin', '7391');
      await tap('Review');
      await tap('Confirm trip');
      expect(find.text('Trip booked!'), findsOneWidget);
      await tap('Start over');
      expect(find.text('Destination'), findsOneWidget);
      expect(find.text('kawa'), findsNothing);
    });
  }
}
