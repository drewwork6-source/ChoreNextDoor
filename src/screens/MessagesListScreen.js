import React from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../data/store';
import { COLORS, RADIUS, SHADOW } from '../constants/theme';
import { catOf } from '../constants/data';
import { timeAgo } from '../utils/helpers';
import Avatar from '../components/Avatar';
import SkeletonCard from '../components/SkeletonCard';
import Empty from '../components/Empty';

export default function MessagesListScreen({ navigation }) {
  const { me, threadsFor } = useStore();
  const insets = useSafeAreaInsets();
  const [loaded, setLoaded] = React.useState(false);

  React.useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 350);
    return () => clearTimeout(t);
  }, []);

  if (!me) return null;

  const threads = threadsFor(me.id);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.heading}>💬 Messages</Text>
      </View>

      <FlatList
        data={loaded ? threads : []}
        keyExtractor={(item) => item.chore.id}
        ListEmptyComponent={
          !loaded ? (
            <View style={styles.list}>
              {[0, 1, 2].map((i) => <SkeletonCard key={i} />)}
            </View>
          ) : (
            <Empty icon="📨" title="No conversations yet" sub="A thread opens once you're matched on a chore." />
          )
        }
        renderItem={({ item: t }) => (
          <Pressable
            onPress={() => navigation.navigate('Thread', { choreId: t.chore.id })}
            style={({ pressed }) => [styles.threadRow, SHADOW.soft, pressed && { opacity: 0.85 }]}
          >
            <Avatar user={t.other} size={44} />
            <View style={styles.threadBody}>
              <View style={styles.threadTop}>
                <Text style={styles.threadName} numberOfLines={1}>
                  {t.other?.name.split(' ')[0]}
                </Text>
                {t.last && (
                  <Text style={styles.threadTime}>{timeAgo(t.last.timestamp)}</Text>
                )}
              </View>
              <Text style={styles.threadChore} numberOfLines={1}>
                {catOf(t.chore.category).icon} {t.chore.title}
              </Text>
              <Text
                style={[styles.threadPreview, t.unread > 0 && styles.threadPreviewUnread]}
                numberOfLines={1}
              >
                {t.last
                  ? (t.last.senderId === me.id ? 'You: ' : '') + t.last.text
                  : 'Say hello 👋'}
              </Text>
            </View>
            {t.unread > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{t.unread}</Text>
              </View>
            )}
          </Pressable>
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
  list: { padding: 16, gap: 10 },
  threadRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 12,
  },
  threadBody: { flex: 1, minWidth: 0 },
  threadTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  threadName: { fontSize: 15, fontWeight: '700', color: COLORS.charcoal, flex: 1 },
  threadTime: { fontSize: 11, color: COLORS.charcoal + '88', marginLeft: 8 },
  threadChore: { fontSize: 12, color: COLORS.charcoal + '88', marginTop: 2 },
  threadPreview: { fontSize: 14, color: COLORS.charcoal + 'AA', marginTop: 2 },
  threadPreviewUnread: { fontWeight: '700', color: COLORS.charcoal },
  badge: {
    backgroundColor: COLORS.gold, borderRadius: RADIUS.full,
    minWidth: 20, height: 20, paddingHorizontal: 5,
    alignItems: 'center', justifyContent: 'center',
  },
  badgeText: { fontSize: 10, fontWeight: '800', color: COLORS.charcoal },
});
