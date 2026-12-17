/**
 * The authorisation core. Roles are bundles of permissions; application code
 * checks permissions, never role names. The matrix below is PRD §2.3.
 */

export const ROLES = [
  'employee',
  'line_manager',
  'finance_officer',
  'cfo',
  'hr_manager',
  'ceo',
  'super_admin',
] as const;

export type Role = (typeof ROLES)[number];

export const PERMISSIONS = [
  'self.read',
  'self.write',
  'attendance.clock',
  'request.create',
  'request.approve.step1',
  'request.approve.hr',
  'request.approve.exec',
  'finance.payout.view',
  'finance.payout.pay',
  'finance.payout.release',
  'team.read',
  'task.create',
  'task.manage',
  'people.read.all',
  'people.read.exec',
  'people.write',
  'people.offboard',
  'access.request',
  'access.grant',
  'notice.post',
  'notice.read.acks',
  'payroll.prepare',
  'payroll.review',
  'payroll.approve',
  'payroll.hr',
  'payroll.rules',
  'payroll.view.exec',
  'payroll.summary',
  'remittance.manage',
  'bankfile.export',
  'tenant.admin',
  'audit.read',
  'ai.salary',
] as const;

export type Permission = (typeof PERMISSIONS)[number];

const SELF: Permission[] = ['self.read', 'self.write', 'attendance.clock', 'request.create'];

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  employee: [...SELF],

  line_manager: [
    ...SELF,
    'request.approve.step1',
    'team.read',
    'task.create',
    'task.manage',
  ],

  finance_officer: [
    ...SELF,
    'finance.payout.view',
    'finance.payout.pay',
    'payroll.prepare',
    'remittance.manage',
    'bankfile.export',
  ],

  cfo: [
    ...SELF,
    'request.approve.step1',
    'finance.payout.view',
    'finance.payout.pay',
    'finance.payout.release',
    'team.read',
    'task.create',
    'task.manage',
    'people.read.exec',
    'payroll.review',
    'payroll.approve',
    'payroll.rules',
    'payroll.view.exec',
    'payroll.summary',
    'remittance.manage',
    'bankfile.export',
    'ai.salary',
  ],

  hr_manager: [
    ...SELF,
    'request.approve.hr',
    'team.read',
    'task.create',
    'task.manage',
    'people.read.all',
    'people.write',
    'people.offboard',
    'access.request',
    'notice.post',
    'notice.read.acks',
    'payroll.review',
    'payroll.hr',
  ],

  ceo: [
    ...SELF,
    'request.approve.exec',
    'team.read',
    'task.create',
    'task.manage',
    'people.read.all',
    'people.read.exec',
    'notice.read.acks',
    'payroll.view.exec',
    'payroll.summary',
    'audit.read',
    'ai.salary',
  ],

  super_admin: [
    ...SELF,
    'access.grant',
    'tenant.admin',
    'audit.read',
  ],
};

export const ROLE_LABELS: Record<Role, string> = {
  employee: 'Employee',
  line_manager: 'Line manager',
  finance_officer: 'Finance & Payroll Officer',
  cfo: 'Chief Financial Officer',
  hr_manager: 'HR Manager',
  ceo: 'Chief Executive Officer',
  super_admin: 'Super Admin',
};

export const ROLE_LEVEL: Record<Role, number> = {
  employee: 0,
  line_manager: 2,
  finance_officer: 3,
  cfo: 3,
  hr_manager: 4,
  ceo: 4,
  super_admin: 5,
};

/** Roles that can only be granted by a Super Admin with explicit confirmation. */
export const ELEVATED_ROLES: Role[] = [
  'hr_manager',
  'finance_officer',
  'cfo',
  'ceo',
  'super_admin',
];

export const MFA_REQUIRED_LEVEL = 2;

export function isRole(value: string): value is Role {
  return (ROLES as readonly string[]).includes(value);
}

export function permissionsFor(roles: Role[]): Set<Permission> {
  const permissions = new Set<Permission>();
  for (const role of roles) {
    for (const permission of ROLE_PERMISSIONS[role] ?? []) permissions.add(permission);
  }
  return permissions;
}

export function can(
  actor: { permissions: Set<Permission> | Permission[] },
  permission: Permission,
): boolean {
  return actor.permissions instanceof Set
    ? actor.permissions.has(permission)
    : actor.permissions.includes(permission);
}

export function canAny(
  actor: { permissions: Set<Permission> | Permission[] },
  permissions: Permission[],
): boolean {
  return permissions.some((permission) => can(actor, permission));
}

export function isElevated(role: Role): boolean {
  return ELEVATED_ROLES.includes(role);
}

export function requiresMfa(roles: Role[]): boolean {
  return roles.some((role) => ROLE_LEVEL[role] >= MFA_REQUIRED_LEVEL);
}

/** Salary visibility is deliberately narrower than payroll visibility. */
export function canSeeSalary(role: Role): boolean {
  return role === 'finance_officer' || role === 'cfo' || role === 'ceo';
}

export function canSeeExecutiveSalary(role: Role): boolean {
  return role === 'cfo' || role === 'ceo';
}

export interface NavItem {
  key: string;
  label: string;
  href: string;
  mobile: boolean;
  desktop: boolean;
}

const BASE_NAV: Record<string, NavItem> = {
  home: { key: 'home', label: 'Home', href: '/', mobile: true, desktop: true },
  calendar: { key: 'calendar', label: 'Calendar', href: '/calendar', mobile: true, desktop: true },
  requests: { key: 'requests', label: 'Requests', href: '/requests', mobile: true, desktop: true },
  assistant: { key: 'assistant', label: 'Assistant', href: '/assistant', mobile: true, desktop: true },
  profile: { key: 'profile', label: 'Profile', href: '/profile', mobile: true, desktop: true },
  team: { key: 'team', label: 'Team', href: '/team', mobile: true, desktop: true },
  people: { key: 'people', label: 'People', href: '/people', mobile: true, desktop: true },
  notices: { key: 'notices', label: 'Notices', href: '/notices', mobile: true, desktop: true },
  payroll: { key: 'payroll', label: 'Payroll', href: '/payroll', mobile: true, desktop: true },
  payouts: { key: 'payouts', label: 'Payouts', href: '/payouts', mobile: true, desktop: true },
  remittances: {
    key: 'remittances',
    label: 'Remittances',
    href: '/remittances',
    mobile: true,
    desktop: true,
  },
  settings: { key: 'settings', label: 'Settings', href: '/admin', mobile: false, desktop: true },
};

export function navFor(roles: Role[]): NavItem[] {
  const primary = roles[0] ?? 'employee';
  const keys: string[] =
    primary === 'line_manager'
      ? ['home', 'team', 'requests', 'assistant', 'profile']
      : primary === 'hr_manager'
        ? ['home', 'people', 'requests', 'notices', 'assistant', 'profile']
        : primary === 'finance_officer'
          ? ['payroll', 'payouts', 'remittances', 'assistant', 'profile']
          : primary === 'cfo'
            ? ['payroll', 'payouts', 'remittances', 'requests', 'assistant', 'profile']
            : primary === 'ceo'
              ? ['home', 'requests', 'assistant', 'profile']
              : primary === 'super_admin'
                ? ['home', 'settings', 'profile']
                : ['home', 'calendar', 'requests', 'assistant', 'profile'];

  return keys.map((key) => BASE_NAV[key]).filter(Boolean);
}
