import React, { useState } from 'react';
import {
  View, Text, TextInput, ScrollView, Pressable, Switch,
  StyleSheet, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../data/store';
import { useToast } from '../contexts/ToastContext';
import { COLORS, RADIUS, SHADOW } from '../constants/theme';
import { CATEGORIES, DURATIONS, PAYMENT_METHODS } from '../constants/data';
import { uid } from '../utils/helpers';
import Btn from '../components/Btn';
import Chip from '../components/Chip';
import Field, { INPUT_STYLE } from '../components/Field';

export default function PostChoreScreen({ route, navigation }) {
  const repostId = route?.params?.repostId;
  const { me, db, dispatch } = useStore();
  const toast = useToast();
  const insets = useSafeAreaInsets();

  const base = repostId ? db.chores.find((c) => c.id === repostId) : null;

  const [form, setForm] = useState({
    title: base?.title || '',
    category: base?.category || 'lawn',
    description: base?.description || '',
    duration: base?.duration || '1 hr',
    date: '',
    time: '',
    pay: base?.pay ? String(base.pay) : '',
    location: base?.location || me?.address || '',
    specialInstructions: base?.specialInstructions || '',
    recurrence: base?.recurrence || 'one-time',
    requiresVerified: base?.requiresVerified || false,
    paymentMethods: base?.paymentMethods || ['cash', 'venmo', 'zelle'],
    boosted: base?.boosted || false,
    photo: false,
  });

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const togglePayment = (id) => setForm((f) => ({
    ...f,
    paymentMethods: f.paymentMethods.includes(id)
      ? f.paymentMethods.filter((m) => m !== id)
      : [...f.paymentMethods, id],
  }));

  const submit = () => {
    if (!form.title.trim()) { toast.push('Give your chore a title', 'warn'); return; }
    if (!form.pay || Number(form.pay) <= 0) { toast.push('Set a pay amount', 'warn'); return; }
    if (!form.paymentMethods.length) { toast.push('Pick at least one payment method', 'warn'); return; }

    const dt = form.date
      ? new Date(form.date + 'T' + (form.time || '09:00')).getTime()
      : Date.now() + 86400000;

    const chore = {
      id: uid('ch'), homeownerId: me.id, title: form.title.trim(),
      category: form.category, description: form.description.trim(),
      duration: form.duration, datetime: dt, pay: Number(form.pay) || 0,
      location: form.location.trim() || me.address, sector: me.sector,
      status: 'open', applicants: [], assignedChorerId: null,
      photos: form.photo ? ['mock-photo'] : [],
      recurrence: form.recurrence,
      specialInstructions: form.specialInstructions.trim(),
      requiresVerified: form.requiresVerified,
      paymentMethods: form.paymentMethods,
      boosted: form.boosted, payment: null, createdAt: Date.now(),
    };
    dispatch({ type: repostId ? 'REPOST_CHORE' : 'POST_CHORE', chore });
    toast.push('Chore posted! 🎉', 'success');
    navigation.goBack();
  };

  const cancel = () => {
    if (form.title.trim()) {
      Alert.alert('Discard chore?', 'Your draft will be lost.', [
        { text: 'Keep editing', style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: () => navigation.goBack() },
      ]);
    } else {
      navigation.goBack();
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={cancel} hitSlop={8}>
            <Text style={styles.cancel}>Cancel</Text>
          </Pressable>
          <Text style={styles.heading}>{repostId ? 'Re-post Chore' : 'Post a Chore'}</Text>
          <View style={{ width: 56 }} />
        </View>

        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 32 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.fields}>

            {/* Title */}
            <Field label="Chore title">
              <TextInput
                style={INPUT_STYLE}
                value={form.title}
                onChangeText={set('title')}
                placeholder="e.g. Mow front lawn"
                placeholderTextColor={COLORS.charcoal + '66'}
                returnKeyType="next"
              />
            </Field>

            {/* Category */}
            <Field label="Category">
              <View style={styles.catGrid}>
                {CATEGORIES.map((cat) => (
                  <Pressable
                    key={cat.id}
                    onPress={() => set('category')(cat.id)}
                    style={[styles.catBtn, form.category === cat.id && styles.catBtnActive]}
                  >
                    <Text style={styles.catEmoji}>{cat.icon}</Text>
                    <Text style={[styles.catLabel, form.category === cat.id && { color: COLORS.forest }]}>
                      {cat.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </Field>

            {/* Description */}
            <Field label="Description">
              <TextInput
                style={[INPUT_STYLE, styles.textarea]}
                value={form.description}
                onChangeText={set('description')}
                placeholder="Describe what needs doing, where things are, etc."
                placeholderTextColor={COLORS.charcoal + '66'}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </Field>

            {/* Duration */}
            <Field label="Estimated duration">
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.chipRow}>
                  {DURATIONS.map((d) => (
                    <Chip key={d} active={form.duration === d} onPress={() => set('duration')(d)}>
                      {d}
                    </Chip>
                  ))}
                </View>
              </ScrollView>
            </Field>

            {/* Date + Time */}
            <View style={styles.row}>
              <Field label="Date needed" style={{ flex: 1 }}>
                <TextInput
                  style={INPUT_STYLE}
                  value={form.date}
                  onChangeText={set('date')}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={COLORS.charcoal + '66'}
                  keyboardType="numbers-and-punctuation"
                />
              </Field>
              <Field label="Time" style={{ flex: 1 }}>
                <TextInput
                  style={INPUT_STYLE}
                  value={form.time}
                  onChangeText={set('time')}
                  placeholder="09:00"
                  placeholderTextColor={COLORS.charcoal + '66'}
                  keyboardType="numbers-and-punctuation"
                />
              </Field>
            </View>

            {/* Pay */}
            <Field
              label="Pay offered ($)"
              hint="You set the price. Payment is arranged directly — not through the app."
            >
              <TextInput
                style={INPUT_STYLE}
                value={form.pay}
                onChangeText={set('pay')}
                placeholder="45"
                placeholderTextColor={COLORS.charcoal + '66'}
                keyboardType="numeric"
              />
            </Field>

            {/* Payment methods */}
            <Field label="Accepted payment methods" hint="How you'll pay your Chorer after the job.">
              <View style={styles.payRow}>
                {PAYMENT_METHODS.map((p) => (
                  <Pressable
                    key={p.id}
                    onPress={() => togglePayment(p.id)}
                    style={[styles.payBtn, form.paymentMethods.includes(p.id) && styles.payBtnActive]}
                  >
                    <Text style={styles.payEmoji}>{p.icon}</Text>
                    <Text style={[styles.payLabel, form.paymentMethods.includes(p.id) && { color: COLORS.forest }]}>
                      {p.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </Field>

            {/* Location */}
            <Field label="Chore location">
              <TextInput
                style={INPUT_STYLE}
                value={form.location}
                onChangeText={set('location')}
                placeholder="123 Maple St"
                placeholderTextColor={COLORS.charcoal + '66'}
              />
            </Field>

            {/* Special instructions */}
            <Field label="Special instructions / notes">
              <TextInput
                style={[INPUT_STYLE, styles.textareaSm]}
                value={form.specialInstructions}
                onChangeText={set('specialInstructions')}
                placeholder="Gate code, where tools are, parking…"
                placeholderTextColor={COLORS.charcoal + '66'}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </Field>

            {/* Photo (mock) */}
            <Pressable
              onPress={() => set('photo')(!form.photo)}
              style={[styles.photoPicker, form.photo && styles.photoPickerActive]}
            >
              <Text style={styles.photoEmoji}>{form.photo ? '🖼️' : '📷'}</Text>
              <Text style={styles.photoLabel}>
                {form.photo ? 'Photo attached — tap to remove' : 'Add a photo (optional)'}
              </Text>
            </Pressable>

            {/* Recurrence */}
            <Field label="Recurrence">
              <View style={styles.chipRow}>
                {[['one-time', 'One-time'], ['weekly', 'Weekly'], ['bi-weekly', 'Bi-weekly']].map(([v, l]) => (
                  <Chip key={v} active={form.recurrence === v} onPress={() => set('recurrence')(v)}>
                    {l}
                  </Chip>
                ))}
              </View>
            </Field>

            {/* Verified only toggle */}
            <View style={[styles.toggleRow, SHADOW.soft]}>
              <View style={styles.toggleInfo}>
                <Text style={styles.toggleTitle}>Verified Chorers only 🛡️</Text>
                <Text style={styles.toggleSub}>Only ID-verified neighbors can apply.</Text>
              </View>
              <Switch
                value={form.requiresVerified}
                onValueChange={set('requiresVerified')}
                trackColor={{ false: COLORS.charcoal + '33', true: COLORS.forest }}
                thumbColor={COLORS.white}
              />
            </View>

            {/* Boost toggle */}
            <View style={[styles.toggleRow, SHADOW.soft, form.boosted && styles.boostActive]}>
              <View style={styles.toggleInfo}>
                <Text style={styles.toggleTitle}>⭐ Boost this chore</Text>
                <Text style={styles.toggleSub}>
                  Pin it to the top of the feed.{' '}
                  <Text style={{ color: COLORS.forest, fontWeight: '700' }}>Free during beta.</Text>
                </Text>
              </View>
              <Switch
                value={form.boosted}
                onValueChange={set('boosted')}
                trackColor={{ false: COLORS.charcoal + '33', true: COLORS.gold }}
                thumbColor={COLORS.white}
              />
            </View>

            {/* Disclaimer */}
            <View style={styles.disclaimer}>
              <Text style={styles.disclaimerText}>
                💡 ChoreNextDoor connects neighbors — payment happens directly between you and your Chorer (cash, Venmo, or Zelle). No money moves through the app.
              </Text>
            </View>

            <Btn variant="gold" onPress={submit}>
              {repostId ? 'Re-post chore' : 'Post chore'}
            </Btn>
          </View>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: COLORS.sage + '33',
  },
  cancel: { fontSize: 15, fontWeight: '700', color: COLORS.forest, width: 56 },
  heading: { fontSize: 17, fontWeight: '800', color: COLORS.charcoal },

  scroll: { paddingHorizontal: 16, paddingTop: 16 },
  fields: { gap: 16 },
  row: { flexDirection: 'row', gap: 12 },

  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catBtn: {
    width: '30%', borderRadius: RADIUS.md, padding: 8,
    backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.sage + '44',
    alignItems: 'center',
  },
  catBtnActive: { backgroundColor: COLORS.sagelt, borderColor: COLORS.forest },
  catEmoji: { fontSize: 22 },
  catLabel: { fontSize: 10, fontWeight: '700', color: COLORS.charcoal + '88', marginTop: 3, textAlign: 'center' },

  textarea: { height: 108, textAlignVertical: 'top', paddingTop: 12 },
  textareaSm: { height: 76, textAlignVertical: 'top', paddingTop: 12 },

  chipRow: { flexDirection: 'row', gap: 8 },

  payRow: { flexDirection: 'row', gap: 8 },
  payBtn: {
    flex: 1, borderRadius: RADIUS.md, padding: 10,
    backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.sage + '44',
    alignItems: 'center',
  },
  payBtnActive: { backgroundColor: COLORS.sagelt, borderColor: COLORS.forest },
  payEmoji: { fontSize: 22 },
  payLabel: { fontSize: 12, fontWeight: '700', color: COLORS.charcoal + '88', marginTop: 4 },

  photoPicker: {
    borderRadius: RADIUS.xl, borderWidth: 2, borderStyle: 'dashed',
    borderColor: COLORS.sage + '88', padding: 16,
    backgroundColor: COLORS.white, alignItems: 'center', gap: 8,
  },
  photoPickerActive: { borderColor: COLORS.forest, backgroundColor: COLORS.sagelt },
  photoEmoji: { fontSize: 28 },
  photoLabel: { fontSize: 13, fontWeight: '600', color: COLORS.charcoal + '88' },

  toggleRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl,
    padding: 16, borderWidth: 1, borderColor: COLORS.sage + '44',
  },
  boostActive: { backgroundColor: COLORS.goldlt, borderColor: COLORS.gold + '88' },
  toggleInfo: { flex: 1 },
  toggleTitle: { fontSize: 14, fontWeight: '700', color: COLORS.charcoal },
  toggleSub: { fontSize: 12, color: COLORS.charcoal + '88', marginTop: 2 },

  disclaimer: {
    backgroundColor: COLORS.goldlt + '99',
    borderRadius: RADIUS.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.gold + '44',
  },
  disclaimerText: { fontSize: 12, color: '#7a5300', lineHeight: 18 },
});
