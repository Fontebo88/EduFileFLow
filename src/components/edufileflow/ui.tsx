import { MaterialIcons } from '@expo/vector-icons';
import { useEffect } from 'react';
import {
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextProps,
  View,
  ViewProps,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { cardShadow, Layout, Palette, Space, Type } from '@/constants/design';

export function Screen({
  children,
  contentStyle,
  style,
}: {
  children: React.ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
}) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={[styles.screen, style]}
      contentContainerStyle={[
        styles.screenContent,
        { paddingBottom: insets.bottom + Layout.tabBarHeight + 24 },
        contentStyle,
      ]}
      showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  );
}

export type IconName = React.ComponentProps<typeof MaterialIcons>['name'];

export function Icon({
  name,
  size = 20,
  color = Palette.secondary,
  style,
}: {
  name: IconName;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return <MaterialIcons name={name} size={size} color={color} style={style} />;
}

type PillTone = 'neutral' | 'gold' | 'success' | 'error' | 'transit' | 'primary' | 'secondary';

const pillTones: Record<PillTone, { bg: string; fg: string; border: string }> = {
  neutral: { bg: Palette.surfaceHigh, fg: Palette.primary, border: Palette.surfaceHighest },
  gold: { bg: Palette.tertiaryFixed, fg: Palette.onTertiaryFixed, border: Palette.tertiaryFixed },
  success: { bg: Palette.emeraldSurface, fg: Palette.emerald, border: '#BDE5C8' },
  error: { bg: Palette.errorContainer, fg: Palette.onErrorContainer, border: '#F8B4B4' },
  transit: { bg: Palette.transitSurface, fg: Palette.transit, border: '#BFDBFE' },
  primary: { bg: Palette.primary, fg: Palette.onPrimary, border: Palette.primary },
  secondary: { bg: Palette.secondaryContainer, fg: Palette.onSecondaryContainer, border: Palette.secondaryContainer },
};

export function Pill({
  label,
  tone = 'neutral',
  icon,
  uppercase = true,
  small = false,
  count,
  onPress,
  style,
  textStyle,
}: {
  label: string;
  tone?: PillTone;
  icon?: IconName;
  uppercase?: boolean;
  small?: boolean;
  count?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextProps['style']>;
}) {
  const toneStyle = pillTones[tone];
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={[
        styles.pill,
        { backgroundColor: toneStyle.bg, borderColor: toneStyle.border },
        small && styles.pillSmall,
        style,
      ]}>
      {icon ? <Icon name={icon} size={small ? 11 : 13} color={toneStyle.fg} /> : null}
      <Text
        style={[
          small ? Type.codeSmall : Type.labelSM,
          { color: toneStyle.fg },
          uppercase && styles.uppercase,
          textStyle,
        ]}>
        {label}
      </Text>
      {count ? (
        <Text
          style={[
            styles.pillCount,
            {
              color: tone === 'primary' ? Palette.onPrimary : Palette.onSurfaceVariant,
              backgroundColor: tone === 'primary' ? 'rgba(255,255,255,0.2)' : 'transparent',
            },
          ]}>
          {count}
        </Text>
      ) : null}
    </Pressable>
  );
}

export function Dot({ color = Palette.error, size = 6 }: { color?: string; size?: number }) {
  return <View style={[styles.dot, { backgroundColor: color, width: size, height: size, borderRadius: size / 2 }]} />;
}

export function PulseDot({ color = Palette.surfaceTint, size = 8 }: { color?: string; size?: number }) {
  const scale = useSharedValue(1);
  useEffect(() => {
    scale.value = withRepeat(
      withSequence(withTiming(1.5, { duration: 750, easing: Easing.inOut(Easing.ease) }), withTiming(1, { duration: 750, easing: Easing.inOut(Easing.ease) })),
      -1,
    );
  }, [scale]);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View
      style={[
        styles.dot,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: color },
        animatedStyle,
      ]}
    />
  );
}

export function Card({
  children,
  style,
  padded = true,
  strong = false,
  ...rest
}: ViewProps & { children: React.ReactNode; padded?: boolean; strong?: boolean }) {
  return (
    <View
      style={[
        styles.card,
        padded && styles.cardPadded,
        strong && styles.cardStrong,
        style,
      ]}
      {...rest}>
      {children}
    </View>
  );
}

