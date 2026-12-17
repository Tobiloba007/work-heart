import { Router } from 'express';
import { z } from 'zod';
import { requirePermission, validate } from '../../middleware';
import { sendSuccess } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import {
  calendar,
  clock,
  companyLeaveHeat,
  getStreak,
  syncOffline,
  teamCalendar,
personCalendar,
} from '../../services/attendance.service';

export const attendanceRouter = Router();

const clockSchema = z.object({
  deviceTime: z.string().datetime().optional(),
  coordinates: z.object({ lat: z.number(), lng: z.number() }).optional(),
  workMode: z.enum(['office', 'remote']).optional(),
  source: z.string().max(20).optional(),
  officeLocationId: z.string().optional(),
});

attendanceRouter.post(
  '/clock-in',
  requirePermission('attendance.clock'),
  validate(clockSchema),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await clock(req.actor!, 'CLOCK_IN', { ...req.body, ip: req.ip }), 201),
  ),
);

attendanceRouter.post(
  '/clock-out',
  requirePermission('attendance.clock'),
  validate(clockSchema),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await clock(req.actor!, 'CLOCK_OUT', { ...req.body, ip: req.ip }), 201),
  ),
);

attendanceRouter.post(
  '/sync',
  requirePermission('attendance.clock'),
  validate(
    z.object({
      events: z
        .array(
          z.object({
            kind: z.enum(['CLOCK_IN', 'CLOCK_OUT']),
            occurredAt: z.string().datetime(),
            deviceTime: z.string().datetime().optional(),
            workMode: z.enum(['office', 'remote']).optional(),
            source: z.string().max(20).optional(),
          }),
        )
        .min(1)
        .max(200),
    }),
  ),
  asyncHandler(async (req, res) => sendSuccess(res, await syncOffline(req.actor!, req.body.events))),
);

attendanceRouter.get(
  '/calendar',
  requirePermission('self.read'),
  validate(z.object({ month: z.string().regex(/^\d{4}-\d{2}$/) }), 'query'),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await calendar(req.actor!, String(req.query.month))),
  ),
);

attendanceRouter.get(
  '/team/calendar',
  requirePermission('team.read'),
  validate(z.object({ month: z.string().regex(/^\d{4}-\d{2}$/) }), 'query'),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await teamCalendar(req.actor!, String(req.query.month))),
  ),
);

attendanceRouter.get(
  '/company/leave-heat',
  requirePermission('people.read.all'),
  validate(z.object({ month: z.string().regex(/^\d{4}-\d{2}$/) }), 'query'),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await companyLeaveHeat(req.actor!, String(req.query.month))),
  ),
);

attendanceRouter.get(
  '/people/:userId/calendar',
requirePermission('people.read.all'),
validate(z.object({ month: z.string().regex(/^\d{4}-\d{2}$/) }), 'query'),
asyncHandler(async (req, res) =>
sendSuccess(res, await personCalendar(req.actor!, String(req.params.userId), String(req.query.month))),
),
);

attendanceRouter.get(
'/streak',
  requirePermission('self.read'),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await getStreak(req.actor!.tenantId, req.actor!.userId)),
  ),
);
