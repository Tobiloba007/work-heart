export type ReportState = 'late' | 'due_today' | 'due_later';
export type Cadence = 'Daily' | 'Weekly' | 'Monthly';

export type MissingReport = {
  name: string;
  cadence: Cadence;
  state: ReportState;
  due: string;
};

export type TaskPerson = {
  name: string;
  role: string;
  team: string;
  tag?: 'you' | 'assigner';
};

export type RecentReport = {
  title: string;
  by: string;
  when: string;
  tone: 'green' | 'blue';
};

/** Seeded task behind /tasks/[id]; M3 replaces this with the tasks API. */
export const TASK_DETAIL = {
  title: 'Submit weekly report',
  description:
    "Compile this week's progress from every team member into one summary and send it to the Line Manager before the end of the day.",
  period: 'This week',
  submitted: 14,
  total: 20,
  assignedBy: 'Emeka Nwosu',
  missing: [
    { name: 'Halima Bello', cadence: 'Daily', state: 'late', due: '1 day late' },
    { name: 'Rita Obi', cadence: 'Daily', state: 'due_today', due: 'due 17:00' },
    { name: 'Tolu Adeniyi', cadence: 'Weekly', state: 'due_later', due: 'due Friday' },
  ] satisfies MissingReport[],
  people: [
    { name: 'Ada Okafor', role: 'Product Designer', team: 'Design', tag: 'you' },
    { name: 'Emeka Nwosu', role: 'Line Manager', team: 'Design', tag: 'assigner' },
    { name: 'Amina Yusuf', role: 'QA Engineer', team: 'Engineering' },
    { name: 'Bayo Ogunleye', role: 'Customer Support Lead', team: 'Support' },
    { name: 'Chinedu Ibe', role: 'Business Analyst', team: 'Strategy' },
    { name: 'Chioma Obi', role: 'Marketing Lead', team: 'Marketing' },
    { name: 'David Mensah', role: 'Finance Analyst', team: 'Finance' },
  ] satisfies TaskPerson[],
  recent: [
    { title: 'Daily report', by: 'Ada Okafor', when: 'Today', tone: 'green' },
    { title: 'Daily report', by: 'Tunde Bello', when: 'Fri 6 Nov', tone: 'green' },
    { title: 'Weekly report', by: 'Chioma Obi', when: 'Fri 6 Nov', tone: 'blue' },
  ] satisfies RecentReport[],
};

export const MISSING_STYLE: Record<ReportState, string> = {
  late: 'bg-[#fde8e8] text-[#b42318]',
  due_today: 'bg-[#fdf1e0] text-[#a15c00]',
  due_later: 'bg-[#eeeeec] text-[#5b6663]',
};

/** Everyone assigned to the seeded task, for the "People on this task" screen. */
export const TASK_PEOPLE: Array<TaskPerson & { you?: boolean; assignedBy?: boolean }> = [
  { name: 'Ada Okafor', role: 'Product Designer', team: 'Design', you: true },
  { name: 'Emeka Nwosu', role: 'Line Manager', team: 'Design', assignedBy: true },
  { name: 'Amina Yusuf', role: 'QA Engineer', team: 'Engineering' },
  { name: 'Bayo Ogunleye', role: 'Customer Support Lead', team: 'Support' },
  { name: 'Chinedu Ibe', role: 'Business Analyst', team: 'Strategy' },
  { name: 'Chioma Obi', role: 'Marketing Lead', team: 'Marketing' },
  { name: 'David Mensah', role: 'Finance Analyst', team: 'Finance' },
];

export const RECENT_REPORTS: Array<{
  id: string;
  title: string;
  by: string;
  when: string;
  tone: 'brand' | 'blue';
}> = [
  { id: 'r1', title: 'Daily report', by: 'Ada Okafor', when: 'Today', tone: 'brand' },
  { id: 'r2', title: 'Daily report', by: 'Tunde Bello', when: 'Fri 6 Nov', tone: 'brand' },
  { id: 'r3', title: 'Weekly report', by: 'Chioma Obi', when: 'Fri 6 Nov', tone: 'blue' },
];
