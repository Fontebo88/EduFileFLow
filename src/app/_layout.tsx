import { MaterialIcons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { Slot } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ToastProvider } from '@/components/edufileflow/toast';
import { DocumentsProvider } from '@/context/documents';
import { Palette } from '@/constants/design';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // Preload the icon font so glyphs do not flash in on first render.
  // All text uses the platform UI font (SF Pro on Apple platforms), so no
  // custom font files need to be downloaded or loaded here.
  const [fontsLoaded] = useFonts(MaterialIcons.font);

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <View style={styles.root}>
        <DocumentsProvider>
          <ToastProvider>
            <Slot />
          </ToastProvider>
        </DocumentsProvider>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.surface },
});
