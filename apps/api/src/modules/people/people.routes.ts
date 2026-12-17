import { Router } from 'express';
import { z } from 'zod';
import { requirePermission, validate } from '../../middleware';
import { sendSuccess } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendPasswordResetEmail } from '../../services/auth.service';
import {
  assignablePeople,
  createAccessChangeRequest,
  createDepartment,
  createPerson,
  decideAccessChangeRequest,
  directory,
  getPerson,
  grantRole,
  listAccessChangeRequests,
  listDepartments,
  listPeople,
  offboard,
  revokeRole,
  teamMembers,
  updateOffboardChecklist,
  updatePerson,
} from '../../services/user.service';

export const peopleRouter = Router();

peopleRouter.get(
  '/directory',
  requirePermission('self.read'),
  validate(
    z.object({
      q: z.string().optional(),
      limit: z.coerce.number().int().min(1).max(100).optional(),
      cursor: z.string().optional(),
    }),
    'query',
  ),
  asyncHandler(async (req, res) => sendSuccess(res, await directory(req.actor!, req.query as any))),
);

peopleRouter.get(
  '/team/members',
  requirePermission('team.read'),
  asyncHandler(async (req, res) => sendSuccess(res, await teamMembers(req.actor!))),
);

peopleRouter.get(
  '/assignable-people',
  requirePermission('task.create'),
  validate(
    z.object({
      scope: z.enum(['team', 'everyone']).optional(),
      q: z.string().optional(),
    }),
    'query',
  ),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await assignablePeople(req.actor!, req.query as any)),
  ),
);

peopleRouter.get(
  '/departments',
  requirePermission('self.read'),
  asyncHandler(async (req, res) => sendSuccess(res, await listDepartments(req.actor!.tenantId))),
);

peopleRouter.post(
  '/departments',
  requirePermission('tenant.admin'),
  validate(z.object({ name: z.string().trim().min(1).max(120) })),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await createDepartment(req.actor!.tenantId, req.body.name), 201),
  ),
);

peopleRouter.get(
  '/people',
  requirePermission('people.read.all'),
  validate(
    z.object({
      status: z.string().optional(),
      dept: z.string().optional(),
      q: z.string().optional(),
      limit: z.coerce.number().int().min(1).max(100).optional(),
      cursor: z.string().optional(),
    }),
    'query',
  ),
  asyncHandler(async (req, res) => sendSuccess(res, await listPeople(req.actor!, req.query as any))),
);

peopleRouter.post(
  '/people',
  requirePermission('people.write'),
  validate(
    z.object({
      firstName: z.string().trim().min(1).max(80),
      lastName: z.string().trim().min(1).max(80),
      email: z.string().email(),
      phone: z.string().trim().max(30).optional(),
      jobTitle: z.string().trim().min(1).max(120),
      departmentId: z.string().optional(),
      lineManagerId: z.string().optional(),
      hireDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      employmentType: z.enum(['PERMANENT', 'CONTRACT', 'INTERN']).optional(),
      role: z.enum(['employee', 'line_manager']).optional(),
      contractEndDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    }),
  ),
  asyncHandler(async (req, res) => sendSuccess(res, await createPerson(req.actor!, req.body), 201)),
);

peopleRouter.get(
  '/people/:id',
  requirePermission('self.read'),
  asyncHandler(async (req, res) => sendSuccess(res, await getPerson(req.actor!, String(req.params.id)))),
);

peopleRouter.patch(
  '/people/:id',
  requirePermission('people.write'),
  validate(z.record(z.string(), z.unknown())),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await updatePerson(req.actor!, String(req.params.id), req.body)),
  ),
);

peopleRouter.post(
  '/people/:id/password-reset-email',
  requirePermission('people.write'),
  asyncHandler(async (req, res) =>
    sendSuccess(
      res,
      await sendPasswordResetEmail({
        tenantId: req.actor!.tenantId,
        userId: String(req.params.id),
        actorId: req.actor!.userId,
      }),
    ),
  ),
);

peopleRouter.post(
  '/people/:id/offboard',
  requirePermission('people.offboard'),
  validate(
    z.object({
      lastWorkingDay: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      reason: z.string().trim().min(1).max(1000),
      checklist: z.array(z.string()).optional(),
    }),
  ),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await offboard(req.actor!, String(req.params.id), req.body)),
  ),
);

peopleRouter.patch(
  '/people/:id/offboard/checklist/:item',
  requirePermission('people.offboard'),
  validate(z.object({ done: z.boolean() })),
  asyncHandler(async (req, res) =>
    sendSuccess(
      res,
      await updateOffboardChecklist(req.actor!, String(req.params.id), String(req.params.item), req.body.done),
    ),
  ),
);

peopleRouter.post(
  '/access-change-requests',
  requirePermission('access.request'),
  validate(
    z.object({
      targetUserId: z.string().min(1),
      requestedRole: z.string().min(1),
      reason: z.string().max(1000).optional(),
    }),
  ),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await createAccessChangeRequest(req.actor!, req.body), 201),
  ),
);

peopleRouter.get(
  '/admin/access-change-requests',
  requirePermission('access.grant'),
  asyncHandler(async (req, res) => sendSuccess(res, await listAccessChangeRequests(req.actor!))),
);

peopleRouter.post(
  '/admin/access-change-requests/:id/decide',
  requirePermission('access.grant'),
  validate(z.object({ decision: z.enum(['APPROVED', 'REJECTED']) })),
  asyncHandler(async (req, res) =>
    sendSuccess(
      res,
      await decideAccessChangeRequest(req.actor!, String(req.params.id), req.body.decision),
    ),
  ),
);

peopleRouter.post(
  '/admin/users/:id/roles',
  requirePermission('access.grant'),
  validate(z.object({ role: z.string().min(1), confirmed: z.boolean() })),
  asyncHandler(async (req, res) =>
    sendSuccess(
      res,
      await grantRole(req.actor!, String(req.params.id), req.body.role, req.body.confirmed),
      201,
    ),
  ),
);

peopleRouter.delete(
  '/admin/users/:id/roles/:role',
  requirePermission('access.grant'),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await revokeRole(req.actor!, String(req.params.id), String(req.params.role))),
  ),
);
