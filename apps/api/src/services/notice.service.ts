import { Notice, NoticeAcknowledgement, User } from '../models';
import { ApiError } from '../utils/ApiError';
import { toIsoDate } from '../utils/dates';
import { serialize } from '../utils/serialize';
import { notify } from './notification.service';
import { writeAudit } from './audit.service';

export async function listActiveNotices(actor: { tenantId: string; userId: string; user: Record<string, any> }) {
  const today = toIsoDate(new Date());
  const notices = await Notice.find({
    tenantId: actor.tenantId,
    status: 'LIVE',
    $and: [
      { $or: [{ showUntil: null }, { showUntil: { $gte: today } }] },
      { $or: [{ audienceDepartmentId: null }, { audienceDepartmentId: actor.user.departmentId }] },
    ],
  })
    .sort({ postedAt: -1 })
    .lean();

  const acks = await NoticeAcknowledgement.find({
    tenantId: actor.tenantId,
    userId: actor.userId,
    noticeId: { $in: notices.map((notice) => String(notice._id)) },
  }).lean();
  const acked = new Set(acks.map((ack) => String(ack.noticeId)));

  return notices.map((notice) => ({
    ...serialize(notice),
    acknowledged: acked.has(String(notice._id)),
  }));
}

export async function acknowledgeNotice(
  actor: { tenantId: string; userId: string },
  id: string,
) {
  const notice = await Notice.findOne({ _id: id, tenantId: actor.tenantId }).lean();
  if (!notice) throw ApiError.notFound('Notice not found');

  await NoticeAcknowledgement.findOneAndUpdate(
    { tenantId: actor.tenantId, noticeId: id, userId: actor.userId },
    { $setOnInsert: { tenantId: actor.tenantId, noticeId: id, userId: actor.userId } },
    { upsert: true },
  );
  return { acknowledged: true };
}

export async function postNotice(
  actor: { tenantId: string; userId: string },
  input: {
    title: string;
    body: string;
    audienceDepartmentId?: string;
    requiresAck?: boolean;
    showUntil?: string;
    status?: 'DRAFT' | 'LIVE';
  },
) {
  const notice = await Notice.create({
    tenantId: actor.tenantId,
    title: input.title,
    body: input.body,
    audienceDepartmentId: input.audienceDepartmentId,
    requiresAck: input.requiresAck ?? true,
    showUntil: input.showUntil,
    status: input.status ?? 'LIVE',
    postedBy: actor.userId,
    postedAt: new Date(),
  });

  if (notice.status === 'LIVE') {
    const audience = await User.find({
      tenantId: actor.tenantId,
      status: 'ACTIVE',
      ...(input.audienceDepartmentId ? { departmentId: input.audienceDepartmentId } : {}),
    }).lean();
    await Promise.all(
      audience.map((user) =>
        notify({
          tenantId: actor.tenantId,
          userId: String(user._id),
          type: 'notice.posted',
          title: input.title,
          body: input.body.slice(0, 160),
          link: '/notices',
        }),
      ),
    );
  }

  return serialize(notice);
}

export async function manageNotices(actor: { tenantId: string }) {
  const notices = await Notice.find({ tenantId: actor.tenantId }).sort({ postedAt: -1 }).lean();
  const audience = await User.countDocuments({ tenantId: actor.tenantId, status: 'ACTIVE' });
  const acks = await NoticeAcknowledgement.aggregate([
    { $match: { tenantId: actor.tenantId } },
    { $group: { _id: '$noticeId', count: { $sum: 1 } } },
  ]);
  const ackMap = new Map(acks.map((row) => [String(row._id), Number(row.count)]));

  return notices.map((notice) => {
    const read = ackMap.get(String(notice._id)) ?? 0;
    return {
      ...serialize(notice),
      readCount: read,
      audienceCount: audience,
      progress: audience === 0 ? 0 : Math.round((read / audience) * 100),
    };
  });
}

export async function remindNotice(actor: { tenantId: string }, id: string) {
  const notice = await Notice.findOne({ _id: id, tenantId: actor.tenantId }).lean();
  if (!notice) throw ApiError.notFound('Notice not found');

  const audience = await User.find({
    tenantId: actor.tenantId,
    status: 'ACTIVE',
    ...(notice.audienceDepartmentId ? { departmentId: notice.audienceDepartmentId } : {}),
  }).lean();
  const acks = await NoticeAcknowledgement.find({
    tenantId: actor.tenantId,
    noticeId: id,
  }).lean();
  const acked = new Set(acks.map((ack) => String(ack.userId)));
  const missing = audience.filter((user) => !acked.has(String(user._id)));

  await Promise.all(
    missing.map((user) =>
      notify({
        tenantId: actor.tenantId,
        userId: String(user._id),
        type: 'notice.reminder',
        title: `Reminder: ${notice.title}`,
        body: 'Please confirm you have read this notice.',
        link: '/notices',
      }),
    ),
  );

  return { reminded: missing.length };
}

export async function updateNotice(
actor: { tenantId: string; userId: string },
id: string,
patch: {
title?: string;
body?: string;
audienceDepartmentId?: string | null;
requiresAck?: boolean;
showUntil?: string | null;
status?: 'DRAFT' | 'LIVE' | 'ENDED';
},
) {
const update: Record<string, unknown> = {};
for (const key of ['title', 'body', 'audienceDepartmentId', 'requiresAck', 'showUntil', 'status'] as const) {
if (patch[key] !== undefined) update[key] = patch[key];
}

const notice = await Notice.findOneAndUpdate(
{ _id: id, tenantId: actor.tenantId },
{ $set: update },
{ new: true, lean: true },
);
if (!notice) throw ApiError.notFound('Notice not found');

await writeAudit({
tenantId: actor.tenantId,
actorId: actor.userId,
action: 'notice.updated',
entityType: 'notice',
entityId: id,
metadata: { fields: Object.keys(update) },
});

return serialize(notice);
}

export async function endNotice(actor: { tenantId: string; userId: string }, id: string) {
const notice = await Notice.findOneAndUpdate(
{ _id: id, tenantId: actor.tenantId },
{ $set: { status: 'ENDED' } },
{ new: true, lean: true },
);
if (!notice) throw ApiError.notFound('Notice not found');

await writeAudit({
tenantId: actor.tenantId,
actorId: actor.userId,
action: 'notice.ended',
entityType: 'notice',
entityId: id,
});

return serialize(notice);
}
