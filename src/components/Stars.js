import React from 'react';
import { View, Text } from 'react-native';
import { COLORS } from '../constants/theme';

export default function Stars({ value = 0, size = 14 }) {
  const full = Math.round(value);
  return (
    <View style={{ flexDirection: 'row' }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Text key={n} style={{ fontSize: size, color: n <= full ? COLORS.gold : COLORS.charcoal + '30' }}>
          ★
        </Text>
      ))}
    </View>
  );
}
