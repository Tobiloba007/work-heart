import { Router } from 'express';
import { z } from 'zod';
import { requirePermission, validate } from '../../middleware';
import { sendSuccess } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import {
  addHoliday,
  adjustLeaveBalance,
  createLeaveType,
  listHolidays,
  listLeaveTypes,
  removeHoliday,
  updateLeaveType,
} from '../../services/leave.service';

export const leaveRouter = Router();

leaveRouter.get(
  '/types',
  requirePermission('self.read'),
  asyncHandler(async (req, res) => sendSuccess(res, await listLeaveTypes(req.actor!))),
);

leaveRouter.post(
  '/types',
  requirePermission('people.write'),
  validate(
    z.object({
      code: z.string().trim().min(2).max(40),
      name: z.string().trim().min(1).max(120),
      annualDays: z.coerce.number().int().min(0).max(365),
      needsNoteAfterDays: z.coerce.number().int().min(0).max(365).nullable().optional(),
    }),
  ),
  asyncHandler(async (req, res) => sendSuccess(res, await createLeaveType(req.actor!, req.body), 201)),
);

leaveRouter.patch(
  '/types/:id',
  requirePermission('people.write'),
  validate(
    z.object({
      name: z.string().trim().min(1).max(120).optional(),
      annualDays: z.coerce.number().int().min(0).max(365).optional(),
      needsNoteAfterDays: z.coerce.number().int().min(0).max(365).nullable().optional(),
    }),
  ),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await updateLeaveType(req.actor!, String(req.params.id), req.body)),
  ),
);

leaveRouter.get(
  '/holidays',
  requirePermission('self.read'),
  validate(z.object({ year: z.coerce.number().int().min(2000).max(2100).optional() }), 'query'),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await listHolidays(req.actor!, req.query.year as number | undefined)),
  ),
);

leaveRouter.post(
  '/holidays',
  requirePermission('people.write'),
  validate(
    z.object({
      day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      name: z.string().trim().min(1).max(120),
      kind: z.enum(['PUBLIC_HOLIDAY', 'CLOSURE']).optional(),
    }),
  ),
  asyncHandler(async (req, res) => sendSuccess(res, await addHoliday(req.actor!, req.body), 201)),
);

leaveRouter.delete(
  '/holidays/:id',
  requirePermission('people.write'),
  asyncHandler(async (req, res) => sendSuccess(res, await removeHoliday(req.actor!, String(req.params.id)))),
);

leaveRouter.put(
  '/balances/:userId',
  requirePermission('people.write'),
  validate(
    z.object({
      leaveTypeId: z.string().min(1),
      year: z.coerce.number().int().min(2000).max(2100),
      granted: z.coerce.number().int().min(0).max(365).optional(),
      carriedOver: z.coerce.number().int().min(0).max(365).optional(),
      used: z.coerce.number().int().min(0).max(365).optional(),
    }),
  ),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await adjustLeaveBalance(req.actor!, String(req.params.userId), req.body)),
  ),
);
