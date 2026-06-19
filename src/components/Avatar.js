import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

export default function Avatar({ user, size = 40, ring }) {
  return (
    <View style={[
      styles.container,
      { width: size, height: size, borderRadius: size / 2 },
      ring && styles.ring,
    ]}>
      <Text style={{ fontSize: size * 0.5 }}>{user?.avatar || '🙂'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.sagelt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    borderWidth: 2,
    borderColor: COLORS.gold,
  },
});
