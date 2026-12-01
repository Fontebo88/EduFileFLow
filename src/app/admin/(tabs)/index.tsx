import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useToast } from '@/components/edufileflow/toast';
import {
  ActionButton,
  Card,
  Dot,
  Icon,
  IconName,
  Pill,
  Screen,
  SectionHeader,
} from '@/components/edufileflow/ui';
import { Layout, Palette, Space, Type } from '@/constants/design';
import { documentStatus } from '@/data/documents';
import { useDocuments } from '@/context/documents';
import { exportDocumentsCsv } from '@/utils/exports';
import { hoursSince, relativeTime } from '@/utils/documents';

const facultyUnits: { icon: IconName; name: string; place: string; match: string }[] = [
  { icon: 'medical-services', name: 'Health & Medical Sciences', place: 'St. Luke Complex', match: 'health & medical sciences' },
  { icon: 'science', name: 'Science & Technology', place: 'Main Hall · Level 2', match: 'science & technology' },
  { icon: 'school', name: 'HND Programs Division', place: 'Professional Cert Wing', match: 'hnd programs' },
  { icon: 'query-stats', name: 'Business & Management', place: 'Cardinal Tumi Pavilion', match: 'business & management' },
  { icon: 'menu-book', name: 'Humanities & Social Sciences', place: 'Aquinas Hall', match: 'humanities' },
  { icon: 'build', name: 'Engineering', place: 'Polytechnic Workshop', match: 'engineering' },
  { icon: 'auto-stories', name: 'Postgraduate Studies', place: 'Doctoral Directorate', match: 'postgraduate' },
  { icon: 'eco', name: 'Agriculture & Environment', place: 'Agronomy Station', match: 'agriculture' },
];

