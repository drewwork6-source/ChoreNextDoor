import React, { createContext, useContext, useReducer, useEffect, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createSeed } from './seed';
import { uid } from '../utils/helpers';

const STORAGE_KEY = '@chorenextdoor_v6';

const Store = createContext(null);
export const useStore = () => useContext(Store);

// ---------- persistence ----------
async function loadState() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.db) return migrate(parsed.db);
    }
  } catch (_) {}
  return createSeed();
}

function migrate(old) {
  const base = createSeed();
  const db = {
    users:       Array.isArray(old?.users)    ? old.users    : base.users,
    chores:      Array.isArray(old?.chores)   ? old.chores   : base.chores,
    reviews:     Array.isArray(old?.reviews)  ? old.reviews  : base.reviews,
    messages:    Array.isArray(old?.messages) ? old.messages : base.messages,
    savedByUser: (old?.savedByUser && typeof old.savedByUser === 'object') ? old.savedByUser : {},
  };
  db.users = db.users.map(({ walletBalance, earnings, ...u }) => u);
  db.chores = db.chores.map((c) => ({
    paymentMethods: ['cash', 'venmo', 'zelle'], boosted: false, payment: null, applicants: [], ...c,
  }));
  return db;
}

// ---------- reducer ----------
function reducer(state, action) {
  switch (action.type) {
    case 'INIT':
      return { ...state, db: action.db, ready: true };

    case 'SIGNUP': {
      const user = action.user;
      return { ...state, db: { ...state.db, users: [...state.db.users, user] }, currentUserId: user.id };
    }
    case 'LOGIN':
      return { ...state, currentUserId: action.userId };
    case 'LOGOUT':
      return { ...state, currentUserId: null };

    case 'UPDATE_PROFILE': {
      const users = state.db.users.map((u) =>
        u.id === action.userId ? { ...u, ...action.updates } : u
      );
      return { ...state, db: { ...state.db, users } };
    }

    case 'POST_CHORE':
      return { ...state, db: { ...state.db, chores: [action.chore, ...state.db.chores] } };

    case 'APPLY': {
      const chores = state.db.chores.map((c) => {
        if (c.id !== action.choreId) return c;
        const applicants = [...c.applicants, action.application];
        const status = c.status === 'open' ? 'applicants' : c.status;
        return { ...c, applicants, status };
      });
      return { ...state, db: { ...state.db, chores } };
    }

    case 'DECIDE_APPLICANT': {
      const chores = state.db.chores.map((c) => {
        if (c.id !== action.choreId) return c;
        const applicants = c.applicants.map((a) =>
          a.id === action.applicationId
            ? { ...a, status: action.decision }
            : action.decision === 'accepted' ? { ...a, status: a.status === 'pending' ? 'declined' : a.status } : a
        );
        const assignedChorerId = action.decision === 'accepted' ? action.chorerId : c.assignedChorerId;
        const status = action.decision === 'accepted' ? 'in_progress'
          : (applicants.some((a) => a.status === 'pending') ? 'applicants' : 'open');
        return { ...c, applicants, assignedChorerId, status };
      });
      return { ...state, db: { ...state.db, chores } };
    }

    case 'MARK_COMPLETE': {
      const chores = state.db.chores.map((c) =>
        c.id === action.choreId ? { ...c, status: 'completed' } : c
      );
      return { ...state, db: { ...state.db, chores } };
    }

    case 'CANCEL_CHORE': {
      const chores = state.db.chores.map((c) =>
        c.id === action.choreId ? { ...c, status: 'cancelled' } : c
      );
      return { ...state, db: { ...state.db, chores } };
    }

    case 'REPOST_CHORE':
      return { ...state, db: { ...state.db, chores: [action.chore, ...state.db.chores] } };

    case 'TOGGLE_SAVE': {
      const cur = state.db.savedByUser[action.userId] || [];
      const next = cur.includes(action.choreId)
        ? cur.filter((x) => x !== action.choreId)
        : [...cur, action.choreId];
      return { ...state, db: { ...state.db, savedByUser: { ...state.db.savedByUser, [action.userId]: next } } };
    }

    case 'ADD_REVIEW': {
      const review = action.review;
      const reviews = [...state.db.reviews, review];
      const users = state.db.users.map((u) => {
        if (u.id !== review.revieweeId) return u;
        const count = u.reviewCount + 1;
        const rating = Math.round(((u.rating * u.reviewCount + review.stars) / count) * 100) / 100;
        return { ...u, rating, reviewCount: count };
      });
      return { ...state, db: { ...state.db, reviews, users } };
    }

    case 'CONFIRM_PAYMENT': {
      const chores = state.db.chores.map((c) => {
        if (c.id !== action.choreId) return c;
        const payment = { ...(c.payment || {}) };
        if (action.role === 'homeowner') { payment.method = action.method; payment.markedPaidAt = Date.now(); }
        else { payment.confirmedAt = Date.now(); }
        return { ...c, payment };
      });
      return { ...state, db: { ...state.db, chores } };
    }

    case 'SET_VERIFICATION': {
      const users = state.db.users.map((u) =>
        u.id === action.userId ? { ...u, [action.field]: action.value } : u
      );
      return { ...state, db: { ...state.db, users } };
    }

    case 'SEND_MESSAGE': {
      const msg = {
        id: uid('m'), choreId: action.choreId, senderId: action.senderId,
        receiverId: action.receiverId, text: action.text, timestamp: Date.now(), read: false,
      };
      return { ...state, db: { ...state.db, messages: [...(state.db.messages || []), msg] } };
    }

    case 'MARK_THREAD_READ': {
      const messages = (state.db.messages || []).map((m) =>
        m.choreId === action.choreId && m.receiverId === action.userId ? { ...m, read: true } : m
      );
      return { ...state, db: { ...state.db, messages } };
    }

    case 'FLAG_CHORE': {
      const chores = state.db.chores.map((c) =>
        c.id === action.choreId ? { ...c, flagged: !c.flagged } : c
      );
      return { ...state, db: { ...state.db, chores } };
    }

    case 'SUSPEND_USER': {
      const users = state.db.users.map((u) =>
        u.id === action.userId ? { ...u, suspended: !u.suspended } : u
      );
      return { ...state, db: { ...state.db, users } };
    }

    case 'RESET':
      return { ...state, db: createSeed(), currentUserId: null };

    default:
      return state;
  }
}

