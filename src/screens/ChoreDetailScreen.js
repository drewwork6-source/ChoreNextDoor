import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, Pressable, Alert, StyleSheet, Switch, TextInput,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../data/store';
import { useToast } from '../contexts/ToastContext';
import { COLORS, RADIUS, SHADOW } from '../constants/theme';
import { catOf, payMethod, sectorName } from '../constants/data';
import { money, whenLabel, mockDistance } from '../utils/helpers';
import Btn from '../components/Btn';
import Avatar from '../components/Avatar';
import Stars from '../components/Stars';
import StatusBadge from '../components/StatusBadge';
import VerifiedTag from '../components/VerifiedTag';
import SectorMap from '../components/SectorMap';
import Modal from '../components/Modal';
import SkeletonCard from '../components/SkeletonCard';
import Empty from '../components/Empty';

// ─── Countdown timer ────────────────────────────────────────────────────────
function Countdown({ to }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const diff = to - now;
  if (diff <= 0) return <Text style={cd.time}>Starting now! ⏰</Text>;
  const h = Math.floor(diff / 36e5);
  const m = Math.floor((diff % 36e5) / 6e4);
  const s = Math.floor((diff % 6e4) / 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return (
    <Text style={cd.time}>
      {h > 0 ? h + 'h ' : ''}{pad(m)}:{pad(s)}{' '}
      <Text style={cd.sub}>to start</Text>
    </Text>
  );
}
const cd = StyleSheet.create({
  time: { fontSize: 28, fontWeight: '800', color: COLORS.cream },
  sub: { fontSize: 14, fontWeight: '600', color: COLORS.cream + 'BB' },
});

// ─── Payment status panel ────────────────────────────────────────────────────
function PaymentStatus({ chore }) {
  const { me, dispatch } = useStore();
  const toast = useToast();
  const [method, setMethod] = useState((chore.paymentMethods && chore.paymentMethods[0]) || 'cash');
  const isOwner = me?.id === chore.homeownerId;
  const isChorer = me?.id === chore.assignedChorerId;
  if (!isOwner && !isChorer) return null;
  const pay = chore.payment || {};
  const fullyConfirmed = pay.markedPaidAt && pay.confirmedAt;

  return (
    <View style={[ps.container, SHADOW.soft]}>
      <View style={ps.row}>
        <Text style={ps.title}>Payment</Text>
        <Text style={ps.amount}>{money(chore.pay)}</Text>
      </View>

      {fullyConfirmed ? (
        <View style={ps.confirmedBanner}>
          <Text style={ps.confirmedText}>
            ✅ Paid via {payMethod(pay.method).label} · confirmed by both neighbors
          </Text>
        </View>
      ) : (
        <>
          <Text style={ps.hint}>
            Money is exchanged directly between you two — record it here so both parties have a trail.
          </Text>

          {isOwner && !pay.markedPaidAt && (
            <View style={{ marginTop: 12, gap: 8 }}>
              <View style={ps.methodRow}>
                {(chore.paymentMethods || []).map((id) => (
                  <Pressable
                    key={id}
                    onPress={() => setMethod(id)}
                    style={[ps.methodBtn, method === id && ps.methodBtnActive]}
                  >
                    <Text>{payMethod(id).icon}</Text>
                    <Text style={[ps.methodLabel, method === id && { color: COLORS.forest }]}>
                      {payMethod(id).label}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <Btn
                onPress={() => {
                  dispatch({ type: 'CONFIRM_PAYMENT', choreId: chore.id, role: 'homeowner', method });
                  toast.push('Marked as paid via ' + payMethod(method).label, 'success');
                }}
              >
                I've paid the Chorer
              </Btn>
            </View>
          )}

          {isOwner && pay.markedPaidAt && !pay.confirmedAt && (
            <View style={ps.pendingBanner}>
              <Text style={ps.pendingText}>
                Marked paid via {payMethod(pay.method).label} — waiting for your Chorer to confirm.
              </Text>
            </View>
          )}

          {isChorer && !pay.markedPaidAt && (
            <View style={ps.pendingBanner}>
              <Text style={ps.pendingText}>
                Waiting for the homeowner to send payment ({
                  (chore.paymentMethods || []).map((id) => payMethod(id).label).join(' / ')
                }).
              </Text>
            </View>
          )}

          {isChorer && pay.markedPaidAt && !pay.confirmedAt && (
            <View style={{ marginTop: 10, gap: 6 }}>
              <Text style={ps.hint}>
                Homeowner says they paid via <Text style={{ fontWeight: '700' }}>{payMethod(pay.method).label}</Text>.
              </Text>
              <Btn
                onPress={() => {
                  dispatch({ type: 'CONFIRM_PAYMENT', choreId: chore.id, role: 'chorer' });
                  toast.push('Payment confirmed received ✅', 'success');
                }}
              >
                Confirm I received payment
              </Btn>
            </View>
          )}
        </>
      )}
    </View>
  );
}
const ps = StyleSheet.create({
  container: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 16, fontWeight: '800', color: COLORS.charcoal },
  amount: { fontSize: 18, fontWeight: '800', color: COLORS.forest },
  hint: { fontSize: 12, color: COLORS.charcoal + '88', marginTop: 6, lineHeight: 17 },
  confirmedBanner: { backgroundColor: COLORS.sagelt, borderRadius: RADIUS.md, padding: 10, marginTop: 8 },
  confirmedText: { fontSize: 13, fontWeight: '700', color: COLORS.forest },
  pendingBanner: { backgroundColor: COLORS.goldlt, borderRadius: RADIUS.md, padding: 10, marginTop: 8 },
  pendingText: { fontSize: 13, fontWeight: '600', color: '#8a5a00' },
  methodRow: { flexDirection: 'row', gap: 8 },
  methodBtn: {
    flex: 1, borderRadius: RADIUS.md, padding: 10, backgroundColor: COLORS.white,
    borderWidth: 1, borderColor: COLORS.sage + '44', alignItems: 'center', gap: 4,
  },
  methodBtnActive: { backgroundColor: COLORS.sagelt, borderColor: COLORS.forest },
  methodLabel: { fontSize: 12, fontWeight: '700', color: COLORS.charcoal + '88' },
});

// ─── Applicants panel ────────────────────────────────────────────────────────
function ApplicantsPanel({ chore }) {
  const { userById, dispatch } = useStore();
  const toast = useToast();
  const pending = chore.applicants.filter((a) => a.status === 'pending');

  if (chore.status === 'in_progress' || chore.status === 'completed') {
    const ch = userById(chore.assignedChorerId);
    return (
      <View style={[ap.container, SHADOW.soft]}>
        <Text style={ap.title}>Assigned Chorer</Text>
        <View style={ap.assigned}>
          <Avatar user={ch} size={48} ring={ch?.backgroundCheck} />
          <View style={ap.assignedInfo}>
            <Text style={ap.name}>{ch?.name}</Text>
            <View style={ap.ratingRow}>
              <Stars value={ch?.rating} />
              <Text style={ap.ratingText}>{ch?.rating} · {ch?.reviewCount} jobs</Text>
            </View>
          </View>
          <VerifiedTag user={ch} />
        </View>
      </View>
    );
  }

  return (
    <View style={[ap.container, SHADOW.soft]}>
      <Text style={ap.title}>Applicants ({pending.length})</Text>
      {pending.length === 0 ? (
        <Text style={ap.empty}>No applicants yet — sit tight! 🌿</Text>
      ) : (
        pending.map((a) => {
          const u = userById(a.chorerId);
          return (
            <View key={a.id} style={ap.applicant}>
              <View style={ap.appTop}>
                <Avatar user={u} size={44} ring={u?.backgroundCheck} />
                <View style={ap.appInfo}>
                  <View style={ap.appNameRow}>
                    <Text style={ap.name}>{u?.name}</Text>
                    <VerifiedTag user={u} />
                  </View>
                  <View style={ap.ratingRow}>
                    <Stars value={u?.rating} />
                    <Text style={ap.ratingText}>{u?.rating} · {u?.reviewCount} jobs</Text>
                  </View>
                  {a.message ? <Text style={ap.message}>"{a.message}"</Text> : null}
                  {u?.bio ? <Text style={ap.bio}>{u.bio}</Text> : null}
                </View>
              </View>
              <View style={ap.actions}>
                <Btn
                  style={{ flex: 1 }}
                  onPress={() => {
                    dispatch({ type: 'DECIDE_APPLICANT', choreId: chore.id, applicationId: a.id, chorerId: a.chorerId, decision: 'accepted' });
                    toast.push('Accepted ' + u?.name.split(' ')[0] + '! 🎉', 'success');
                  }}
                >
                  Accept
                </Btn>
                <Btn
                  variant="outline"
                  style={{ flex: 1 }}
                  onPress={() => {
                    dispatch({ type: 'DECIDE_APPLICANT', choreId: chore.id, applicationId: a.id, chorerId: a.chorerId, decision: 'declined' });
                    toast.push('Declined', 'info');
                  }}
                >
                  Decline
                </Btn>
              </View>
            </View>
          );
        })
      )}
    </View>
  );
}
const ap = StyleSheet.create({
  container: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 16 },
  title: { fontSize: 16, fontWeight: '800', color: COLORS.charcoal, marginBottom: 8 },
  empty: { fontSize: 14, color: COLORS.charcoal + '88', paddingVertical: 8 },
  assigned: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  assignedInfo: { flex: 1 },
  applicant: {
    borderTopWidth: 1, borderTopColor: COLORS.sage + '22',
    paddingTop: 12, marginTop: 12,
  },
  appTop: { flexDirection: 'row', gap: 12 },
  appInfo: { flex: 1 },
  appNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  name: { fontSize: 15, fontWeight: '700', color: COLORS.charcoal },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 },
  ratingText: { fontSize: 12, color: COLORS.charcoal + '88' },
  message: { fontSize: 13, color: COLORS.charcoal + 'AA', fontStyle: 'italic', marginTop: 6 },
  bio: { fontSize: 12, color: COLORS.charcoal + '88', marginTop: 4 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 12 },
});

// ─── Info row ────────────────────────────────────────────────────────────────
function InfoRow({ label, value }) {
  return (
    <View style={info.container}>
      <Text style={info.label}>{label}</Text>
      <Text style={info.value}>{value}</Text>
    </View>
  );
}
const info = StyleSheet.create({
  container: {},
  label: { fontSize: 11, fontWeight: '700', color: COLORS.charcoal + '88', marginBottom: 2 },
  value: { fontSize: 14, fontWeight: '700', color: COLORS.charcoal },
});

// ─── Main screen ─────────────────────────────────────────────────────────────
export default function ChoreDetailScreen({ route, navigation }) {
  const { choreId } = route.params;
  const { db, me, userById, dispatch, savedFor, reviewExists } = useStore();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const [applyOpen, setApplyOpen] = useState(false);
  const [applyMsg, setApplyMsg] = useState('');
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 300);
    return () => clearTimeout(t);
  }, [choreId]);

  const chore = db.chores.find((c) => c.id === choreId);

  if (!loaded) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
        <View style={styles.skeletons}>
          <SkeletonCard />
          <SkeletonCard />
        </View>
      </View>
    );
  }

  if (!chore) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Empty icon="🤷" title="Chore not found" action={<Btn onPress={() => navigation.goBack()}>Back</Btn>} />
      </View>
    );
  }

  const ho = userById(chore.homeownerId);
  const isOwner = me?.id === chore.homeownerId;
  const isChorer = me?.role === 'chorer';
  const myApp = chore.applicants.find((a) => a.chorerId === me?.id);
  const isAssigned = chore.assignedChorerId === me?.id;
  const saved = isChorer && savedFor(me.id).includes(chore.id);
  const c = catOf(chore.category);
  const blockedByVerify = isChorer && chore.requiresVerified && !me.verified;

  const apply = () => {
    const application = {
      id: 'a_' + Date.now(), choreId: chore.id, chorerId: me.id,
      status: 'pending', appliedAt: Date.now(),
      message: applyMsg.trim() || "I'd love to help with this!",
    };
    dispatch({ type: 'APPLY', choreId: chore.id, application });
    setApplyOpen(false);
    setApplyMsg('');
    toast.push('Application sent! 📨', 'success');
  };

  // Navigate to thread - find the right Messages stack
  const goToThread = () => {
    navigation.navigate('Thread', { choreId: chore.id });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Back button */}
      <View style={styles.backBar}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={8} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
        <Text style={styles.navTitle} numberOfLines={1}>{chore.title}</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 32 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Map / hero */}
        <View style={styles.mapContainer}>
          <SectorMap sector={chore.sector} />
          <View style={styles.sectorBadge}>
            <Text style={styles.sectorBadgeText}>📍 {sectorName(chore.sector).split('—')[1]?.trim()}</Text>
          </View>
        </View>

        <View style={styles.body}>
          {/* Chore details card */}
          <View style={[styles.card, SHADOW.soft]}>
            <View style={styles.titleRow}>
              <View style={styles.titleLeft}>
                <Text style={styles.catEmoji}>{c.icon}</Text>
                <View>
                  <Text style={styles.choreTitle}>{chore.title}</Text>
                  <Text style={styles.choreMeta}>
                    {c.label} · {chore.recurrence !== 'one-time' ? chore.recurrence : 'one-time'}
                  </Text>
                </View>
              </View>
              <Text style={styles.chorePay}>{money(chore.pay)}</Text>
            </View>

            <View style={styles.badgeRow}>
              <StatusBadge status={chore.status} />
              {chore.boosted && (
                <View style={styles.boostedBadge}>
                  <Text style={styles.boostedText}>⭐ Boosted</Text>
                </View>
              )}
            </View>

            <View style={styles.infoGrid}>
              <InfoRow label="When" value={whenLabel(chore.datetime)} />
              <InfoRow label="Duration" value={chore.duration} />
              <InfoRow label="Location" value={chore.location} />
              {isChorer && <InfoRow label="Distance" value={mockDistance(me.id, chore.id)} />}
            </View>

            <Text style={styles.description}>{chore.description}</Text>

            {chore.specialInstructions ? (
              <View style={styles.notesBanner}>
                <Text style={styles.notesText}><Text style={{ fontWeight: '700' }}>Notes: </Text>{chore.specialInstructions}</Text>
              </View>
            ) : null}

            {/* Requirements */}
            <View style={styles.requirementsSection}>
              <Text style={styles.requirementsTitle}>Requirements</Text>
              <Text style={styles.requirementItem}>✅ Reliable & on-time</Text>
              {chore.requiresVerified && <Text style={styles.requirementItem}>🛡️ ID-verified account required</Text>}
              {chore.category === 'moving' && <Text style={styles.requirementItem}>💪 Able to lift heavy items</Text>}
              {chore.category === 'repair' && <Text style={styles.requirementItem}>🔧 Bring basic tools</Text>}
            </View>

            {/* Payment methods */}
            <View style={styles.paymentSection}>
              <View style={styles.paymentRow}>
                <Text style={styles.paymentTitle}>Payment</Text>
                <View style={styles.payMethodPills}>
                  {(chore.paymentMethods || []).map((id) => (
                    <View key={id} style={styles.payMethodPill}>
                      <Text style={styles.payMethodText}>{payMethod(id).icon} {payMethod(id).label}</Text>
                    </View>
                  ))}
                </View>
              </View>
              <Text style={styles.paymentHint}>Paid directly between neighbors after the job.</Text>
            </View>
          </View>

          {/* Homeowner snippet */}
          <View style={[styles.card, SHADOW.soft]}>
            <View style={styles.hoRow}>
              <Avatar user={ho} size={48} />
              <View style={styles.hoInfo}>
                <Text style={styles.hoName}>
                  {ho?.name.split(' ')[0]} {ho?.name.split(' ')[1]?.[0]}.
                </Text>
                <View style={styles.hoRating}>
                  <Stars value={ho?.rating} />
                  <Text style={styles.hoRatingText}>{ho?.rating} · {ho?.reviewCount} reviews</Text>
                </View>
                <Text style={styles.hoMeta}>
                  Member since {new Date(ho?.createdAt).getFullYear()}
                </Text>
              </View>
            </View>
          </View>

          {/* Homeowner actions */}
          {isOwner && <ApplicantsPanel chore={chore} />}

          {isOwner && chore.status === 'in_progress' && (
            <View style={styles.actionGroup}>
              <Btn variant="outline" onPress={goToThread}>
                💬 Message {userById(chore.assignedChorerId)?.name.split(' ')[0]}
              </Btn>
              <Btn
                onPress={() => {
                  dispatch({ type: 'MARK_COMPLETE', choreId: chore.id });
                  toast.push('Marked complete — leave a review! ⭐', 'success');
                }}
              >
                Mark as Complete
              </Btn>
            </View>
          )}

          {isOwner && (chore.status === 'open' || chore.status === 'applicants') && (
            <Btn
              variant="danger"
              onPress={() => {
                Alert.alert('Cancel chore?', 'This cannot be undone.', [
                  { text: 'Keep it', style: 'cancel' },
                  {
                    text: 'Cancel chore', style: 'destructive',
                    onPress: () => {
                      dispatch({ type: 'CANCEL_CHORE', choreId: chore.id });
                      toast.push('Chore cancelled', 'info');
                      navigation.goBack();
                    },
                  },
                ]);
              }}
            >
              Cancel Chore
            </Btn>
          )}

          {/* Payment + review after completion */}
          {chore.status === 'completed' && (isOwner || isAssigned) && (
            <PaymentStatus chore={chore} />
          )}

          {chore.status === 'completed' && (isOwner || isAssigned) && (
            reviewExists(chore.id, me.id) ? (
              <View style={styles.reviewedBanner}>
                <Text style={styles.reviewedText}>✓ You reviewed this chore. Thanks!</Text>
              </View>
            ) : (
              <Btn variant="gold" onPress={() => navigation.navigate('ReviewForm', { choreId: chore.id })}>
                ⭐ Leave a Review
              </Btn>
            )
          )}

          {isOwner && (chore.status === 'completed' || chore.status === 'cancelled') && (
            <Btn variant="outline" onPress={() => navigation.navigate('PostChore', { repostId: chore.id })}>
              Re-post this Chore
            </Btn>
          )}

          {/* Active chorer view */}
          {isAssigned && chore.status === 'in_progress' && (
            <View style={[styles.activeJobCard, SHADOW.card]}>
              <Text style={styles.activeJobLabel}>You're on this job!</Text>
              <Countdown to={chore.datetime} />
              <Text style={styles.activeJobPay}>Payout: {money(chore.pay)}</Text>
              <View style={styles.activeJobActions}>
                <Btn
                  variant="gold"
                  style={{ flex: 1 }}
                  onPress={() => toast.push('Calling ' + ho?.name.split(' ')[0] + '… (mock)', 'info')}
                >
                  📞 Call
                </Btn>
                <Btn variant="gold" style={{ flex: 1 }} onPress={goToThread}>
                  💬 Message
                </Btn>
              </View>
              <Btn
                style={styles.completeBtn}
                onPress={() => {
                  dispatch({ type: 'MARK_COMPLETE', choreId: chore.id });
                  toast.push('Marked complete! Awaiting review ⭐', 'success');
                }}
              >
                Mark as Complete
              </Btn>
              <Pressable
                onPress={() => toast.push('SOS alert sent to safety team (mock)', 'warn')}
                style={styles.sosBtn}
              >
                <Text style={styles.sosText}>🚨 SOS / Report a problem</Text>
              </Pressable>
            </View>
          )}

          {/* Chorer apply / save actions */}
          {isChorer && !isOwner && (chore.status === 'open' || chore.status === 'applicants') && (
            <View style={styles.actionGroup}>
              {myApp ? (
                <View style={styles.appliedBanner}>
                  <Text style={styles.appliedTitle}>Application {myApp.status} ✓</Text>
                  <Text style={styles.appliedSub}>
                    We'll notify you when {ho?.name.split(' ')[0]} responds.
                  </Text>
                </View>
              ) : blockedByVerify ? (
                <View style={styles.verifyBlockBanner}>
                  <Text style={styles.verifyBlockText}>
                    🛡️ This chore is for verified Chorers only. Get verified in your Profile to apply.
                  </Text>
                </View>
              ) : (
                <Btn onPress={() => setApplyOpen(true)}>Apply for this Chore</Btn>
              )}

              <View style={styles.secondaryActions}>
                <Btn
                  variant="outline"
                  style={{ flex: 1 }}
                  onPress={() => {
                    dispatch({ type: 'TOGGLE_SAVE', userId: me.id, choreId: chore.id });
                    toast.push(saved ? 'Removed bookmark' : 'Saved for later 🔖', 'info');
                  }}
                >
                  {saved ? '🔖 Saved' : '🏷️ Save'}
                </Btn>
                <Btn variant="ghost" style={{ flex: 1, backgroundColor: COLORS.white }} onPress={() => setSafetyOpen(true)}>
                  🛡️ Safety Tips
                </Btn>
              </View>
            </View>
          )}

          {/* Disclaimer */}
          <Text style={styles.disclaimer}>
            ⚠️ Always meet safely. ChoreNextDoor doesn't employ Chorers — use your judgment and the safety tools provided.
          </Text>
        </View>
      </ScrollView>

      {/* Apply modal */}
      <Modal open={applyOpen} onClose={() => setApplyOpen(false)} title="Apply for this chore">
        <Text style={styles.modalSub}>Add a quick note for {ho?.name.split(' ')[0]} (optional).</Text>
        <TextInput
          style={styles.applyInput}
          value={applyMsg}
          onChangeText={setApplyMsg}
          placeholder="I'd love to help with this!"
          placeholderTextColor={COLORS.charcoal + '66'}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          maxLength={300}
        />
        <Btn style={{ marginTop: 12 }} onPress={apply}>Send Application</Btn>
      </Modal>

      {/* Safety modal */}
      <Modal open={safetyOpen} onClose={() => setSafetyOpen(false)} title="🛡️ Safety Tips">
        {[
          'Keep your chats in the app so there\'s a record of what was agreed.',
          'Settle the price and payment method before you start.',
          'Meet during daylight and let a friend know where you\'ll be.',
          'Trust your instincts — you can decline any chore.',
          'Use the SOS button if you ever feel unsafe.',
          'Look for the 🛡️ Verified and ✓ Background-check badges.',
        ].map((tip, i) => (
          <Text key={i} style={styles.safetyTip}>• {tip}</Text>
        ))}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },

  backBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: COLORS.sage + '33',
  },
  backBtn: { paddingVertical: 6 },
  backText: { fontSize: 15, fontWeight: '700', color: COLORS.forest, width: 60 },
  navTitle: { fontSize: 15, fontWeight: '700', color: COLORS.charcoal, flex: 1, textAlign: 'center' },

  skeletons: { padding: 16, gap: 12 },

  scroll: {},
  mapContainer: { height: 160, marginHorizontal: 16, marginTop: 12, borderRadius: RADIUS.xl, overflow: 'hidden' },
  sectorBadge: {
    position: 'absolute', bottom: 10, left: 10,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: RADIUS.md, paddingHorizontal: 10, paddingVertical: 6,
  },
  sectorBadgeText: { fontSize: 12, fontWeight: '700', color: COLORS.forest },

  body: { padding: 16, gap: 14 },

  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 18 },

  titleRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
  titleLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  catEmoji: { fontSize: 30 },
  choreTitle: { fontSize: 18, fontWeight: '800', color: COLORS.charcoal, lineHeight: 22 },
  choreMeta: { fontSize: 12, color: COLORS.charcoal + '88', marginTop: 2 },
  chorePay: { fontSize: 24, fontWeight: '800', color: COLORS.forest },

  badgeRow: { flexDirection: 'row', gap: 8, marginTop: 10, flexWrap: 'wrap' },
  boostedBadge: {
    backgroundColor: COLORS.goldlt, borderRadius: RADIUS.full,
    paddingHorizontal: 10, paddingVertical: 3,
  },
  boostedText: { fontSize: 11, fontWeight: '700', color: '#7a5300' },

  infoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 14, marginBottom: 6 },
  description: { fontSize: 14, color: COLORS.charcoal + 'CC', lineHeight: 21, marginTop: 10 },

  notesBanner: { backgroundColor: COLORS.goldlt, borderRadius: RADIUS.md, padding: 12, marginTop: 10 },
  notesText: { fontSize: 13, color: '#7a5300', lineHeight: 18 },

  requirementsSection: { marginTop: 14 },
  requirementsTitle: { fontSize: 13, fontWeight: '700', color: COLORS.charcoal, marginBottom: 6 },
  requirementItem: { fontSize: 13, color: COLORS.charcoal + 'CC', marginBottom: 4 },

  paymentSection: { marginTop: 14, backgroundColor: COLORS.sagelt + '88', borderRadius: RADIUS.md, padding: 12 },
  paymentRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  paymentTitle: { fontSize: 13, fontWeight: '700', color: COLORS.charcoal },
  payMethodPills: { flexDirection: 'row', gap: 6 },
  payMethodPill: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.full,
    paddingHorizontal: 8, paddingVertical: 3,
    borderWidth: 1, borderColor: COLORS.forest + '33',
  },
  payMethodText: { fontSize: 11, fontWeight: '700', color: COLORS.forest },
  paymentHint: { fontSize: 11, color: COLORS.charcoal + '88', marginTop: 6 },

  hoRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  hoInfo: { flex: 1 },
  hoName: { fontSize: 15, fontWeight: '700', color: COLORS.charcoal },
  hoRating: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 },
  hoRatingText: { fontSize: 12, color: COLORS.charcoal + '88' },
  hoMeta: { fontSize: 12, color: COLORS.charcoal + '88', marginTop: 2 },

  actionGroup: { gap: 10 },
  secondaryActions: { flexDirection: 'row', gap: 10 },

  activeJobCard: {
    backgroundColor: COLORS.forest, borderRadius: RADIUS.xl, padding: 20, gap: 8,
  },
  activeJobLabel: { fontSize: 13, color: COLORS.cream + 'CC' },
  activeJobPay: { fontSize: 24, fontWeight: '800', color: COLORS.cream, marginTop: 4 },
  activeJobActions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  completeBtn: { marginTop: 4, backgroundColor: COLORS.cream },
  sosBtn: { alignItems: 'center', marginTop: 8 },
  sosText: { fontSize: 12, fontWeight: '700', color: COLORS.cream + 'CC', textDecorationLine: 'underline' },

  appliedBanner: {
    backgroundColor: COLORS.sagelt, borderRadius: RADIUS.xl, padding: 16, alignItems: 'center',
  },
  appliedTitle: { fontSize: 15, fontWeight: '700', color: COLORS.forest },
  appliedSub: { fontSize: 13, color: COLORS.charcoal + '88', marginTop: 4 },

  verifyBlockBanner: {
    backgroundColor: COLORS.goldlt, borderRadius: RADIUS.xl, padding: 16,
  },
  verifyBlockText: { fontSize: 14, fontWeight: '600', color: '#7a5300', textAlign: 'center' },

  reviewedBanner: {
    backgroundColor: COLORS.sagelt, borderRadius: RADIUS.xl, padding: 16, alignItems: 'center',
  },
  reviewedText: { fontSize: 14, fontWeight: '700', color: COLORS.forest },

  disclaimer: {
    fontSize: 12, color: COLORS.charcoal + '77', textAlign: 'center', lineHeight: 17,
  },

  modalSub: { fontSize: 14, color: COLORS.charcoal + '88', marginBottom: 12 },
  applyInput: {
    minHeight: 80, backgroundColor: COLORS.cream, borderRadius: RADIUS.lg,
    borderWidth: 1, borderColor: COLORS.sage + '66', paddingHorizontal: 14,
    paddingVertical: 10, fontSize: 15, color: COLORS.charcoal,
  },
  safetyTip: { fontSize: 14, color: COLORS.charcoal + 'CC', lineHeight: 22, marginBottom: 4 },
});
