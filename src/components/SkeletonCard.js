import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { COLORS, RADIUS, SHADOW } from '../constants/theme';

function SkeletonBox({ style }) {
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 650, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 650, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[{ backgroundColor: COLORS.sagelt, borderRadius: 6 }, style, { opacity }]}
    />
  );
}

export default function SkeletonCard() {
  return (
    <View style={[styles.card, SHADOW.soft]}>
      <View style={styles.row}>
        <SkeletonBox style={styles.icon} />
        <View style={styles.lines}>
          <SkeletonBox style={styles.line1} />
          <SkeletonBox style={styles.line2} />
        </View>
      </View>
      <SkeletonBox style={styles.line3} />
      <SkeletonBox style={styles.line4} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: 16,
  },
  row: { flexDirection: 'row', gap: 12 },
  icon: { width: 48, height: 48, borderRadius: RADIUS.md },
  lines: { flex: 1, gap: 8, paddingTop: 4 },
  line1: { height: 14, width: '65%' },
  line2: { height: 11, width: '40%' },
  line3: { height: 11, width: '100%', marginTop: 12 },
  line4: { height: 11, width: '80%', marginTop: 6 },
});
