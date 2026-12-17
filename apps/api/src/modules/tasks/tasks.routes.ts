import { Router } from 'express';
import { z } from 'zod';
import { requirePermission, validate } from '../../middleware';
import { sendSuccess } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import {
  createTask,
  getTask,
  getTaskPeople,
  listReports,
  listTasks,
  submitReport,
  teamReports,
  updateTask,
} from '../../services/task.service';

export const tasksRouter = Router();

tasksRouter.get(
  '/',
  requirePermission('self.read'),
  validate(
    z.object({
      status: z.string().optional(),
      limit: z.coerce.number().int().min(1).max(100).optional(),
      cursor: z.string().optional(),
    }),
    'query',
  ),
  asyncHandler(async (req, res) => sendSuccess(res, await listTasks(req.actor!, req.query as any))),
);

tasksRouter.post(
  '/',
  requirePermission('task.create'),
  validate(
    z.object({
      title: z.string().trim().min(1).max(200),
      description: z.string().max(4000).optional(),
      assigneeIds: z.array(z.string().min(1)).min(1).max(100),
      leadId: z.string().optional(),
      dueAt: z.string().datetime().optional(),
      priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
      requiresDaily: z.boolean().optional(),
      requiresWeekly: z.boolean().optional(),
      requiresMonthly: z.boolean().optional(),
    }),
  ),
  asyncHandler(async (req, res) => sendSuccess(res, await createTask(req.actor!, req.body), 201)),
);

tasksRouter.get(
  '/:id',
  requirePermission('self.read'),
  asyncHandler(async (req, res) => sendSuccess(res, await getTask(req.actor!, String(req.params.id)))),
);

tasksRouter.patch(
  '/:id',
  requirePermission('task.manage'),
  validate(
    z.object({
      title: z.string().trim().min(1).max(200).optional(),
      description: z.string().max(4000).optional(),
      dueAt: z.string().datetime().optional(),
      priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
      status: z.enum(['OPEN', 'DONE', 'CANCELLED']).optional(),
      addAssigneeIds: z.array(z.string()).optional(),
      removeAssigneeIds: z.array(z.string()).optional(),
      leadId: z.string().optional(),
      requiresDaily: z.boolean().optional(),
      requiresWeekly: z.boolean().optional(),
      requiresMonthly: z.boolean().optional(),
    }),
  ),
  asyncHandler(async (req, res) => sendSuccess(res, await updateTask(req.actor!, String(req.params.id), req.body))),
);

tasksRouter.get(
  '/:id/people',
  requirePermission('self.read'),
  validate(
    z.object({
      q: z.string().optional(),
      limit: z.coerce.number().int().min(1).max(100).optional(),
      cursor: z.string().optional(),
    }),
    'query',
  ),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await getTaskPeople(req.actor!, String(req.params.id), req.query as any)),
  ),
);

tasksRouter.post(
  '/:id/reports',
  requirePermission('self.write'),
  validate(
    z.object({
      kind: z.enum(['DAILY', 'WEEKLY', 'MONTHLY']),
      periodDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
      body: z.record(z.string(), z.unknown()),
      documentId: z.string().optional(),
    }),
  ),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await submitReport(req.actor!, String(req.params.id), req.body), 201),
  ),
);

tasksRouter.get(
  '/:id/reports',
  requirePermission('self.read'),
  asyncHandler(async (req, res) => sendSuccess(res, await listReports(req.actor!, String(req.params.id)))),
);

tasksRouter.get(
  '/:id/team-reports',
  requirePermission('task.manage'),
  asyncHandler(async (req, res) => sendSuccess(res, await teamReports(req.actor!, String(req.params.id)))),
);