export function SectionHeader({
  title,
  subtitle,
  trailing,
  style,
}: {
  title: string;
  subtitle?: string;
  trailing?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.sectionHeader, style]}>
      <View style={styles.sectionHeaderText}>
        <Text style={Type.headlineSM}>{title}</Text>
        {subtitle ? <Text style={[Type.bodySM, styles.muted]}>{subtitle}</Text> : null}
      </View>
      {trailing}
    </View>
  );
}

export function Avatar({ initials, tint = Palette.primaryContainer }: { initials: string; tint?: string }) {
  return (
    <View style={[styles.avatar, { backgroundColor: tint }]}>
      <Text style={styles.avatarText}>{initials}</Text>
    </View>
  );
}

export function Meter({
  progress,
  color,
}: {
  progress: number;
  color: string;
}) {
  return (
    <View style={styles.meterTrack}>
      <View style={[styles.meterFill, { width: `${Math.min(100, Math.max(0, progress))}%`, backgroundColor: color }]} />
    </View>
  );
}

export function SegmentedProgress({
  total,
  current,
  collected = false,
  style,
}: {
  total: number;
  current: number;
  collected?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.segments, style]}>
      {Array.from({ length: total }, (_, index) => (
        <View
          key={index}
          style={[
            styles.segment,
            collected || index <= current ? styles.segmentDone : styles.segmentPending,
          ]}
        />
      ))}
    </View>
  );
}

export function ActionButton({
  label,
  icon,
  variant = 'secondary',
  onPress,
  compact = false,
  trailing,
  style,
}: {
  label: string;
  icon?: IconName;
  variant?: 'primary' | 'secondary' | 'danger' | 'soft';
  onPress?: () => void;
  compact?: boolean;
  trailing?: IconName;
  style?: StyleProp<ViewStyle>;
}) {
  const variantStyle =
    variant === 'primary'
      ? styles.buttonPrimary
      : variant === 'danger'
        ? styles.buttonDanger
        : variant === 'soft'
          ? styles.buttonSoft
          : styles.buttonSecondary;
  const iconColor =
    variant === 'primary' || variant === 'soft' ? Palette.onPrimary : variant === 'danger' ? Palette.error : Palette.primary;
  const textColor =
    variant === 'primary' || variant === 'soft' ? Palette.onPrimary : variant === 'danger' ? Palette.error : Palette.primary;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.button, compact && styles.buttonCompact, variantStyle, pressed && styles.buttonPressed, style]}>
      {icon ? <Icon name={icon} size={compact ? 16 : 18} color={iconColor} /> : null}
      <Text style={[Type.labelMD, { color: textColor }]}>{label}</Text>
      {trailing ? <Icon name={trailing} size={16} color={iconColor} /> : null}
    </Pressable>
  );
}

export function Barcode() {
  const bars: [number, number][] = [
    [0, 3], [6, 1.5], [10, 4.5], [18, 2], [23, 5], [31, 2], [36, 3], [42, 1], [46, 4],
    [53, 2.5], [58, 5], [66, 2], [71, 3], [77, 6], [86, 2], [91, 4], [98, 1.5], [102, 5.5],
    [110, 2], [115, 4], [122, 2.5], [127, 6], [136, 3], [142, 2], [147, 5], [155, 1.5],
    [159, 4], [166, 3], [172, 6], [181, 2], [186, 4.5], [193, 2], [198, 5], [206, 1.5],
    [210, 4], [217, 2.5], [222, 6], [231, 3], [236, 3.5], [242, 2], [247, 5], [255, 3],
    [261, 2], [266, 5], [274, 3],
  ];
  return (
    <View style={styles.barcode}>
      {bars.map(([left, width], index) => (
        <View key={index} style={[styles.barcodeBar, { left, width }]} />
      ))}
    </View>
  );
}

export function InstitutionalSeal() {
  return (
    <View style={styles.sealOuter}>
      <View style={styles.sealRing}>
        <View style={styles.sealInner}>
          <Icon name="account-balance" size={22} color={Palette.primaryContainer} />
          <Text style={styles.sealText}>CATUC</Text>
          <Text style={styles.sealYear}>EST. 2010</Text>
        </View>
      </View>
    </View>
  );
}

