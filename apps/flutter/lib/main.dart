import 'package:flutter/material.dart';

void main() => runApp(
  MaterialApp(
    debugShowCheckedModeBanner: false,
    theme: ThemeData(
      colorSchemeSeed: const Color(0xff086754),
      scaffoldBackgroundColor: const Color(0xfff5f6ed),
    ),
    home: const Roam(),
  ),
);

String? validate(String name, String email, String pin) {
  if (name.trim().isEmpty) return 'Enter a traveler name.';
  if (!RegExp(r'^[^@\s]+@[^@\s]+\.[^@\s]+$').hasMatch(email)) {
    return 'Enter a valid email address.';
  }
  if (!RegExp(r'^[0-9]{4}$').hasMatch(pin)) {
    return 'Enter a four-digit demo PIN.';
  }
  return null;
}

class Roam extends StatefulWidget {
  const Roam({super.key});
  @override
  State<Roam> createState() => _RoamState();
}

class _RoamState extends State<Roam> {
  bool enhanced = false, extended = false, searched = false;
  int page = 0;
  String place = 'Lake Kawaguchi', query = '', name = '', email = '', pin = '';
  String? error;
  void go(int next) {
    FocusManager.instance.primaryFocus?.unfocus();
    setState(() {
      page = next;
      if (next == 0) {
        searched = false;
        place = 'Lake Kawaguchi';
        query = '';
      }
      if (next != 2) {
        name = email = pin = '';
        error = null;
      }
    });
  }

  Widget action(String id, String label, VoidCallback press, [String? detail]) {
    final child = Padding(
      padding: const EdgeInsets.symmetric(vertical: 9),
      child: Column(
        children: [
          Text(
            label,
            style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w600),
          ),
          if (detail != null) Text(detail),
        ],
      ),
    );
    final button = detail == null
        ? FilledButton(onPressed: press, child: child)
        : OutlinedButton(onPressed: press, child: child);
    return Padding(
      padding: const EdgeInsets.only(top: 12),
      child: enhanced
          ? Semantics(
              identifier: id,
              label: label,
              button: true,
              enabled: true,
              onTap: press,
              excludeSemantics: true,
              child: button,
            )
          : button,
    );
  }

  Widget field(String id, String label, ValueChanged<String> change) {
    final input = TextField(
      key: ValueKey(id),
      decoration: InputDecoration(labelText: label),
      autocorrect: false,
      enableSuggestions: false,
      obscureText: id == 'pin',
      keyboardType: id == 'pin'
          ? TextInputType.number
          : id == 'email'
          ? TextInputType.emailAddress
          : TextInputType.text,
      onChanged: change,
    );
    return enhanced ? Semantics(identifier: id, child: input) : input;
  }

  @override
  Widget build(BuildContext context) {
    final title = [
      'Find a day trip',
      'Choose a train',
      'Traveler details',
      extended ? 'Review trip' : 'Review your trip',
      'Trip booked!',
    ][page];
    final results = [
      'Lake Kawaguchi',
      'Hakone',
      'Nikko',
    ].where((v) => v.toLowerCase().contains(query.trim().toLowerCase()));
    final heading = Text(
      title,
      style: const TextStyle(
        fontSize: 30,
        fontWeight: FontWeight.bold,
        color: Color(0xff123f38),
      ),
    );
    return Scaffold(
      body: SafeArea(
        child: ListView(
          key: ValueKey('$extended-$page'),
          padding: const EdgeInsets.all(24),
          children: [
            const Text(
              'R O A M     /     DAY TRIPS',
              style: TextStyle(
                letterSpacing: 2,
                fontWeight: FontWeight.bold,
                color: Color(0xff086754),
              ),
            ),
            const SizedBox(height: 18),
            LinearProgressIndicator(
              value:
                  (page + 1 - (!extended && page > 2 ? 1 : 0)) /
                  (extended ? 5 : 4),
            ),
            const SizedBox(height: 24),
            enhanced
                ? Semantics(identifier: 'heading', header: true, child: heading)
                : heading,
            const SizedBox(height: 16),
            if (page == 0) ...[
              if (extended) ...[
                field(
                  'destination',
                  'Destination',
                  (v) => setState(() {
                    query = v;
                    searched = false;
                  }),
                ),
                action('search', 'Search', () {
                  FocusManager.instance.primaryFocus?.unfocus();
                  setState(() => searched = true);
                }),
                if (searched && results.isEmpty) const Text('No trips found.'),
                if (searched)
                  for (final v in results)
                    action('place_${v.split(' ').first.toLowerCase()}', v, () {
                      place = v;
                      go(1);
                    }),
              ] else ...[
                action(
                  'place_lake',
                  'Lake Kawaguchi',
                  () => go(1),
                  'Fuji Five Lakes · 2 h',
                ),
                action('place_arashiyama', 'Arashiyama', () {}, 'Kyoto · 3 h'),
                action('place_kamakura', 'Kamakura', () {}, 'Sagami Bay · 1 h'),
              ],
              const SizedBox(height: 32),
              SwitchListTile(
                title: const Text('Extended form'),
                value: extended,
                onChanged: (v) {
                  extended = v;
                  go(0);
                },
              ),
              SwitchListTile(
                title: const Text('Enhanced accessibility'),
                value: enhanced,
                onChanged: (v) => setState(() => enhanced = v),
              ),
            ],
            if (page == 1) ...[
              Text(place),
              action(
                'express',
                '08:30 Express',
                () => go(extended ? 2 : 3),
                extended ? null : 'Shinjuku → Kawaguchiko · 10:30',
              ),
              if (!extended) ...[
                action(
                  'local',
                  '10:30 Local',
                  () {},
                  'Shinjuku → Kawaguchiko · 13:05',
                ),
                action(
                  'late',
                  '12:30 Express',
                  () {},
                  'Shinjuku → Kawaguchiko · 14:30',
                ),
              ],
            ],
            if (page == 2) ...[
              const Text('Use fictional details only.'),
              field('name', 'Traveler name', (v) => name = v),
              field('email', 'Email', (v) => email = v),
              field('pin', 'Demo PIN', (v) => pin = v),
              if (error != null)
                Semantics(
                  liveRegion: enhanced,
                  identifier: enhanced ? 'error' : null,
                  child: Text(
                    error!,
                    style: const TextStyle(color: Colors.red),
                  ),
                ),
              action('review', 'Review', () {
                FocusManager.instance.primaryFocus?.unfocus();
                setState(() => error = validate(name, email, pin));
                if (error == null) go(3);
              }),
            ],
            if (page >= 3) ...[
              Text(place, style: const TextStyle(fontSize: 22)),
              const Divider(),
              if (!extended) const Text('Shinjuku → Kawaguchiko'),
              const Text('08:30 Express · 1 traveler'),
              Text(
                page == 3
                    ? 'Demo booking / No payment'
                    : 'Demo ticket / RM 0842',
              ),
              if (page == 3)
                action('confirm', 'Confirm trip', () => go(4))
              else
                action('reset', 'Start over', () => go(0)),
            ],
          ],
        ),
      ),
    );
  }
}
