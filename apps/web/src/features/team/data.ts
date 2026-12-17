export type TeamStatus = 'office' | 'remote' | 'leave';
export type ReportStatus = 'on_time' | 'due_today' | 'late' | 'on_leave';

export type TeamMember = {
  name: string;
  role: string;
  status: TeamStatus;
  tasks: number;
  report: ReportStatus;
  leaveLeft: string;
  /** Shown in the Today column instead of the plain status when someone is away. */
  awayNote?: string;
};

/** The line manager's direct reports. Home's "Team today" card reads this too. */
export const TEAM: { name: string; members: TeamMember[]; note: string } = {
  name: 'Design team',
  members: [
    {
      name: 'Ada Okafor',
      role: 'Product Designer',
      status: 'office',
      tasks: 3,
      report: 'on_time',
      leaveLeft: '12 days',
    },
    {
      name: 'Ifeoma Nnamdi',
      role: 'Graphic Designer',
      status: 'office',
      tasks: 2,
      report: 'on_time',
      leaveLeft: '15 days',
    },
    {
      name: 'Tolu Adeniyi',
      role: 'UX Researcher',
      status: 'office',
      tasks: 4,
      report: 'on_time',
      leaveLeft: '9 days',
    },
    {
      name: 'Femi Adeyemi',
      role: 'Motion Designer',
      status: 'office',
      tasks: 1,
      report: 'on_time',
      leaveLeft: '18 days',
    },
    {
      name: 'Rita Obi',
      role: 'UI Designer',
      status: 'office',
      tasks: 3,
      report: 'due_today',
      leaveLeft: '20 days',
    },
    {
      name: 'Samuel Eze',
      role: 'Brand Designer',
      status: 'remote',
      tasks: 2,
      report: 'on_time',
      leaveLeft: '14 days',
    },
    {
      name: 'Halima Bello',
      role: 'Design Intern',
      status: 'remote',
      tasks: 2,
      report: 'late',
      leaveLeft: '5 days',
    },
    {
      name: 'Kunle Ajayi',
      role: 'Illustrator',
      status: 'leave',
      tasks: 0,
      report: 'on_leave',
      leaveLeft: '7 days',
      awayNote: 'On leave until Wed 11 Nov',
    },
  ],
  note: 'Kunle Ajayi is on leave until Wed 11 Nov.',
};

/**
 * The "Everyone" tab of the task composer: people outside the manager's team.
 * Names, roles and teams only, per the design (no workload or availability).
 */
export const COMPANY_PEOPLE: { name: string; role: string; team: string }[] = [
  { name: 'Tunde Bello', role: 'Software Engineer', team: 'Engineering' },
  { name: 'Chioma Obi', role: 'Marketing Lead', team: 'Marketing' },
  { name: 'Ngozi Adeyemi', role: 'HR Manager', team: 'People' },
  { name: 'David Mensah', role: 'Finance Analyst', team: 'Finance' },
  { name: 'Amina Yusuf', role: 'QA Engineer', team: 'Engineering' },
  { name: 'Funke Adebayo', role: 'Product Manager', team: 'Product' },
];

export const TEAM_STATUS_LABEL: Record<TeamStatus, string> = {
  office: 'In the office',
  remote: 'Remote',
  leave: 'On leave',
};

export const REPORT_LABEL: Record<ReportStatus, string> = {
  on_time: 'On time',
  due_today: 'Due today',
  late: '1 day late',
  on_leave: 'On leave',
};

export const STATUS_DOT: Record<TeamStatus, string> = {
  office: 'bg-[#12b76a]',
  remote: 'bg-[#2e90fa]',
  leave: 'bg-[#f79009]',
};

export type LeaveState = 'approved' | 'pending';

export type LeavePeriod = {
  name: string;
  /** Inclusive ISO dates (YYYY-MM-DD). */
  from: string;
  to: string;
  detail: string;
  state: LeaveState;
};

/**
 * Seeded "today" is Mon 9 Nov 2026. Leave runs on real dates so the calendar
 * can move between months; M3 replaces this with the leave API.
 */
export const LEAVE = {
  today: '2026-11-09',
  periods: [
    {
      name: 'Kunle Ajayi',
      from: '2026-11-09',
      to: '2026-11-11',
      detail: 'On leave · today to Wed 11 Nov',
      state: 'approved',
    },
    {
      name: 'Ada Okafor',
      from: '2026-11-16',
      to: '2026-11-20',
      detail: 'On leave · 16 to 20 Nov',
      state: 'approved',
    },
    {
      name: 'Samuel Eze',
      from: '2026-11-23',
      to: '2026-11-27',
      detail: 'Requested · 23 to 27 Nov',
      state: 'pending',
    },
  ] satisfies LeavePeriod[],
};
