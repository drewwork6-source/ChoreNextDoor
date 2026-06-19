import React, { useState } from 'react';
import {
  View, Text, ScrollView, Pressable, StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../data/store';
import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';
import Btn from '../components/Btn';
import Avatar from '../components/Avatar';
import Stars from '../components/Stars';
import Modal from '../components/Modal';
import { sectorName } from '../constants/data';

export default function LandingScreen({ navigation }) {
  const { db, dispatch } = useStore();
  const insets = useSafeAreaInsets();
  const [loginOpen, setLoginOpen] = useState(false);

  const loginAs = (user) => {
    dispatch({ type: 'LOGIN', userId: user.id });
    setLoginOpen(false);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Hero */}
        <View style={styles.hero}>
          <Text style={styles.heroIcon}>🏡</Text>
          <Text style={styles.title}>ChoreNextDoor</Text>
          <Text style={styles.tagline}>Your Neighborhood. Your Help.</Text>
          <Text style={styles.body}>
            Post a chore or earn a little helping the folks right down the street.
            Trusted neighbors, fair pay, zero hassle.
          </Text>
        </View>

        {/* CTAs */}
        <View style={styles.ctas}>
          <Btn onPress={() => navigation.navigate('RoleSelect')} style={styles.btn}>
            Get Started
          </Btn>
          <Btn
            variant="ghost"
            onPress={() => setLoginOpen(true)}
            style={styles.btn}
          >
            I already have an account
          </Btn>
        </View>

        {/* How it works */}
        <View style={styles.pillsRow}>
          {[['🌱', 'Post'], ['🤝', 'Match'], ['💵', 'Get paid']].map(([icon, label]) => (
            <View key={label} style={[styles.pill, SHADOW.soft]}>
              <Text style={styles.pillIcon}>{icon}</Text>
              <Text style={styles.pillLabel}>{label}</Text>
            </View>
          ))}
        </View>

        {/* Trust signals */}
        <View style={styles.trustRow}>
          {['🛡️ Verified neighbors', '⭐ Rated & reviewed', '💬 In-app messaging'].map((item) => (
            <Text key={item} style={styles.trustItem}>{item}</Text>
          ))}
        </View>
      </ScrollView>

      <Text style={[styles.footer, { paddingBottom: insets.bottom + 8 }]}>
        A friendly neighborhood marketplace · demo
      </Text>

      {/* Demo account picker */}
      <Modal open={loginOpen} onClose={() => setLoginOpen(false)} title="Pick a demo account">
        <Text style={styles.modalSub}>
          Log in instantly as a seeded neighbor to explore both sides.
        </Text>
        <View style={styles.userList}>
          {db.users.map((u) => (
            <Pressable
              key={u.id}
              onPress={() => loginAs(u)}
              style={({ pressed }) => [styles.userRow, SHADOW.soft, pressed && { opacity: 0.8 }]}
            >
              <Avatar user={u} size={44} />
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{u.name}</Text>
                <Text style={styles.userRole}>
                  {u.role === 'homeowner' ? 'Homeowner' : u.role === 'admin' ? 'Admin' : 'Chorer'}
                  {u.sector ? ' · ' + sectorName(u.sector).split('—')[0].trim() : ''}
                </Text>
              </View>
              {u.role !== 'admin' && u.rating > 0 && (
                <Stars value={u.rating} size={12} />
              )}
            </Pressable>
          ))}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 24 },

  hero: { alignItems: 'center', paddingTop: 48, paddingBottom: 32 },
  heroIcon: { fontSize: 72, marginBottom: 16 },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: COLORS.forest,
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  tagline: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.gold,
    marginTop: 6,
    textAlign: 'center',
  },
  body: {
    fontSize: 15,
    color: COLORS.charcoal + '99',
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 22,
    maxWidth: 300,
  },

  ctas: { gap: 10, marginBottom: 28 },
  btn: {},

  pillsRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  pill: {
    flex: 1, backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    paddingVertical: 16, alignItems: 'center', gap: 6,
  },
  pillIcon: { fontSize: 24 },
  pillLabel: { fontSize: 12, fontWeight: '700', color: COLORS.charcoal + 'BB' },

  trustRow: { gap: 8, marginTop: 4 },
  trustItem: { fontSize: 13, color: COLORS.charcoal + '88', textAlign: 'center' },

  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: COLORS.charcoal + '66',
    paddingTop: 8,
  },

  modalSub: { fontSize: 14, color: COLORS.charcoal + '88', marginBottom: 12 },
  userList: { gap: 8 },
  userRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 12,
    borderWidth: 1, borderColor: COLORS.sage + '44',
  },
  userInfo: { flex: 1 },
  userName: { fontSize: 14, fontWeight: '700', color: COLORS.charcoal },
  userRole: { fontSize: 12, color: COLORS.charcoal + '88', marginTop: 2 },
});
