import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

export default function Field({ label, hint, children, style }) {
  return (
    <View style={[styles.container, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      {children}
      {hint && <Text style={styles.hint}>{hint}</Text>}
    </View>
  );
}

export const INPUT_STYLE = {
  backgroundColor: COLORS.white,
  borderWidth: 1,
  borderColor: COLORS.sage + '80',
  borderRadius: 16,
  paddingHorizontal: 16,
  paddingVertical: 13,
  fontSize: 15,
  color: COLORS.charcoal,
};

const styles = StyleSheet.create({
  container: {},
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.charcoal,
    marginBottom: 6,
  },
  hint: {
    fontSize: 12,
    color: COLORS.charcoal + '77',
    marginTop: 4,
  },
});
