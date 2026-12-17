import { Router } from 'express';
import { z } from 'zod';
import { requirePermission, validate } from '../../middleware';
import { sendSuccess } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import {
  listRemittances,
  remit,
  remittanceSchedule,
} from '../../services/payroll.service';

export const remittancesRouter = Router();

remittancesRouter.get(
  '/',
  requirePermission('remittance.manage'),
  asyncHandler(async (req, res) => sendSuccess(res, await listRemittances(req.actor!))),
);

remittancesRouter.post(
  '/:id/remit',
  requirePermission('remittance.manage'),
  validate(
    z.object({
      reference: z.string().trim().min(1).max(120),
      remittedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    }),
  ),
  asyncHandler(async (req, res) => sendSuccess(res, await remit(req.actor!, String(req.params.id), req.body))),
);

remittancesRouter.get(
  '/:id/schedule',
  requirePermission('remittance.manage'),
  asyncHandler(async (req, res) => {
    const result = await remittanceSchedule(req.actor!, String(req.params.id));
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    return res.send(result.csv);
  }),
);
