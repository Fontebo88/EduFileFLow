import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/edufileflow/ui';
import { Layout, Palette, Space, Type } from '@/constants/design';

type ToastContextValue = { showToast: (message: string) => void };

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();

  const clear = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);

  const showToast = useCallback(
    (next: string) => {
      clear();
      setMessage(next);
      timer.current = setTimeout(() => setMessage(null), 3200);
    },
    [clear],
  );

  useEffect(() => clear, [clear]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {message ? (
        <View style={[styles.toast, { bottom: insets.bottom + Layout.tabBarHeight + Space.md }]}>
          <Icon name="check-circle" size={18} color={Palette.primary} />
          <Text style={[Type.bodySM, styles.toastText]}>{message}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Dismiss message" onPress={() => setMessage(null)}>
            <Icon name="close" size={17} color={Palette.secondary} />
          </Pressable>
        </View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context;
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: Layout.gutter,
    right: Layout.gutter,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
    paddingHorizontal: Space.lg,
    paddingVertical: Space.md,
    borderRadius: Layout.radiusCard,
    backgroundColor: Palette.surfaceLowest,
    borderWidth: 1,
    borderColor: Palette.outlineVariant,
    shadowColor: Palette.primaryDeep,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
    zIndex: 50,
  },
  toastText: { flex: 1, color: Palette.onSurface },
});
