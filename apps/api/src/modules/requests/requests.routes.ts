import { Router } from 'express';
import { z } from 'zod';
import { requirePermission, validate } from '../../middleware';
import { sendSuccess } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import {
  cancelRequest,
  createAttendanceCorrections,
  createEquipment,
  createExpenses,
  createLeave,
  getRequest,
  leaveBalanceFor,
  listRequests,
  resubmitRequest,
  upcomingLeave,
} from '../../services/request.service';

export const requestsRouter = Router();

requestsRouter.get(
  '/',
  requirePermission('self.read'),
  validate(
    z.object({
      type: z.string().optional(),
      status: z.string().optional(),
      limit: z.coerce.number().int().min(1).max(100).optional(),
      cursor: z.string().optional(),
    }),
    'query',
  ),
  asyncHandler(async (req, res) => sendSuccess(res, await listRequests(req.actor!, req.query as any))),
);

requestsRouter.get(
  '/balances',
  requirePermission('self.read'),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await leaveBalanceFor(req.actor!.tenantId, req.actor!.userId)),
  ),
);

requestsRouter.get(
  '/upcoming',
  requirePermission('self.read'),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await upcomingLeave(req.actor!.tenantId, req.actor!.userId)),
  ),
);

requestsRouter.post(
  '/leave',
  requirePermission('request.create'),
  validate(
    z.object({
      leaveTypeId: z.string().optional(),
      type: z.string().optional(),
      startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      reason: z.string().trim().min(1).max(1000),
      documentId: z.string().optional(),
    }),
  ),
  asyncHandler(async (req, res) => sendSuccess(res, await createLeave(req.actor!, req.body), 201)),
);

requestsRouter.post(
  '/expenses',
  requirePermission('request.create'),
  validate(
    z.object({
      entries: z
        .array(
          z.object({
            category: z.enum(['TRAVEL', 'MEALS', 'OFFICE_SUPPLIES', 'OTHER']),
            amountKobo: z.coerce.number().int().positive(),
            spentOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
            description: z.string().trim().min(1).max(1000),
            receiptDocumentId: z.string().min(1),
          }),
        )
        .min(1)
        .max(50),
    }),
  ),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await createExpenses(req.actor!, req.body.entries), 201),
  ),
);

requestsRouter.post(
  '/equipment',
  requirePermission('request.create'),
  validate(
    z.object({
      entries: z
        .array(
          z.object({
            item: z.string().trim().min(1).max(200),
            reason: z.string().trim().min(1).max(1000),
            urgency: z.enum(['NORMAL', 'URGENT']).optional(),
            estimatedCostKobo: z.coerce.number().int().min(0).optional(),
          }),
        )
        .min(1)
        .max(50),
    }),
  ),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await createEquipment(req.actor!, req.body.entries), 201),
  ),
);

requestsRouter.post(
  '/attendance',
  requirePermission('request.create'),
  validate(
    z.object({
      entries: z
        .array(
          z.object({
            day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
            issue: z.enum(['FORGOT_IN', 'FORGOT_OUT', 'WRONG_TIME', 'WRONG_PLACE']),
            correctTime: z.string().regex(/^\d{2}:\d{2}$/),
            reason: z.string().trim().min(1).max(1000),
          }),
        )
        .min(1)
        .max(50),
    }),
  ),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await createAttendanceCorrections(req.actor!, req.body.entries), 201),
  ),
);

requestsRouter.get(
  '/:id',
  requirePermission('self.read'),
  asyncHandler(async (req, res) => sendSuccess(res, await getRequest(req.actor!, String(req.params.id)))),
);

requestsRouter.post(
  '/:id/cancel',
  requirePermission('self.write'),
  asyncHandler(async (req, res) => sendSuccess(res, await cancelRequest(req.actor!, String(req.params.id)))),
);

requestsRouter.post(
  '/:id/resubmit',
  requirePermission('self.write'),
  validate(z.object({ reason: z.string().max(1000).optional() })),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await resubmitRequest(req.actor!, String(req.params.id), req.body), 201),
  ),
);
