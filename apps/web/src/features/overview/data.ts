/**
 * Placeholder content for the Home screen. Every value here is replaced by a
 * React Query hook once the M3 endpoints exist — nothing below is business logic.
 */

export const NOTICES = [
  {
    id: 'retreat',
    label: 'Important notice from HR',
    title: 'Office closed on Friday, 13 November',
    body: 'Annual staff retreat. Clock-in is not required that day. Speak to HR with any questions.',
  },
  {
    id: 'payroll',
    label: 'Important notice from HR',
    title: 'Payroll cut-off moves to Wednesday, 18 November',
    body: 'Submit reimbursements and timesheets before 5 pm on Tuesday so November pay is processed on time.',
  },
];

export const CLOCK = {
  time: '08:42',
  date: 'Monday, 9 November',
  status: 'Not clocked in',
  streak: '5-day on-time streak',
  location: "You're at the office",
  locationDetail: 'Location verified · within 100 m',
};

export const TASKS = [
  {
    id: 'weekly-report',
    title: 'Submit weekly report',
    due: 'Due today',
    people: 4,
    avatars: ['Ada Okafor', 'Tunde Bello', 'Chidi Obi'],
  },
  {
    id: 'onboarding-checklist',
    title: 'Review onboarding checklist',
    due: 'Due today',
    people: 2,
    avatars: ['Ada Okafor', 'Ngozi Adeyemi'],
  },
  {
    id: 'project-plan',
    title: 'Update project plan',
    due: 'Due Thursday',
    people: 4,
    avatars: ['Ada Okafor', 'Tunde Bello', 'Chidi Obi'],
  },
];

// Line manager only: the queue that needs their decision on the Home screen.
export const APPROVALS = [
  {
    id: 'samuel-leave',
    name: 'Samuel Eze',
    type: 'Annual leave',
    detail: '23 to 27 Nov · 5 days',
    submitted: 'Submitted today, 08:05',
  },
  {
    id: 'halima-expense',
    name: 'Halima Bello',
    type: 'Expense claim',
    detail: '₦18,500 · Printing materials',
    submitted: 'Submitted yesterday, 16:40',
  },
  {
    id: 'rita-equipment',
    name: 'Rita Obi',
    type: 'Equipment',
    detail: 'Drawing tablet · ₦95,000 estimated',
    submitted: 'Submitted Fri 6 Nov',
  },
  {
    id: 'ada-toil',
    name: 'Ada Okafor',
    type: 'Time off in lieu',
    detail: '12 Nov · 1 day',
    submitted: 'Submitted Thu 5 Nov',
  },
];

export const NOTIFICATIONS = [
  {
    id: 'leave',
    title: 'Your leave request was approved by your Line Manager',
    time: '2h',
    body: 'Annual leave, 16 to 20 November. Your HR Manager has also signed off, and no further approval is needed.',
    unread: true,
  },
  {
    id: 'birthday',
    title: 'Birthday today: Tunde Bello',
    time: '5h',
    body: 'Send Tunde a wish from the card on this page.',
    unread: true,
  },
  {
    id: 'policy',
    title: 'New policy: remote work guidelines',
    time: 'Yesterday',
    body: 'Two days a week remote is now standard. Read the policy in Documents.',
    unread: true,
  },
];

export const WEEK = [
  { day: 'Mon', date: 2, done: true },
  { day: 'Tue', date: 3, done: true },
  { day: 'Wed', date: 4, done: true },
  { day: 'Thu', date: 5, done: true },
  { day: 'Fri', date: 6, done: true },
  { day: 'Today', date: null, done: false },
];

export const WEEK_FOOTER = 'Clock in by 09:00 to make it a 6-day streak.';

export const PROFILE_PROGRESS = {
  percent: 80,
  step: '1 step left: emergency contact',
};

export const BIRTHDAY = {
  name: 'Tunde Bello',
  role: 'Software Engineer',
  team: 'Engineering',
  languages: ['CO', 'EN', 'NA'],
  extraLanguages: 1,
  wishes: 4,
};
