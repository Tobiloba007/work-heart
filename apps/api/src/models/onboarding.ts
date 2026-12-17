import { model, models } from 'mongoose';
import { defineSchema, json } from './base';

const inviteSchema = defineSchema(
  {
    userId: { type: String, required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    sendAt: Date,
    status: {
      type: String,
      enum: ['QUEUED', 'SENT', 'OPENED', 'ACCEPTED', 'EXPIRED', 'BOUNCED', 'REVOKED'],
      default: 'QUEUED',
      index: true,
    },
    message: String,
    sentBy: String,
    acceptedAt: Date,
  },
  { collection: 'invites' },
);

const importJobSchema = defineSchema(
  {
    createdBy: { type: String, required: true },
    fileDocumentId: String,
    fileName: String,
    columnMap: { type: json, default: {} },
    totalRows: { type: Number, default: 0 },
    readyRows: { type: Number, default: 0 },
    errorRows: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['UPLOADED', 'VALIDATED', 'CONFIRMED', 'INVITED', 'CANCELLED'],
      default: 'UPLOADED',
      index: true,
    },
  },
  { collection: 'import_jobs' },
);

const importRowSchema = defineSchema(
  {
    jobId: { type: String, required: true, index: true },
    rowNumber: { type: Number, required: true },
    dataMasked: { type: json, default: {} },
    salaryEnc: String,
    errors: { type: [String], default: [] },
    requestedElevation: String,
    elevationConfirmed: { type: Boolean, default: false },
    resolvedUserId: String,
  },
  { collection: 'import_rows' },
);
importRowSchema.index({ tenantId: 1, jobId: 1, rowNumber: 1 }, { unique: true });

export const Invite = models.Invite ?? model('Invite', inviteSchema);
export const ImportJob = models.ImportJob ?? model('ImportJob', importJobSchema);
export const ImportRow = models.ImportRow ?? model('ImportRow', importRowSchema);
