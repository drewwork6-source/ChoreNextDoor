import React from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, RADIUS, SHADOW } from '../constants/theme';

export default function RoleSelectScreen({ navigation }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Pressable onPress={() => navigation.goBack()} style={styles.back}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>

        <Text style={styles.title}>How can we help?</Text>
        <Text style={styles.sub}>
          Pick the role that fits. You can make another account for the other side anytime.
        </Text>

        <View style={styles.cards}>
          <Pressable
            onPress={() => navigation.navigate('ProfileSetup', { role: 'homeowner' })}
            style={({ pressed }) => [styles.card, styles.cardHo, pressed && styles.pressed]}
          >
            <Text style={styles.cardIcon}>🏠</Text>
            <Text style={[styles.cardTitle, { color: COLORS.forest }]}>I need help</Text>
            <Text style={styles.cardBody}>
              Post chores, set your price, and pick a trusted neighbor to do them.
            </Text>
            <Text style={[styles.cardCta, { color: COLORS.forest }]}>Become a Homeowner →</Text>
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate('ProfileSetup', { role: 'chorer' })}
            style={({ pressed }) => [styles.card, styles.cardCh, pressed && styles.pressed]}
          >
            <Text style={styles.cardIcon}>💪</Text>
            <Text style={[styles.cardTitle, { color: COLORS.gold }]}>I want to help</Text>
            <Text style={styles.cardBody}>
              Browse chores near you, apply, and earn money on your schedule.
            </Text>
            <Text style={[styles.cardCta, { color: COLORS.gold }]}>Become a Chorer →</Text>
          </Pressable>
        </View>

        <View style={[styles.trustBanner, { marginBottom: insets.bottom + 16 }]}>
          <Text style={styles.trustText}>
            💡 Payment happens directly between neighbors — no money moves through the app.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },
  scroll: { paddingHorizontal: 20, paddingBottom: 32 },

  back: { paddingVertical: 12 },
  backText: { fontSize: 15, fontWeight: '700', color: COLORS.forest },

  title: { fontSize: 26, fontWeight: '800', color: COLORS.charcoal, marginBottom: 8 },
  sub: { fontSize: 15, color: COLORS.charcoal + '88', lineHeight: 22, marginBottom: 24 },

  cards: { gap: 16, marginBottom: 24 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: 20,
    borderWidth: 2,
    borderColor: 'transparent',
    ...SHADOW.card,
  },
  cardHo: {},
  cardCh: {},
  pressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
  cardIcon: { fontSize: 40, marginBottom: 8 },
  cardTitle: { fontSize: 20, fontWeight: '800', marginBottom: 6 },
  cardBody: { fontSize: 14, color: COLORS.charcoal + '88', lineHeight: 20, marginBottom: 12 },
  cardCta: { fontSize: 13, fontWeight: '700' },

  trustBanner: {
    backgroundColor: COLORS.goldlt,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.gold + '66',
  },
  trustText: { fontSize: 13, color: '#7a5300', lineHeight: 18 },
});
