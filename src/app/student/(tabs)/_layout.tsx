import { router } from 'expo-router';

import { RoleHeader } from '@/components/edufileflow/role-header';
import { RoleTabsLayout } from '@/components/edufileflow/role-tabs-layout';
import { STUDENT_PORTAL_ROUTE } from '@/constants/config';

export default function StudentTabsLayout() {
  return (
    <RoleTabsLayout
      header={
        <RoleHeader
          role="Students"
          initials="ST"
          actionIcon="public"
          actionLabel="Open simulation"
          onAction={() => router.push(STUDENT_PORTAL_ROUTE)}
        />
      }
      tabs={[
        { name: 'request', href: '/student', icon: 'description', label: 'Request' },
        { name: 'requests', href: '/student/requests', icon: 'fact-check', label: 'My requests' },
        { name: 'portal', href: '/student/portal', icon: 'public', label: 'Portal' },
      ]}
    />
  );
}
