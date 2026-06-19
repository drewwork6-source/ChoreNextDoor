import React, { useState } from 'react';
import {
  View, Text, ScrollView, Pressable, Alert, StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../data/store';
import { useToast } from '../contexts/ToastContext';
import { COLORS, RADIUS, SHADOW } from '../constants/theme';
import { catOf, sectorName } from '../constants/data';
import { money } from '../utils/helpers';
import Avatar from '../components/Avatar';
import StatusBadge from '../components/StatusBadge';

function AdminStat({ label, value, icon }) {
  return (
    <View style={[styles.stat, SHADOW.soft]}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function AdminScreen() {
  const { db, dispatch } = useStore();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState('overview');

  const chores = db.chores;
  const users = db.users.filter((u) => u.role !== 'admin');
  const activeChorers = users.filter((u) => u.role === 'chorer' && !u.suspended).length;
  const choreValue = chores
    .filter((c) => c.status === 'completed')
    .reduce((s, c) => s + (c.pay || 0), 0);

  const TABS = ['overview', 'chores', 'users'];

  const logout = () => {
    Alert.alert('Log out?', '', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => dispatch({ type: 'LOGOUT' }) },
    ]);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Admin top bar */}
      <View style={styles.topBar}>
        <Text style={styles.topBarTitle}>🛡️ Admin Console</Text>
        <Pressable onPress={logout} hitSlop={8}>
          <Text style={styles.topBarLogout}>Log out</Text>
        </Pressable>
      </View>

      {/* Tab bar */}
      <View style={styles.tabBar}>
        {TABS.map((t) => (
          <Pressable
            key={t}
            onPress={() => setTab(t)}
            style={[styles.tabBtn, tab === t && styles.tabBtnActive]}
          >
            <Text style={[styles.tabBtnText, tab === t && styles.tabBtnTextActive]}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 32 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Overview ── */}
        {tab === 'overview' && (
          <View style={styles.section}>
            <View style={styles.statsGrid}>
              <AdminStat label="Chores posted" value={chores.length} icon="📋" />
              <AdminStat label="Completed" value={chores.filter((c) => c.status === 'completed').length} icon="✅" />
              <AdminStat label="Active Chorers" value={activeChorers} icon="💪" />
              <AdminStat label="Value completed" value={money(choreValue)} icon="💵" />
            </View>

            <View style={[styles.statusCard, SHADOW.soft]}>
              <Text style={styles.cardTitle}>By status</Text>
              {['open', 'applicants', 'in_progress', 'completed', 'cancelled'].map((s) => {
                const n = chores.filter((c) => c.status === s).length;
                const pct = chores.length ? n / chores.length : 0;
                return (
                  <View key={s} style={styles.statusRow}>
                    <StatusBadge status={s} />
                    <View style={styles.statusBar}>
                      <View style={[styles.statusFill, { width: `${pct * 100}%` }]} />
                    </View>
                    <Text style={styles.statusCount}>{n}</Text>
                  </View>
                );
              })}
            </View>

            {chores.some((c) => c.flagged) && (
              <View style={styles.flagBanner}>
                <Text style={styles.flagText}>
                  🚩 {chores.filter((c) => c.flagged).length} flagged chore(s) need review — see Chores tab.
                </Text>
              </View>
            )}
          </View>
        )}

        {/* ── Chores ── */}
        {tab === 'chores' && (
          <View style={styles.section}>
            {chores.map((c) => {
              const ho = db.users.find((u) => u.id === c.homeownerId);
              return (
                <View key={c.id} style={[styles.choreRow, SHADOW.soft, c.flagged && styles.flagged]}>
                  <View style={styles.choreInfo}>
                    <Text style={styles.choreEmoji}>{catOf(c.category).icon}</Text>
                    <View style={styles.choreBody}>
                      <Text style={styles.choreTitle} numberOfLines={1}>
                        {c.flagged ? '🚩 ' : ''}{c.title}
                      </Text>
                      <Text style={styles.choreMeta}>
                        {ho?.name} · {sectorName(c.sector).split('—')[1]?.trim()} · {money(c.pay)}
                      </Text>
                    </View>
                    <StatusBadge status={c.status} />
                  </View>
                  <View style={styles.choreActions}>
                    <Pressable
                      onPress={() => {
                        dispatch({ type: 'FLAG_CHORE', choreId: c.id });
                        toast.push(c.flagged ? 'Unflagged' : 'Chore flagged 🚩', 'warn');
                      }}
                      style={styles.actionBtn}
                    >
                      <Text style={[styles.actionBtnText, { color: COLORS.gold }]}>
                        {c.flagged ? 'Unflag' : 'Flag'}
                      </Text>
                    </Pressable>
                    {c.status !== 'cancelled' && c.status !== 'completed' && (
                      <Pressable
                        onPress={() => {
                          dispatch({ type: 'CANCEL_CHORE', choreId: c.id });
                          toast.push('Chore cancelled by admin', 'info');
                        }}
                        style={styles.actionBtn}
                      >
                        <Text style={[styles.actionBtnText, { color: COLORS.red }]}>Cancel</Text>
                      </Pressable>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* ── Users ── */}
        {tab === 'users' && (
          <View style={styles.section}>
            {users.map((u) => (
              <View
                key={u.id}
                style={[styles.userRow, SHADOW.soft, u.suspended && styles.suspended]}
              >
                <Avatar user={u} size={40} />
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>
                    {u.name}
                    {u.suspended ? <Text style={styles.suspendedLabel}> (suspended)</Text> : ''}
                  </Text>
                  <Text style={styles.userMeta}>
                    {u.role} · {sectorName(u.sector).split('—')[1]?.trim()} · ⭐ {u.rating || 'new'}
                  </Text>
                </View>
                <Pressable
                  onPress={() => {
                    dispatch({ type: 'SUSPEND_USER', userId: u.id });
                    toast.push(u.suspended ? 'Account reinstated' : 'Account suspended', 'warn');
                  }}
                  style={[
                    styles.suspendBtn,
                    u.suspended ? styles.reinstateBtn : styles.suspBtn,
                  ]}
                >
                  <Text style={[
                    styles.suspendBtnText,
                    { color: u.suspended ? COLORS.forest : COLORS.red },
                  ]}>
                    {u.suspended ? 'Reinstate' : 'Suspend'}
                  </Text>
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.charcoal },

  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14,
    backgroundColor: COLORS.charcoal,
  },
  topBarTitle: { fontSize: 16, fontWeight: '800', color: COLORS.cream },
  topBarLogout: { fontSize: 14, fontWeight: '700', color: COLORS.cream + 'BB' },

  tabBar: {
    flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: COLORS.charcoal,
  },
  tabBtn: {
    borderRadius: RADIUS.full, paddingHorizontal: 14, paddingVertical: 7,
    borderWidth: 1, borderColor: COLORS.cream + '33',
  },
  tabBtnActive: { backgroundColor: COLORS.forest, borderColor: COLORS.forest },
  tabBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.cream + 'BB' },
  tabBtnTextActive: { color: COLORS.cream },

  scroll: { backgroundColor: COLORS.cream, paddingHorizontal: 16, paddingTop: 16 },
  section: { gap: 10 },

  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 6 },
  stat: {
    width: '47%', backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 16,
  },
  statIcon: { fontSize: 24, marginBottom: 6 },
  statValue: { fontSize: 24, fontWeight: '800', color: COLORS.forest },
  statLabel: { fontSize: 12, fontWeight: '700', color: COLORS.charcoal + '88', marginTop: 3 },

  statusCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 16 },
  cardTitle: { fontSize: 15, fontWeight: '800', color: COLORS.charcoal, marginBottom: 12 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  statusBar: {
    flex: 1, height: 6, backgroundColor: COLORS.sagelt, borderRadius: 3, overflow: 'hidden',
  },
  statusFill: { height: '100%', backgroundColor: COLORS.forest, borderRadius: 3 },
  statusCount: { fontSize: 12, fontWeight: '700', color: COLORS.charcoal + '88', width: 18, textAlign: 'right' },

  flagBanner: {
    backgroundColor: '#FEF2F2', borderRadius: RADIUS.lg, padding: 12,
    borderWidth: 1, borderColor: '#FECACA',
  },
  flagText: { fontSize: 13, fontWeight: '700', color: COLORS.red },

  choreRow: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 12,
  },
  flagged: { borderWidth: 2, borderColor: '#FCA5A5' },
  choreInfo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  choreEmoji: { fontSize: 22 },
  choreBody: { flex: 1 },
  choreTitle: { fontSize: 14, fontWeight: '700', color: COLORS.charcoal },
  choreMeta: { fontSize: 12, color: COLORS.charcoal + '88', marginTop: 2 },
  choreActions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  actionBtn: {
    borderRadius: RADIUS.full, paddingHorizontal: 12, paddingVertical: 5,
    borderWidth: 1, borderColor: COLORS.sage + '44',
  },
  actionBtnText: { fontSize: 12, fontWeight: '700' },

  userRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 12,
  },
  suspended: { opacity: 0.6 },
  userInfo: { flex: 1 },
  userName: { fontSize: 14, fontWeight: '700', color: COLORS.charcoal },
  suspendedLabel: { fontSize: 12, color: COLORS.red, fontWeight: '400' },
  userMeta: { fontSize: 12, color: COLORS.charcoal + '88', marginTop: 2 },
  suspendBtn: {
    borderRadius: RADIUS.full, paddingHorizontal: 12, paddingVertical: 5, borderWidth: 1,
  },
  suspBtn: { borderColor: '#FCA5A5' },
  reinstateBtn: { borderColor: COLORS.forest },
  suspendBtnText: { fontSize: 12, fontWeight: '700' },
});
