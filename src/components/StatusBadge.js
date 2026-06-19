import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, RADIUS } from '../constants/theme';

const MAP = {
  open:        ['Open',              COLORS.sagelt,            COLORS.forest],
  applicants:  ['Applicants',        COLORS.goldlt,            '#8a5a00'],
  in_progress: ['In Progress',       '#DBEAFE',                COLORS.blue],
  completed:   ['Completed',         COLORS.forest,            COLORS.cream],
  cancelled:   ['Cancelled',         COLORS.charcoal + '18',   COLORS.charcoal + '88'],
  pending:     ['Pending',           COLORS.goldlt,            '#8a5a00'],
  accepted:    ['Accepted',          COLORS.sagelt,            COLORS.forest],
  declined:    ['Declined',          COLORS.charcoal + '18',   COLORS.charcoal + '88'],
};

export default function StatusBadge({ status }) {
  const [label, bg, color] = MAP[status] || [status, COLORS.charcoal + '18', COLORS.charcoal];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: RADIUS.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  text: { fontSize: 11, fontWeight: '700' },
});