// ---------- provider ----------
export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, {
    db: createSeed(),
    currentUserId: null,
    ready: false,
  });

  // Load persisted state on mount
  useEffect(() => {
    loadState().then((db) => dispatch({ type: 'INIT', db }));
  }, []);

  // Persist on every db change (after init)
  useEffect(() => {
    if (!state.ready) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ db: state.db })).catch(() => {});
  }, [state.db, state.ready]);

  const value = useMemo(() => {
    const { db, currentUserId, ready } = state;
    const me = db.users.find((u) => u.id === currentUserId) || null;
    return {
      state, dispatch, db, me, ready,
      userById: (id) => db.users.find((u) => u.id === id),
      reviewsFor: (uid) => db.reviews.filter((r) => r.revieweeId === uid),
      choresPostedBy: (id) => db.chores.filter((c) => c.homeownerId === id),
      openChoresInSector: (sector) => db.chores.filter((c) => c.status === 'open' && c.sector === sector),
      applicationsForChorer: (id) => db.chores.flatMap((c) =>
        c.applicants.filter((a) => a.chorerId === id).map((a) => ({ ...a, chore: c }))
      ),
      savedFor: (id) => db.savedByUser[id] || [],
      reviewExists: (choreId, reviewerId) =>
        db.reviews.some((r) => r.choreId === choreId && r.reviewerId === reviewerId),
      messagesForChore: (choreId) =>
        (db.messages || []).filter((m) => m.choreId === choreId).sort((a, b) => a.timestamp - b.timestamp),
      unreadCount: (id) => (db.messages || []).filter((m) => m.receiverId === id && !m.read).length,
      threadsFor: (id) =>
        db.chores
          .filter((c) => c.assignedChorerId && (c.homeownerId === id || c.assignedChorerId === id))
          .map((c) => {
            const msgs = (db.messages || []).filter((m) => m.choreId === c.id).sort((a, b) => a.timestamp - b.timestamp);
            const otherId = c.homeownerId === id ? c.assignedChorerId : c.homeownerId;
            const unread = msgs.filter((m) => m.receiverId === id && !m.read).length;
            return { chore: c, last: msgs[msgs.length - 1], other: db.users.find((u) => u.id === otherId), unread };
          })
          .sort((a, b) => (b.last?.timestamp || b.chore.createdAt) - (a.last?.timestamp || a.chore.createdAt)),
    };
  }, [state]);

  return <Store.Provider value={value}>{children}</Store.Provider>;
}
