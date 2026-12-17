import { Router } from 'express';
import { requirePermission } from '../../middleware';
import { sendSuccess } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { Document } from '../../models';
import { ApiError } from '../../utils/ApiError';
import { serialize } from '../../utils/serialize';

export const documentsRouter = Router();

documentsRouter.get(
  '/:id',
  requirePermission('self.read'),
  asyncHandler(async (req, res) => {
    const document = await Document.findOne({
      _id: String(req.params.id),
      tenantId: req.actor!.tenantId,
    }).lean();
    if (!document) throw ApiError.notFound('Document not found');

    const isOwner = String(document.ownerId) === req.actor!.userId;
    const canReadAll = req.actor!.permissions.has('people.read.all');
    const canReadExec = req.actor!.permissions.has('people.read.exec');
    if (!isOwner && !canReadAll && !canReadExec) throw ApiError.notFound('Document not found');
    if (document.isExecutive && !canReadExec && !isOwner) throw ApiError.notFound('Document not found');

    return sendSuccess(res, serialize(document));
  }),
);

documentsRouter.get(
  '/:id/download',
  requirePermission('self.read'),
  asyncHandler(async (req, res) => {
    const document = await Document.findOne({
      _id: String(req.params.id),
      tenantId: req.actor!.tenantId,
    }).lean();
    if (!document) throw ApiError.notFound('Document not found');

    const isOwner = String(document.ownerId) === req.actor!.userId;
    const canReadAll = req.actor!.permissions.has('people.read.all');
    const canReadExec = req.actor!.permissions.has('people.read.exec');
    if (!isOwner && !canReadAll && !canReadExec) throw ApiError.notFound('Document not found');
    if (document.isExecutive && !canReadExec && !isOwner) throw ApiError.notFound('Document not found');

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${document.name}"`);
    return res.send(
      `WorkHeart document\nName: ${document.name}\nCategory: ${document.category}\nStorage key: ${document.storageKey}\n`,
    );
  }),
);
