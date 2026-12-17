import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from './config/db';
import { env } from './config/env';
import { logger } from './config/logger';
import {
  ApprovalStep,
  Department,
Document,
  EmployeeBankAccount,
  EmployeeCompensation,
  LeaveBalance,
ExpenseClaim,
  LeaveRequest,
  LeaveType,
  Notice,
  NotificationSetting,
  OfficeLocation,
Payout,
  Request,
  Streak,
  Task,
  TaskAssignee,
  Tenant,
  User,
} from './models';
import { ROLE_LEVEL, type Role } from './rbac';
import { encrypt, hashPassword } from './utils/crypto';
import { toIsoDate } from './utils/dates';
import { provisionTenantDefaults } from './services/tenant.service';

const SLUG = env.DEFAULT_TENANT_SLUG;
const PASSWORD = env.SEED_PASSWORD;

const TENANT_MODELS = [
  ApprovalStep,
  Department,
Document,
  EmployeeBankAccount,
  EmployeeCompensation,
  LeaveBalance,
ExpenseClaim,
  LeaveRequest,
  LeaveType,
  Notice,
  NotificationSetting,
  OfficeLocation,
Payout,
  Request,
  Streak,
  Task,
  TaskAssignee,
  User,
];

async function wipeTenant(tenantId: string): Promise<void> {
  await Promise.all(TENANT_MODELS.map((model) => model.deleteMany({ tenantId })));
}

