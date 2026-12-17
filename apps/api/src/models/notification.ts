import { model, models } from 'mongoose';
import { defineSchema } from './base';

const notificationSchema = defineSchema(
  {
    userId: { type: String, required: true, index: true },
    type: { type: String, required: true },
    title: { type: String, required: true },
    body: String,
    link: String,
    readAt: Date,
  },
  { collection: 'notifications' },
);
notificationSchema.index({ tenantId: 1, userId: 1, createdAt: -1 });

export const Notification = models.Notification ?? model('Notification', notificationSchema);
