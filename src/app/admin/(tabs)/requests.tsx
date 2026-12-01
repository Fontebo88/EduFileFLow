import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { useToast } from '@/components/edufileflow/toast';
import {
  ActionButton,
  Avatar,
  Card,
  Icon,
  Pill,
  Screen,
  SectionHeader,
} from '@/components/edufileflow/ui';
import { useDocuments } from '@/context/documents';
import { documentStatus, DocumentRequest, RequestStatus, stages } from '@/data/documents';
import { Layout, Palette, Space, Type } from '@/constants/design';
import { documentMatches, initials, relativeTime, requestMatches } from '@/utils/documents';
import { exportDocumentsCsv } from '@/utils/exports';

const filters = ['All', 'In progress', 'Delayed', 'Ready', 'Collected'] as const;
type Filter = (typeof filters)[number];

const statusTone = {
  Collected: 'success',
  Ready: 'transit',
  Delayed: 'error',
  'In progress': 'gold',
} as const;

const requestTone: Record<RequestStatus, 'gold' | 'transit' | 'primary' | 'success'> = {
  Pending: 'gold',
  'In review': 'transit',
  Ready: 'primary',
  Released: 'success',
};

export default function RequestsScreen() {
  const {
    documents,
    requests,
    recordHandoff,
    markCollected,
    updateRequestStatus,
    convertRequestToDocument,
  } = useDocuments();
  const { showToast } = useToast();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('All');
  const [requestQuery, setRequestQuery] = useState('');
  const [showAllRequests, setShowAllRequests] = useState(false);

  const visible = useMemo(
    () =>
      documents.filter((document) => {
        const matchesFilter = filter === 'All' || documentStatus(document) === filter;
        return matchesFilter && documentMatches(document, query);
      }),
    [documents, filter, query],
  );

  const openRequests = requests.filter((request) => request.status !== 'Released');
  const visibleRequests = useMemo(() => {
    const pool = showAllRequests ? requests : openRequests.slice(0, 3);
    return pool.filter((request) => requestMatches(request, requestQuery));
  }, [requests, openRequests, showAllRequests, requestQuery]);

  const ready = documents.filter((document) => documentStatus(document) === 'Ready').length;

  const openTrail = (id: string) => {
    router.push({ pathname: '/admin/tracking', params: { document: id } });
  };

  const advance = (id: string, stage: number) => {
    if (stage >= stages.length - 1) {
      markCollected(id);
      showToast('File marked as collected at the registry counter');
      return;
    }
    const next = stages[stage + 1];
    recordHandoff(id, { place: `${next.title} · Big Mankon`, by: 'Registry desk' });
    showToast(`File advanced to ${next.short.toLowerCase()}`);
  };

  const startFile = (request: DocumentRequest) => {
    try {
      const created = convertRequestToDocument(request.id);
      showToast(`${request.reference} is now tracked as ${created.reference}`);
    } catch {
      showToast('A tracked file already exists for this request');
    }
  };

  const advanceRequest = (request: DocumentRequest) => {
    if (!request.adminDocumentId) {
      startFile(request);
      return;
    }
    if (request.status === 'Ready') {
      updateRequestStatus(request.id, 'Released');
      showToast(`${request.reference} released to ${request.student}`);
      return;
    }
    updateRequestStatus(request.id, 'Ready');
    showToast(`${request.reference} marked ready for collection`);
  };

  const exportRegister = async () => {
    try {
      const result = await exportDocumentsCsv(documents, 'register');
      showToast(result.shared ? `${result.filename} ready to share` : `${result.filename} saved to the app`);
    } catch {
      showToast('The daily register could not be prepared');
    }
  };

  return (
    <Screen contentStyle={{ gap: Space.xl }}>
      <View style={styles.heading}>
        <Text style={Type.headlineLG}>Requests</Text>
        <Text style={[Type.bodySM, styles.subtitle]}>
          Requests from the student portal and files moving through the registry.
        </Text>
      </View>

      <View style={styles.stats}>
        <Card style={styles.statCard}>
          <Text style={[Type.labelSM, styles.muted]}>Active files</Text>
          <Text style={Type.headlineLG}>{documents.length - documents.filter((d) => d.collected).length}</Text>
        </Card>
        <Card style={[styles.statCard, styles.statWarn]}>
          <Text style={[Type.labelSM, styles.warnText]}>Open requests</Text>
          <Text style={[Type.headlineLG, styles.warnText]}>{openRequests.length}</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={[Type.labelSM, styles.muted]}>Ready to collect</Text>
          <Text style={Type.headlineLG}>{ready}</Text>
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeader
          title="Incoming requests"
          subtitle={`${openRequests.length} waiting for the registry`}
          trailing={
            <Pill
              label={showAllRequests ? 'All requests' : 'Open only'}
              tone="neutral"
              small
              uppercase={false}
              onPress={() => setShowAllRequests((current) => !current)}
            />
          }
        />

        <View style={styles.requestSearch}>
          <Icon name="search" size={18} color={Palette.secondary} />
          <TextInput
            value={requestQuery}
            onChangeText={setRequestQuery}
            placeholder="Search requests by student or reference"
            placeholderTextColor={Palette.outline}
            style={styles.requestSearchInput}
          />
        </View>

        <View style={styles.list}>
          {visibleRequests.map((request) => (
            <Card key={request.id} style={styles.requestCard}>
              <View style={styles.cardTop}>
                <Text style={Type.codeSmall}>{request.reference}</Text>
                <Pill label={request.status} tone={requestTone[request.status]} small uppercase={false} />
              </View>
              <Text style={[Type.headlineXS, styles.title]}>{request.document}</Text>

              <View style={styles.studentRow}>
                <Avatar initials={initials(request.student || 'Student')} />
                <View style={styles.studentText}>
                  <Text style={[Type.labelMD, styles.strong]}>{request.student || 'Student not recorded'}</Text>
                  <Text style={[Type.bodyXS, styles.muted]} numberOfLines={1}>
                    {request.faculty || 'Faculty not recorded'} · {request.matricule}
                  </Text>
                </View>
              </View>

              <View style={styles.requestMeta}>
                <View style={styles.metaLine}>
                  <Icon name="public" size={15} color={Palette.secondary} />
                  <Text style={[Type.bodySM, styles.muted]}>{request.source}</Text>
                </View>
                <View style={styles.metaLine}>
                  <Icon name="schedule" size={15} color={Palette.secondary} />
                  <Text style={[Type.bodySM, styles.muted]}>Sent {relativeTime(request.createdAt)}</Text>
                </View>
              </View>

              <Text style={[Type.bodySM, styles.reason]}>{request.reason}</Text>

              <View style={styles.cardFooter}>
                {request.adminDocumentId ? (
                  <ActionButton compact label="Open file" icon="fact-check" onPress={() => openTrail(request.adminDocumentId!)} />
                ) : (
                  <View style={styles.placeholder} />
                )}
                {request.status !== 'Released' ? (
                  <ActionButton
                    compact
                    variant="primary"
                    label={
                      request.adminDocumentId
                        ? request.status === 'Ready'
                          ? 'Release to student'
                          : 'Mark ready'
                        : 'Start file'
                    }
                    icon={request.adminDocumentId ? (request.status === 'Ready' ? 'check-circle' : 'arrow-forward') : 'add'}
                    onPress={() => advanceRequest(request)}
                  />
                ) : null}
              </View>
            </Card>
          ))}

          {visibleRequests.length === 0 ? (
            <Card style={styles.empty}>
              <Icon name="markunread" size={24} color={Palette.secondary} />
              <Text style={[Type.bodySM, styles.muted]}>No requests match this search.</Text>
            </Card>
          ) : null}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.controls}>
          <View style={styles.searchBox}>
            <Icon name="search" size={19} color={Palette.secondary} style={styles.searchIcon} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search reference, student or matricule"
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
                label={item}
                tone={filter === item ? 'primary' : 'neutral'}
                uppercase={false}
                onPress={() => setFilter(item)}
              />
            ))}
          </ScrollView>
        </View>

        <SectionHeader
          title="Document movement"
          subtitle={`${visible.length} of ${documents.length} files shown`}
        />

        <View style={styles.list}>
          {visible.map((document) => {
            const status = documentStatus(document);
            const latest = document.events[0];
            const next = document.stage < stages.length - 1 ? stages[document.stage + 1] : null;

            return (
              <Card key={document.id} style={styles.requestCard}>
                <View style={styles.cardTop}>
                  <Text style={Type.codeSmall}>{document.reference}</Text>
                  <Pill label={status} tone={statusTone[status]} small uppercase={false} />
                </View>

                <Text style={[Type.headlineXS, styles.title]}>{document.title}</Text>
                {document.source && document.source !== 'Registry' ? (
                  <Text style={[Type.labelSM, styles.source]}>From {document.source}</Text>
                ) : null}

                <View style={styles.studentRow}>
                  <Avatar initials={initials(document.student || 'Student')} />
                  <View style={styles.studentText}>
                    <Text style={[Type.labelMD, styles.strong]}>{document.student || 'Student not recorded'}</Text>
                    <Text style={[Type.bodyXS, styles.muted]} numberOfLines={1}>
                      {document.faculty || 'Registry'} · Updated {relativeTime(document.updatedAt)}
                    </Text>
                  </View>
                </View>

                <View style={styles.routeBox}>
                  <View style={styles.routeRow}>
                    <Icon name="meeting-room" size={16} color={Palette.secondary} />
                    <View style={styles.routeText}>
                      <Text style={[Type.labelSM, styles.muted]}>Current desk</Text>
                      <Text style={[Type.bodySM, styles.strong]} numberOfLines={1}>
                        {latest?.place ?? 'Central Registry, Big Mankon'}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.routeRow}>
                    <Icon name="next-plan" size={16} color={Palette.secondary} />
                    <View style={styles.routeText}>
                      <Text style={[Type.labelSM, styles.muted]}>Next station</Text>
                      <Text style={[Type.bodySM, styles.strong]}>
                        {document.collected ? 'Collected at Registry Counter 2' : next?.title ?? 'Collection counter'}
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.cardFooter}>
                  <ActionButton compact label="Open trail" icon="fact-check" onPress={() => openTrail(document.id)} />
                  {!document.collected ? (
                    <ActionButton
                      compact
                      variant="primary"
                      label={document.stage >= stages.length - 1 ? 'Mark collected' : 'Advance file'}
                      icon={document.stage >= stages.length - 1 ? 'check-circle' : 'arrow-forward'}
                      onPress={() => advance(document.id, document.stage)}
                    />
                  ) : null}
                </View>
              </Card>
            );
          })}

          {visible.length === 0 ? (
            <Card style={styles.empty}>
              <Icon name="search-off" size={24} color={Palette.secondary} />
              <Text style={[Type.bodySM, styles.muted]}>No files match this search or filter.</Text>
            </Card>
          ) : null}
        </View>
      </View>

      <Card style={styles.exportCard}>
        <View style={styles.exportText}>
          <Text style={Type.headlineXS}>Daily register</Text>
          <Text style={[Type.bodySM, styles.muted]}>Prepare the registrar&apos;s daily movement slip.</Text>
        </View>
        <ActionButton compact icon="download" label="Export" onPress={exportRegister} />
      </Card>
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
  strong: { color: Palette.primaryDeep },
  section: { gap: Space.md },
  requestSearch: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.sm,
    paddingHorizontal: Space.md,
    borderRadius: Layout.radiusSm,
    backgroundColor: Palette.surfaceLowest,
    borderWidth: 1,
    borderColor: Palette.hairline,
  },
  requestSearchInput: {
    flex: 1,
    fontFamily: Type.bodySM.fontFamily,
    fontSize: 14,
    color: Palette.onSurface,
  },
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
  requestCard: { gap: Space.md },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Space.sm },
  title: { marginTop: -Space.xs, color: Palette.primaryDeep },
  source: { color: Palette.transit, marginTop: -Space.sm },
  studentRow: { flexDirection: 'row', alignItems: 'center', gap: Space.md },
  studentText: { flex: 1, minWidth: 0, gap: Space.xs },
  requestMeta: { gap: Space.sm, padding: Space.md, borderRadius: Layout.radiusCard, backgroundColor: Palette.surfaceLow },
  metaLine: { flexDirection: 'row', alignItems: 'center', gap: Space.sm },
  reason: { color: Palette.onSurfaceVariant, lineHeight: 20 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Space.sm },
  placeholder: { width: 1 },
  routeBox: { gap: Space.md, padding: Space.md, borderRadius: Layout.radiusCard, backgroundColor: Palette.surfaceLow },
  routeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Space.sm },
  routeText: { flex: 1, minWidth: 0, gap: Space.xs },
  empty: { alignItems: 'center', gap: Space.sm, paddingVertical: Space.xxl },
  exportCard: { flexDirection: 'row', alignItems: 'center', gap: Space.md },
  exportText: { flex: 1, minWidth: 0, gap: Space.xs },
});
