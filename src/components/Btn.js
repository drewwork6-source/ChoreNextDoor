import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { COLORS, RADIUS, SHADOW } from '../constants/theme';

const VARIANTS = {
  primary: { bg: COLORS.forest, text: COLORS.cream },
  gold:    { bg: COLORS.gold,   text: COLORS.charcoal },
  ghost:   { bg: 'transparent', text: COLORS.forest },
  outline: { bg: COLORS.white,  text: COLORS.forest, border: COLORS.forest },
  danger:  { bg: COLORS.white,  text: COLORS.red,    border: '#FCA5A5' },
};

export default function Btn({ children, onPress, variant = 'primary', style, textStyle, disabled }) {
  const v = VARIANTS[variant] || VARIANTS.primary;

  const handlePress = () => {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onPress?.();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: v.bg },
        v.border && { borderWidth: 2, borderColor: v.border },
        variant !== 'ghost' && SHADOW.soft,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <Text style={[styles.text, { color: v.text }, textStyle]}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderRadius: RADIUS.xl,
    paddingHorizontal: 20,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.97 }] },
  disabled: { opacity: 0.5 },
});
