import type { ComponentType } from 'react';
import {
  AssistantIcon,
  CalendarIcon,
  HomeIcon,
  MegaphoneIcon,
  ProfileIcon,
  RequestsIcon,
  TeamIcon,
} from '@/components/ui/icons';
import type { NavItem, Role } from '@/lib/api-types';

export type NavEntry = {
  href: string;
  label: string;
  Icon: ComponentType<{ className?: string }>;
  dot?: boolean;
  badge?: number;
  /** Sidebar-only entries are left out of the mobile tab bar. */
  desktopOnly?: boolean;
};

const ICONS: Record<string, ComponentType<{ className?: string }>> = {
  home: HomeIcon,
  calendar: CalendarIcon,
  requests: RequestsIcon,
  assistant: AssistantIcon,
  profile: ProfileIcon,
  team: TeamIcon,
  people: TeamIcon,
  notices: MegaphoneIcon,
  payroll: CalendarIcon,
  payouts: RequestsIcon,
  remittances: CalendarIcon,
  settings: CalendarIcon,
};

/** The API's nav keys use `/` for home; the app routes it at `/overview`. */
function hrefFor(item: NavItem): string {
  return item.href === '/' ? '/overview' : item.href;
}

/**
 * Builds the sidebar/tab-bar entries from the nav the API returns for the
 * signed-in person's roles. The server owns the per-role list (PRD §5.2).
 */
export function navFor(items: NavItem[] | undefined, roles: Role[] = []): NavEntry[] {
  if (!items || items.length === 0) return [];

  const isLineManager = roles.includes('line_manager');

  return items.map((item) => ({
    href: hrefFor(item),
    label: item.label,
    Icon: ICONS[item.key] ?? HomeIcon,
    dot: item.key === 'requests',
    desktopOnly: !item.mobile,
    badge: item.key === 'requests' && isLineManager ? undefined : undefined,
  }));
}
