export type RequestKind = 'leave' | 'expense' | 'equipment' | 'clock';

export type PendingRequest = {
  id: string;
  name: string;
  submitted: string;
  kind: RequestKind;
  title: string;
  detail: string;
  note?: string;
  /** Shown when Review is opened. */
  policy: string;
};

/** The line manager's approval queue; M3 replaces this with the requests API. */
export const PENDING_REQUESTS: PendingRequest[] = [
  {
    id: 'samuel-leave',
    name: 'Samuel Eze',
    submitted: 'Submitted today, 08:05',
    kind: 'leave',
    title: 'Annual leave',
    detail: '23 to 27 Nov · 5 days',
    note: '1 teammate is also off 23 to 25 Nov',
    policy: 'Covers both sides of a public holiday. 9 of 14 leave days remain after this.',
  },
  {
    id: 'halima-expense',
    name: 'Halima Bello',
    submitted: 'Submitted yesterday, 16:40',
    kind: 'expense',
    title: 'Expense claim',
    detail: '₦18,500 · Printing materials',
    note: 'Receipt attached',
    policy: 'Within the ₦25,000 monthly limit for interns. Receipt is on file.',
  },
  {
    id: 'rita-equipment',
    name: 'Rita Obi',
    submitted: 'Submitted Fri 6 Nov',
    kind: 'equipment',
    title: 'Equipment',
    detail: 'Drawing tablet · ₦95,000 estimated',
    note: 'Marked urgent',
    policy: 'Above the ₦50,000 threshold, so finance sees it after you approve.',
  },
  {
    id: 'tolu-clock',
    name: 'Tolu Adeniyi',
    submitted: 'Submitted Fri 6 Nov',
    kind: 'clock',
    title: 'Clock-in fix',
    detail: 'Fri 6 Nov · Forgot to clock in · 08:45',
    policy: 'A correction within the 7-day window. It will not count as late.',
  },
];

export const KIND_ICON: Record<RequestKind, string> = {
  leave: 'bg-[#e7f4ee] text-[#0f7b5f]',
  expense: 'bg-[#fdf1e0] text-[#a15c00]',
  equipment: 'bg-[#e9eff7] text-[#1f5f96]',
  clock: 'bg-[#efe9fb] text-[#6b45a8]',
};

export type WhoIsOff = {
  name: string;
  detail: string;
  waiting?: boolean;
};

export type ReviewRow = { label: string; value: string };

export type ReviewTeam = {
  pill: string;
  note: string;
  people: { name: string; detail: string; state: 'approved' | 'waiting' }[];
  availability: string;
};

export type ReviewDetail = {
  role: string;
  rows: ReviewRow[];
  team?: ReviewTeam;
  commentHint: string;
};

/** Everything the Review request screen shows, keyed by request id. */
export const REVIEW_DETAILS: Record<string, ReviewDetail> = {
  'samuel-leave': {
    role: 'Brand Designer',
    rows: [
      { label: 'Dates', value: 'Mon 23 to Fri 27 Nov' },
      { label: 'Working days', value: '5 days' },
      { label: 'Reason', value: 'Family event out of town' },
      { label: 'Leave balance', value: '14 days → 9 after this' },
    ],
    team: {
      pill: '1 of 8 off',
      note: 'Also off during 23 to 27 Nov',
      people: [{ name: 'Kunle Ajayi', detail: '23 to 25 Nov · approved', state: 'approved' }],
      availability: '7 of 8 people are available on Mon 23 and Tue 24 Nov.',
    },
    commentHint: 'Add a note for Samuel',
  },
  'halima-expense': {
    role: 'Design Intern',
    rows: [
      { label: 'Amount', value: '₦18,500' },
      { label: 'Category', value: 'Printing materials' },
      { label: 'Receipt', value: 'Attached' },
      { label: 'Monthly limit', value: '₦25,000 · ₦6,500 left after this' },
    ],
    commentHint: 'Add a note for Halima',
  },
  'rita-equipment': {
    role: 'UI Designer',
    rows: [
      { label: 'Item', value: 'Drawing tablet' },
      { label: 'Estimated cost', value: '₦95,000' },
      { label: 'Needed by', value: 'Fri 13 Nov' },
      { label: 'Budget check', value: 'Above the ₦50,000 threshold' },
    ],
    commentHint: 'Add a note for Rita',
  },
  'tolu-clock': {
    role: 'UX Researcher',
    rows: [
      { label: 'Date', value: 'Fri 6 Nov' },
      { label: 'Missing punch', value: 'Clock-in' },
      { label: 'Claimed time', value: '08:45' },
      { label: 'Correction window', value: '7 days · still open' },
    ],
    commentHint: 'Add a note for Tolu',
  },
};

