import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStore } from '../data/store';
import { COLORS, SHADOW, RADIUS } from '../constants/theme';

// Auth
import LandingScreen from '../screens/LandingScreen';
import RoleSelectScreen from '../screens/RoleSelectScreen';
import ProfileSetupScreen from '../screens/ProfileSetupScreen';

// Homeowner
import HomeownerHomeScreen from '../screens/HomeownerHomeScreen';
import PostChoreScreen from '../screens/PostChoreScreen';

// Chorer
import FeedScreen from '../screens/FeedScreen';
import MyJobsScreen from '../screens/MyJobsScreen';
import SavedChoresScreen from '../screens/SavedChoresScreen';

// Shared
import ChoreDetailScreen from '../screens/ChoreDetailScreen';
import ProfileScreen from '../screens/ProfileScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import ReviewFormScreen from '../screens/ReviewFormScreen';
import MessagesListScreen from '../screens/MessagesListScreen';
import ThreadScreen from '../screens/ThreadScreen';

// Admin
import AdminScreen from '../screens/AdminScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const SCREEN_OPT = { headerShown: false };

// ─── Tab bar icon ───────────────────────────────────────────────────────────
function TabIcon({ icon, label, focused, badge }) {
  return (
    <View style={tabStyles.iconWrap}>
      <View style={tabStyles.emojiWrap}>
        <Text style={[tabStyles.emoji, focused && tabStyles.emojiActive]}>{icon}</Text>
        {badge > 0 && (
          <View style={tabStyles.badge}>
            <Text style={tabStyles.badgeText}>{badge > 9 ? '9+' : badge}</Text>
          </View>
        )}
      </View>
      <Text style={[tabStyles.label, focused && tabStyles.labelActive]}>{label}</Text>
    </View>
  );
}

const tabStyles = StyleSheet.create({
  iconWrap: { alignItems: 'center', paddingVertical: 2 },
  emojiWrap: { position: 'relative' },
  emoji: { fontSize: 22, opacity: 0.55 },
  emojiActive: { opacity: 1 },
  badge: {
    position: 'absolute', top: -4, right: -8,
    backgroundColor: COLORS.gold, borderRadius: 10,
    minWidth: 16, height: 16, paddingHorizontal: 3,
    alignItems: 'center', justifyContent: 'center',
  },
  badgeText: { fontSize: 9, fontWeight: '700', color: COLORS.charcoal },
  label: { fontSize: 10, fontWeight: '700', color: COLORS.charcoal + '88', marginTop: 2 },
  labelActive: { color: COLORS.forest },
});

const tabBarStyle = {
  backgroundColor: COLORS.white,
  borderTopColor: COLORS.sage + '44',
  borderTopWidth: 1,
  height: 60,
  paddingBottom: 4,
  ...SHADOW.soft,
};

