import React from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../data/store';
import { COLORS, RADIUS, SHADOW } from '../constants/theme';
import { catOf } from '../constants/data';
import { money, timeAgo, mockDistance } from '../utils/helpers';
import Avatar from '../components/Avatar';
import Stars from '../components/Stars';
import Empty from '../components/Empty';
import Btn from '../components/Btn';

function SavedCard({ chore, navigation, onRemove }) {
  const { userById } = useStore();
  const ho = userById(chore.homeownerId);
  const c = catOf(chore.category);

  return (
    <View style={[styles.card, SHADOW.soft]}>
      <Pressable
        onPress={onRemove}
        hitSlop={8}
        style={styles.removeBtn}
      >
        <Text style={styles.removeBtnText}>🔖</Text>
      </Pressable>
      <Pressable
        onPress={() => navigation.navigate('ChoreDetail', { choreId: chore.id })}
        style={({ pressed }) => [pressed && { opacity: 0.9 }]}
      >
        <View style={styles.cardTop}>
          <View style={styles.catIcon}>
            <Text style={styles.catEmoji}>{c.icon}</Text>
          </View>
          <View style={styles.cardMain}>
            <Text style={styles.cardTitle} numberOfLines={2}>{chore.title}</Text>
            <Text style={styles.cardSub}>{c.label} · {chore.duration}</Text>
          </View>
          <Text style={styles.cardPay}>{money(chore.pay)}</Text>
        </View>
        <View style={styles.cardFooter}>
          <Text style={styles.footerItem}>📍 {mockDistance('me', chore.id)}</Text>
          <View style={styles.footerHost}>
            <Avatar user={ho} size={16} />
            <Text style={styles.footerItem}>{ho?.name.split(' ')[0]}</Text>
            <Stars value={ho?.rating} size={10} />
          </View>
          <Text style={styles.footerItem}>{timeAgo(chore.createdAt)}</Text>
        </View>
      </Pressable>
    </View>
  );
}

export default function SavedChoresScreen({ navigation }) {
  const { me, db, savedFor, dispatch } = useStore();
  const insets = useSafeAreaInsets();
  const ids = savedFor(me?.id || '');
  const chores = db.chores.filter((c) => ids.includes(c.id));

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.heading}>🔖 Saved Chores</Text>
      </View>

      <FlatList
        data={chores}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <SavedCard
            chore={item}
            navigation={navigation}
            onRemove={() => dispatch({ type: 'TOGGLE_SAVE', userId: me.id, choreId: item.id })}
          />
        )}
        ListEmptyComponent={
          <Empty
            icon="🏷️"
            title="Nothing saved yet"
            sub="Tap the bookmark on any chore to keep it here."
            action={
              <Btn onPress={() => navigation.navigate('FeedTab')}>Browse Feed</Btn>
            }
          />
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

  list: { padding: 16, gap: 12 },

  card: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 16,
    position: 'relative',
  },
  removeBtn: { position: 'absolute', top: 12, right: 12, zIndex: 1, padding: 4 },
  removeBtnText: { fontSize: 20 },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  catIcon: {
    width: 48, height: 48, borderRadius: RADIUS.md,
    backgroundColor: COLORS.sagelt, alignItems: 'center', justifyContent: 'center',
  },
  catEmoji: { fontSize: 24 },
  cardMain: { flex: 1, paddingRight: 24 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.charcoal, lineHeight: 20 },
  cardSub: { fontSize: 12, color: COLORS.charcoal + '88', marginTop: 3 },
  cardPay: { fontSize: 20, fontWeight: '800', color: COLORS.forest },
  cardFooter: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginTop: 12, paddingTop: 10,
    borderTopWidth: 1, borderTopColor: COLORS.sage + '22',
  },
  footerHost: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  footerItem: { fontSize: 12, color: COLORS.charcoal + '88' },
});
