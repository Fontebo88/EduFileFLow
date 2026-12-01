import { router } from 'expo-router';
import { useState } from 'react';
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
import { useDocuments } from '@/context/documents';

const documentTypes = [
  { label: 'Transcript', document: 'Official academic transcript' },
  { label: 'Attestation', document: 'Bachelor degree attestation' },
  { label: 'Certificate', document: 'Higher National Diploma certificate' },
  { label: 'Clearance', document: 'Clearance quitus and library exit form' },
  { label: 'Minutes', document: 'Final deliberation minutes' },
] as const;

const DEMO_STUDENT = 'Achebe Chinedu';
const DEMO_FACULTY = 'Faculty of Science & Technology';

function PortalField({
  label,
  value,
  onChangeText,
  placeholder,
  secure,
  autoCapitalize = 'none',
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  secure?: boolean;
  autoCapitalize?: 'none' | 'words' | 'sentences';
}) {
  return (
    <View style={styles.field}>
      <Text style={[Type.labelSM, styles.fieldLabel]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Palette.outline}
        secureTextEntry={secure}
        autoCapitalize={autoCapitalize}
        style={styles.input}
      />
    </View>
  );
}

export default function StudentPortalSimulationScreen() {
  const { addRequest } = useDocuments();
  const { showToast } = useToast();
  const [matricule, setMatricule] = useState('CAT-23F-0217');
  const [password, setPassword] = useState('demo1234');
  const [signedIn, setSignedIn] = useState(false);
  const [type, setType] = useState<string>(documentTypes[0].label);
  const [reason, setReason] = useState('');
  const [lastReference, setLastReference] = useState<string | null>(null);

  const selected = documentTypes.find((item) => item.label === type) ?? documentTypes[0];

  const goBack = () => router.replace('/student/portal');

  const signIn = () => {
    if (!matricule.trim() || !password.trim()) {
      showToast('Enter your matricule and password');
      return;
    }
    setSignedIn(true);
    showToast('Signed in to the simulated student portal');
  };

  const signOut = () => {
    setSignedIn(false);
    setLastReference(null);
    setReason('');
    showToast('Signed out of the student portal');
  };

  const submit = () => {
    const request = addRequest({
      document: selected.document,
      type: selected.label,
      student: DEMO_STUDENT,
      matricule: matricule.trim(),
      faculty: DEMO_FACULTY,
      reason: reason.trim() || 'Submitted through the student portal simulation.',
    });
    setLastReference(request.reference);
    setReason('');
    showToast(`${request.reference} submitted to the registry`);
  };

  const requestAnother = () => {
    setLastReference(null);
    setReason('');
    showToast('Ready for another request');
  };

  return (
    <Screen contentStyle={{ gap: Space.xl }}>
      <View style={styles.portalHeader}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to EduFileFlow"
          onPress={goBack}
          style={styles.backButton}>
          <Icon name="arrow-back" size={22} color={Palette.onPrimary} />
        </Pressable>
        <View style={styles.portalIdentity}>
          <Text style={styles.portalBrand}>CATUC Student Portal</Text>
          <Text style={styles.portalSubtitle}>Academic records & document requests</Text>
        </View>
        <View style={styles.simulationPill}>
          <Text style={styles.simulationText}>SIMULATION</Text>
        </View>
      </View>

      <Card style={styles.heroCard}>
        <View style={styles.heroIcon}>
          <Icon name="school" size={26} color={Palette.onPrimary} />
        </View>
        <View style={styles.heroText}>
          <Text style={[Type.headlineSM, styles.heroTitle]}>
            Catholic University of Cameroon, Bamenda
          </Text>
          <Text style={[Type.bodySM, styles.heroBody]}>
            Sign in with your student credentials to request an official document from the registry.
          </Text>
        </View>
      </Card>

      {!signedIn ? (
        <Card style={styles.card}>
          <SectionHeader
            title="Student sign in"
            subtitle="Demo credentials are prefilled so you can try the portal immediately."
          />
          <PortalField
            label="Matricule"
            value={matricule}
            onChangeText={setMatricule}
            placeholder="CAT-23F-0217"
          />
          <PortalField
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Student portal password"
            secure
          />
          <ActionButton label="Sign in to portal" icon="lock" variant="primary" onPress={signIn} />
          <Text style={[Type.bodyXS, styles.footnote]}>
            This is a local simulation. No university account is contacted.
          </Text>
        </Card>
      ) : (
        <>
          <Card style={styles.profileCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>AC</Text>
            </View>
            <View style={styles.profileText}>
              <Text style={Type.headlineXS}>{DEMO_STUDENT}</Text>
              <Text style={[Type.bodyXS, styles.muted]}>
                {matricule} · {DEMO_FACULTY}
              </Text>
            </View>
            <ActionButton compact label="Sign out" icon="logout" onPress={signOut} />
          </Card>

          {lastReference ? (
            <Card style={styles.successCard}>
              <Icon name="check-circle" size={22} color={Palette.emerald} />
              <View style={styles.successText}>
                <Text style={[Type.headlineXS, styles.successTitle]}>{lastReference} submitted</Text>
                <Text style={[Type.bodySM, styles.muted]}>
                  The administration can now see this portal request in its queue.
                </Text>
              </View>
              <ActionButton
                compact
                label="Track"
                icon="fact-check"
                variant="primary"
                onPress={() => router.push('/student/requests')}
              />
            </Card>
          ) : null}

          <Card style={styles.card}>
            <SectionHeader
              title="Request a document"
              subtitle="Choose the document and tell the registry why you need it."
            />

            <View style={styles.field}>
              <Text style={[Type.labelSM, styles.fieldLabel]}>Document</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.typeRow}>
                {documentTypes.map((item) => (
                  <Pill
                    key={item.label}
                    label={item.label}
                    tone={type === item.label ? 'primary' : 'neutral'}
                    uppercase={false}
                    onPress={() => setType(item.label)}
                  />
                ))}
              </ScrollView>
            </View>

            <PortalField
              label="Reason (optional)"
              value={reason}
              onChangeText={setReason}
              placeholder="Scholarship application deadline"
              autoCapitalize="sentences"
            />

            {lastReference ? (
              <ActionButton label="Request another document" icon="refresh" onPress={requestAnother} />
            ) : (
              <ActionButton label="Submit request" icon="send" variant="primary" onPress={submit} />
            )}
          </Card>

          <ActionButton
            label="Return to EduFileFlow"
            icon="arrow-forward"
            onPress={goBack}
          />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  portalHeader: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
    marginHorizontal: -Layout.gutter,
    paddingHorizontal: Layout.gutter,
    paddingVertical: Space.md,
    backgroundColor: Palette.primary,
  },
  backButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  portalIdentity: { flex: 1, minWidth: 0, gap: 2 },
  portalBrand: { color: Palette.onPrimary, fontSize: 17, fontWeight: '700' },
  portalSubtitle: { color: Palette.secondaryContainer, fontSize: 11 },
  simulationPill: {
    paddingHorizontal: Space.sm,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Palette.secondaryContainer,
  },
  simulationText: { color: Palette.secondaryContainer, fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Space.md,
    backgroundColor: Palette.primaryContainer,
  },
  heroIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroText: { flex: 1, minWidth: 0, gap: Space.xs },
  heroTitle: { color: Palette.onPrimary },
  heroBody: { color: Palette.secondaryContainer },
  card: { gap: Space.md },
  field: { gap: Space.xs },
  fieldLabel: { color: Palette.onSurfaceVariant },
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
  typeRow: { gap: Space.sm, paddingRight: Layout.gutter },
  footnote: { color: Palette.onSurfaceVariant, textAlign: 'center' },
  profileCard: { flexDirection: 'row', alignItems: 'center', gap: Space.md },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Palette.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: Palette.primary, fontSize: 13, fontWeight: '700' },
  profileText: { flex: 1, minWidth: 0, gap: Space.xs },
  muted: { color: Palette.onSurfaceVariant },
  successCard: { flexDirection: 'row', alignItems: 'center', gap: Space.md },
  successText: { flex: 1, minWidth: 0, gap: Space.xs },
  successTitle: { color: Palette.emerald },
});
