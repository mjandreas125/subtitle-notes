import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:translated_vlc_mobile/data.dart';
import 'package:translated_vlc_mobile/design/components.dart';
import 'package:translated_vlc_mobile/design/tokens.dart';
import 'package:translated_vlc_mobile/screens/phone_setup.dart';
import 'package:translated_vlc_mobile/screens/phone_copy.dart';
import 'package:translated_vlc_mobile/screens/phone_tour.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  const channel = MethodChannel('com.subtitlenotes/companion');
  late List<String> calls;
  late bool accessEnabled;
  late bool mediaEnabled;
  late bool batteryExempt;
  late String restricted;

  setUp(() {
    calls = [];
    accessEnabled = false;
    mediaEnabled = false;
    batteryExempt = false;
    restricted = 'open';
    SharedPreferences.setMockInitialValues({});
    TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger
        .setMockMethodCallHandler(channel, (call) async {
          calls.add(call.method);
          return switch (call.method) {
            'tapServiceEnabled' => accessEnabled,
            'mediaAccess' => mediaEnabled,
            'batteryExempt' => batteryExempt,
            'openTapServiceSettings' => true,
            'openMediaAccess' => true,
            'requestBatteryExempt' => true,
            'openAppsList' => true,
            'openAppInfo' => true,
            'restrictedSettings' => restricted,
            'systemLabels' => {
              'service': 'Subtitle Notes: translate in any player',
              'ok': 'OK',
            },
            _ => null,
          };
        });
  });

  tearDown(() {
    TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger
        .setMockMethodCallHandler(channel, null);
  });

  testWidgets('phone setup keeps disclosure and system steps on one screen', (
    tester,
  ) async {
    tester.view.physicalSize = const Size(320, 640);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    var accepted = false;
    await tester.pumpWidget(
      MaterialApp(
        theme: buildTheme(AppColors.light, Brightness.light),
        home: PhoneSetupPage(
          settings: const AppSettings(),
          onSettingsChanged: (value) =>
              accepted = value.tapDisclosureAcceptedV3,
        ),
      ),
    );
    await tester.pump(const Duration(milliseconds: 300));
    expect(find.text('Why screen access is needed'), findsOneWidget);
    expect(tester.takeException(), isNull);

    await tester.tap(find.text('I agree - continue'));
    await tester.pump(const Duration(milliseconds: 400));
    expect(accepted, isTrue);
    expect(find.text('Switch on Subtitle Notes'), findsOneWidget);
    expect(tester.takeException(), isNull);
    await tester.tap(find.text('Open Accessibility'));
    await tester.pump(const Duration(milliseconds: 400));
    expect(calls, contains('openTapServiceSettings'));
    expect(calls, isNot(contains('openAppInfo')));

    accessEnabled = true;
    tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.resumed);
    await tester.pump(const Duration(milliseconds: 400));
    expect(find.text('Allow playback control'), findsOneWidget);
    await tester.tap(find.byType(PushButton));
    expect(calls, contains('openMediaAccess'));

    mediaEnabled = true;
    tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.resumed);
    await tester.pump(const Duration(milliseconds: 400));
    expect(find.text('Let it run in the background'), findsNWidgets(2));
    await tester.tap(find.byType(PushButton));
    expect(calls, contains('requestBatteryExempt'));
  });

  testWidgets('a sideloaded install is led through restricted settings', (
    tester,
  ) async {
    tester.view.physicalSize = const Size(320, 640);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    restricted = 'guarded';
    await tester.pumpWidget(
      MaterialApp(
        theme: buildTheme(AppColors.light, Brightness.light),
        home: PhoneSetupPage(
          settings: const AppSettings(tapDisclosureAcceptedV3: true),
          onSettingsChanged: (_) {},
        ),
      ),
    );
    await tester.pump(const Duration(milliseconds: 400));
    expect(find.text('First, let Android say no'), findsOneWidget);
    await tester.tap(find.text('Open Accessibility'));
    await tester.pump();

    // Came back without the warning: say so, stay on the step.
    tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.resumed);
    await tester.pump(const Duration(milliseconds: 400));
    expect(find.textContaining('No warning yet?'), findsOneWidget);

    restricted = 'acknowledged';
    tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.resumed);
    await tester.pump(const Duration(milliseconds: 400));
    expect(find.text('Unlock it in App info'), findsOneWidget);
    expect(find.textContaining('Allow restricted settings'), findsOneWidget);
    await tester.tap(find.text('Open App info'));
    expect(calls, contains('openAppInfo'));

    restricted = 'open';
    tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.resumed);
    await tester.pump(const Duration(milliseconds: 400));
    expect(find.text('Unlocked. Now switch it on'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  test('phone onboarding text covers all 14 languages', () {
    expect(phoneCopyComplete(), isTrue);
  });

  testWidgets(
    'phone tour fits a narrow device and tells the gesture in two pages',
    (tester) async {
      tester.view.physicalSize = const Size(320, 640);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);
      var done = false;
      await tester.pumpWidget(
        MaterialApp(
          theme: buildTheme(AppColors.light, Brightness.light),
          home: PhoneTourPage(onDone: () => done = true),
        ),
      );
      await tester.pump(const Duration(milliseconds: 300));
      expect(find.text('Hold the left edge'), findsOneWidget);
      expect(tester.takeException(), isNull);
      // Let the film run into the held frame and through the card.
      for (var frame = 0; frame < 60; frame++) {
        await tester.pump(const Duration(milliseconds: 100));
      }
      expect(tester.takeException(), isNull);
      await tester.tap(find.text('Next'));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 460));
      expect(find.text('Run a finger along the subtitle'), findsOneWidget);
      for (var frame = 0; frame < 70; frame++) {
        await tester.pump(const Duration(milliseconds: 100));
      }
      expect(tester.takeException(), isNull);
      await tester.tap(find.text('Next'));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 460));
      expect(find.text('Words come back until they stay'), findsOneWidget);
      await tester.pump(const Duration(seconds: 2));
      expect(tester.takeException(), isNull);
      await tester.tap(find.text('Begin'));
      await tester.pump();
      expect(done, isTrue);
    },
  );
}
