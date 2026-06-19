import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { COLORS, RADIUS } from '../constants/theme';

export default function Chip({ children, active, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        active ? styles.active : styles.inactive,
      ]}
    >
      <Text style={[styles.text, { color: active ? COLORS.cream : COLORS.charcoal + 'BB' }]}>
        {children}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: RADIUS.full,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
  },
  active: {
    backgroundColor: COLORS.forest,
    borderColor: COLORS.forest,
  },
  inactive: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.sage + '66',
  },
  text: {
    fontSize: 13,
    fontWeight: '700',
  },
});
