import { RoleTabsLayout } from '@/components/edufileflow/role-tabs-layout';
import { AppHeader } from '@/components/edufileflow/app-header';

export default function AdminTabsLayout() {
  return (
    <RoleTabsLayout
      header={<AppHeader />}
      tabs={[
        { name: 'hub', href: '/admin', icon: 'dashboard', label: 'Hub' },
        { name: 'tracking', href: '/admin/tracking', icon: 'fact-check', label: 'Tracking' },
        { name: 'requests', href: '/admin/requests', icon: 'description', label: 'Requests' },
        { name: 'audits', href: '/admin/audits', icon: 'assessment', label: 'Audits' },
      ]}
    />
  );
}
