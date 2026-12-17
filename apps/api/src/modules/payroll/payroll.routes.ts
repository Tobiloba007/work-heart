import { Router } from 'express';
import { z } from 'zod';
import { idempotency, requireAnyPermission, requirePermission, validate } from '../../middleware';
import { sendSuccess } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import {
  approveRun,
  bankFile,
  createRuleSet,
  createRun,
  generatePayslips,
  getPayslip,
  getRun,
  hrReview,
  listRuleSets,
  listRuns,
  lockRun,
  recalculate,
  submitHr,
} from '../../services/payroll.service';

export const payrollRouter = Router();

const payrollViewer = requireAnyPermission([
  'payroll.prepare',
  'payroll.review',
  'payroll.view.exec',
  'payroll.summary',
]);

payrollRouter.get(
  '/runs',
  payrollViewer,
  asyncHandler(async (req, res) => sendSuccess(res, await listRuns(req.actor!))),
);

payrollRouter.post(
  '/runs',
  requirePermission('payroll.prepare'),
  validate(
    z.object({
      period: z.string().regex(/^\d{4}-\d{2}$/),
      payDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      parentRunId: z.string().optional(),
    }),
  ),
  asyncHandler(async (req, res) => sendSuccess(res, await createRun(req.actor!, req.body), 201)),
);

payrollRouter.get(
  '/runs/:id',
  payrollViewer,
  asyncHandler(async (req, res) => sendSuccess(res, await getRun(req.actor!, String(req.params.id)))),
);

payrollRouter.post(
  '/runs/:id/recalculate',
  requirePermission('payroll.prepare'),
  asyncHandler(async (req, res) => sendSuccess(res, await recalculate(req.actor!, String(req.params.id)))),
);

payrollRouter.post(
  '/runs/:id/submit-hr',
  requirePermission('payroll.prepare'),
  asyncHandler(async (req, res) => sendSuccess(res, await submitHr(req.actor!, String(req.params.id)))),
);

payrollRouter.post(
  '/runs/:id/hr-review',
  requirePermission('payroll.hr'),
  asyncHandler(async (req, res) => sendSuccess(res, await hrReview(req.actor!, String(req.params.id)))),
);

payrollRouter.post(
  '/runs/:id/approve',
  requirePermission('payroll.approve'),
  asyncHandler(async (req, res) => sendSuccess(res, await approveRun(req.actor!, String(req.params.id)))),
);

payrollRouter.post(
  '/runs/:id/lock',
  requirePermission('payroll.approve'),
  asyncHandler(async (req, res) => sendSuccess(res, await lockRun(req.actor!, String(req.params.id)))),
);

payrollRouter.post(
  '/runs/:id/payslips',
  requirePermission('payroll.prepare'),
  idempotency,
  asyncHandler(async (req, res) =>
    sendSuccess(res, await generatePayslips(req.actor!, String(req.params.id)), 201),
  ),
);

payrollRouter.get(
  '/runs/:id/payslips/:userId',
  requireAnyPermission(['payroll.prepare', 'payroll.view.exec']),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await getPayslip(req.actor!, String(req.params.id), String(req.params.userId))),
  ),
);

payrollRouter.get(
  '/runs/:id/bank-file',
  requirePermission('bankfile.export'),
  asyncHandler(async (req, res) => {
    const result = await bankFile(req.actor!, String(req.params.id));
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    return res.send(result.csv);
  }),
);

payrollRouter.get(
  '/rule-sets',
  requirePermission('payroll.rules'),
  asyncHandler(async (req, res) => sendSuccess(res, await listRuleSets(req.actor!))),
);

payrollRouter.post(
  '/rule-sets',
  requirePermission('payroll.rules'),
  validate(
    z.object({
      effectiveFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      effectiveTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
      rules: z.record(z.string(), z.unknown()),
    }),
  ),
  asyncHandler(async (req, res) => sendSuccess(res, await createRuleSet(req.actor!, req.body), 201)),
);
