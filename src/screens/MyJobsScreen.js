import React from 'react';
import {
  View, Text, FlatList, Pressable, StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../data/store';
import { COLORS, RADIUS, SHADOW } from '../constants/theme';
import { catOf } from '../constants/data';
import { money, whenLabel } from '../utils/helpers';
import StatusBadge from '../components/StatusBadge';
import SkeletonCard from '../components/SkeletonCard';
import Empty from '../components/Empty';
import Btn from '../components/Btn';

function ApplicationCard({ app, navigation, highlight }) {
  const { userById } = useStore();
  const chore = app.chore;
  const ho = userById(chore.homeownerId);
  const c = catOf(chore.category);
  const status = chore.status === 'completed' ? 'completed'
    : app.status === 'accepted' && chore.status === 'in_progress' ? 'accepted'
    : app.status;

  return (
    <Pressable
      onPress={() => navigation.navigate('ChoreDetail', { choreId: chore.id })}
      style={({ pressed }) => [
        styles.card,
        highlight ? styles.cardHighlight : SHADOW.soft,
        pressed && { opacity: 0.9 },
      ]}
    >
      <View style={styles.cardInner}>
        <View style={[styles.catIcon, highlight ? styles.catIconLight : styles.catIconDefault]}>
          <Text style={styles.catEmoji}>{c.icon}</Text>
        </View>
        <View style={styles.cardBody}>
          <Text style={[styles.cardTitle, highlight && { color: COLORS.cream }]} numberOfLines={1}>
            {chore.title}
          </Text>
          <Text style={[styles.cardSub, highlight && { color: COLORS.cream + 'CC' }]}>
            {ho?.name.split(' ')[0]} · {whenLabel(chore.datetime)}
          </Text>
        </View>
        <View style={styles.cardRight}>
          <Text style={[styles.cardPay, highlight && { color: COLORS.gold }]}>
            {money(chore.pay)}
          </Text>
          {!highlight && <StatusBadge status={status} />}
        </View>
      </View>
    </Pressable>
  );
}

export default function MyJobsScreen({ navigation }) {
  const { me, applicationsForChorer } = useStore();
  const insets = useSafeAreaInsets();
  const [loaded, setLoaded] = React.useState(false);

  React.useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 350);
    return () => clearTimeout(t);
  }, []);

  if (!me) return null;

  const apps = applicationsForChorer(me.id).sort((a, b) => b.appliedAt - a.appliedAt);
  const active = apps.filter(
    (a) => a.chore.assignedChorerId === me.id && a.chore.status === 'in_progress'
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.heading}>My Jobs</Text>
        <Text style={styles.sub}>Track everything you've applied to.</Text>
      </View>

      <FlatList
        data={loaded ? apps : []}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          active.length > 0 && loaded ? (
            <View style={styles.activeSection}>
              <Text style={styles.sectionTitle}>Active now</Text>
              <View style={styles.list}>
                {active.map((a) => (
                  <ApplicationCard key={a.id} app={a} navigation={navigation} highlight />
                ))}
              </View>
              <Text style={styles.sectionTitle}>All applications</Text>
            </View>
          ) : null
        }
        ListEmptyComponent={
          !loaded ? (
            <View style={styles.list}>
              {[0, 1, 2].map((i) => <SkeletonCard key={i} />)}
            </View>
          ) : (
            <Empty
              icon="📭"
              title="No applications yet"
              sub="Browse the feed and apply to chores near you."
              action={<Btn onPress={() => navigation.navigate('FeedTab')}>Browse Feed</Btn>}
            />
          )
        }
        renderItem={({ item }) => (
          <ApplicationCard app={item} navigation={navigation} />
        )}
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
  sub: { fontSize: 13, color: COLORS.charcoal + '88', marginTop: 2 },

  activeSection: { paddingHorizontal: 16, paddingTop: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.charcoal, marginBottom: 10 },

  list: { padding: 16, gap: 10 },

  card: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 14,
  },
  cardHighlight: {
    backgroundColor: COLORS.forest,
    ...SHADOW.card,
  },
  cardInner: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  catIcon: { width: 44, height: 44, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  catIconDefault: { backgroundColor: COLORS.sagelt },
  catIconLight: { backgroundColor: 'rgba(255,255,255,0.15)' },
  catEmoji: { fontSize: 22 },
  cardBody: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.charcoal },
  cardSub: { fontSize: 12, color: COLORS.charcoal + '88', marginTop: 3 },
  cardRight: { alignItems: 'flex-end', gap: 6 },
  cardPay: { fontSize: 16, fontWeight: '800', color: COLORS.forest },
});
