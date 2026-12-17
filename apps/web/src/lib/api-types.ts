/**
 * Response shapes returned by the WorkHeart API (`/api/v1`).
 *
 * These mirror the service-layer return values in `apps/api/src/services`.
 * They are intentionally loose in places (optional fields, `Record<string, unknown>`)
 * because the API is the source of truth and the UI reads defensively.
 */

export type Role =
  | 'employee'
  | 'line_manager'
  | 'finance_officer'
  | 'hr_manager'
  | 'cfo'
  | 'ceo'
  | 'super_admin';

export type DailyStatus = 'OFFICE_CLOSED' | 'ON_LEAVE' | 'REMOTE' | 'IN_OFFICE' | 'OUT_OF_OFFICE';

export interface ApiUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  phone?: string;
  photoUrl?: string;
  jobTitle?: string;
  departmentId?: string;
  lineManagerId?: string;
  primaryRole: Role;
  roles: Role[];
  hierarchyLevel?: number;
  status?: string;
  isExecutive?: boolean;
  emailVerified?: boolean;
  mfaEnabled?: boolean;
  hireDate?: string;
  birthDay?: number;
  birthMonth?: number;
  birthdayPublic?: boolean;
  emergencyContact?: { name: string; relationship: string; phone: string } | null;
}

export interface ApiTenant {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  timezone?: string;
  currency?: string;
  settings?: Record<string, unknown>;
}

export interface CompletenessItem {
  key: string;
  label: string;
  done: boolean;
}

export interface Completeness {
  percent: number;
  items: CompletenessItem[];
}

export interface NavItem {
  key: string;
  label: string;
  href: string;
  mobile: boolean;
  desktop: boolean;
}

export interface MeResponse {
  user: ApiUser;
  tenant: ApiTenant;
  roles: Role[];
  permissions: string[];
  nav: NavItem[];
  completeness: Completeness;
}

export interface LoginResponse {
  mfaRequired?: boolean;
  mfaToken?: string;
  mfaSetupRequired?: boolean;
  user?: ApiUser;
  tenant?: ApiTenant;
  accessToken?: string;
}

export interface MfaEnrollStartResponse {
  secret: string;
  otpauthUrl: string;
  recoveryCodes: string[];
}

export interface MfaEnrollFinishResponse {
  enabled: boolean;
  recoveryCodes: string[];
}

/* ── Home ─────────────────────────────────────────────────────────────── */

export interface Notice {
  id: string;
  title: string;
  body: string;
  audienceDepartmentId?: string | null;
  requiresAck?: boolean;
  showUntil?: string | null;
  status: 'DRAFT' | 'LIVE' | 'ENDED';
  postedBy?: string;
  postedAt?: string;
  acknowledged?: boolean;
  readCount?: number;
  audienceCount?: number;
  progress?: number;
}

export interface AttendanceEvent {
  id: string;
  kind: 'CLOCK_IN' | 'CLOCK_OUT';
  occurredAt: string;
  deviceTime?: string;
  workMode?: 'office' | 'remote';
  locationCheck?: 'PASSED' | 'FAILED' | 'NOT_REQUIRED';
  source?: string;
  driftFlag?: boolean;
}

export interface Streak {
  currentStreak: number;
  bestStreak: number;
  lastCountedDay?: string;
}

export interface TaskAssignee {
  id: string;
  firstName?: string;
  lastName?: string;
  photoUrl?: string;
  jobTitle?: string;
  isLead?: boolean;
}

export interface TaskReport {
  id: string;
  taskId: string;
  authorId: string;
  kind: 'DAILY' | 'WEEKLY' | 'MONTHLY';
  periodDate: string;
  body: Record<string, unknown>;
  submittedAt: string;
  onTime: boolean;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  createdBy: string;
  dueAt?: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  status: 'OPEN' | 'DONE' | 'CANCELLED';
  requiresDaily: boolean;
  requiresWeekly: boolean;
  requiresMonthly: boolean;
  assignees: TaskAssignee[];
  recentReports: TaskReport[];
}

