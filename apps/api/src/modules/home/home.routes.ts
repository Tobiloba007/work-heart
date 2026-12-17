import { Router } from 'express';
import { requirePermission } from '../../middleware';
import { sendSuccess } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { getHome } from '../../services/home.service';

export const homeRouter = Router();

homeRouter.get(
  '/',
  requirePermission('self.read'),
  asyncHandler(async (req, res) => sendSuccess(res, await getHome(req.actor!))),
);
