import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActionButton, Card, Icon } from '@/components/edufileflow/ui';
import { useToast } from '@/components/edufileflow/toast';
import { useDocuments } from '@/context/documents';
import { TrackedDocument } from '@/data/documents';
import { Layout, Palette, Space, Type } from '@/constants/design';
import { findDocumentByCode } from '@/utils/documents';

export default function ScanScreen() {
  const insets = useSafeAreaInsets();
  const { documents } = useDocuments();
  const { showToast } = useToast();
  const [permission, requestPermission] = useCameraPermissions();
  const [manualCode, setManualCode] = useState('');
  const [torchOn, setTorchOn] = useState(false);
  const lastScan = useRef('');

  const openDocument = (document: TrackedDocument) => {
    showToast(`${document.reference} found`);
    router.replace({ pathname: '/admin/tracking', params: { document: document.id } });
  };

  const handleBarcodeScanned = ({ data }: BarcodeScanningResult) => {
    const value = data.trim();
    if (!value || lastScan.current === value) return;
    lastScan.current = value;

    const match = findDocumentByCode(documents, value);
    if (match) {
      openDocument(match);
      return;
    }

    setManualCode(value);
    showToast('No tracked file matches this slip — check the number below');
  };

  const searchManual = () => {
    const match = findDocumentByCode(documents, manualCode);
    if (!match) {
      showToast('No tracked file found for that slip number');
      return;
    }
    openDocument(match);
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close scanner"
          onPress={() => router.replace('/admin')}
          style={styles.closeButton}>
          <Icon name="arrow-back" size={21} color={Palette.primary} />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={Type.headlineSM}>Scan transmission slip</Text>
          <Text style={[Type.bodyXS, styles.headerSubtitle]}>Match a barcode to a tracked file</Text>
        </View>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <Text style={[Type.bodySM, styles.intro]}>
          Point the camera at the slip barcode. EduFileFlow opens the matching custody trail instantly.
        </Text>

        {!permission ? (
          <Card style={styles.statusCard}>
            <ActivityIndicator color={Palette.primary} />
            <Text style={[Type.bodySM, styles.statusText]}>Preparing the camera…</Text>
          </Card>
        ) : null}

        {permission && !permission.granted ? (
          <Card style={styles.statusCard}>
            <Icon name="photo-camera" size={24} color={Palette.primary} />
            <Text style={[Type.bodySM, styles.statusText]}>
              Camera access is needed to read slip barcodes. You can still enter the slip number manually.
            </Text>
            <ActionButton
              label="Grant camera access"
              icon="lock-open"
              variant="primary"
              onPress={requestPermission}
            />
          </Card>
        ) : null}

        {permission?.granted ? (
          <View style={styles.cameraWrap}>
            <CameraView
              style={styles.camera}
              facing="back"
              enableTorch={Platform.OS !== 'web' && torchOn}
              barcodeScannerSettings={{
                barcodeTypes: ['qr', 'code128', 'code39', 'pdf417', 'ean13', 'upc_a'],
              }}
              onBarcodeScanned={handleBarcodeScanned}
              onMountError={(event) => showToast(event.message)}
            />
            <View style={styles.cameraShade} pointerEvents="box-none">
              <View style={styles.scanFrame} pointerEvents="box-none">
                <View style={[styles.corner, styles.cornerTopLeft]} />
                <View style={[styles.corner, styles.cornerTopRight]} />
                <View style={[styles.corner, styles.cornerBottomLeft]} />
                <View style={[styles.corner, styles.cornerBottomRight]} />
              </View>
              <Text style={styles.scanHint}>Align the barcode inside the frame</Text>
            </View>
            {Platform.OS !== 'web' ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={torchOn ? 'Turn torch off' : 'Turn torch on'}
                onPress={() => setTorchOn((current) => !current)}
                style={styles.torchButton}>
                <Icon name={torchOn ? 'flash-on' : 'flash-off'} size={20} color={Palette.onPrimary} />
              </Pressable>
            ) : null}
          </View>
        ) : null}

        <Card style={styles.manualCard}>
          <Text style={Type.headlineXS}>Enter slip number</Text>
          <Text style={[Type.bodySM, styles.manualHelp]}>
            Use this when the barcode is damaged or the camera is unavailable.
          </Text>
          <TextInput
            value={manualCode}
            onChangeText={setManualCode}
            onSubmitEditing={searchManual}
            placeholder="CAT-2026-FST-8842"
            placeholderTextColor={Palette.outline}
            autoCapitalize="characters"
            autoCorrect={false}
            style={styles.input}
          />
          <ActionButton
            label="Find tracked file"
            icon="search"
            variant="primary"
            onPress={searchManual}
          />
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Palette.surface },
  header: {
    minHeight: Layout.headerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
    paddingHorizontal: Layout.gutter,
    backgroundColor: Palette.surfaceLowest,
    borderBottomWidth: 1,
    borderBottomColor: Palette.hairline,
  },
  closeButton: { width: 40, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerText: { flex: 1, minWidth: 0, gap: 2 },
  headerSubtitle: { color: Palette.onSurfaceVariant },
  headerSpacer: { width: 40 },
  scroll: { flex: 1 },
  content: { padding: Layout.gutter, gap: Space.lg },
  intro: { color: Palette.onSurfaceVariant },
  statusCard: { alignItems: 'center', gap: Space.md },
  statusText: { color: Palette.onSurfaceVariant, textAlign: 'center' },
  cameraWrap: { height: 320, borderRadius: Layout.radiusCard, overflow: 'hidden', backgroundColor: '#0B2246' },
  camera: StyleSheet.absoluteFill,
  cameraShade: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', gap: Space.md },
  scanFrame: { width: '72%', height: 132, position: 'relative' },
  corner: { position: 'absolute', width: 28, height: 28, borderColor: Palette.onPrimary },
  cornerTopLeft: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 8 },
  cornerTopRight: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 8 },
  cornerBottomLeft: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 8 },
  cornerBottomRight: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 8 },
  scanHint: {
    color: Palette.onPrimary,
    fontSize: 12,
    fontWeight: '600',
    backgroundColor: 'rgba(11,34,70,0.6)',
    paddingHorizontal: Space.md,
    paddingVertical: Space.xs,
    borderRadius: 9999,
    overflow: 'hidden',
  },
  torchButton: {
    position: 'absolute',
    right: Space.md,
    bottom: Space.md,
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(11,34,70,0.7)',
  },
  manualCard: { gap: Space.md },
  manualHelp: { color: Palette.onSurfaceVariant },
  input: {
    minHeight: 46,
    paddingHorizontal: Space.md,
    borderRadius: Layout.radiusSm,
    backgroundColor: Palette.surfaceLowest,
    borderWidth: 1,
    borderColor: Palette.outlineVariant,
    fontFamily: Type.bodySM.fontFamily,
    fontSize: 14,
    color: Palette.onSurface,
  },
});
