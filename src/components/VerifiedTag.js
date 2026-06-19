import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

export default function VerifiedTag({ user, style }) {
  if (!user?.verified && !user?.backgroundCheck) return null;
  return (
    <View style={[styles.row, style]}>
      {user.verified && <Text style={styles.verified}>🛡️ Verified</Text>}
      {user.backgroundCheck && <Text style={styles.bg}>✓ BG</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6 },
  verified: { fontSize: 12, fontWeight: '700', color: COLORS.forest },
  bg: { fontSize: 12, fontWeight: '700', color: COLORS.sage },
});