export interface Celebration {
  id: string;
  firstName: string;
  lastName: string;
  photoUrl?: string;
  jobTitle?: string;
  day: number;
  month: number;
  wishes: Array<{ id: string; senderId: string; message: string }>;
}

export interface ApprovalItem {
  stepId: string;
  requestId: string;
  stepNumber: number;
  roleRequired: string;
  type: string;
  status: string;
  title: string;
  summary?: string;
  amountKobo?: number;
  submittedAt?: string;
  requester: {
    id: string;
    firstName: string;
    lastName: string;
    photoUrl?: string;
    jobTitle?: string;
  } | null;
}

export interface TeamMember {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  photoUrl?: string;
  jobTitle?: string;
  departmentId?: string;
  email: string;
  hireDate?: string;
  tenureYears?: number;
  status: DailyStatus;
  openTasks: number;
  reportStatus: 'ON_TIME' | 'DUE';
  leaveLeft: number;
}

export interface HomeCards {
  notices: Notice[];
  clock: { events: AttendanceEvent[]; clockedIn: boolean; streak: Streak };
  tasks: Task[];
  notifications: { unread: number };
  celebrations: Celebration[];
  profileCompleteness: Completeness;
  approvals?: { count: number; items: ApprovalItem[] };
  team?: { count: number; onLeave: number; members: TeamMember[] };
  hrNumbers?: { employees: number; workingToday: number; onLeave: number; waitingForHr: number };
  finance?: {
    payoutsToPay: number;
    payoutsToPayKobo: number;
    payoutsNeedingRelease: number;
    remittancesDue: number;
    currentRun: { id: string; period: string; status: string; payDate: string } | null;
  };
  openTasksCreated?: number;
}

export interface HomeResponse {
  date: string;
  cards: HomeCards;
}

/* ── Requests ─────────────────────────────────────────────────────────── */

export interface RequestSummary {
  id: string;
  type: 'LEAVE' | 'EXPENSE' | 'EQUIPMENT' | 'ATTENDANCE' | 'SALARY_ADJUSTMENT';
  status: 'DRAFT' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED' | 'PAID';
  title: string;
  summary?: string;
  amountKobo?: number;
  currentStep?: number;
  submittedAt?: string;
  createdAt?: string;
}

export interface ApprovalStep {
  id: string;
  requestId: string;
  stepNumber: number;
  roleRequired: string;
  approverId?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SKIPPED';
  comment?: string;
  actionedAt?: string;
  skipReason?: string;
}

export interface RequestDetail extends RequestSummary {
  requester: {
    id: string;
    firstName: string;
    lastName: string;
    photoUrl?: string;
    jobTitle?: string;
    departmentId?: string;
  } | null;
  steps: ApprovalStep[];
  details: {
    leave: Record<string, unknown> | null;
    expense: Record<string, unknown> | null;
    equipment: Record<string, unknown> | null;
    attendance: Record<string, unknown> | null;
  };
  teamImpact: Record<string, unknown> | null;
  policyChecks: unknown;
}

export interface LeaveBalance {
  leaveTypeId: string;
  code?: string;
  name: string;
  granted: number;
  used: number;
  carriedOver: number;
  remaining: number;
}

export interface LeaveType {
  id: string;
  code: string;
  name: string;
  annualDays: number;
  needsNoteAfterDays?: number | null;
}

export interface Holiday {
  id: string;
  day: string;
  name: string;
  kind: 'PUBLIC_HOLIDAY' | 'CLOSURE';
}

export interface CreateBatchResponse {
  batchId: string;
  requestIds: string[];
}

/* ── People ───────────────────────────────────────────────────────────── */

export interface DirectoryPerson {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  photoUrl?: string;
  jobTitle?: string;
  departmentId?: string;
  email: string;
  hireDate?: string;
  tenureYears?: number;
}

