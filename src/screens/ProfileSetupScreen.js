import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, ScrollView, Pressable, StyleSheet, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../data/store';
import { useToast } from '../contexts/ToastContext';
import { COLORS, RADIUS, SHADOW } from '../constants/theme';
import { SECTORS, AVATARS, sectorName } from '../constants/data';
import { uid } from '../utils/helpers';
import Btn from '../components/Btn';
import Field, { INPUT_STYLE } from '../components/Field';

export default function ProfileSetupScreen({ route, navigation }) {
  const role = route.params?.role === 'chorer' ? 'chorer' : 'homeowner';
  const { dispatch } = useStore();
  const toast = useToast();
  const insets = useSafeAreaInsets();

  const [form, setForm] = useState({
    name: '', email: '', address: '', bio: '',
    sector: SECTORS[0].id, avatar: '🙂', zip: '',
  });

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    const match = SECTORS.find((s) => s.zips.includes(form.zip.trim()));
    if (match && match.id !== form.sector) set('sector')(match.id);
  }, [form.zip]);

  const submit = () => {
    if (!form.name.trim()) { toast.push('Please add your name', 'warn'); return; }
    const user = {
      id: uid('u'), role, name: form.name.trim(),
      email: form.email.trim() || 'demo@example.com',
      sector: form.sector, address: form.address.trim() || 'Unlisted',
      bio: form.bio.trim(), avatar: form.avatar, rating: 0, reviewCount: 0,
      verified: role === 'homeowner', backgroundCheck: false, createdAt: Date.now(),
    };
    dispatch({ type: 'SIGNUP', user });
    toast.push('Welcome to the neighborhood! 🎉', 'success');
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={[styles.container, { paddingTop: insets.top }]}
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable onPress={() => navigation.goBack()} style={styles.back}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>

        <Text style={styles.title}>Set up your profile</Text>
        <Text style={styles.sub}>
          You're joining as a{' '}
          <Text style={{ color: COLORS.forest, fontWeight: '700' }}>
            {role === 'homeowner' ? 'Homeowner' : 'Chorer'}
          </Text>.
        </Text>

        {/* Avatar picker */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Pick an avatar</Text>
          <View style={styles.avatarGrid}>
            {AVATARS.map((a) => (
              <Pressable
                key={a}
                onPress={() => set('avatar')(a)}
                style={[styles.avatarBtn, form.avatar === a && styles.avatarActive]}
              >
                <Text style={styles.avatarEmoji}>{a}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.fields}>
          <Field label="Full name">
            <TextInput
              style={INPUT_STYLE}
              value={form.name}
              onChangeText={set('name')}
              placeholder="e.g. Jamie Rivera"
              placeholderTextColor={COLORS.charcoal + '66'}
              autoCapitalize="words"
              returnKeyType="next"
            />
          </Field>

          <Field label="Email">
            <TextInput
              style={INPUT_STYLE}
              value={form.email}
              onChangeText={set('email')}
              placeholder="you@example.com"
              placeholderTextColor={COLORS.charcoal + '66'}
              keyboardType="email-address"
              autoCapitalize="none"
              returnKeyType="next"
            />
          </Field>

          <Field label="Street address" hint="Used to place you in a Neighborhood Sector.">
            <TextInput
              style={INPUT_STYLE}
              value={form.address}
              onChangeText={set('address')}
              placeholder="123 Maple St"
              placeholderTextColor={COLORS.charcoal + '66'}
              returnKeyType="next"
            />
          </Field>

          <View style={styles.row}>
            <Field label="Zip" style={{ flex: 1 }}>
              <TextInput
                style={INPUT_STYLE}
                value={form.zip}
                onChangeText={set('zip')}
                placeholder="34108"
                placeholderTextColor={COLORS.charcoal + '66'}
                keyboardType="numeric"
                maxLength={5}
                returnKeyType="next"
              />
            </Field>
            <Field label="Sector" style={{ flex: 2 }}>
              <View style={styles.sectorPicker}>
                {SECTORS.map((s) => (
                  <Pressable
                    key={s.id}
                    onPress={() => set('sector')(s.id)}
                    style={[
                      styles.sectorOpt,
                      form.sector === s.id && styles.sectorActive,
                    ]}
                  >
                    <Text style={[
                      styles.sectorText,
                      form.sector === s.id && styles.sectorTextActive,
                    ]} numberOfLines={2}>
                      {s.name.split('—')[1]?.trim()}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </Field>
          </View>

          <Field
            label="Short bio"
            hint={role === 'homeowner'
              ? 'Tell neighbors about your home & what you usually need.'
              : 'Tell homeowners your skills & what you love doing.'}
          >
            <TextInput
              style={[INPUT_STYLE, styles.bio]}
              value={form.bio}
              onChangeText={set('bio')}
              placeholder={role === 'homeowner'
                ? 'Friendly homeowner, mostly lawn & pool help…'
                : 'College student, great with lawn & general labor…'}
              placeholderTextColor={COLORS.charcoal + '66'}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </Field>
        </View>

        <Btn onPress={submit} style={styles.submitBtn}>Create account</Btn>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },
  scroll: { paddingHorizontal: 20 },

  back: { paddingVertical: 12 },
  backText: { fontSize: 15, fontWeight: '700', color: COLORS.forest },

  title: { fontSize: 26, fontWeight: '800', color: COLORS.charcoal, marginBottom: 6 },
  sub: { fontSize: 15, color: COLORS.charcoal + '88', marginBottom: 20, lineHeight: 22 },

  section: { marginBottom: 16 },
  sectionLabel: { fontSize: 13, fontWeight: '700', color: COLORS.charcoal, marginBottom: 8 },
  avatarGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  avatarBtn: {
    width: 48, height: 48, borderRadius: RADIUS.md,
    backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.sage + '66',
    alignItems: 'center', justifyContent: 'center',
  },
  avatarActive: {
    backgroundColor: COLORS.forest, borderColor: COLORS.forest,
    ...SHADOW.soft,
  },
  avatarEmoji: { fontSize: 24 },

  fields: { gap: 14, marginBottom: 20 },
  row: { flexDirection: 'row', gap: 12 },

  sectorPicker: { flexDirection: 'row', gap: 8 },
  sectorOpt: {
    flex: 1, borderRadius: RADIUS.md, paddingVertical: 10, paddingHorizontal: 8,
    backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.sage + '66',
    alignItems: 'center',
  },
  sectorActive: { backgroundColor: COLORS.sagelt, borderColor: COLORS.forest },
  sectorText: { fontSize: 11, fontWeight: '700', color: COLORS.charcoal + '88', textAlign: 'center' },
  sectorTextActive: { color: COLORS.forest },

  bio: { height: 88, textAlignVertical: 'top', paddingTop: 12 },

  submitBtn: { marginTop: 4 },
});
