import React from 'react';
import {
  View, Text, ScrollView, Pressable, RefreshControl, StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../data/store';
import { COLORS, RADIUS, SHADOW } from '../constants/theme';
import { catOf } from '../constants/data';
import { money, whenLabel } from '../utils/helpers';
import Btn from '../components/Btn';
import StatusBadge from '../components/StatusBadge';
import SkeletonCard from '../components/SkeletonCard';
import Empty from '../components/Empty';

const STATUS_ORDER = ['applicants', 'in_progress', 'open', 'completed', 'cancelled'];

function Stat({ label, value, accent }) {
  return (
    <View style={[styles.stat, SHADOW.soft, accent && value > 0 && styles.statAccent]}>
      <Text style={[styles.statValue, accent && value > 0 && { color: COLORS.charcoal }]}>
        {value}
      </Text>
      <Text style={[styles.statLabel, accent && value > 0 && { color: COLORS.charcoal + 'BB' }]}>
        {label}
      </Text>
    </View>
  );
}

function ChoreCard({ chore, navigation }) {
  const c = catOf(chore.category);
  const pending = chore.applicants.filter((a) => a.status === 'pending').length;
  return (
    <Pressable
      onPress={() => navigation.navigate('ChoreDetail', { choreId: chore.id })}
      style={({ pressed }) => [styles.card, SHADOW.soft, pressed && styles.pressed]}
    >
      <View style={styles.cardInner}>
        <View style={[styles.catIcon, { backgroundColor: COLORS.sagelt }]}>
          <Text style={styles.catEmoji}>{c.icon}</Text>
        </View>
        <View style={styles.cardBody}>
          <View style={styles.cardRow}>
            <Text style={styles.cardTitle} numberOfLines={1}>{chore.title}</Text>
            <Text style={styles.cardPay}>{money(chore.pay)}</Text>
          </View>
          <View style={styles.cardMeta}>
            <StatusBadge status={chore.status} />
            {pending > 0 && (
              <Text style={styles.applicantCount}>
                · {pending} applicant{pending > 1 ? 's' : ''}
              </Text>
            )}
          </View>
          <Text style={styles.cardSub}>
            {c.label} · {chore.duration} · {whenLabel(chore.datetime)}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function HomeownerHomeScreen({ navigation }) {
  const { me, choresPostedBy } = useStore();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = React.useState(false);
  const [loaded, setLoaded] = React.useState(false);

  React.useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 400);
    return () => clearTimeout(t);
  }, []);

  if (!me) return null;

  const mine = choresPostedBy(me.id);
  const active = mine
    .filter((c) => c.status !== 'completed' && c.status !== 'cancelled')
    .sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status));
  const history = mine.filter((c) => c.status === 'completed' || c.status === 'cancelled');
  const pendingCount = active.reduce((n, c) => n + c.applicants.filter((a) => a.status === 'pending').length, 0);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Top bar */}
      <View style={styles.topBar}>
        <View>
          <Text style={styles.greeting}>Hi {me.name.split(' ')[0]} 👋</Text>
          <Text style={styles.heading}>My Chores</Text>
        </View>
        <Btn variant="gold" onPress={() => navigation.navigate('PostChore')} style={styles.postBtn}>
          + Post
        </Btn>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.forest}
          />
        }
      >
        {/* Stats */}
        <View style={styles.statsRow}>
          <Stat label="Active" value={active.length} />
          <Stat label="Applicants" value={pendingCount} accent />
          <Stat label="Completed" value={mine.filter((c) => c.status === 'completed').length} />
        </View>

        {/* Active chores */}
        {!loaded ? (
          <View style={styles.skeletons}>
            {[0, 1, 2].map((i) => <SkeletonCard key={i} />)}
          </View>
        ) : active.length === 0 ? (
          <Empty
            icon="🧺"
            title="No active chores yet"
            sub="Post your first chore and a neighbor can pick it up in minutes."
            action={
              <Btn variant="gold" onPress={() => navigation.navigate('PostChore')}>
                Post a Chore
              </Btn>
            }
          />
        ) : (
          <View style={styles.list}>
            {active.map((c) => <ChoreCard key={c.id} chore={c} navigation={navigation} />)}
          </View>
        )}

        {/* History */}
        {history.length > 0 && loaded && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Chore History</Text>
            <View style={styles.list}>
              {history.map((c) => <ChoreCard key={c.id} chore={c} navigation={navigation} />)}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },

  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: COLORS.sage + '33',
    backgroundColor: COLORS.cream + 'EE',
  },
  greeting: { fontSize: 13, color: COLORS.charcoal + '88' },
  heading: { fontSize: 24, fontWeight: '800', color: COLORS.forest },
  postBtn: { paddingVertical: 9, paddingHorizontal: 16 },

  scroll: { paddingHorizontal: 16, paddingTop: 16 },

  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  stat: {
    flex: 1, backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    padding: 12, alignItems: 'center',
  },
  statAccent: { backgroundColor: COLORS.gold },
  statValue: { fontSize: 24, fontWeight: '800', color: COLORS.charcoal },
  statLabel: { fontSize: 11, fontWeight: '700', color: COLORS.charcoal + '88', marginTop: 2 },

  skeletons: { gap: 12 },
  list: { gap: 12 },

  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: 16,
  },
  pressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
  cardInner: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  catIcon: {
    width: 48, height: 48, borderRadius: RADIUS.md,
    alignItems: 'center', justifyContent: 'center',
  },
  catEmoji: { fontSize: 24 },
  cardBody: { flex: 1 },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.charcoal, flex: 1 },
  cardPay: { fontSize: 16, fontWeight: '800', color: COLORS.forest },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 5, flexWrap: 'wrap' },
  applicantCount: { fontSize: 12, fontWeight: '700', color: COLORS.gold },
  cardSub: { fontSize: 12, color: COLORS.charcoal + '77', marginTop: 6 },

  section: { marginTop: 28 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: COLORS.charcoal, marginBottom: 12 },
});
