import { model, models } from 'mongoose';
import { defineSchema } from './base';

const noticeSchema = defineSchema(
  {
    title: { type: String, required: true },
    body: { type: String, required: true },
    audienceDepartmentId: String,
    requiresAck: { type: Boolean, default: true },
    showUntil: String,
    status: { type: String, enum: ['DRAFT', 'LIVE', 'ENDED'], default: 'LIVE', index: true },
    postedBy: { type: String, required: true },
    postedAt: { type: Date, default: Date.now },
  },
  { collection: 'notices' },
);

const noticeAcknowledgementSchema = defineSchema(
  {
    noticeId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    acknowledgedAt: { type: Date, default: Date.now },
  },
  { collection: 'notice_acknowledgements' },
);
noticeAcknowledgementSchema.index({ tenantId: 1, noticeId: 1, userId: 1 }, { unique: true });

const wishSchema = defineSchema(
  {
    recipientId: { type: String, required: true, index: true },
    senderId: { type: String, required: true },
    message: { type: String, required: true },
    createdOn: { type: String, required: true },
    removedBy: String,
  },
  { collection: 'wishes' },
);

export const Notice = models.Notice ?? model('Notice', noticeSchema);
export const NoticeAcknowledgement =
  models.NoticeAcknowledgement ?? model('NoticeAcknowledgement', noticeAcknowledgementSchema);
export const Wish = models.Wish ?? model('Wish', wishSchema);