export type StepState = 'done' | 'current' | 'next' | 'stopped';

export type RequestStep = { label: string; when: string; state: StepState };

export type MyRequestStatus = 'with_hr' | 'approved' | 'rejected';

export type MyRequest = {
  id: string;
  kind: RequestKind;
  title: string;
  detail: string;
  status: MyRequestStatus;
  steps: RequestStep[];
};

/** The manager's own requests; M3 replaces this with the requests API. */
export const MY_REQUESTS: MyRequest[] = [
  {
    id: 'expense-client-travel',
    kind: 'expense',
    title: 'Expense claim',
    detail: '₦45,000 · Client travel',
    status: 'with_hr',
    steps: [
      { label: 'Line Manager approved', when: 'Mon 9 Nov, 10:40', state: 'done' },
      { label: 'HR reviewing', when: 'Since Mon 9 Nov, 11:05', state: 'current' },
      { label: 'Finance payout', when: 'Next', state: 'next' },
    ],
  },
  {
    id: 'leave-nov',
    kind: 'leave',
    title: 'Annual leave',
    detail: '16 to 20 Nov · 5 days',
    status: 'approved',
    steps: [
      { label: 'Line Manager approved', when: 'Mon 9 Nov, 09:20', state: 'done' },
      { label: 'HR approved', when: 'Mon 9 Nov, 11:00', state: 'done' },
      { label: 'Added to the team calendar', when: 'Mon 9 Nov, 11:01', state: 'done' },
    ],
  },
  {
    id: 'equipment-stand',
    kind: 'equipment',
    title: 'Laptop stand',
    detail: 'Submitted Wed 4 Nov',
    status: 'rejected',
    steps: [
      { label: 'Line Manager approved', when: 'Wed 4 Nov, 15:10', state: 'done' },
      { label: 'Rejected by IT', when: 'Wed 4 Nov, 16:20 · standing desks are re-ordered in Q1', state: 'stopped' },
    ],
  },
  {
    id: 'leave-sep',
    kind: 'leave',
    title: 'Annual leave',
    detail: '2 to 4 Sep · 3 days',
    status: 'approved',
    steps: [
      { label: 'Line Manager approved', when: 'Tue 25 Aug, 10:05', state: 'done' },
      { label: 'HR approved', when: 'Tue 25 Aug, 13:40', state: 'done' },
    ],
  },
];

export const LEAVE_BALANCE = { left: 12, total: 20, used: 8 };

export type NewRequestOption = {
  kind: RequestKind;
  title: string;
  hint: string;
  tone: string;
  glyph: string;
};

export const NEW_REQUEST_OPTIONS: NewRequestOption[] = [
  { kind: 'leave', title: 'Leave', hint: '12 days left', tone: 'bg-[#e7f4ee] text-[#0f7b5f]', glyph: 'bg-[#f2faf6]' },
  { kind: 'expense', title: 'Expense', hint: 'Claim money back', tone: 'bg-[#fdf1e0] text-[#a15c00]', glyph: 'bg-[#fffaf2]' },
  { kind: 'equipment', title: 'Equipment', hint: 'Ask for a device', tone: 'bg-[#e9eff7] text-[#1f5f96]', glyph: 'bg-[#f6fafd]' },
  { kind: 'clock', title: 'Attendance', hint: 'Fix a clock-in', tone: 'bg-[#efe9fb] text-[#6b45a8]', glyph: 'bg-[#faf7ff]' },
];

export const WHO_IS_OFF: WhoIsOff[] = [
  { name: 'Kunle Ajayi', detail: 'On leave · today to Wed 11 Nov' },
  { name: 'Emeka Nwosu', detail: 'On leave · 16 to 20 Nov' },
  { name: 'Samuel Eze', detail: 'Requested · 23 to 27 Nov', waiting: true },
];