export function ArchiveVaultArt() {
  const shelves = Array.from({ length: 6 }, (_, row) => (
    <View key={row} style={styles.shelfRow}>
      {Array.from({ length: 11 }, (_, column) => (
        <View
          key={column}
          style={[
            styles.book,
            {
              height: 22 + ((row * 7 + column * 11) % 12),
              backgroundColor: column % 4 === 0 ? Palette.primary : column % 3 === 0 ? '#314B70' : '#223A5E',
            },
          ]}
        />
      ))}
    </View>
  ));
  return <View style={styles.vaultArt}>{shelves}</View>;
}

export const styles = StyleSheet.create({
  screen: { flex: 1, minHeight: 0, backgroundColor: Palette.surface },
  screenContent: { paddingHorizontal: Layout.gutter, paddingTop: Space.xl, gap: Space.xl },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 9999,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  pillSmall: { paddingHorizontal: 6, paddingVertical: 2 },
  pillCount: { paddingHorizontal: 5, paddingVertical: 1, borderRadius: 9999, overflow: 'hidden' },
  dot: { borderRadius: 9999 },
  card: {
    backgroundColor: Palette.surfaceLowest,
    borderWidth: 1,
    borderColor: Palette.hairline,
    borderRadius: Layout.radiusCard,
    ...cardShadow,
  },
  cardPadded: { padding: Space.lg },
  cardStrong: { borderColor: Palette.outlineVariant },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.md,
  },
  sectionHeaderText: { flexShrink: 1, gap: Space.xs },
  muted: { color: Palette.onSurfaceVariant },
  uppercase: { textTransform: 'uppercase' },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 11,
    fontWeight: '600',
    color: Palette.onPrimary,
  },
  meterTrack: {
    height: 6,
    borderRadius: 9999,
    backgroundColor: Palette.surfaceHigh,
    overflow: 'hidden',
  },
  meterFill: { height: '100%', borderRadius: 9999 },
  segments: { flexDirection: 'row', gap: 3 },
  segment: { flex: 1, height: 3, borderRadius: 2 },
  segmentDone: { backgroundColor: Palette.primary },
  segmentPending: { backgroundColor: Palette.surfaceHigh },
  button: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Space.sm,
    paddingHorizontal: Space.lg,
    borderRadius: Layout.radiusSm,
    borderWidth: 1,
  },
  buttonCompact: { minHeight: 38, paddingHorizontal: Space.md },
  buttonPrimary: { backgroundColor: Palette.primaryContainer, borderColor: Palette.primaryContainer },
  buttonSecondary: { backgroundColor: Palette.surfaceLowest, borderColor: Palette.hairline },
  buttonSoft: { backgroundColor: Palette.surfaceContainer, borderColor: Palette.surfaceContainer },
  buttonDanger: { backgroundColor: Palette.errorSurface, borderColor: '#F5C2C0' },
  buttonPressed: { opacity: 0.75 },
  barcode: { width: 280, maxWidth: '100%', height: 44, position: 'relative', alignSelf: 'center' },
  barcodeBar: { position: 'absolute', top: 0, bottom: 0, backgroundColor: Palette.primary },
  sealOuter: {
    width: 64,
    height: 64,
    borderRadius: 8,
    backgroundColor: Palette.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sealRing: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: Palette.onTertiaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FCF8EC',
  },
  sealInner: { alignItems: 'center', justifyContent: 'center' },
  sealText: {
    fontSize: 10,
    fontWeight: '700',
    color: Palette.primaryContainer,
    letterSpacing: 1,
  },
  sealYear: { fontSize: 6, fontWeight: '600', color: Palette.onTertiaryContainer, letterSpacing: 0.8 },
  vaultArt: {
    height: 160,
    borderRadius: Layout.radiusCard,
    backgroundColor: '#162742',
    padding: 12,
    justifyContent: 'space-around',
  },
  shelfRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  book: { flex: 1, borderRadius: 1, opacity: 0.9 },
});