async function main(): Promise<void> {
  await connectDatabase();

  const existing = await Tenant.findOne({ slug: SLUG }).lean();
  if (existing) {
    await wipeTenant(String(existing._id));
    await Tenant.deleteOne({ _id: existing._id });
    logger.info({ slug: SLUG }, 'Removed the previous demo workspace');
  }

  const tenant = await Tenant.create({
    name: 'Brightfield Logistics',
    slug: SLUG,
    industry: 'Logistics',
    companySize: '51-200',
    country: 'NG',
    timezone: 'Africa/Lagos',
    currency: 'NGN',
    status: 'ACTIVE',
    settings: {},
  });
  const tenantId = String(tenant._id);
  await provisionTenantDefaults(tenantId);

  const [engineering, product, finance, peopleDept] = await Promise.all([
    Department.create({ tenantId, name: 'Engineering' }),
    Department.create({ tenantId, name: 'Product' }),
    Department.create({ tenantId, name: 'Finance' }),
    Department.create({ tenantId, name: 'People' }),
  ]);

  await OfficeLocation.create({
    tenantId,
    name: 'Lagos HQ',
    latitude: 6.4541,
    longitude: 3.3947,
    radiusM: 150,
    method: 'GEOFENCE',
  });

  const passwordHash = await hashPassword(PASSWORD);
  const today = toIsoDate(new Date());

  const people: Array<{
    email: string;
    firstName: string;
    lastName: string;
    role: Role;
    jobTitle: string;
    departmentId: string;
    isExecutive?: boolean;
    birthDay?: number;
    birthMonth?: number;
  }> = [
    {
      email: 'admin@brightfield.test',
      firstName: 'Tayo',
      lastName: 'Adeleke',
      role: 'super_admin',
      jobTitle: 'Workspace administrator',
      departmentId: String(peopleDept._id),
    },
    {
      email: 'user1@brightfield.test',
      firstName: 'Ada',
      lastName: 'Obi',
      role: 'employee',
      jobTitle: 'Product Designer',
      departmentId: String(product._id),
      birthDay: new Date().getUTCDate(),
      birthMonth: new Date().getUTCMonth() + 1,
    },
    {
      email: 'user2@brightfield.test',
      firstName: 'Emeka',
      lastName: 'Nwosu',
      role: 'line_manager',
      jobTitle: 'Head of Product',
      departmentId: String(product._id),
    },
    {
      email: 'user3@brightfield.test',
      firstName: 'Ngozi',
      lastName: 'Eze',
      role: 'finance_officer',
      jobTitle: 'Finance & Payroll Officer',
      departmentId: String(finance._id),
    },
    {
      email: 'user4@brightfield.test',
      firstName: 'Bola',
      lastName: 'Ade',
      role: 'hr_manager',
      jobTitle: 'HR Manager',
      departmentId: String(peopleDept._id),
    },
  ];

  const created: Record<string, string> = {};
  for (const person of people) {
    const user = await User.create({
      tenantId,
      email: person.email,
      passwordHash,
      firstName: person.firstName,
      lastName: person.lastName,
      jobTitle: person.jobTitle,
      departmentId: person.departmentId,
      primaryRole: person.role,
      hierarchyLevel: ROLE_LEVEL[person.role],
      status: 'ACTIVE',
      emailVerified: true,
      hireDate: '2024-01-15',
      employmentType: 'PERMANENT',
      isExecutive: person.isExecutive ?? false,
      birthDay: person.birthDay,
      birthMonth: person.birthMonth,
      birthdayPublic: true,
    });
    created[person.email] = String(user._id);
  }

  await User.updateOne(
    { _id: created['user1@brightfield.test'], tenantId },
    { $set: { lineManagerId: created['user2@brightfield.test'] } },
  );

  const cfo = await User.create({
tenantId,
email: 'user5@brightfield.test',
passwordHash,
firstName: 'Chidi',
lastName: 'Okonkwo',
jobTitle: 'Chief Financial Officer',
departmentId: String(finance._id),
primaryRole: 'cfo',
hierarchyLevel: ROLE_LEVEL.cfo,
status: 'ACTIVE',
emailVerified: true,
hireDate: '2024-01-15',
employmentType: 'PERMANENT',
isExecutive: true,
});
created['user5@brightfield.test'] = String(cfo._id);

const leaveTypes = await LeaveType.find({ tenantId }).lean();
  const year = new Date().getUTCFullYear();

  for (const userId of Object.values(created)) {
    await Promise.all([
      NotificationSetting.create({ tenantId, userId }),
      Streak.create({ tenantId, userId }),
      LeaveBalance.insertMany(
        leaveTypes.map((type) => ({
          tenantId,
          userId,
          leaveTypeId: String(type._id),
          year,
          granted: type.annualDays,
          used: 0,
          carriedOver: 0,
        })),
      ),
    ]);
  }

  const compensation: Array<[string, number, number, number]> = [
    ['user1@brightfield.test', 3_500_000_00, 1_400_000_00, 600_000_00],
    ['user2@brightfield.test', 6_000_000_00, 2_400_000_00, 900_000_00],
    ['user3@brightfield.test', 5_000_000_00, 2_000_000_00, 800_000_00],
    ['user4@brightfield.test', 4_500_000_00, 1_800_000_00, 700_000_00],
['user5@brightfield.test', 12_000_000_00, 4_800_000_00, 1_800_000_00],
  ];
  for (const [email, basic, housing, transport] of compensation) {
    await EmployeeCompensation.create({
      tenantId,
      userId: created[email],
      effectiveFrom: '2026-01-01',
      basic,
      housing,
      transport,
      otherAllowances: 0,
    });
  }

  await EmployeeBankAccount.create({
    tenantId,
    userId: created['user1@brightfield.test'],
    bankName: 'GTBank',
    accountName: 'Ada Obi',
    accountNumberEnc: encrypt('0123456789'),
    last4: '6789',
    isPrimary: true,
  });

  await Notice.create({
    tenantId,
    title: 'Welcome to Brightfield on WorkHeart',
    body: 'Clock in from Home, request leave from Requests, and read company notices here.',
    requiresAck: true,
    status: 'LIVE',
    postedBy: created['user4@brightfield.test'],
    postedAt: new Date(),
  });

  const task = await Task.create({
    tenantId,
    title: 'Ship the Q1 product roadmap',
    description: 'Draft, review with the team and publish the roadmap.',
    createdBy: created['user2@brightfield.test'],
    dueAt: new Date(Date.now() + 7 * 24 * 3600 * 1000),
    priority: 'HIGH',
    status: 'OPEN',
  });
  await TaskAssignee.create({
    tenantId,
    taskId: String(task._id),
    userId: created['user1@brightfield.test'],
    isLead: true,
  });

  const extraBanks: Array<[string, string, string, string]> = [
['user2@brightfield.test', 'Access Bank', 'Emeka Nwosu', '0234567891'],
['user3@brightfield.test', 'Zenith Bank', 'Ngozi Eze', '0345678912'],
['user4@brightfield.test', 'UBA', 'Bola Ade', '0456789123'],
['user5@brightfield.test', 'First Bank', 'Chidi Okonkwo', '0567891234'],
];
const bankAccountIds: Record<string, string> = {};
for (const [email, bankName, accountName, accountNumber] of extraBanks) {
const account = await EmployeeBankAccount.create({
tenantId,
userId: created[email],
bankName,
accountName,
accountNumberEnc: encrypt(accountNumber),
last4: accountNumber.slice(-4),
isPrimary: true,
});
bankAccountIds[email] = String(account._id);
}
const adaBank = await EmployeeBankAccount.findOne({
tenantId,
userId: created['user1@brightfield.test'],
}).lean();
bankAccountIds['user1@brightfield.test'] = String(adaBank?._id ?? '');

const financeQueue: Array<[string, string, number, string]> = [
['user1@brightfield.test', 'TRAVEL', 2_500_000, 'Client visit · Lagos to Ibadan'],
['user2@brightfield.test', 'MEALS', 12_000_000, 'Team offsite catering'],
];
for (const [email, category, amountKobo, description] of financeQueue) {
const expense = await Request.create({
tenantId,
type: 'EXPENSE',
requesterId: created[email],
status: 'APPROVED',
currentStep: 1,
title: `Expense claim · ${description}`,
summary: description,
amountKobo,
submittedAt: new Date(),
completedAt: new Date(),
});
const receipt = await Document.create({
tenantId,
ownerId: created[email],
category: 'RECEIPT',
name: `${category.toLowerCase()}-receipt.pdf`,
storageKey: `seed/receipts/${String(expense._id)}.pdf`,
mimeType: 'application/pdf',
sizeBytes: 24_000,
uploadedBy: created[email],
});
await ExpenseClaim.create({
tenantId,
requestId: String(expense._id),
category,
amountKobo,
spentOn: toIsoDate(new Date()),
description,
receiptDocumentId: String(receipt._id),
});
await Payout.create({
tenantId,
expenseRequestId: String(expense._id),
payeeId: created[email],
amountKobo,
bankAccountId: bankAccountIds[email],
status: 'READY',
});
}

const annual = leaveTypes.find((type) => type.code === 'annual');
  if (annual) {
    const start = new Date(Date.now() + 14 * 24 * 3600 * 1000);
    const end = new Date(start.getTime() + 2 * 24 * 3600 * 1000);
    const request = await Request.create({
      tenantId,
      type: 'LEAVE',
      requesterId: created['user1@brightfield.test'],
      status: 'PENDING',
      currentStep: 1,
      title: 'Annual leave · 3 days',
      summary: 'Family trip',
      submittedAt: new Date(),
    });
    await LeaveRequest.create({
      tenantId,
      requestId: String(request._id),
      leaveTypeId: String(annual._id),
      startDate: toIsoDate(start),
      endDate: toIsoDate(end),
      workingDays: 3,
      reason: 'Family trip',
    });
    await ApprovalStep.create({
      tenantId,
      requestId: String(request._id),
      stepNumber: 1,
      roleRequired: 'line_manager',
      approverId: created['user2@brightfield.test'],
      status: 'PENDING',
      dueAt: new Date(Date.now() + 24 * 3600 * 1000),
    });
  }

  logger.info(
    {
      tenant: SLUG,
      today,
      accounts: Object.keys(created),
      password: PASSWORD,
    },
    'Demo workspace seeded',
  );

  await disconnectDatabase();
}

main().catch(async (error) => {
  logger.error({ err: error }, 'Seed failed');
  await mongoose.connection.close().catch(() => undefined);
  process.exit(1);
});