export interface PersonListItem extends DirectoryPerson {
  status: string;
  lineManagerId?: string;
  employmentType?: string;
  contractEndDate?: string;
  primaryRole?: Role;
}

export interface PersonDetail extends DirectoryPerson {
  status: string;
  phone?: string;
  lineManagerId?: string;
  employmentType?: string;
  contractEndDate?: string;
  hireDate?: string;
  department: { id: string; name: string } | null;
  access: {
    primaryRole: Role;
    primaryRoleLabel: string;
    extraRoles: string[];
    hierarchyLevel?: number;
  };
  leaveBalances: Array<{
    leaveTypeId: string;
    name: string;
    granted: number;
    used: number;
    carriedOver: number;
    remaining: number;
  }>;
  documents: Array<{
    id: string;
    name: string;
    category: string;
    status?: string;
    expiresOn?: string;
  }>;
  offboarding?: {
    reason?: string;
    checklist?: Record<string, boolean>;
    startedAt?: string;
  };
  lastWorkingDay?: string;
}

export interface Department {
  id: string;
  name: string;
}

export interface AssignablePerson extends DirectoryPerson {
  isDirectReport: boolean;
  openTasks?: number;
  workload?: 'LIGHT' | 'NORMAL' | 'BUSY';
  status?: DailyStatus;
}

/* ── Attendance ───────────────────────────────────────────────────────── */

export interface AttendanceCalendar {
  month: string;
  days: Array<{ day: string; status: DailyStatus }>;
  counts: Record<string, number>;
}

export interface TeamCalendar {
  month: string;
  days: Array<{ day: string; off: number; pending: number }>;
  whoIsOff: Array<{ id: string; firstName: string; lastName: string }>;
}

export interface CompanyLeaveHeat {
  month: string;
  days: Array<{ day: string; count: number }>;
  departments: Array<{ departmentId: string; name: string; count: number }>;
}

export interface ClockResult {
  event: AttendanceEvent;
  onTime?: boolean;
  locationVerified: boolean;
}

/* ── Payroll ──────────────────────────────────────────────────────────── */

export interface PayrollRun {
  id: string;
  period: string;
  payDate: string;
  status: 'DRAFT' | 'HR_REVIEW' | 'CFO_APPROVAL' | 'LOCKED' | 'PAYSLIPS_ISSUED';
  preparedBy?: string;
  hrReviewedBy?: string;
  approvedBy?: string;
  lockedAt?: string;
  parentRunId?: string;
}

export interface PayrollItem {
  id: string;
  runId: string;
  userId: string;
  isExecutive: boolean;
  basic: number;
  housing: number;
  transport: number;
  otherAllowances: number;
  gross: number;
  paye: number;
  pensionEmployee: number;
  nhf: number;
  net: number;
  pensionEmployer: number;
  nsitf: number;
  itf: number;
}

export interface PayrollRunDetail extends PayrollRun {
  itemCount: number;
  hiddenItemCount: number;
  summary: {
    gross: number;
    deductions: number;
    net: number;
    employerCost: number;
  } | null;
  items: Array<
    PayrollItem & {
      employee: {
        id: string;
        firstName: string;
        lastName: string;
        jobTitle?: string;
        isExecutive?: boolean;
      } | null;
    }
  >;
}

export interface PayslipDetail {
  run: PayrollRun;
  payslip: {
    id: string;
    runId: string;
    userId: string;
    documentId: string;
    visibleFrom: string;
    emailedAt?: string;
  } | null;
  employee: {
    id: string;
    firstName: string;
    lastName: string;
    jobTitle?: string;
    email: string;
  };
  item: PayrollItem;
}

export interface MyPayslip {
  id: string;
  runId: string;
  period?: string;
  payDate?: string;
  visibleFrom?: string;
  documentId?: string;
}

