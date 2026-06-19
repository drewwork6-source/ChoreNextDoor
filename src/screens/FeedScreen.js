import React, { useState } from 'react';
import {
  View, Text, ScrollView, FlatList, Pressable,
  RefreshControl, StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../data/store';
import { COLORS, RADIUS, SHADOW } from '../constants/theme';
import { CATEGORIES, SORTS, DURATION_RANK, catOf, sectorName } from '../constants/data';
import { money, timeAgo, mockDistance } from '../utils/helpers';
import Avatar from '../components/Avatar';
import Stars from '../components/Stars';
import Chip from '../components/Chip';
import SkeletonCard from '../components/SkeletonCard';
import Empty from '../components/Empty';

function ChoreFeedCard({ chore, saved, navigation, onToggleSave }) {
  const { userById } = useStore();
  const ho = userById(chore.homeownerId);
  const c = catOf(chore.category);

  return (
    <View style={[styles.card, SHADOW.soft]}>
      {/* Bookmark button */}
      <Pressable
        onPress={onToggleSave}
        hitSlop={8}
        style={styles.bookmarkBtn}
      >
        <Text style={styles.bookmarkIcon}>{saved ? '🔖' : '🏷️'}</Text>
      </Pressable>

      <Pressable
        onPress={() => navigation.navigate('ChoreDetail', { choreId: chore.id })}
        style={({ pressed }) => [pressed && { opacity: 0.9 }]}
      >
        <View style={styles.cardTop}>
          <View style={[styles.catIcon, { backgroundColor: COLORS.sagelt }]}>
            <Text style={styles.catEmoji}>{c.icon}</Text>
          </View>
          <View style={styles.cardMain}>
            {chore.boosted && (
              <Text style={styles.boostedBadge}>⭐ Boosted</Text>
            )}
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

        {chore.requiresVerified && (
          <Text style={styles.verifiedBadge}>🛡️ Verified Chorers only</Text>
        )}
      </Pressable>
    </View>
  );
}

export default function FeedScreen({ navigation }) {
  const { me, db, savedFor, dispatch } = useStore();
  const insets = useSafeAreaInsets();
  const [cat, setCat] = useState('all');
  const [sort, setSort] = useState('newest');
  const [minPay, setMinPay] = useState(0);
  const [expand, setExpand] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loaded, setLoaded] = useState(false);

  React.useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 400);
    return () => clearTimeout(t);
  }, []);

  if (!me) return null;

  const saved = savedFor(me.id);

  let chores = db.chores.filter((c) => c.status === 'open' || c.status === 'applicants');
  chores = chores.filter((c) => expand ? true : c.sector === me.sector);
  chores = chores.filter((c) => !c.requiresVerified || me.verified);
  if (cat !== 'all') chores = chores.filter((c) => c.category === cat);
  chores = chores.filter((c) => c.pay >= minPay);
  chores = [...chores].sort((a, b) => {
    if (!!a.boosted !== !!b.boosted) return a.boosted ? -1 : 1;
    if (sort === 'pay') return b.pay - a.pay;
    if (sort === 'quick') return DURATION_RANK[a.duration] - DURATION_RANK[b.duration];
    if (sort === 'distance') return (DURATION_RANK[a.duration] - DURATION_RANK[b.duration]);
    return b.createdAt - a.createdAt;
  });

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerSub}>Chores near you</Text>
          <Text style={styles.headerTitle}>
            {sectorName(me.sector).split('—')[1]?.trim() || 'Feed'}
          </Text>
        </View>
        <Pressable
          onPress={() => setExpand((x) => !x)}
          style={[styles.radiusBtn, expand && styles.radiusBtnActive]}
        >
          <Text style={[styles.radiusBtnText, expand && { color: COLORS.cream }]}>
            {expand ? 'All sectors' : '+ Radius'}
          </Text>
        </Pressable>
      </View>

      {/* Category filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
        style={styles.filterScroll}
      >
        <Chip active={cat === 'all'} onPress={() => setCat('all')}>All</Chip>
        {CATEGORIES.map((c) => (
          <Chip key={c.id} active={cat === c.id} onPress={() => setCat(c.id)}>
            {c.icon} {c.label}
          </Chip>
        ))}
      </ScrollView>

      {/* Sort row */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
        style={styles.filterScroll}
      >
        {SORTS.map(({ value, label }) => (
          <Chip key={value} active={sort === value} onPress={() => setSort(value)}>
            {label}
          </Chip>
        ))}
      </ScrollView>

      {/* Pay filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
        style={styles.filterScroll}
      >
        {[0, 25, 50, 75, 100].map((v) => (
          <Chip key={v} active={minPay === v} onPress={() => setMinPay(v)}>
            {v === 0 ? 'Any pay' : `$${v}+`}
          </Chip>
        ))}
      </ScrollView>

      {/* Feed list */}
      <FlatList
        data={loaded ? chores : []}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ChoreFeedCard
            chore={item}
            saved={saved.includes(item.id)}
            navigation={navigation}
            onToggleSave={() => dispatch({ type: 'TOGGLE_SAVE', userId: me.id, choreId: item.id })}
          />
        )}
        ListEmptyComponent={
          !loaded ? (
            <View style={styles.list}>
              {[0, 1, 2, 3].map((i) => <SkeletonCard key={i} />)}
            </View>
          ) : (
            <Empty icon="🔍" title="No chores match" sub="Try clearing filters or expanding your radius." />
          )
        }
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.forest} />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: COLORS.sage + '33',
  },
  headerSub: { fontSize: 13, color: COLORS.charcoal + '88' },
  headerTitle: { fontSize: 24, fontWeight: '800', color: COLORS.forest },
  radiusBtn: {
    borderRadius: RADIUS.full, paddingHorizontal: 12, paddingVertical: 7,
    borderWidth: 1.5, borderColor: COLORS.forest, backgroundColor: COLORS.white,
  },
  radiusBtnActive: { backgroundColor: COLORS.forest },
  radiusBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.forest },

  filterScroll: { flexGrow: 0 },
  filterRow: { paddingHorizontal: 16, paddingVertical: 8, gap: 8 },


  list: { padding: 16, gap: 12 },

  card: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 16,
    position: 'relative',
  },
  bookmarkBtn: { position: 'absolute', top: 12, right: 12, zIndex: 1, padding: 4 },
  bookmarkIcon: { fontSize: 20 },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  catIcon: { width: 48, height: 48, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  catEmoji: { fontSize: 24 },
  cardMain: { flex: 1, paddingRight: 24 },
  boostedBadge: {
    fontSize: 10, fontWeight: '700', color: '#7a5300',
    backgroundColor: COLORS.goldlt, borderRadius: RADIUS.full,
    paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-start', marginBottom: 4,
  },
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
  verifiedBadge: { fontSize: 12, fontWeight: '700', color: COLORS.forest, marginTop: 8 },
});