// ─── Homeowner tabs ──────────────────────────────────────────────────────────
function HomeownerHomeStack() {
  return (
    <Stack.Navigator screenOptions={SCREEN_OPT}>
      <Stack.Screen name="HomeownerHome" component={HomeownerHomeScreen} />
      <Stack.Screen name="ChoreDetail" component={ChoreDetailScreen} />
      <Stack.Screen name="PostChore" component={PostChoreScreen} />
      <Stack.Screen name="ReviewForm" component={ReviewFormScreen} />
      <Stack.Screen name="Thread" component={ThreadScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
    </Stack.Navigator>
  );
}

function HomeownerMessagesStack() {
  return (
    <Stack.Navigator screenOptions={SCREEN_OPT}>
      <Stack.Screen name="MessagesList" component={MessagesListScreen} />
      <Stack.Screen name="Thread" component={ThreadScreen} />
      <Stack.Screen name="ChoreDetail" component={ChoreDetailScreen} />
    </Stack.Navigator>
  );
}

function HomeownerProfileStack() {
  return (
    <Stack.Navigator screenOptions={SCREEN_OPT}>
      <Stack.Screen name="Profile" component={ProfileScreen} />
    </Stack.Navigator>
  );
}

function HomeownerTabs() {
  const { unreadCount, me } = useStore();
  const unread = unreadCount(me?.id || '');

  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false, tabBarStyle }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeownerHomeStack}
        options={{
          tabBarLabel: () => null,
          tabBarIcon: ({ focused }) => <TabIcon icon="🏠" label="Home" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="MessagesTab"
        component={HomeownerMessagesStack}
        options={{
          tabBarLabel: () => null,
          tabBarIcon: ({ focused }) => <TabIcon icon="💬" label="Messages" focused={focused} badge={unread} />,
        }}
      />
      <Tab.Screen
        name="PostTab"
        component={PostChoreScreen}
        options={{
          tabBarLabel: () => null,
          tabBarIcon: ({ focused }) => <TabIcon icon="➕" label="Post" focused={focused} />,
        }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            navigation.navigate('HomeTab', { screen: 'PostChore' });
          },
        })}
      />
      <Tab.Screen
        name="NotificationsTab"
        component={NotificationsScreen}
        options={{
          tabBarLabel: () => null,
          tabBarIcon: ({ focused }) => <TabIcon icon="🔔" label="Alerts" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={HomeownerProfileStack}
        options={{
          tabBarLabel: () => null,
          tabBarIcon: ({ focused }) => <TabIcon icon="🙂" label="Profile" focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
}

// ─── Chorer tabs ─────────────────────────────────────────────────────────────
function ChorerFeedStack() {
  return (
    <Stack.Navigator screenOptions={SCREEN_OPT}>
      <Stack.Screen name="Feed" component={FeedScreen} />
      <Stack.Screen name="ChoreDetail" component={ChoreDetailScreen} />
      <Stack.Screen name="Thread" component={ThreadScreen} />
      <Stack.Screen name="ReviewForm" component={ReviewFormScreen} />
    </Stack.Navigator>
  );
}

function ChorerJobsStack() {
  return (
    <Stack.Navigator screenOptions={SCREEN_OPT}>
      <Stack.Screen name="MyJobs" component={MyJobsScreen} />
      <Stack.Screen name="ChoreDetail" component={ChoreDetailScreen} />
      <Stack.Screen name="Thread" component={ThreadScreen} />
      <Stack.Screen name="ReviewForm" component={ReviewFormScreen} />
    </Stack.Navigator>
  );
}

function ChorerMessagesStack() {
  return (
    <Stack.Navigator screenOptions={SCREEN_OPT}>
      <Stack.Screen name="MessagesList" component={MessagesListScreen} />
      <Stack.Screen name="Thread" component={ThreadScreen} />
      <Stack.Screen name="ChoreDetail" component={ChoreDetailScreen} />
    </Stack.Navigator>
  );
}

function ChorerSavedStack() {
  return (
    <Stack.Navigator screenOptions={SCREEN_OPT}>
      <Stack.Screen name="SavedChores" component={SavedChoresScreen} />
      <Stack.Screen name="ChoreDetail" component={ChoreDetailScreen} />
      <Stack.Screen name="Thread" component={ThreadScreen} />
    </Stack.Navigator>
  );
}

function ChorerProfileStack() {
  return (
    <Stack.Navigator screenOptions={SCREEN_OPT}>
      <Stack.Screen name="Profile" component={ProfileScreen} />
    </Stack.Navigator>
  );
}

function ChorerTabs() {
  const { unreadCount, me } = useStore();
  const unread = unreadCount(me?.id || '');

  return (
    <Tab.Navigator screenOptions={{ headerShown: false, tabBarStyle }}>
      <Tab.Screen
        name="FeedTab"
        component={ChorerFeedStack}
        options={{
          tabBarLabel: () => null,
          tabBarIcon: ({ focused }) => <TabIcon icon="🧭" label="Feed" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="JobsTab"
        component={ChorerJobsStack}
        options={{
          tabBarLabel: () => null,
          tabBarIcon: ({ focused }) => <TabIcon icon="📋" label="My Jobs" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="ChorerMessagesTab"
        component={ChorerMessagesStack}
        options={{
          tabBarLabel: () => null,
          tabBarIcon: ({ focused }) => <TabIcon icon="💬" label="Messages" focused={focused} badge={unread} />,
        }}
      />
      <Tab.Screen
        name="SavedTab"
        component={ChorerSavedStack}
        options={{
          tabBarLabel: () => null,
          tabBarIcon: ({ focused }) => <TabIcon icon="🔖" label="Saved" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="ChorerProfileTab"
        component={ChorerProfileStack}
        options={{
          tabBarLabel: () => null,
          tabBarIcon: ({ focused }) => <TabIcon icon="🙂" label="Profile" focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
}

// ─── Root navigator ──────────────────────────────────────────────────────────
export default function AppNavigator() {
  const { me, ready } = useStore();

  if (!ready) return null;

  return (
    <Stack.Navigator screenOptions={SCREEN_OPT}>
      {!me ? (
        // Auth
        <>
          <Stack.Screen name="Landing" component={LandingScreen} />
          <Stack.Screen name="RoleSelect" component={RoleSelectScreen} />
          <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
        </>
      ) : me.role === 'admin' ? (
        <Stack.Screen name="Admin" component={AdminScreen} />
      ) : me.role === 'homeowner' ? (
        <Stack.Screen name="HomeownerApp" component={HomeownerTabs} />
      ) : (
        <Stack.Screen name="ChorerApp" component={ChorerTabs} />
      )}
    </Stack.Navigator>
  );
}
