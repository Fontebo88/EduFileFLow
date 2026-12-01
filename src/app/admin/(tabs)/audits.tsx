import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useToast } from '@/components/edufileflow/toast';
import {
  ActionButton,
  ArchiveVaultArt,
  Card,
  Icon,
  InstitutionalSeal,
  Meter,
  Screen,
  SectionHeader,
} from '@/components/edufileflow/ui';
import { useDocuments } from '@/context/documents';
import { documentStatus, TrackedDocument } from '@/data/documents';
import { Palette, Space, Type } from '@/constants/design';
import { hoursSince } from '@/utils/documents';
import { exportDocumentsCsv } from '@/utils/exports';

function waitLabel(hours: number) {
  if (hours < 1) return 'Just arrived';
  if (hours < 24) return `${hours}h waiting`;
  return `${hours}h waiting · over target`;
}

export default function AuditsScreen() {
  const { documents } = useDocuments();
  const { showToast } = useToast();
  const [selected, setSelected] = useState<string[]>([]);

  const active = documents.filter((document) => !document.collected);
  const delayed = documents.filter((document) => documentStatus(document) === 'Delayed');
  const ready = documents.filter((document) => documentStatus(document) === 'Ready');
  const collected = documents.filter((document) => document.collected);

  const desks = [...active].sort((a, b) => hoursSince(b.updatedAt) - hoursSince(a.updatedAt));
  const selectedIds = selected.filter((id) => delayed.some((document) => document.id === id));

  const toggle = (id: string) => {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  };

  const openSelected = () => {
    const id = selectedIds[0] ?? delayed[0]?.id;
    if (!id) {
      showToast('No files need review right now');
      return;
    }
    router.push({ pathname: '/admin/tracking', params: { document: id } });
  };

  const kpis = [
    { label: 'Active files', value: String(active.length), foot: 'In the registry' },
    { label: 'Waiting too long', value: String(delayed.length), foot: 'Past the 48h target', error: true },
    { label: 'Ready to collect', value: String(ready.length), foot: 'At the counter' },
    { label: 'Collected', value: String(collected.length), foot: 'Released to students' },
  ];

  const openTrail = (id: string) => {
    router.push({ pathname: '/admin/tracking', params: { document: id } });
  };

  const exportAudit = async () => {
    try {
      const result = await exportDocumentsCsv(documents, 'audit');
      showToast(result.shared ? `${result.filename} ready to share` : `${result.filename} saved to the app`);
    } catch {
      showToast('The audit report could not be prepared');
    }
  };

  const renderDesk = (document: TrackedDocument) => {
    const hours = hoursSince(document.updatedAt);
    const overTarget = hours > 24;
    return (
      <Card key={document.id} style={styles.deskCard}>
        <View style={styles.deskTop}>
          <View style={styles.deskText}>
            <Text style={[Type.labelMD, styles.strong]} numberOfLines={1}>{document.title}</Text>
            <Text style={[Type.bodySM, styles.muted]} numberOfLines={1}>
              {document.events[0]?.place ?? 'Central Registry, Big Mankon'}
            </Text>
          </View>
          <Text style={[Type.labelMD, overTarget ? styles.errorText : styles.strong]}>
            {waitLabel(hours)}
          </Text>
        </View>
        <Meter
          progress={Math.min(100, (hours / 24) * 100)}
          color={overTarget ? Palette.error : Palette.primary}
        />
        <View style={styles.deskFoot}>
          <Text style={[Type.bodyXS, styles.muted]}>{document.reference}</Text>
          <ActionButton compact label="View trail" icon="fact-check" onPress={() => openTrail(document.id)} />
        </View>
      </Card>
    );
  };

  return (
    <Screen contentStyle={{ gap: Space.xl }}>
      <View style={styles.heading}>
        <Text style={Type.headlineLG}>Audits</Text>
        <Text style={[Type.bodySM, styles.subtitle]}>
          A clear view of dwell times and custody checks across desks.
        </Text>
      </View>

      <Card style={styles.reviewCard}>
        <InstitutionalSeal />
        <View style={styles.reviewText}>
          <Text style={Type.headlineXS}>Semester audit</Text>
          <Text style={[Type.bodySM, styles.muted]}>CATUC Bamenda · Central Registry ledger</Text>
          <Text style={[Type.bodyXS, styles.muted]}>Reviewed from live tracking records</Text>
        </View>
      </Card>

      <View style={styles.kpiGrid}>
        {kpis.map((kpi) => (
          <Card key={kpi.label} style={[styles.kpiCard, kpi.error && styles.kpiError]}>
            <Text style={[Type.labelSM, kpi.error ? styles.errorText : styles.muted]}>{kpi.label}</Text>
            <Text style={[Type.headlineLG, kpi.error && styles.errorText]}>{kpi.value}</Text>
            <Text style={[Type.bodyXS, styles.muted]}>{kpi.foot}</Text>
          </Card>
        ))}
      </View>

      <View style={styles.section}>
        <SectionHeader title="Waiting at desks" subtitle="Target: under 24 hours at each desk" />
        <View style={styles.deskList}>
          {desks.length ? desks.map(renderDesk) : (
            <Card style={styles.empty}>
              <Text style={[Type.bodySM, styles.muted]}>No files are waiting right now.</Text>
            </Card>
          )}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader
          title="Files to review"
          subtitle={delayed.length ? `${delayed.length} files passed the target` : 'Nothing past the target'}
        />
        <Card style={styles.reviewList}>
          {delayed.length ? delayed.map((document) => (
            <Pressable
              key={document.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: selectedIds.includes(document.id) }}
              onPress={() => toggle(document.id)}
              style={styles.reviewRow}>
              <Icon
                name={selectedIds.includes(document.id) ? 'check-box' : 'check-box-outline-blank'}
                size={19}
                color={Palette.primary}
              />
              <View style={styles.reviewRowText}>
                <Text style={[Type.labelMD, styles.strong]} numberOfLines={1}>{document.title}</Text>
                <Text style={[Type.bodyXS, styles.muted]}>{document.reference}</Text>
              </View>
            </Pressable>
          )) : (
            <Text style={[Type.bodySM, styles.muted]}>All tracked files are within the target.</Text>
          )}
          <ActionButton
            label="Open selected file"
            icon="fact-check"
            variant="primary"
            onPress={openSelected}
          />
        </Card>
      </View>

      <Card style={styles.vaultCard}>
        <View style={styles.vaultHead}>
          <Text style={Type.headlineXS}>Physical files</Text>
          <Text style={[Type.bodyXS, styles.muted]}>Big Mankon · Archive level 1</Text>
        </View>
        <ArchiveVaultArt />
      </Card>

      <Card style={styles.exportCard}>
        <View style={styles.exportText}>
          <Text style={Type.headlineXS}>Audit report</Text>
          <Text style={[Type.bodySM, styles.muted]}>
            Include the current custody trail for accreditation review.
          </Text>
        </View>
        <ActionButton
          compact
          icon="download"
          label="Export"
          onPress={exportAudit}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { gap: Space.sm },
  subtitle: { color: Palette.onSurfaceVariant },
  reviewCard: { flexDirection: 'row', alignItems: 'center', gap: Space.lg },
  reviewText: { flex: 1, minWidth: 0, gap: Space.xs },
  muted: { color: Palette.onSurfaceVariant },
  strong: { color: Palette.primaryDeep },
  errorText: { color: Palette.error },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Space.md },
  kpiCard: { width: '48.5%', minHeight: 116, justifyContent: 'space-between', gap: Space.sm },
  kpiError: { backgroundColor: Palette.errorSurface },
  section: { gap: Space.md },
  deskList: { gap: Space.md },
  deskCard: { gap: Space.md },
  deskTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: Space.md },
  deskText: { flex: 1, minWidth: 0, gap: Space.xs },
  deskFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Space.sm },
  empty: { alignItems: 'center', paddingVertical: Space.xxl },
  reviewList: { gap: Space.md },
  reviewRow: { flexDirection: 'row', alignItems: 'center', gap: Space.md, paddingVertical: Space.sm },
  reviewRowText: { flex: 1, minWidth: 0, gap: Space.xs },
  vaultCard: { gap: Space.md },
  vaultHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Space.sm },
  exportCard: { flexDirection: 'row', alignItems: 'center', gap: Space.md },
  exportText: { flex: 1, minWidth: 0, gap: Space.xs },
});
