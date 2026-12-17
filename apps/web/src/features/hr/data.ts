export const HR_WAITING = 7;
export const HR_UNREAD_NOTICES = 3;
export const HR_TOTAL_PEOPLE = 128;
export const HR_DEPARTMENT_COUNT = 7;

export type StatTone = 'neutral' | 'green' | 'amber' | 'red';

export type HrStat = {
  label: string;
  value: number;
  note: string;
  tone: StatTone;
};

export const HR_STATS: HrStat[] = [
  { label: 'Employees', value: 128, note: '+4 this month', tone: 'neutral' },
  { label: 'Working today', value: 107, note: '86 office · 21 remote', tone: 'green' },
  { label: 'On leave today', value: 11, note: '9% of the company', tone: 'amber' },
  { label: 'Waiting for HR', value: 7, note: '2 above ₦50,000', tone: 'red' },
];

export type ApprovalKind = 'leave' | 'expense' | 'equipment' | 'clock';

export type HrApproval = {
  id: string;
  name: string;
  kind: ApprovalKind;
  title: string;
  detail: string;
  meta: string;
  policy: string;
  policyTone: 'green' | 'amber';
  avatarTint: string;
};

export const HR_APPROVALS: HrApproval[] = [
  {
    id: 'samuel-leave',
    name: 'Samuel Eze',
    kind: 'leave',
    title: 'Annual leave',
    detail: '23 to 27 Nov · 5 days',
    meta: 'Manager approved today, 09:10',
    policy: 'Within balance (14 days)',
    policyTone: 'green',
    avatarTint: 'bg-[#fdecec] text-[#b42318]',
  },
  {
    id: 'halima-expense',
    name: 'Halima Bello',
    kind: 'expense',
    title: 'Expense claim',
    detail: '₦18,500 · Printing materials',
    meta: 'Manager approved yesterday',
    policy: 'Under the ₦50,000 limit',
    policyTone: 'green',
    avatarTint: 'bg-[#e9e7fb] text-[#5b4bb7]',
  },
  {
    id: 'rita-equipment',
    name: 'Rita Obi',
    kind: 'equipment',
    title: 'Equipment',
    detail: 'Drawing tablet · ₦95,000 estimated',
    meta: 'Manager approved Fri 6 Nov',
    policy: 'Above ₦50,000 · CEO also signs',
    policyTone: 'amber',
    avatarTint: 'bg-[#fdf0df] text-[#9a6412]',
  },
  {
    id: 'tolu-clock',
    name: 'Tolu Adeniyi',
    kind: 'clock',
    title: 'Clock-in fix',
    detail: 'Fri 6 Nov · Forgot to clock in · 08:45',
    meta: 'Manager approved Fri 6 Nov',
    policy: 'Matches clock records',
    policyTone: 'green',
    avatarTint: 'bg-[#e6f4ea] text-[#166534]',
  },
  {
    id: 'kunle-leave',
    name: 'Kunle Ajayi',
    kind: 'leave',
    title: 'Annual leave',
    detail: '1 to 5 Dec · 5 days',
    meta: 'Manager approved today, 07:55',
    policy: 'Within balance (9 days)',
    policyTone: 'green',
    avatarTint: 'bg-[#dbeafe] text-[#1e40af]',
  },
  {
    id: 'ada-equipment',
    name: 'Ada Okafor',
    kind: 'equipment',
    title: 'Equipment',
    detail: 'Monitor stand · ₦42,000',
    meta: 'Manager approved yesterday',
    policy: 'Under the ₦50,000 limit',
    policyTone: 'green',
    avatarTint: 'bg-[#fde8d7] text-[#9a3412]',
  },
  {
    id: 'rita-expense',
    name: 'Rita Obi',
    kind: 'expense',
    title: 'Expense claim',
    detail: 'Client travel · ₦62,000',
    meta: 'Manager approved Mon 3 Nov',
    policy: 'Above ₦50,000 · CEO also signs',
    policyTone: 'amber',
    avatarTint: 'bg-[#fdf0df] text-[#9a6412]',
  },
];

export type Onboarding = {
  name: string;
  role: string;
  starts: string;
  steps: number;
  total: number;
  avatarTint: string;
};

export const HR_ONBOARDING: Onboarding[] = [
  {
    name: 'Chiamaka Eze',
    role: 'Sales Executive',
    starts: 'starts Mon 16 Nov',
    steps: 3,
    total: 6,
    avatarTint: 'bg-[#e9e7fb] text-[#5b4bb7]',
  },
  {
    name: 'Dayo Alade',
    role: 'Software Engineer',
    starts: 'starts Mon 23 Nov',
    steps: 1,
    total: 6,
    avatarTint: 'bg-[#fdf0df] text-[#9a6412]',
  },
];

export type AttentionItem = {
  title: string;
  detail: string;
  tone: 'red' | 'amber';
};

export const HR_ATTENTION: AttentionItem[] = [
  {
    title: '3 contracts end within 30 days',
    detail: 'David Mensah, and 2 others',
    tone: 'red',
  },
  {
    title: '16 people haven’t read the latest notice',
    detail: 'Office closed on Friday, 13 November',
    tone: 'amber',
  },
  {
    title: '2 requests above the ₦50,000 limit',
    detail: 'These also need CEO approval',
    tone: 'amber',
  },
];