export interface Remittance {
  id: string;
  runId: string;
  kind: 'PAYE' | 'PENSION' | 'NHF' | 'NSITF' | 'ITF';
  payee: string;
  amount: number;
  dueOn: string;
  status: 'SCHEDULE_READY' | 'REMITTED' | 'ACCRUING';
  remittedBy?: string;
  remittedOn?: string;
  reference?: string;
  scheduleDocumentId?: string;
}

/* ── Payouts ──────────────────────────────────────────────────────────── */

export interface Payout {
  id: string;
  expenseRequestId: string;
  payeeId: string;
  amountKobo: number;
  bankAccountId: string;
  status: 'READY' | 'FLAGGED' | 'RELEASE_NEEDED' | 'PAID';
  flaggedReason?: string;
  batchId?: string;
  releasedBy?: string;
  paidBy?: string;
  paidAt?: string;
  bankReference?: string;
  claim: {
    id: string;
    requestId: string;
    category: string;
    amountKobo: number;
    spentOn: string;
    description: string;
    receiptDocumentId: string;
    receiptStatus: 'TO_VERIFY' | 'VERIFIED' | 'MISMATCH';
  } | null;
  request: RequestSummary | null;
  employee: {
    id: string;
    firstName: string;
    lastName: string;
    photoUrl?: string;
    jobTitle?: string;
  } | null;
  bank: { bankName: string; accountName: string; last4: string } | null;
}

export interface PayoutDetail extends Payout {
  receipt: { id: string; name: string; mimeType: string; url: string } | null;
  checks: Array<{ key: string; label: string; passed: boolean; detail?: string }>;
  canPay: boolean;
}

export interface PayPayoutsResponse {
  paid: string[];
  releaseRequired: string[];
  skipped: Array<{ id: string; reason: string }>;
  batchId: string;
}

/* ── Notifications / celebrations ─────────────────────────────────────── */

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body?: string;
  link?: string;
  readAt?: string | null;
  createdAt?: string;
}

export interface NotificationSettings {
  requestUpdates: boolean;
  taskReminders: boolean;
  celebrations: boolean;
}

/* ── Documents ────────────────────────────────────────────────────────── */

export interface DocumentItem {
  id: string;
  ownerId?: string;
  category: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  isExecutive?: boolean;
  status?: string;
  expiresOn?: string;
  scanStatus?: string;
  createdAt?: string;
}

/* ── AI ───────────────────────────────────────────────────────────────── */

export interface AiChatResponse {
  refused: boolean;
  answer: string;
  citations: string[];
}

/* ── Onboarding / invites ─────────────────────────────────────────────── */

export interface OnboardingAccountResponse {
  accountId: string;
  email: string;
  expiresAt: string;
  devCode?: string;
}

export interface VerifyEmailResponse {
  onboardingToken: string;
  email: string;
}

export interface SlugAvailability {
  slug: string;
  available: boolean;
  reason?: string;
}

export interface WorkspaceResponse {
  tenant: ApiTenant;
  user: ApiUser;
  tokens: { accessToken: string; refreshToken: string };
}

export interface InviteDetails {
  tenant: { name: string; logoUrl?: string; slug: string };
  user: {
    firstName: string;
    lastName: string;
    email: string;
    jobTitle?: string;
    departmentId?: string;
  };
  access: string[];
  mfaRequired: boolean;
  expiresAt: string;
}

export interface ImportRow {
  id: string;
  rowNumber: number;
  data: Record<string, unknown>;
  errors: string[];
  requestedElevation?: string;
  elevationConfirmed?: boolean;
  resolvedUserId?: string;
}

export interface ImportJob {
  id: string;
  fileName?: string;
  status: string;
  totalRows: number;
  readyRows: number;
  errorRows: number;
  rows: ImportRow[];
}

export interface InviteRecord {
  id: string;
  userId: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  jobTitle?: string;
  status: string;
  expiresAt?: string;
  sendAt?: string;
  acceptedAt?: string;
  createdAt?: string;
}
