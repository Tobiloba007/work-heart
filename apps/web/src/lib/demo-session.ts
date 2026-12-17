/**
 * Temporary identity for the frontend build-out.
 *
 * There is no API and no session yet. Signing in sets this cookie, middleware
 * gates the dashboard on its presence, and the screens resolve the signed-in
 * person from the cookie's demo user id. M1 deletes this file and replaces the
 * cookie with the real httpOnly refresh-token pair (PRD §3.2) — nothing else
 * should need to change.
 */

export const DEMO_SESSION_COOKIE = 'wh_demo_session';

export type DemoAccessRole = 'employee' | 'line_manager' | 'finance_officer' | 'hr';

/**
 * One demo identity per access level. Signing in with an address below selects
 * that person's screens and keeps the shell in sync. Level 3 finance is the
 * Finance & Payroll Officer; line managers are also employees, and HR handles
 * the second approval step.
 */
export const DEMO_USERS = {
  ada: {
    id: 'ada',
    name: 'Ada Okafor',
    firstName: 'Ada',
    email: 'user1@example.com',
    role: 'Product Designer',
    team: 'Design team',
    manager: 'Emeka Nwosu',
    employeeId: 'BL-0142',
    joined: '12 Mar 2023',
    accessRole: 'employee',
  },
  emeka: {
    id: 'emeka',
    name: 'Emeka Nwosu',
    firstName: 'Emeka',
    email: 'user2@example.com',
    role: 'Line Manager',
    team: 'Design team',
    manager: 'Ifeoma Adeyemi',
    employeeId: 'BL-0098',
    joined: '4 Aug 2021',
    accessRole: 'line_manager',
  },
  funmi: {
    id: 'funmi',
    name: 'Funmi Adebisi',
    firstName: 'Funmi',
    email: 'user3@example.com',
    role: 'Finance & Payroll Officer',
    team: 'Finance team',
    manager: 'Tunde Bakare',
    employeeId: 'BL-0035',
    joined: '18 Oct 2020',
    accessRole: 'finance_officer',
  },
  ifeoma: {
    id: 'ifeoma',
    name: 'Ngozi Adeyemi',
    firstName: 'Ngozi',
    email: 'user4@example.com',
    role: 'HR Manager',
    team: 'People team',
    manager: 'Tunde Bakare',
    employeeId: 'BL-0031',
    joined: '9 Jun 2019',
    accessRole: 'hr',
  },
} as const satisfies Record<string, {
  id: string;
  name: string;
  firstName: string;
  email: string;
  role: string;
  team: string;
  manager: string;
  employeeId: string;
  joined: string;
  accessRole: DemoAccessRole;
}>;

export type DemoUser = (typeof DEMO_USERS)[keyof typeof DEMO_USERS];
export type DemoUserId = keyof typeof DEMO_USERS;

// Prefilled on the login form while the level 3 finance build is active.
export const DEFAULT_DEMO_USER: DemoUser = DEMO_USERS.funmi;

export const DEMO_SIGN_IN_HINT = Object.values(DEMO_USERS)
  .map((user) => `${user.email} (${user.accessRole.replace('_', ' ')})`)
  .join(' or ');

export function findDemoUser(email: string): DemoUser | undefined {
  const needle = email.trim().toLowerCase();
  return Object.values(DEMO_USERS).find((user) => user.email === needle);
}

export function findDemoUserById(id: string | undefined): DemoUser | undefined {
  if (!id) return undefined;
  return Object.values(DEMO_USERS).find((user) => user.id === id);
}

export function demoSessionCookie(userId: string, maxAgeSeconds: number) {
  return `${DEMO_SESSION_COOKIE}=${userId}; path=/; max-age=${maxAgeSeconds}; samesite=lax`;
}

export function clearDemoSessionCookie() {
  return `${DEMO_SESSION_COOKIE}=; path=/; max-age=0; samesite=lax`;
}
