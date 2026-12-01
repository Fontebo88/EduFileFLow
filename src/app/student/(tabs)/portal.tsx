import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { ActionButton, Card, Icon, Screen, SectionHeader } from '@/components/edufileflow/ui';
import { STUDENT_PORTAL_ROUTE } from '@/constants/config';
import { Palette, Space, Type } from '@/constants/design';

export default function StudentPortalScreen() {
  return (
    <Screen contentStyle={{ gap: Space.xl }}>
      <View style={styles.heading}>
        <Text style={Type.headlineLG}>Student portal</Text>
        <Text style={[Type.bodySM, styles.subtitle]}>
          The simulated university student portal lives inside EduFileFlow. Submit a request there
          to see it enter the registry queue, then track it from My requests.
        </Text>
      </View>

      <Card style={styles.portalCard}>
        <View style={styles.portalIcon}>
          <Icon name="public" size={26} color={Palette.primary} />
        </View>
        <View style={styles.portalText}>
          <Text style={Type.headlineSM}>CATUC student portal simulation</Text>
          <Text style={[Type.bodyXS, styles.muted]}>
            A local demo of the portal sign-in and document request flow. No university account is
            contacted.
          </Text>
        </View>
        <ActionButton
          label="Open simulation"
          icon="arrow-forward"
          variant="primary"
          onPress={() => router.push(STUDENT_PORTAL_ROUTE)}
        />
      </Card>

      <View style={styles.section}>
        <SectionHeader
          title="What happens next"
          subtitle="The registry reviews every request before preparing the file."
        />
        <Card style={styles.stepsCard}>
          <View style={styles.step}>
            <View style={styles.stepIcon}><Icon name="description" size={18} color={Palette.primary} /></View>
            <View style={styles.stepText}>
              <Text style={[Type.labelMD, styles.strong]}>1. Send a request</Text>
              <Text style={[Type.bodySM, styles.muted]}>Use this app or the portal simulation to ask for a document.</Text>
            </View>
          </View>
          <View style={styles.step}>
            <View style={styles.stepIcon}><Icon name="fact-check" size={18} color={Palette.primary} /></View>
            <View style={styles.stepText}>
              <Text style={[Type.labelMD, styles.strong]}>2. Registry review</Text>
              <Text style={[Type.bodySM, styles.muted]}>The administration verifies your matricule and fee status.</Text>
            </View>
          </View>
          <View style={styles.step}>
            <View style={styles.stepIcon}><Icon name="check-circle" size={18} color={Palette.primary} /></View>
            <View style={styles.stepText}>
              <Text style={[Type.labelMD, styles.strong]}>3. Collect at Counter 2</Text>
              <Text style={[Type.bodySM, styles.muted]}>Bring your original student ID when the request is ready.</Text>
            </View>
          </View>
        </Card>
      </View>

      <View style={styles.actions}>
        <ActionButton
          label="Make a request here"
          icon="add"
          onPress={() => router.push('/student')}
        />
        <ActionButton
          label="Track my requests"
          icon="fact-check"
          variant="primary"
          onPress={() => router.push('/student/requests')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { gap: Space.sm },
  subtitle: { color: Palette.onSurfaceVariant },
  portalCard: { gap: Space.md },
  portalIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: Palette.secondaryContainerSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  portalText: { gap: Space.xs },
  muted: { color: Palette.onSurfaceVariant },
  section: { gap: Space.md },
  stepsCard: { gap: Space.md },
  step: { flexDirection: 'row', alignItems: 'flex-start', gap: Space.md },
  stepIcon: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: Palette.secondaryContainerSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { flex: 1, minWidth: 0, gap: Space.xs },
  strong: { color: Palette.primaryDeep },
  actions: { gap: Space.md },
});
