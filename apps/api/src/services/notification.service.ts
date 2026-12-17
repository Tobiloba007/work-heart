import { Notification, NotificationSetting } from '../models';
import { paginate } from '../utils/pagination';
import { serialize } from '../utils/serialize';

export async function notify(input: {
  tenantId: string;
  userId: string;
  type: string;
  title: string;
  body?: string;
  link?: string;
}): Promise<void> {
  await Notification.create(input);
}

export async function listNotifications(
  tenantId: string,
  userId: string,
  options: { limit?: number; cursor?: string } = {},
) {
  const page = await paginate(Notification, { tenantId, userId }, options);
  return {
    items: page.items.map((item) => serialize(item)),
    nextCursor: page.nextCursor,
  };
}

export async function markNotificationRead(
  tenantId: string,
  userId: string,
  id: string,
): Promise<void> {
  await Notification.updateOne({ _id: id, tenantId, userId }, { $set: { readAt: new Date() } });
}

export async function getNotificationSettings(tenantId: string, userId: string) {
  const settings = await NotificationSetting.findOneAndUpdate(
    { tenantId, userId },
    { $setOnInsert: { tenantId, userId } },
    { upsert: true, new: true, lean: true },
  );
  return serialize(settings);
}

export async function updateNotificationSettings(
  tenantId: string,
  userId: string,
  input: { requestUpdates?: boolean; taskReminders?: boolean; celebrations?: boolean },
) {
  const settings = await NotificationSetting.findOneAndUpdate(
    { tenantId, userId },
    { $set: input, $setOnInsert: { tenantId, userId } },
    { upsert: true, new: true, lean: true },
  );
  return serialize(settings);
}
