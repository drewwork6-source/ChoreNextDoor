import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View } from 'react-native';

import { StoreProvider } from './src/data/store';
import { ToastProvider } from './src/contexts/ToastContext';
import AppNavigator from './src/navigation/index';
import { COLORS } from './src/constants/theme';

SplashScreen.preventAutoHideAsync();

export default function App() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <SafeAreaProvider>
      <StoreProvider>
        <ToastProvider>
          <NavigationContainer>
            <View style={{ flex: 1, backgroundColor: COLORS.cream }}>
              <AppNavigator />
              <StatusBar style="dark" backgroundColor={COLORS.cream} />
            </View>
          </NavigationContainer>
        </ToastProvider>
      </StoreProvider>
    </SafeAreaProvider>
  );
}