export default function HubScreen() {
  const { documents, requests } = useDocuments();
  const { showToast } = useToast();

  const summary = useMemo(() => {
    const active = documents.filter((document) => !document.collected);
    return {
      active: active.length,
      delayed: active.filter((document) => documentStatus(document) === 'Delayed').length,
      ready: active.filter((document) => documentStatus(document) === 'Ready').length,
      openRequests: requests.filter((request) => request.status === 'Pending' || request.status === 'In review').length,
    };
  }, [documents, requests]);

  const attention = useMemo(
    () =>
      documents
        .filter((document) => documentStatus(document) === 'Delayed')
        .sort((a, b) => hoursSince(b.updatedAt) - hoursSince(a.updatedAt))
        .slice(0, 2),
    [documents],
  );

  const incoming = useMemo(
    () =>
      requests
        .filter((request) => request.status === 'Pending' || request.status === 'In review')
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 2),
    [requests],
  );

  const workload = useMemo(
    () =>
      facultyUnits.map((unit) => {
        const files = documents.filter(
          (document) =>
            !document.collected && document.faculty.toLowerCase().includes(unit.match),
        );
        const delayed = files.filter((document) => documentStatus(document) === 'Delayed').length;
        const ready = files.filter((document) => documentStatus(document) === 'Ready').length;
        return {
          ...unit,
          files: `${files.length} file${files.length === 1 ? '' : 's'}`,
          delayed,
          note: delayed
            ? `${delayed} delay${delayed === 1 ? '' : 's'}`
            : ready
              ? `${ready} ready`
              : files.length
                ? 'On schedule'
                : 'No active files',
        };
      }),
    [documents],
  );

  const metrics = [
    { label: 'Active files', value: String(summary.active), foot: 'Across all faculties', icon: 'description' as IconName },
    { label: 'Past target', value: String(summary.delayed), foot: 'Needs a follow-up', icon: 'schedule' as IconName, tone: 'error' as const },
    { label: 'Ready to collect', value: String(summary.ready), foot: 'Waiting at the counter', icon: 'check-circle' as IconName },
    { label: 'Open requests', value: String(summary.openRequests), foot: 'From students and staff', icon: 'fact-check' as IconName },
  ];

  const exportDossier = async () => {
    try {
      const result = await exportDocumentsCsv(documents, 'dossier');
      showToast(result.shared ? `${result.filename} ready to share` : `${result.filename} saved to the app`);
    } catch {
      showToast('The audit dossier could not be prepared');
    }
  };

  return (
    <Screen>
      <Card style={styles.banner} padded={false}>
        <View style={styles.bannerInner}>
          <View style={styles.bannerTop}>
            <View style={styles.statusChip}>
              <Dot color={Palette.emerald} size={6} />
              <Text style={Type.labelSM}>Registry open</Text>
            </View>
            <Text style={Type.codeSmall}>AY 2026/27</Text>
          </View>

          <Text style={Type.headlineLG}>Catholic University of Cameroon, Bamenda</Text>
          <Text style={[Type.bodySM, styles.motto]}>Fides · Ratio · Sapientia · Big Mankon</Text>

          <View style={styles.registryStrip}>
            <Icon name="account-balance" size={20} color={Palette.primary} />
            <View style={styles.registryText}>
              <Text style={Type.labelMD}>Executive Registry Desk</Text>
              <Text style={[Type.bodySM, styles.registryFoot]}>
                Office of the Vice-Chancellor and Central Registry
              </Text>
            </View>
          </View>
        </View>
      </Card>

      <View style={styles.metricGrid}>
        {metrics.map((metric) => {
          const isError = metric.tone === 'error';
          return (
            <Card key={metric.label} style={[styles.metricCard, isError && styles.metricError]}>
              <View style={styles.metricTop}>
                <Text style={[Type.labelSM, isError ? styles.errorText : styles.muted]}>{metric.label}</Text>
                <View style={[styles.metricIcon, isError && styles.metricIconError]}>
                  <Icon name={metric.icon} size={18} color={isError ? Palette.error : Palette.primary} />
                </View>
              </View>
              <Text style={[Type.headlineXL, styles.metricValue]}>{metric.value}</Text>
              <Text style={[Type.bodyXS, styles.metricFoot]}>{metric.foot}</Text>
            </Card>
          );
        })}
      </View>

      <View style={styles.section}>
        <SectionHeader
          title="Files that need attention"
          trailing={
            <Pill
              label={`${attention.length} ${attention.length === 1 ? 'desk' : 'desks'}`}
              tone={attention.length ? 'error' : 'success'}
              small
              uppercase={false}
            />
          }
        />
        <View style={styles.alertList}>
          {attention.map((document) => (
            <Card key={document.id}>
              <View style={styles.alertHead}>
                <View style={styles.alertIconBox}>
                  <Icon name="assignment-late" size={19} color={Palette.error} />
                </View>
                <View style={styles.alertTitleBox}>
                  <Text style={[Type.headlineXS, styles.strong]} numberOfLines={1}>
                    {document.faculty || 'Registry'}
                  </Text>
                  <Text style={Type.bodySM} numberOfLines={1}>
                    {document.events[0]?.place ?? 'Central Registry, Big Mankon'}
                  </Text>
                </View>
                <Text style={[Type.labelSM, styles.dwell]}>{hoursSince(document.updatedAt)}h waiting</Text>
              </View>
              <Text style={[Type.bodySM, styles.alertBody]}>
                {document.title} for {document.student} is waiting at {document.events[0]?.place ?? 'the registry'}.
              </Text>
              <View style={styles.alertFooter}>
                <View style={styles.dossierRow}>
                  <Icon name="assignment-late" size={15} color={Palette.secondary} />
                  <Text style={[Type.labelSM, styles.muted]}>{document.reference}</Text>
                </View>
                <ActionButton
                  compact
                  label="View trail"
                  icon="fact-check"
                  onPress={() => router.push({ pathname: '/admin/tracking', params: { document: document.id } })}
                />
              </View>
            </Card>
          ))}
          {!attention.length ? (
            <Card style={styles.calmCard}>
              <Icon name="verified-user" size={20} color={Palette.emerald} />
              <Text style={[Type.bodySM, styles.muted]}>All tracked files are within the target time.</Text>
            </Card>
          ) : null}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader
          title="Incoming requests"
          subtitle="Sent from the student portal and faculty desks"
          trailing={
            <Pill
              label={`${summary.openRequests} open`}
              tone={summary.openRequests ? 'gold' : 'success'}
              small
              uppercase={false}
            />
          }
        />
        <View style={styles.alertList}>
          {incoming.map((request) => (
            <Card key={request.id}>
              <View style={styles.alertHead}>
                <View style={[styles.alertIconBox, styles.requestIconBox]}>
                  <Icon name="markunread" size={19} color={Palette.primary} />
                </View>
                <View style={styles.alertTitleBox}>
                  <Text style={[Type.headlineXS, styles.strong]} numberOfLines={1}>
                    {request.student || 'Student not recorded'}
                  </Text>
                  <Text style={Type.bodySM} numberOfLines={1}>
                    {request.document}
                  </Text>
                  <Text style={[Type.bodyXS, styles.muted]}>
                    {request.source} · {relativeTime(request.createdAt)}
                  </Text>
                </View>
              </View>
              <View style={styles.alertFooter}>
                <View style={styles.dossierRow}>
                  <Icon name="description" size={15} color={Palette.secondary} />
                  <Text style={[Type.labelSM, styles.muted]}>{request.reference}</Text>
                </View>
                <ActionButton
                  compact
                  label="Review request"
                  icon="fact-check"
                  onPress={() => router.push('/admin/requests')}
                />
              </View>
            </Card>
          ))}
          {!incoming.length ? (
            <Card style={styles.calmCard}>
              <Icon name="verified-user" size={20} color={Palette.emerald} />
              <Text style={[Type.bodySM, styles.muted]}>No requests are waiting for review.</Text>
            </Card>
          ) : null}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader
          title="Faculty workload"
          subtitle="Active files currently in the registry"
          trailing={<Text style={Type.labelSM}>{facultyUnits.length} units</Text>}
        />
        <Card padded={false}>
          {workload.map((faculty, index) => (
            <View
              key={faculty.name}
              style={[styles.facultyRow, index === workload.length - 1 && styles.facultyRowLast]}>
              <View style={styles.facultyIcon}>
                <Icon name={faculty.icon} size={18} color={Palette.primary} />
              </View>
              <View style={styles.facultyText}>
                <Text style={[Type.labelMD, styles.strong]} numberOfLines={1}>{faculty.name}</Text>
                <Text style={Type.bodyXS}>{faculty.place}</Text>
              </View>
              <View style={styles.facultyCount}>
                <Text style={[Type.labelLG, styles.strong]}>{faculty.files}</Text>
                <View style={styles.facultyNote}>
                  {faculty.delayed ? <Dot color={Palette.error} size={5} /> : null}
                  <Text style={[Type.labelSM, faculty.delayed ? styles.errorText : styles.muted]}>
                    {faculty.note}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Registry actions" />
        <View style={styles.adminList}>
          <ActionButton
            label="Open document tracking"
            icon="fact-check"
            variant="primary"
            trailing="arrow-forward-ios"
            onPress={() => router.push('/admin/tracking')}
          />
          <ActionButton
            label="Scan a transmission slip"
            icon="barcode-reader"
            trailing="arrow-forward-ios"
            onPress={() => router.push('/admin/scan')}
          />
          <ActionButton
            label="Export the audit dossier"
            icon="download"
            trailing="arrow-forward-ios"
            onPress={exportDossier}
          />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: { overflow: 'hidden' },
  bannerInner: { padding: Space.xl, gap: Space.md },
  bannerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Space.sm },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.sm,
    paddingHorizontal: Space.md,
    paddingVertical: Space.xs,
    borderRadius: 9999,
    backgroundColor: Palette.emeraldSurface,
  },
  statusText: { color: Palette.emerald },
  motto: { color: Palette.onSurfaceVariant },
  registryStrip: {
    flexDirection: 'row',
    gap: Space.md,
    padding: Space.md,
    marginTop: Space.xs,
    borderRadius: Layout.radiusCard,
    backgroundColor: Palette.surfaceLow,
  },
  registryText: { flex: 1, gap: 2 },
  registryFoot: { color: Palette.onSurfaceVariant },
  metricGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Space.md },
  metricCard: { width: '48.5%', minHeight: 124, justifyContent: 'space-between', gap: Space.sm },
  metricError: { backgroundColor: Palette.errorSurface },
  metricTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: Space.sm },
  metricIcon: { width: 30, height: 30, borderRadius: 8, backgroundColor: Palette.secondaryContainerSoft, alignItems: 'center', justifyContent: 'center' },
  metricIconError: { backgroundColor: Palette.errorContainer },
  metricValue: { marginTop: Space.xs },
  metricFoot: { color: Palette.onSurfaceVariant },
  errorText: { color: Palette.error },
  muted: { color: Palette.onSurfaceVariant },
  strong: { color: Palette.primaryDeep },
  section: { gap: Space.md },
  alertList: { gap: Space.md },
  calmCard: { flexDirection: 'row', alignItems: 'center', gap: Space.md },
  alertHead: { flexDirection: 'row', alignItems: 'flex-start', gap: Space.md },
  alertIconBox: { width: 34, height: 34, borderRadius: 9, backgroundColor: Palette.errorSurface, alignItems: 'center', justifyContent: 'center' },
  requestIconBox: { backgroundColor: Palette.secondaryContainerSoft },
  alertTitleBox: { flex: 1, minWidth: 0, gap: 2 },
  dwell: { color: Palette.error },
  alertBody: { marginTop: Space.md, padding: Space.md, borderRadius: Layout.radiusCard, backgroundColor: Palette.surfaceLow, lineHeight: 20 },
  alertFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Space.sm, marginTop: Space.sm },
  dossierRow: { flexDirection: 'row', alignItems: 'center', gap: Space.xs, flexShrink: 1 },
  facultyRow: { flexDirection: 'row', alignItems: 'center', gap: Space.md, paddingHorizontal: Space.lg, paddingVertical: Space.md, borderBottomWidth: 1, borderBottomColor: Palette.divider },
  facultyRowLast: { borderBottomWidth: 0 },
  facultyIcon: { width: 34, height: 34, borderRadius: 9, backgroundColor: Palette.secondaryContainerSoft, alignItems: 'center', justifyContent: 'center' },
  facultyText: { flex: 1, minWidth: 0, gap: 2 },
  facultyCount: { alignItems: 'flex-end', gap: 2 },
  facultyNote: { flexDirection: 'row', alignItems: 'center', gap: Space.xs },
  adminList: { gap: Space.md },
});
