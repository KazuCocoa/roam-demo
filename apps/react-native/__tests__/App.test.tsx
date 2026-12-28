import React from 'react';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import { Switch, Text, TextInput } from 'react-native';
import App, { validate } from '../App';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);
test('validation order and PIN format', () => {
  expect(validate(' ', 'badmail', '')).toBe('Enter a traveler name.');
  expect(validate('Demo Birch', 'badmail', '')).toBe(
    'Enter a valid email address.',
  );
  for (const pin of ['', '123', '12345', '1a34'])
    expect(validate('Demo Birch', 'birch@example.invalid', pin)).toBe(
      'Enter a four-digit demo PIN.',
    );
  expect(validate('Demo Birch', 'birch@example.invalid', '7391')).toBe('');
});
jest.setTimeout(60000);
test.each([false, true])(
  'booking and reset with enhanced=%s',
  async enhanced => {
    let tree!: ReactTestRenderer;
    await act(async () => {
      tree = create(<App />);
    });
    const has = (label: string) =>
      tree.root.findAllByType(Text).some(t => t.props.children === label);
    const tap = (label: string) =>
      act(() => {
        tree.root
          .findAll(
            n =>
              typeof n.props.onPress === 'function' &&
              typeof n.props.style === 'function',
          )
          .find(b =>
            b.findAllByType(Text).some(t => t.props.children === label),
          )!
          .props.onPress();
      });
    const enter = (i: number, v: string) =>
      act(() => {
        tree.root.findAllByType(TextInput)[i].props.onChangeText(v);
      });
    if (enhanced)
      await act(() => {
        tree.root.findAllByType(Switch)[1].props.onValueChange(true);
      });
    expect(
      tree.root.findAll(
        n =>
          typeof n.props.onPress === 'function' &&
          typeof n.props.style === 'function',
      )[0].props.testID,
    ).toBe(enhanced ? 'place_lake' : undefined);
    await tap('Arashiyama');
    await tap('Lake Kawaguchi');
    await tap('10:30 Local');
    await tap('08:30 Express');
    expect(has('Review your trip')).toBe(true);
    await tap('Confirm trip');
    expect(has('Trip booked!')).toBe(true);
    await tap('Start over');
    await act(() => {
      tree.root.findAllByType(Switch)[0].props.onValueChange(true);
    });
    await enter(0, 'zzdemo');
    await tap('Search');
    expect(has('No trips found.')).toBe(true);
    await enter(0, 'kawa');
    await tap('Search');
    expect(has('Hakone')).toBe(false);
    await tap('Lake Kawaguchi');
    await tap('08:30 Express');
    await tap('Review');
    expect(has('Enter a traveler name.')).toBe(true);
    await enter(0, 'Demo Birch');
    await enter(1, 'badmail');
    await tap('Review');
    expect(has('Enter a valid email address.')).toBe(true);
    await enter(1, 'birch@example.invalid');
    await tap('Review');
    expect(has('Enter a four-digit demo PIN.')).toBe(true);
    await enter(2, '7391');
    await tap('Review');
    await tap('Confirm trip');
    expect(has('Trip booked!')).toBe(true);
    await tap('Start over');
    expect(tree.root.findByType(TextInput).props.value).toBe('');
    await act(() => {
      tree.unmount();
    });
  },
);
