import { Router } from 'express';
import { z } from 'zod';
import { requireAnyPermission, validate } from '../../middleware';
import { sendSuccess } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import {
  approve,
  delegate,
  getApproval,
  listApprovals,
  reject,
} from '../../services/request.service';

export const approvalsRouter = Router();

const approver = requireAnyPermission([
  'request.approve.step1',
  'request.approve.hr',
  'request.approve.exec',
]);

approvalsRouter.get(
  '/',
  approver,
  validate(
    z.object({
      status: z.string().optional(),
      limit: z.coerce.number().int().min(1).max(100).optional(),
      cursor: z.string().optional(),
    }),
    'query',
  ),
  asyncHandler(async (req, res) => sendSuccess(res, await listApprovals(req.actor!, req.query as any))),
);

approvalsRouter.post(
  '/delegations',
  approver,
  validate(
    z.object({
      delegateId: z.string().min(1),
      from: z.string().datetime(),
      to: z.string().datetime(),
    }),
  ),
  asyncHandler(async (req, res) => sendSuccess(res, await delegate(req.actor!, req.body), 201)),
);

approvalsRouter.get(
  '/:id',
  approver,
  asyncHandler(async (req, res) => sendSuccess(res, await getApproval(req.actor!, String(req.params.id)))),
);

approvalsRouter.post(
  '/:id/approve',
  approver,
  validate(z.object({ comment: z.string().max(1000).optional() })),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await approve(req.actor!, String(req.params.id), req.body.comment)),
  ),
);

approvalsRouter.post(
  '/:id/reject',
  approver,
  validate(z.object({ comment: z.string().trim().min(1).max(1000) })),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await reject(req.actor!, String(req.params.id), req.body.comment)),
  ),
);
