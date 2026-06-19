import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

// Static neighborhood grid placeholder — replaced by Google Maps in Phase 2
export default function SectorMap({ sector }) {
  const tintLight = sector === 's4' ? COLORS.sagelt : COLORS.goldlt;
  const tint = sector === 's4' ? COLORS.sage : COLORS.gold;
  const label = sector === 's4' ? 'Pelican Bay' : 'Maple Grove';

  return (
    <View style={[styles.container, { backgroundColor: tintLight }]}>
      {/* Grid lines */}
      {[0.25, 0.5, 0.75].map((pct) => (
        <View key={'v' + pct} style={[styles.vLine, { left: `${pct * 100}%` }]} />
      ))}
      {[0.33, 0.66].map((pct) => (
        <View key={'h' + pct} style={[styles.hLine, { top: `${pct * 100}%` }]} />
      ))}

      {/* House dots */}
      {[[15, 15], [55, 62], [68, 28], [80, 72], [88, 18]].map(([l, t], i) => (
        <View key={i} style={[styles.dot, { left: `${l}%`, top: `${t}%`, backgroundColor: tint }]} />
      ))}

      {/* Center pin */}
      <View style={styles.pinContainer}>
        <Text style={styles.pin}>📍</Text>
      </View>

      {/* Label overlay */}
      <View style={[styles.labelContainer, { backgroundColor: tint + '33' }]}>
        <Text style={[styles.labelText, { color: tint === COLORS.sage ? COLORS.forest : '#8a5a00' }]}>
          {label}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  vLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  hLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  dot: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 3,
    opacity: 0.55,
  },
  pinContainer: {
    position: 'absolute',
    top: '38%',
    left: '45%',
  },
  pin: { fontSize: 26 },
  labelContainer: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  labelText: { fontSize: 12, fontWeight: '700' },
});
