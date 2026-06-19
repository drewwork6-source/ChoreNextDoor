import React, { createContext, useContext, useState, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, RADIUS, SHADOW } from '../constants/theme';
import { uid } from '../utils/helpers';

const ToastCtx = createContext(null);
export const useToast = () => useContext(ToastCtx);

function ToastItem({ msg, kind, visible }) {
  const bgColor = kind === 'success' ? COLORS.forest
    : kind === 'warn' ? COLORS.gold
    : COLORS.white;
  const textColor = kind === 'success' ? COLORS.cream
    : kind === 'warn' ? COLORS.charcoal
    : COLORS.charcoal;
  const borderColor = kind === 'info' ? COLORS.sage + '66' : 'transparent';

  return (
    <View style={[
      styles.toast,
      SHADOW.card,
      { backgroundColor: bgColor, borderColor, borderWidth: kind === 'info' ? 1 : 0 },
    ]}>
      <Text style={[styles.toastText, { color: textColor }]}>{msg}</Text>
    </View>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const insets = useSafeAreaInsets();

  const push = (msg, kind = 'info') => {
    const id = uid('t');
    setToasts((t) => [...t, { id, msg, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000);
  };

  return (
    <ToastCtx.Provider value={{ push }}>
      {children}
      <View
        style={[styles.container, { top: insets.top + 12 }]}
        pointerEvents="none"
      >
        {toasts.map((t) => (
          <ToastItem key={t.id} msg={t.msg} kind={t.kind} />
        ))}
      </View>
    </ToastCtx.Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 9999,
    alignItems: 'center',
    gap: 8,
  },
  toast: {
    width: '100%',
    maxWidth: 440,
    borderRadius: RADIUS.xl,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  toastText: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
});
