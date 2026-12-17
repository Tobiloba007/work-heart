import { model, models } from 'mongoose';
import { defineSchema, json } from './base';

const userSchema = defineSchema(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    passwordHash: String,
    mfaSecretEnc: String,
    mfaPendingSecretEnc: String,
    mfaEnabled: { type: Boolean, default: false },
    mfaRecoveryCodes: { type: [String], default: [] },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    phone: String,
    photoUrl: String,
    jobTitle: String,
    departmentId: { type: String, index: true },
    lineManagerId: { type: String, index: true },
    hierarchyLevel: { type: Number, default: 0, min: 0, max: 5 },
    primaryRole: { type: String, default: 'employee', index: true },
    hireDate: String,
    birthDay: Number,
    birthMonth: Number,
    birthYear: Number,
    employmentType: { type: String, enum: ['PERMANENT', 'CONTRACT', 'INTERN'] },
    contractEndDate: String,
    lastWorkingDay: String,
    emergencyContact: { type: json, default: null },
    birthdayPublic: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ['INVITED', 'ACTIVE', 'OFFBOARDING', 'INACTIVE'],
      default: 'INVITED',
      index: true,
    },
    isExecutive: { type: Boolean, default: false },
    emailVerified: { type: Boolean, default: false },
    lastLoginAt: Date,
    offboarding: { type: json, default: null },
  },
  { collection: 'users' },
);
userSchema.index({ tenantId: 1, email: 1 }, { unique: true });
userSchema.index({ tenantId: 1, lineManagerId: 1 });

const roleGrantSchema = defineSchema(
  {
    userId: { type: String, required: true, index: true },
    roleCode: { type: String, required: true },
    grantedBy: { type: String, required: true },
    confirmedAt: { type: Date, required: true },
    revokedAt: Date,
  },
  { collection: 'role_grants' },
);
roleGrantSchema.index({ tenantId: 1, userId: 1, roleCode: 1 }, { unique: true });

const accessChangeRequestSchema = defineSchema(
  {
    targetUserId: { type: String, required: true, index: true },
    requestedRole: { type: String, required: true },
    requestedBy: { type: String, required: true },
    reason: String,
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED'],
      default: 'PENDING',
      index: true,
    },
    decidedBy: String,
    decidedAt: Date,
  },
  { collection: 'access_change_requests' },
);

const employeeCompensationSchema = defineSchema(
  {
    userId: { type: String, required: true, index: true },
    effectiveFrom: { type: String, required: true },
    basic: { type: Number, required: true, min: 0 },
    housing: { type: Number, required: true, min: 0 },
    transport: { type: Number, required: true, min: 0 },
    otherAllowances: { type: Number, default: 0, min: 0 },
    annualRent: { type: Number, min: 0 },
    pfaName: String,
    rsaPinEnc: String,
    nhfNumberEnc: String,
    taxIdEnc: String,
  },
  { collection: 'employee_compensation' },
);
employeeCompensationSchema.index({ tenantId: 1, userId: 1, effectiveFrom: 1 }, { unique: true });

const employeeBankAccountSchema = defineSchema(
  {
    userId: { type: String, required: true, index: true },
    bankName: { type: String, required: true },
    accountName: { type: String, required: true },
    accountNumberEnc: { type: String, required: true },
    last4: { type: String, required: true },
    isPrimary: { type: Boolean, default: true },
  },
  { collection: 'employee_bank_accounts' },
);

const notificationSettingSchema = defineSchema(
  {
    userId: { type: String, required: true, index: true },
    requestUpdates: { type: Boolean, default: true },
    taskReminders: { type: Boolean, default: true },
    celebrations: { type: Boolean, default: true },
  },
  { collection: 'notification_settings' },
);
notificationSettingSchema.index({ tenantId: 1, userId: 1 }, { unique: true });

export const User = models.User ?? model('User', userSchema);
export const RoleGrant = models.RoleGrant ?? model('RoleGrant', roleGrantSchema);
export const AccessChangeRequest =
  models.AccessChangeRequest ?? model('AccessChangeRequest', accessChangeRequestSchema);
export const EmployeeCompensation =
  models.EmployeeCompensation ?? model('EmployeeCompensation', employeeCompensationSchema);
export const EmployeeBankAccount =
  models.EmployeeBankAccount ?? model('EmployeeBankAccount', employeeBankAccountSchema);
export const NotificationSetting =
  models.NotificationSetting ?? model('NotificationSetting', notificationSettingSchema);
