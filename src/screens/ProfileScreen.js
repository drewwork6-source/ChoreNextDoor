import React from 'react';
import {
  View, Text, ScrollView, Switch, Alert, StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../data/store';
import { useToast } from '../contexts/ToastContext';
import { COLORS, RADIUS, SHADOW } from '../constants/theme';
import { sectorName } from '../constants/data';
import Btn from '../components/Btn';
import Avatar from '../components/Avatar';
import Stars from '../components/Stars';
import VerifiedTag from '../components/VerifiedTag';

function ToggleRow({ label, desc, value, onChange }) {
  return (
    <View style={styles.toggleRow}>
      <View style={styles.toggleInfo}>
        <Text style={styles.toggleLabel}>{label}</Text>
        <Text style={styles.toggleDesc}>{desc}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: COLORS.charcoal + '33', true: COLORS.forest }}
        thumbColor={COLORS.white}
      />
    </View>
  );
}

function ReviewCard({ review, reviewer }) {
  return (
    <View style={[styles.reviewCard, SHADOW.soft]}>
      <View style={styles.reviewHeader}>
        <Text style={styles.reviewerName}>{reviewer?.name.split(' ')[0]}</Text>
        <Stars value={review.stars} />
      </View>
      <Text style={styles.reviewText}>{review.text}</Text>
      {review.tags.length > 0 && (
        <View style={styles.reviewTags}>
          {review.tags.map((t) => (
            <View key={t} style={styles.tag}>
              <Text style={styles.tagText}>{t}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

export default function ProfileScreen({ navigation }) {
  const { me, dispatch, reviewsFor, choresPostedBy, applicationsForChorer, userById } = useStore();
  const toast = useToast();
  const insets = useSafeAreaInsets();

  if (!me) return null;

  const setVerification = (field, value, okMsg) => {
    dispatch({ type: 'SET_VERIFICATION', userId: me.id, field, value });
    toast.push(value ? okMsg : 'Removed', 'success');
  };

  const reviews = reviewsFor(me.id);
  const completed = me.role === 'homeowner'
    ? choresPostedBy(me.id).filter((c) => c.status === 'completed').length
    : applicationsForChorer(me.id).filter((a) => a.chore.status === 'completed').length;

  const logout = () => {
    Alert.alert('Log out?', '', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out', style: 'destructive',
        onPress: () => dispatch({ type: 'LOGOUT' }),
      },
    ]);
  };

  const resetData = () => {
    Alert.alert(
      'Reset demo data?',
      'This restores all seed data and logs you out.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: () => dispatch({ type: 'RESET' }) },
      ]
    );
  };

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top }]}
      contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 32 }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Profile hero */}
      <View style={[styles.heroCard, SHADOW.card]}>
        <Avatar user={me} size={80} ring={me.backgroundCheck} />
        <Text style={styles.heroName}>{me.name}</Text>
        <Text style={styles.heroRole}>
          {me.role === 'homeowner' ? 'Homeowner' : 'Chorer'} · {sectorName(me.sector).split('—')[1]?.trim()}
        </Text>
        <View style={styles.heroRating}>
          <Stars value={me.rating} />
          <Text style={styles.heroRatingText}>
            {me.rating || 'New'} {me.reviewCount ? `· ${me.reviewCount} reviews` : ''}
          </Text>
        </View>
        <VerifiedTag user={me} style={styles.verifiedTag} />
        {me.bio ? <Text style={styles.heroBio}>{me.bio}</Text> : null}
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={[styles.stat, SHADOW.soft]}>
          <Text style={styles.statValue}>{completed}</Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
        <View style={[styles.stat, SHADOW.soft]}>
          <Text style={styles.statValue}>{new Date(me.createdAt).getFullYear()}</Text>
          <Text style={styles.statLabel}>Member since</Text>
        </View>
      </View>

      {/* Verification */}
      <View style={[styles.section, SHADOW.soft]}>
        <Text style={styles.sectionTitle}>Safety & Verification</Text>
        <ToggleRow
          label="ID Verified"
          desc="Confirm your identity"
          value={me.verified}
          onChange={(v) => setVerification('verified', v, 'ID verified ✓ (mock)')}
        />
        <ToggleRow
          label="Background Check"
          desc="Checkr integration (mock)"
          value={me.backgroundCheck}
          onChange={(v) => setVerification('backgroundCheck', v, 'Background check passed ✓ (mock)')}
        />
      </View>

      {/* Reviews */}
      {reviews.length > 0 && (
        <View style={styles.reviewsSection}>
          <Text style={styles.sectionTitle}>Reviews ({reviews.length})</Text>
          <View style={styles.reviewList}>
            {reviews.map((r) => (
              <ReviewCard key={r.id} review={r} reviewer={userById(r.reviewerId)} />
            ))}
          </View>
        </View>
      )}

      <View style={styles.actions}>
        <Btn variant="outline" onPress={logout}>Log out</Btn>
        <Btn
          variant="ghost"
          onPress={resetData}
          textStyle={{ color: COLORS.charcoal + '88', fontSize: 13 }}
        >
          Reset demo data
        </Btn>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },
  scroll: { padding: 16 },

  heroCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: 20,
    alignItems: 'center',
    marginBottom: 14,
  },
  heroName: { fontSize: 20, fontWeight: '800', color: COLORS.charcoal, marginTop: 10 },
  heroRole: { fontSize: 13, color: COLORS.charcoal + '88', marginTop: 3 },
  heroRating: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  heroRatingText: { fontSize: 13, color: COLORS.charcoal + '88' },
  verifiedTag: { marginTop: 8 },
  heroBio: { fontSize: 14, color: COLORS.charcoal + 'BB', textAlign: 'center', marginTop: 10, lineHeight: 20 },

  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  stat: {
    flex: 1, backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    padding: 14, alignItems: 'center',
  },
  statValue: { fontSize: 24, fontWeight: '800', color: COLORS.charcoal },
  statLabel: { fontSize: 11, fontWeight: '700', color: COLORS.charcoal + '88', marginTop: 3 },

  section: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 16, marginBottom: 14,
  },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.charcoal, marginBottom: 8 },

  toggleRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 10, borderTopWidth: 1, borderTopColor: COLORS.sage + '22',
  },
  toggleInfo: { flex: 1 },
  toggleLabel: { fontSize: 14, fontWeight: '700', color: COLORS.charcoal },
  toggleDesc: { fontSize: 12, color: COLORS.charcoal + '88', marginTop: 2 },

  reviewsSection: { marginBottom: 14 },
  reviewList: { gap: 10, marginTop: 4 },
  reviewCard: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 14,
  },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  reviewerName: { fontSize: 14, fontWeight: '700', color: COLORS.charcoal },
  reviewText: { fontSize: 13, color: COLORS.charcoal + 'CC', marginTop: 6, lineHeight: 19 },
  reviewTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  tag: { backgroundColor: COLORS.sagelt, borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4 },
  tagText: { fontSize: 11, fontWeight: '700', color: COLORS.forest },

  actions: { gap: 10, marginTop: 6 },
});
