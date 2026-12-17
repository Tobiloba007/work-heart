import { z } from 'zod';
import { LEAVE_STATUSES, LEAVE_TYPES } from '../constants/leave';
import { isoDateSchema } from './common';

export const createLeaveRequestSchema = z
  .object({
    type: z.enum(LEAVE_TYPES),
    startDate: isoDateSchema,
    endDate: isoDateSchema,
    reason: z.string().trim().min(1, 'Reason is required').max(1000),
  })
  .refine((value) => value.endDate >= value.startDate, {
    message: 'End date cannot be before start date',
    path: ['endDate'],
  });

export const leaveRequestSchema = z.object({
  id: z.string(),
  employeeId: z.string(),
  type: z.enum(LEAVE_TYPES),
  startDate: isoDateSchema,
  endDate: isoDateSchema,
  days: z.number().int().positive(),
  reason: z.string(),
  status: z.enum(LEAVE_STATUSES),
  reviewedBy: z.string().optional(),
  reviewedAt: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type CreateLeaveRequestInput = z.infer<typeof createLeaveRequestSchema>;
export type LeaveRequest = z.infer<typeof leaveRequestSchema>;
