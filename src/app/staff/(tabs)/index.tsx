import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { useToast } from '@/components/edufileflow/toast';
import {
  ActionButton,
  Card,
  Icon,
  Pill,
  Screen,
  SectionHeader,
} from '@/components/edufileflow/ui';
import { Layout, Palette, Space, Type } from '@/constants/design';
import { StaffFile, StaffFileStatus } from '@/data/documents';
import { useDocuments } from '@/context/documents';
import { hoursSince, relativeTime } from '@/utils/documents';

const filters: ('All' | StaffFileStatus)[] = ['All', 'Stored', 'Passed to administration'];

function matchesFile(file: StaffFile, query: string) {
  const needle = query.toLowerCase().trim();
  if (!needle) return true;
  return [file.reference, file.title, file.category, file.owner, file.department, file.location]
    .some((value) => value.toLowerCase().includes(needle));
}

export default function StaffFilesScreen() {
  const { staffFiles, passStaffFileToAdmin, resetWorkflow } = useDocuments();
  const { showToast } = useToast();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<(typeof filters)[number]>('All');
  const [expanded, setExpanded] = useState<string | null>(null);

  const visible = useMemo(
    () =>
      staffFiles.filter(
        (file) => (filter === 'All' || file.status === filter) && matchesFile(file, query),
      ),
    [staffFiles, filter, query],
  );

  const stored = staffFiles.filter((file) => file.status === 'Stored').length;
  const passed = staffFiles.filter((file) => file.status === 'Passed to administration').length;
  const ageing = staffFiles.filter(
    (file) => file.status === 'Stored' && hoursSince(file.updatedAt) > 24 * 7,
  ).length;

  const passFile = (file: StaffFile) => {
    try {
      const created = passStaffFileToAdmin(file.id);
      showToast(`${file.reference} passed to registry as ${created.reference}`);
      setExpanded(null);
    } catch {
      showToast('This file has already been passed to the registry');
    }
  };

  const restoreSamples = () => {
    resetWorkflow();
    setQuery('');
    setFilter('All');
    setExpanded(null);
    showToast('Sample staff files restored');
  };

  return (
    <Screen contentStyle={{ gap: Space.xl }}>
      <View style={styles.heading}>
        <Text style={Type.headlineLG}>My files</Text>
        <Text style={[Type.bodySM, styles.subtitle]}>
          Keep your teaching and staff records here, then pass them to the registry when needed.
        </Text>
      </View>

      <ActionButton
        label="Store a new file"
        icon="add"
        variant="primary"
        onPress={() => router.push('/staff/store')}
      />

      <View style={styles.stats}>
        <Card style={styles.statCard}>
          <Text style={[Type.labelSM, styles.muted]}>Stored here</Text>
          <Text style={Type.headlineLG}>{stored}</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={[Type.labelSM, styles.muted]}>At registry</Text>
          <Text style={Type.headlineLG}>{passed}</Text>
        </Card>
        <Card style={[styles.statCard, ageing > 0 && styles.statWarn]}>
          <Text style={[Type.labelSM, ageing > 0 ? styles.warnText : styles.muted]}>Over a week</Text>
          <Text style={[Type.headlineLG, ageing > 0 && styles.warnText]}>{ageing}</Text>
        </Card>
      </View>

      <View style={styles.controls}>
        <View style={styles.searchBox}>
          <Icon name="search" size={19} color={Palette.secondary} style={styles.searchIcon} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search title, reference or location"
            placeholderTextColor={Palette.outline}
            style={styles.searchInput}
          />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}>
          {filters.map((item) => (
            <Pill
              key={item}
              label={item === 'Passed to administration' ? 'Passed' : item}
              tone={filter === item ? 'primary' : 'neutral'}
              uppercase={false}
              onPress={() => setFilter(item)}
            />
          ))}
        </ScrollView>
      </View>

      <SectionHeader
        title="Staff file register"
        subtitle={`${visible.length} of ${staffFiles.length} files shown`}
      />

      <View style={styles.list}>
        {visible.map((file) => {
          const open = expanded === file.id;
          const isStored = file.status === 'Stored';
          return (
            <Card key={file.id} style={styles.fileCard}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
                onPress={() => setExpanded(open ? null : file.id)}
                style={styles.cardHead}>
                <View style={styles.cardTop}>
                  <Text style={Type.codeSmall}>{file.reference}</Text>
                  <Pill
                    label={isStored ? 'Stored' : 'At registry'}
                    tone={isStored ? 'gold' : 'transit'}
                    small
                    uppercase={false}
                  />
                </View>
                <Text style={[Type.headlineXS, styles.title]}>{file.title}</Text>
                <Text style={[Type.bodySM, styles.muted]}>{file.category} · {file.owner}</Text>
                <Text style={[Type.bodyXS, styles.muted]} numberOfLines={1}>
                  {file.department} · Updated {relativeTime(file.updatedAt)}
                </Text>
              </Pressable>

              {open ? (
                <View style={styles.detail}>
                  <View style={styles.detailRow}>
                    <Icon name="meeting-room" size={16} color={Palette.secondary} />
                    <Text style={[Type.bodySM, styles.detailText]}>{file.location || 'Location not set'}</Text>
                  </View>
                  {file.note ? (
                    <View style={styles.noteBox}>
                      <Text style={[Type.bodySM, styles.noteText]}>{file.note}</Text>
                    </View>
                  ) : null}
                  {!isStored && file.adminDocumentId ? (
                    <View style={styles.receiptBox}>
                      <Icon name="fact-check" size={16} color={Palette.transit} />
                      <Text style={[Type.labelSM, styles.receiptText]}>
                        Registry reference {file.adminDocumentId}
                      </Text>
                    </View>
                  ) : null}
                  {isStored ? (
                    <ActionButton
                      label="Pass to administration"
                      icon="send"
                      variant="primary"
                      onPress={() => passFile(file)}
                    />
                  ) : null}
                </View>
              ) : null}
            </Card>
          );
        })}

        {visible.length === 0 ? (
          <Card style={styles.empty}>
            <Icon name="search-off" size={24} color={Palette.secondary} />
            <Text style={[Type.bodySM, styles.muted]}>No staff files match this search.</Text>
          </Card>
        ) : null}
      </View>

      <Pressable accessibilityRole="button" onPress={restoreSamples} style={styles.reset}>
        <Text style={[Type.bodyXS, styles.resetText]}>Restore sample data</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { gap: Space.sm },
  subtitle: { color: Palette.onSurfaceVariant },
  stats: { flexDirection: 'row', gap: Space.md },
  statCard: { flex: 1, minHeight: 96, justifyContent: 'space-between', gap: Space.sm },
  statWarn: { backgroundColor: Palette.amberSurface },
  warnText: { color: Palette.amber },
  muted: { color: Palette.onSurfaceVariant },
  controls: { gap: Space.md },
  searchBox: { position: 'relative', justifyContent: 'center' },
  searchIcon: { position: 'absolute', left: Space.lg, zIndex: 1 },
  searchInput: {
    height: 48,
    paddingLeft: 44,
    paddingRight: Space.lg,
    borderRadius: Layout.radiusSm,
    backgroundColor: Palette.surfaceLowest,
    borderWidth: 1,
    borderColor: Palette.hairline,
    fontFamily: Type.bodySM.fontFamily,
    fontSize: 14,
    color: Palette.onSurface,
  },
  filterRow: { gap: Space.sm, paddingRight: Layout.gutter },
  list: { gap: Space.md },
  fileCard: { gap: Space.md },
  cardHead: { gap: Space.xs },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Space.sm },
  title: { color: Palette.primaryDeep },
  detail: { gap: Space.md, paddingTop: Space.md, borderTopWidth: 1, borderTopColor: Palette.divider },
  detailRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Space.sm },
  detailText: { flex: 1, color: Palette.onSurfaceVariant },
  noteBox: { padding: Space.md, borderRadius: Layout.radiusCard, backgroundColor: Palette.surfaceLow },
  noteText: { color: Palette.onSurfaceVariant, lineHeight: 20 },
  receiptBox: { flexDirection: 'row', alignItems: 'center', gap: Space.sm },
  receiptText: { color: Palette.transit },
  empty: { alignItems: 'center', gap: Space.sm, paddingVertical: Space.xxl },
  reset: { alignSelf: 'center', paddingVertical: Space.sm },
  resetText: { color: Palette.secondary },
});
