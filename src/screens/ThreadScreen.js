import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, FlatList, Pressable,
  KeyboardAvoidingView, Platform, StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../data/store';
import { COLORS, RADIUS, SHADOW } from '../constants/theme';
import { uid } from '../utils/helpers';
import Avatar from '../components/Avatar';
import Empty from '../components/Empty';
import Btn from '../components/Btn';

export default function ThreadScreen({ route, navigation }) {
  const { choreId } = route.params;
  const { db, me, userById, dispatch, messagesForChore } = useStore();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const listRef = useRef(null);

  const chore = db.chores.find((c) => c.id === choreId);

  // Mark thread read on open
  useEffect(() => {
    if (chore && me) {
      dispatch({ type: 'MARK_THREAD_READ', choreId: chore.id, userId: me.id });
    }
  }, [choreId]);

  if (!chore || !me) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Empty
          icon="🤷"
          title="Conversation not found"
          action={<Btn onPress={() => navigation.goBack()}>Back</Btn>}
        />
      </View>
    );
  }

  const otherId = chore.homeownerId === me.id ? chore.assignedChorerId : chore.homeownerId;
  const other = userById(otherId);
  const msgs = messagesForChore(chore.id);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (msgs.length > 0) {
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [msgs.length]);

  const send = () => {
    const t = text.trim();
    if (!t) return;
    dispatch({
      type: 'SEND_MESSAGE',
      choreId: chore.id,
      senderId: me.id,
      receiverId: otherId,
      text: t,
    });
    setText('');
  };

  const renderMessage = ({ item: m }) => {
    const mine = m.senderId === me.id;
    return (
      <View style={[styles.msgRow, mine ? styles.msgRowMine : styles.msgRowTheirs]}>
        <View style={[
          styles.bubble,
          mine ? styles.bubbleMine : styles.bubbleTheirs,
          SHADOW.soft,
        ]}>
          <Text style={[styles.bubbleText, mine && styles.bubbleTextMine]}>{m.text}</Text>
          <Text style={[styles.bubbleTime, mine && styles.bubbleTimeMine]}>
            {new Date(m.timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={insets.bottom}
    >
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={8}>
            <Text style={styles.back}>←</Text>
          </Pressable>
          <Avatar user={other} size={36} />
          <View style={styles.headerInfo}>
            <Text style={styles.headerName}>{other?.name}</Text>
            <Text style={styles.headerChore} numberOfLines={1}>{chore.title}</Text>
          </View>
          <Pressable
            onPress={() => navigation.navigate('ChoreDetail', { choreId: chore.id })}
            hitSlop={8}
          >
            <Text style={styles.viewChore}>View chore</Text>
          </Pressable>
        </View>

        {/* Messages */}
        <FlatList
          ref={listRef}
          data={msgs}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={[styles.messageList, { paddingBottom: 12 }]}
          ListEmptyComponent={
            <Text style={styles.emptyMsg}>No messages yet — break the ice! 👋</Text>
          }
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => {
            if (msgs.length > 0) listRef.current?.scrollToEnd({ animated: false });
          }}
        />

        {/* Input bar */}
        <View style={[styles.inputBar, { paddingBottom: insets.bottom + 8 }]}>
          <TextInput
            style={styles.input}
            value={text}
            onChangeText={setText}
            placeholder="Message…"
            placeholderTextColor={COLORS.charcoal + '66'}
            returnKeyType="send"
            onSubmitEditing={send}
            blurOnSubmit={false}
            multiline
            maxLength={500}
          />
          <Pressable
            onPress={send}
            style={({ pressed }) => [styles.sendBtn, pressed && { opacity: 0.8 }]}
          >
            <Text style={styles.sendBtnText}>➤</Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },

  header: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 16, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: COLORS.sage + '33',
    backgroundColor: COLORS.cream + 'F5',
  },
  back: { fontSize: 22, fontWeight: '700', color: COLORS.forest },
  headerInfo: { flex: 1, minWidth: 0 },
  headerName: { fontSize: 15, fontWeight: '700', color: COLORS.charcoal },
  headerChore: { fontSize: 12, color: COLORS.charcoal + '88', marginTop: 1 },
  viewChore: { fontSize: 12, fontWeight: '700', color: COLORS.forest },

  messageList: { paddingHorizontal: 16, paddingTop: 16, gap: 6 },
  emptyMsg: { textAlign: 'center', color: COLORS.charcoal + '88', fontSize: 14, paddingVertical: 40 },

  msgRow: { flexDirection: 'row', marginVertical: 2 },
  msgRowMine: { justifyContent: 'flex-end' },
  msgRowTheirs: { justifyContent: 'flex-start' },
  bubble: { maxWidth: '78%', borderRadius: RADIUS.xl, paddingHorizontal: 14, paddingVertical: 9 },
  bubbleMine: { backgroundColor: COLORS.forest, borderBottomRightRadius: 4 },
  bubbleTheirs: { backgroundColor: COLORS.white, borderBottomLeftRadius: 4 },
  bubbleText: { fontSize: 15, color: COLORS.charcoal, lineHeight: 20 },
  bubbleTextMine: { color: COLORS.cream },
  bubbleTime: { fontSize: 10, color: COLORS.charcoal + '77', marginTop: 3 },
  bubbleTimeMine: { color: COLORS.cream + '88' },

  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end', gap: 8,
    paddingHorizontal: 12, paddingTop: 10,
    borderTopWidth: 1, borderTopColor: COLORS.sage + '33',
    backgroundColor: COLORS.white,
  },
  input: {
    flex: 1, backgroundColor: COLORS.cream, borderRadius: RADIUS.xl,
    paddingHorizontal: 14, paddingVertical: 10, fontSize: 15,
    color: COLORS.charcoal, maxHeight: 100,
    borderWidth: 1, borderColor: COLORS.sage + '44',
  },
  sendBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: COLORS.forest, alignItems: 'center', justifyContent: 'center',
    ...SHADOW.soft,
  },
  sendBtnText: { fontSize: 18, color: COLORS.cream },
});
