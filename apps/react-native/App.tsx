import React, { useState } from 'react';
import {
  Keyboard,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
  StyleSheet,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

export function validate(name: string, email: string, pin: string) {
  if (!name.trim()) return 'Enter a traveler name.';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
    return 'Enter a valid email address.';
  if (!/^[0-9]{4}$/.test(pin)) return 'Enter a four-digit demo PIN.';
  return '';
}

export default function App() {
  const [extended, setExtended] = useState(false);
  const [enhanced, setEnhanced] = useState(false);
  const [page, setPage] = useState(0);
  const [place, setPlace] = useState('Lake Kawaguchi');
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  function go(next: number) {
    Keyboard.dismiss();
    if (next === 0) {
      setPlace('Lake Kawaguchi');
      setQuery('');
      setSearched(false);
    }
    if (next !== 2) {
      setName('');
      setEmail('');
      setPin('');
      setError('');
    }
    setPage(next);
  }
  function action(
    id: string,
    label: string,
    onPress: () => void,
    detail?: string,
  ) {
    return (
      <Pressable
        key={id}
        {...(enhanced
          ? {
              testID: id,
              accessibilityLabel: label,
              accessibilityRole: 'button' as const,
              accessibilityState: { disabled: false },
            }
          : {})}
        onPress={onPress}
        style={({ pressed }) => [
          styles.action,
          detail ? styles.secondary : null,
          pressed ? styles.pressed : null,
        ]}
      >
        <Text style={[styles.label, detail ? styles.ink : null]}>{label}</Text>
        {detail && <Text style={styles.ink}>{detail}</Text>}
      </Pressable>
    );
  }
  function field(
    id: string,
    label: string,
    value: string,
    change: (v: string) => void,
  ) {
    return (
      <TextInput
        key={id}
        {...(enhanced ? { testID: id, accessibilityLabel: label } : {})}
        placeholder={label}
        placeholderTextColor="#48675e"
        style={styles.input}
        value={value}
        onChangeText={change}
        autoCorrect={false}
        autoCapitalize="none"
        secureTextEntry={id === 'pin'}
        keyboardType={
          id === 'pin'
            ? 'number-pad'
            : id === 'email'
            ? 'email-address'
            : 'default'
        }
      />
    );
  }
  const results = ['Lake Kawaguchi', 'Hakone', 'Nikko'].filter(v =>
    v.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const title = [
    'Find a day trip',
    'Choose a train',
    'Traveler details',
    extended ? 'Review trip' : 'Review your trip',
    'Trip booked!',
  ][page];
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.root}>
        <ScrollView
          key={String(extended) + page}
          automaticallyAdjustKeyboardInsets
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
        >
          <Text style={styles.brand}>R O A M / DAY TRIPS</Text>
          <View style={styles.track}>
            <View
              style={{
                height: 4,
                backgroundColor: '#086754',
                flex: page + 1 - (!extended && page > 2 ? 1 : 0),
              }}
            />
            <View
              style={{ flex: 4 - page - (!extended && page < 2 ? 1 : 0) }}
            />
          </View>
          <Text
            {...(enhanced
              ? { testID: 'heading', accessibilityRole: 'header' as const }
              : {})}
            style={styles.title}
          >
            {title}
          </Text>
          {page === 0 && (
            <>
              {extended ? (
                <>
                  {field('destination', 'Destination', query, v => {
                    setQuery(v);
                    setSearched(false);
                  })}
                  {action('search', 'Search', () => {
                    Keyboard.dismiss();
                    setSearched(true);
                  })}
                  {searched && !results.length && (
                    <Text style={styles.body}>No trips found.</Text>
                  )}
                  {searched &&
                    results.map(v =>
                      action(
                        'place_' + v.split(' ')[0].toLowerCase(),
                        v,
                        () => {
                          setPlace(v);
                          go(1);
                        },
                      ),
                    )}
                </>
              ) : (
                <>
                  {action(
                    'place_lake',
                    'Lake Kawaguchi',
                    () => go(1),
                    'Fuji Five Lakes · 2 h',
                  )}
                  {action(
                    'place_arashiyama',
                    'Arashiyama',
                    () => {},
                    'Kyoto · 3 h',
                  )}
                  {action(
                    'place_kamakura',
                    'Kamakura',
                    () => {},
                    'Sagami Bay · 1 h',
                  )}
                </>
              )}
              <View style={styles.row}>
                <Text style={styles.body}>Extended form</Text>
                <Switch
                  accessibilityLabel="Extended form"
                  value={extended}
                  onValueChange={v => {
                    setExtended(v);
                    go(0);
                  }}
                />
              </View>
              <View style={styles.row}>
                <Text style={styles.body}>Enhanced accessibility</Text>
                <Switch
                  accessibilityLabel="Enhanced accessibility"
                  value={enhanced}
                  onValueChange={setEnhanced}
                />
              </View>
            </>
          )}
          {page === 1 && (
            <>
              <Text style={styles.body}>{place}</Text>
              {action(
                'express',
                '08:30 Express',
                () => go(extended ? 2 : 3),
                extended ? undefined : 'Shinjuku → Kawaguchiko · 10:30',
              )}
              {!extended && (
                <>
                  {action(
                    'local',
                    '10:30 Local',
                    () => {},
                    'Shinjuku → Kawaguchiko · 13:05',
                  )}
                  {action(
                    'late',
                    '12:30 Express',
                    () => {},
                    'Shinjuku → Kawaguchiko · 14:30',
                  )}
                </>
              )}
            </>
          )}
          {page === 2 && (
            <>
              <Text style={styles.body}>Use fictional details only.</Text>
              {field('name', 'Traveler name', name, setName)}
              {field('email', 'Email', email, setEmail)}
              {field('pin', 'Demo PIN', pin, setPin)}
              {!!error && (
                <Text
                  {...(enhanced
                    ? {
                        testID: 'error',
                        accessibilityLiveRegion: 'polite' as const,
                        accessibilityRole: 'alert' as const,
                      }
                    : {})}
                  style={styles.error}
                >
                  {error}
                </Text>
              )}
              {action('review', 'Review', () => {
                Keyboard.dismiss();
                const message = validate(name, email, pin);
                setError(message);
                if (!message) go(3);
              })}
            </>
          )}
          {page >= 3 && (
            <>
              <Text style={styles.body}>{place}</Text>
              {!extended && (
                <Text style={styles.body}>Shinjuku → Kawaguchiko</Text>
              )}
              <Text style={styles.body}>08:30 Express · 1 traveler</Text>
              <Text style={styles.body}>
                {page === 3
                  ? 'Demo booking / No payment'
                  : 'Demo ticket / RM 0842'}
              </Text>
              {page === 3
                ? action('confirm', 'Confirm trip', () => go(4))
                : action('reset', 'Start over', () => go(0))}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f5f6ed' },
  content: { padding: 24, gap: 14 },
  brand: { fontWeight: '700', letterSpacing: 2, color: '#086754' },
  track: { backgroundColor: '#d5e6d9', flexDirection: 'row' },
  title: {
    fontSize: 30,
    fontWeight: '700',
    color: '#123f38',
    marginVertical: 12,
  },
  action: {
    borderRadius: 26,
    backgroundColor: '#086754',
    padding: 15,
    alignItems: 'center',
  },
  secondary: {
    backgroundColor: '#fff',
    borderColor: '#98b2ab',
    borderWidth: 1,
  },
  pressed: { opacity: 0.7 },
  label: { fontWeight: '600', fontSize: 18, color: '#fff' },
  ink: { color: '#123f38' },
  body: { fontSize: 17, color: '#123f38' },
  error: { color: '#ab2020' },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  input: {
    fontSize: 17,
    padding: 14,
    color: '#123f38',
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#98b2ab',
  },
});
