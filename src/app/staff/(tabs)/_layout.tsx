import { router } from 'expo-router';

import { RoleHeader } from '@/components/edufileflow/role-header';
import { RoleTabsLayout } from '@/components/edufileflow/role-tabs-layout';

export default function StaffTabsLayout() {
  return (
    <RoleTabsLayout
      header={
        <RoleHeader
          role="Lecturers & staff"
          initials="LK"
          actionIcon="add"
          actionLabel="Store a new file"
          onAction={() => router.push('/staff/store')}
        />
      }
      tabs={[
        { name: 'files', href: '/staff', icon: 'description', label: 'Files' },
        { name: 'store', href: '/staff/store', icon: 'add', label: 'Store' },
        { name: 'passed', href: '/staff/passed', icon: 'check-circle', label: 'Passed' },
      ]}
    />
  );
}