export const HR_HEADCOUNT = [
  { name: 'Operations', count: 38 },
  { name: 'Engineering', count: 32 },
  { name: 'Sales', count: 22 },
  { name: 'Finance', count: 12 },
  { name: 'Marketing', count: 10 },
  { name: 'Design', count: 8 },
  { name: 'People', count: 6 },
] as const;

export type HrNotice = {
  id: string;
  title: string;
  body: string;
  posted: string;
  audience: string;
  window?: string;
  status: 'live' | 'ended';
  read: number;
  total: number;
  unread: number;
};

export const HR_NOTICES: HrNotice[] = [
  {
    id: 'office-closure',
    title: 'Office closed on Friday, 13 November',
    body: 'The workspace will be closed for maintenance. Please work remotely that day.',
    posted: 'Posted 6 Nov',
    audience: 'Everyone · in the app',
    status: 'live',
    read: 112,
    total: 128,
    unread: 16,
  },
  {
    id: 'remote-guidelines',
    title: 'New remote work guidelines',
    body: 'Updated guidance on remote days, meeting attendance and equipment.',
    posted: 'Posted 4 Nov',
    audience: 'Everyone · in the app',
    window: 'until 30 Nov',
    status: 'live',
    read: 96,
    total: 128,
    unread: 32,
  },
  {
    id: 'payroll-dates',
    title: 'Year-end payroll dates',
    body: 'Finance has published the final payroll dates for December.',
    posted: 'Posted 1 Nov',
    audience: 'Finance · in the app only',
    window: 'ended 1 Nov',
    status: 'ended',
    read: 12,
    total: 12,
    unread: 0,
  },
];

export type PeopleStatus = 'active' | 'new_hire' | 'offboarding' | 'contract_ends';

export type HrPerson = {
  name: string;
  role: string;
  department: string;
  manager: string;
  status: PeopleStatus;
  date: string;
  avatarTint: string;
};

export function hrPersonSlug(name: string) {
 return name
  .toLowerCase()
  .normalize('NFKD')
  .replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');
}

export const HR_PEOPLE: HrPerson[] = [
  {
    name: 'Ada Okafor',
    role: 'Product Designer',
    department: 'Design',
    manager: 'Emeka Nwosu',
    status: 'active',
    date: '12 Mar 2023',
    avatarTint: 'bg-[#dff0e9] text-[#166f5c]',
  },
  {
    name: 'Emeka Nwosu',
    role: 'Line Manager',
    department: 'Design',
    manager: 'Ngozi Adeyemi',
    status: 'active',
    date: '3 Jan 2021',
    avatarTint: 'bg-[#e5e8f9] text-[#3f51a0]',
  },
  {
    name: 'Tunde Bello',
    role: 'Software Engineer',
    department: 'Engineering',
    manager: 'Funke Adebayo',
    status: 'active',
    date: '5 Jun 2022',
    avatarTint: 'bg-[#fbead2] text-[#9a6116]',
  },
  {
    name: 'Chioma Obi',
    role: 'Marketing Lead',
    department: 'Marketing',
    manager: 'Ngozi Adeyemi',
    status: 'active',
    date: '14 Feb 2020',
    avatarTint: 'bg-[#f9e1e7] text-[#a83250]',
  },
  {
    name: 'Chiamaka Eze',
    role: 'Sales Executive',
    department: 'Sales',
    manager: 'Obimna Okiye',
    status: 'new_hire',
    date: 'Starts 16 Nov',
    avatarTint: 'bg-[#e5e8f9] text-[#3f51a0]',
  },
  {
    name: 'Dayo Alade',
    role: 'Software Engineer',
    department: 'Engineering',
    manager: 'Funke Adebayo',
    status: 'new_hire',
    date: 'Starts 23 Nov',
    avatarTint: 'bg-[#dff0e9] text-[#166f5c]',
  },
  {
    name: 'Kunle Ajayi',
    role: 'Illustrator',
    department: 'Design',
    manager: 'Emeka Nwosu',
    status: 'offboarding',
    date: 'Last day 4 Dec',
    avatarTint: 'bg-[#e5e8f9] text-[#3f51a0]',
  },
  {
    name: 'Hauwa Garba',
    role: 'Operations Coordinator',
    department: 'Operations',
    manager: 'Ibrahim Musa',
    status: 'active',
    date: '9 Aug 2023',
    avatarTint: 'bg-[#fbead2] text-[#9a6116]',
  },
  {
    name: 'David Mensah',
    role: 'Finance Analyst',
    department: 'Finance',
    manager: 'Ngozi Adeyemi',
    status: 'contract_ends',
    date: 'Ends 30 Nov',
    avatarTint: 'bg-[#f9e1e7] text-[#a83250]',
  },
  {
    name: 'Amina Yusuf',
    role: 'QA Engineer',
    department: 'Engineering',
    manager: 'Funke Adebayo',
    status: 'active',
    date: '21 Sep 2022',
    avatarTint: 'bg-[#e5e8f9] text-[#3f51a0]',
  },
];

export const HR_PEOPLE_FILTERS = [
  { value: 'all', label: 'All 128' },
  { value: 'active', label: 'Active 118' },
  { value: 'new_hire', label: 'New hires 4' },
  { value: 'offboarding', label: 'Offboarding 2' },
  { value: 'contract_ends', label: 'Contract ending 3' },
] as const;

export type PeopleFilter = (typeof HR_PEOPLE_FILTERS)[number]['value'];
