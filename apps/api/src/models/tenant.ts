import { model, models } from 'mongoose';
import { defineSchema, json } from './base';

const tenantSchema = defineSchema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    logoUrl: String,
    registeredName: String,
    cacNumber: String,
    industry: String,
    companySize: String,
    country: { type: String, default: 'NG' },
    timezone: { type: String, default: 'Africa/Lagos' },
    currency: { type: String, default: 'NGN' },
    settings: { type: json, default: {} },
    status: {
      type: String,
      enum: ['ACTIVE', 'SUSPENDED', 'CLOSED'],
      default: 'ACTIVE',
      index: true,
    },
    createdBy: String,
  },
  { tenantScoped: false, collection: 'tenants' },
);

const departmentSchema = defineSchema(
  {
    name: { type: String, required: true, trim: true },
  },
  { collection: 'departments' },
);
departmentSchema.index({ tenantId: 1, name: 1 }, { unique: true });

const officeLocationSchema = defineSchema(
  {
    name: { type: String, required: true },
    latitude: Number,
    longitude: Number,
    radiusM: { type: Number, default: 100 },
    allowedIpCidrs: { type: [String], default: [] },
    method: { type: String, enum: ['GEOFENCE', 'IP', 'BOTH'], default: 'GEOFENCE' },
  },
  { collection: 'office_locations' },
);

const calendarDaySchema = defineSchema(
  {
    day: { type: String, required: true },
    kind: { type: String, enum: ['PUBLIC_HOLIDAY', 'CLOSURE'], required: true },
    name: { type: String, required: true },
  },
  { collection: 'calendar_days' },
);
calendarDaySchema.index({ tenantId: 1, day: 1 }, { unique: true });

const approvalChainTemplateSchema = defineSchema(
  {
    requestType: {
      type: String,
      enum: ['LEAVE', 'EXPENSE', 'EQUIPMENT', 'ATTENDANCE', 'SALARY_ADJUSTMENT'],
      required: true,
    },
    steps: {
      type: [
        {
          stepNumber: Number,
          roleRequired: String,
          thresholdKobo: Number,
          condition: String,
        },
      ],
      default: [],
    },
    thresholds: { type: json, default: {} },
    active: { type: Boolean, default: true },
  },
  { collection: 'approval_chain_templates' },
);
approvalChainTemplateSchema.index({ tenantId: 1, requestType: 1 }, { unique: true });

const delegationSchema = defineSchema(
  {
    approverId: { type: String, required: true, index: true },
    delegateId: { type: String, required: true, index: true },
    from: { type: Date, required: true },
    to: { type: Date, required: true },
    active: { type: Boolean, default: true },
  },
  { collection: 'delegations' },
);

export const Tenant = models.Tenant ?? model('Tenant', tenantSchema);
export const Department = models.Department ?? model('Department', departmentSchema);
export const OfficeLocation = models.OfficeLocation ?? model('OfficeLocation', officeLocationSchema);
export const CalendarDay = models.CalendarDay ?? model('CalendarDay', calendarDaySchema);
export const ApprovalChainTemplate =
  models.ApprovalChainTemplate ?? model('ApprovalChainTemplate', approvalChainTemplateSchema);
export const Delegation = models.Delegation ?? model('Delegation', delegationSchema);
