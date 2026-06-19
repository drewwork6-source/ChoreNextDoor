import React, { useState } from 'react';
import {
  View, Text, ScrollView, TextInput, Pressable, StyleSheet,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../data/store';
import { useToast } from '../contexts/ToastContext';
import { COLORS, RADIUS, SHADOW } from '../constants/theme';
import { REVIEW_TAGS } from '../constants/data';
import { uid } from '../utils/helpers';
import Btn from '../components/Btn';
import Avatar from '../components/Avatar';
import Chip from '../components/Chip';
import Empty from '../components/Empty';
import { INPUT_STYLE } from '../components/Field';

export default function ReviewFormScreen({ route, navigation }) {
  const { choreId } = route.params;
  const { db, me, userById, dispatch, reviewExists } = useStore();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const [stars, setStars] = useState(5);
  const [text, setText] = useState('');
  const [tags, setTags] = useState([]);

  const chore = db.chores.find((c) => c.id === choreId);

  if (!chore || !me) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Empty icon="🤷" title="Nothing to review" action={<Btn onPress={() => navigation.goBack()}>Back</Btn>} />
      </View>
    );
  }

  const isOwner = me.id === chore.homeownerId;
  const revieweeId = isOwner ? chore.assignedChorerId : chore.homeownerId;
  const reviewee = userById(revieweeId);
  const already = reviewExists(chore.id, me.id);

  const toggleTag = (t) => setTags((cur) =>
    cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]
  );

  const submit = () => {
    const review = {
      id: uid('r'), choreId: chore.id, reviewerId: me.id, revieweeId,
      stars, text: text.trim(), tags, createdAt: Date.now(),
    };
    dispatch({ type: 'ADD_REVIEW', review });
    toast.push('Review posted — thanks! ⭐', 'success');
    navigation.goBack();
  };

  if (already) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={8}>
            <Text style={styles.back}>← Back</Text>
          </Pressable>
        </View>
        <Empty
          icon="✅"
          title="You already left a review"
          sub={`Thanks for rating ${reviewee?.name.split(' ')[0] || 'your neighbor'}.`}
        />
      </View>
    );
  }

  const STAR_LABELS = ['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'];

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={8}>
            <Text style={styles.back}>← Back</Text>
          </Pressable>
          <Text style={styles.heading}>Rate your experience</Text>
          <View style={{ width: 60 }} />
        </View>

        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 32 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.choreTitle}>{chore.title}</Text>

          {/* Reviewee + stars */}
          <View style={[styles.ratingCard, SHADOW.soft]}>
            <Avatar user={reviewee} size={64} />
            <Text style={styles.revieweeName}>{reviewee?.name}</Text>
            <Text style={styles.revieweeRole}>{isOwner ? 'Chorer' : 'Homeowner'}</Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Pressable key={n} onPress={() => setStars(n)} hitSlop={4}>
                  <Text style={[styles.star, n <= stars && styles.starActive]}>★</Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.starLabel}>{STAR_LABELS[stars]}</Text>
          </View>

          {/* Tags */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>What stood out? (optional)</Text>
            <View style={styles.tagGrid}>
              {REVIEW_TAGS.map((t) => (
                <Chip key={t} active={tags.includes(t)} onPress={() => toggleTag(t)}>{t}</Chip>
              ))}
            </View>
          </View>

          {/* Text */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Review (optional)</Text>
            <TextInput
              style={[INPUT_STYLE, styles.textarea]}
              value={text}
              onChangeText={setText}
              placeholder={`How was working with ${reviewee?.name.split(' ')[0] || 'them'}?`}
              placeholderTextColor={COLORS.charcoal + '66'}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          <Btn onPress={submit}>Post Review</Btn>

          <Pressable
            onPress={() => toast.push('Reported to safety team (mock)', 'warn')}
            style={styles.reportBtn}
          >
            <Text style={styles.reportText}>🚩 Report a problem instead</Text>
          </Pressable>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: COLORS.sage + '33',
  },
  back: { fontSize: 15, fontWeight: '700', color: COLORS.forest, width: 60 },
  heading: { fontSize: 17, fontWeight: '800', color: COLORS.charcoal },

  scroll: { padding: 16, gap: 20 },
  choreTitle: { fontSize: 15, color: COLORS.charcoal + '88' },

  ratingCard: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 24,
    alignItems: 'center', gap: 6,
  },
  revieweeName: { fontSize: 18, fontWeight: '800', color: COLORS.charcoal, marginTop: 8 },
  revieweeRole: { fontSize: 13, color: COLORS.charcoal + '88' },
  starsRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  star: { fontSize: 40, color: COLORS.charcoal + '22' },
  starActive: { color: COLORS.gold },
  starLabel: { fontSize: 14, fontWeight: '700', color: COLORS.charcoal + '88', marginTop: 4 },

  section: { gap: 10 },
  sectionLabel: { fontSize: 14, fontWeight: '700', color: COLORS.charcoal },
  tagGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },

  textarea: { height: 96, textAlignVertical: 'top', paddingTop: 12 },

  reportBtn: { alignItems: 'center', paddingVertical: 8 },
  reportText: { fontSize: 13, fontWeight: '700', color: COLORS.red, textDecorationLine: 'underline' },
});
