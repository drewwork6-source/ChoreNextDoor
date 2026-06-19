import React from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../data/store';
import { COLORS, RADIUS, SHADOW } from '../constants/theme';
import { timeAgo } from '../utils/helpers';
import Empty from '../components/Empty';

export default function NotificationsScreen({ navigation }) {
  const { me, applicationsForChorer, choresPostedBy } = useStore();
  const insets = useSafeAreaInsets();

  if (!me) return null;

  let items = [];
  if (me.role === 'homeowner') {
    choresPostedBy(me.id).forEach((c) => {
      c.applicants.filter((a) => a.status === 'pending').forEach((a) =>
        items.push({ icon: '👋', text: `A Chorer applied to "${c.title}"`, t: a.appliedAt, choreId: c.id })
      );
      if (c.status === 'completed')
        items.push({ icon: '⭐', text: `"${c.title}" is complete. Leave a review!`, t: c.datetime, choreId: c.id });
    });
  } else {
    applicationsForChorer(me.id).forEach((a) => {
      if (a.status === 'accepted')
        items.push({ icon: '🎉', text: `Your application for "${a.chore.title}" was accepted!`, t: a.appliedAt, choreId: a.chore.id });
      if (a.chore.status === 'completed')
        items.push({ icon: '⭐', text: `"${a.chore.title}" complete — leave a review!`, t: a.appliedAt, choreId: a.chore.id });
    });
  }
  items.sort((a, b) => b.t - a.t);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.heading}>🔔 Notifications</Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item, i) => String(i)}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => navigation.navigate('ChoreDetail', { choreId: item.choreId })}
            style={({ pressed }) => [styles.item, SHADOW.soft, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.itemIcon}>{item.icon}</Text>
            <View style={styles.itemBody}>
              <Text style={styles.itemText}>{item.text}</Text>
              <Text style={styles.itemTime}>{timeAgo(item.t)}</Text>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          <Empty icon="🌙" title="All caught up" sub="New activity will show up here." />
        }
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },
  header: {
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: COLORS.sage + '33',
  },
  heading: { fontSize: 24, fontWeight: '800', color: COLORS.forest },
  list: { padding: 16, gap: 10 },
  item: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 12,
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 14,
  },
  itemIcon: { fontSize: 24 },
  itemBody: { flex: 1 },
  itemText: { fontSize: 14, fontWeight: '600', color: COLORS.charcoal, lineHeight: 19 },
  itemTime: { fontSize: 12, color: COLORS.charcoal + '88', marginTop: 3 },
});
