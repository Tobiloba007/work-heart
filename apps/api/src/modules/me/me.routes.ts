import { Router } from 'express';
import { z } from 'zod';
import { requirePermission, validate } from '../../middleware';
import { sendSuccess } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { payslipDownload } from '../../services/payroll.service';
import {
  getDocuments,
  getMe,
  getPayslips,
  updateEmergencyContact,
  updateMe,
  updatePhoto,
  uploadDocument,
} from '../../services/user.service';
import {
  getNotificationSettings,
  updateNotificationSettings,
} from '../../services/notification.service';

export const meRouter = Router();

meRouter.get(
  '/',
  requirePermission('self.read'),
  asyncHandler(async (req, res) => sendSuccess(res, await getMe(req.actor!))),
);

meRouter.patch(
  '/',
  requirePermission('self.write'),
  validate(z.record(z.string(), z.unknown())),
  asyncHandler(async (req, res) => sendSuccess(res, await updateMe(req.actor!, req.body))),
);

meRouter.put(
  '/photo',
  requirePermission('self.write'),
  validate(z.object({ photoUrl: z.string().url() })),
  asyncHandler(async (req, res) => sendSuccess(res, await updatePhoto(req.actor!, req.body.photoUrl))),
);

meRouter.put(
  '/emergency-contact',
  requirePermission('self.write'),
  validate(
    z.object({
      name: z.string().trim().min(1).max(120),
      relationship: z.string().trim().min(1).max(80),
      phone: z.string().trim().min(7).max(30),
    }),
  ),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await updateEmergencyContact(req.actor!, req.body)),
  ),
);

meRouter.get(
  '/payslips',
  requirePermission('self.read'),
  asyncHandler(async (req, res) => sendSuccess(res, await getPayslips(req.actor!))),
);

meRouter.get(
  '/payslips/:id/download',
  requirePermission('self.read'),
  asyncHandler(async (req, res) => {
    const result = await payslipDownload(req.actor!, String(req.params.id));
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    return res.send(result.text);
  }),
);

meRouter.get(
  '/documents',
  requirePermission('self.read'),
  asyncHandler(async (req, res) => sendSuccess(res, await getDocuments(req.actor!))),
);

meRouter.post(
  '/documents',
  requirePermission('self.write'),
  validate(
    z.object({
      name: z.string().trim().min(1).max(200),
      category: z.string().trim().min(1).max(60),
      mimeType: z.string().trim().min(1).max(120),
      sizeBytes: z.coerce.number().int().positive(),
      dataBase64: z.string().optional(),
      isExecutive: z.boolean().optional(),
    }),
  ),
  asyncHandler(async (req, res) => sendSuccess(res, await uploadDocument(req.actor!, req.body), 201)),
);

meRouter.get(
  '/notification-settings',
  requirePermission('self.read'),
  asyncHandler(async (req, res) =>
    sendSuccess(res, await getNotificationSettings(req.actor!.tenantId, req.actor!.userId)),
  ),
);

meRouter.patch(
  '/notification-settings',
  requirePermission('self.write'),
  validate(
    z.object({
      requestUpdates: z.boolean().optional(),
      taskReminders: z.boolean().optional(),
      celebrations: z.boolean().optional(),
    }),
  ),
  asyncHandler(async (req, res) =>
    sendSuccess(
      res,
      await updateNotificationSettings(req.actor!.tenantId, req.actor!.userId, req.body),
    ),
  ),
);
