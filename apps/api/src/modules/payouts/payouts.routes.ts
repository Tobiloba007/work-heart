import { Router } from 'express';
import { z } from 'zod';
import { idempotency, requirePermission, validate } from '../../middleware';
import { sendSuccess } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import {
  flagPayout,
  getPayout,
  listPayouts,
  payPayouts,
  payoutBankFile,
  releasePayouts,
  verifyPayout,
} from '../../services/payout.service';

export const payoutsRouter = Router();

payoutsRouter.get(
  '/',
  requirePermission('finance.payout.view'),
  validate(
    z.object({
      tab: z.enum(['to-pay', 'paid']).optional(),
      limit: z.coerce.number().int().min(1).max(100).optional(),
      cursor: z.string().optional(),
    }),
    'query',
  ),
  asyncHandler(async (req, res) => sendSuccess(res, await listPayouts(req.actor!, req.query as any))),
);

payoutsRouter.get(
  '/bank-file',
  requirePermission('bankfile.export'),
  validate(z.object({ ids: z.string().min(1) }), 'query'),
  asyncHandler(async (req, res) => {
    const ids = String(req.query.ids).split(',').filter(Boolean);
    const result = await payoutBankFile(req.actor!, ids);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    return res.send(result.csv);
  }),
);

payoutsRouter.post(
  '/pay',
  requirePermission('finance.payout.pay'),
  idempotency,
  validate(z.object({ claimIds: z.array(z.string().min(1)).min(1).max(200) })),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await payPayouts(req.actor!, req.body.claimIds)),
  ),
);

payoutsRouter.post(
  '/release',
  requirePermission('finance.payout.release'),
  idempotency,
  validate(z.object({ claimIds: z.array(z.string().min(1)).min(1).max(200) })),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await releasePayouts(req.actor!, req.body.claimIds)),
  ),
);

payoutsRouter.get(
  '/:claimId',
  requirePermission('finance.payout.view'),
  asyncHandler(async (req, res) => sendSuccess(res, await getPayout(req.actor!, String(req.params.claimId)))),
);

payoutsRouter.post(
  '/:claimId/verify',
  requirePermission('finance.payout.pay'),
  validate(z.object({ verified: z.boolean(), note: z.string().max(1000).optional() })),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await verifyPayout(req.actor!, String(req.params.claimId), req.body)),
  ),
);

payoutsRouter.post(
  '/:claimId/flag',
  requirePermission('finance.payout.pay'),
  validate(z.object({ reason: z.string().trim().min(1).max(1000) })),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await flagPayout(req.actor!, String(req.params.claimId), req.body.reason)),
  ),
);
