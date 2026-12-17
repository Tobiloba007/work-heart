import { z } from 'zod';
import { EMPLOYEE_STATUSES, EMPLOYMENT_TYPES } from '../constants/employment';
import { ROLES } from '../constants/roles';
import { isoDateSchema, objectIdSchema } from './common';

export const employeeSchema = z.object({
  id: z.string(),
  employeeCode: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
  phone: z.string().optional(),
  designation: z.string(),
  departmentId: z.string().optional(),
  managerId: z.string().optional(),
  role: z.enum(ROLES),
  employmentType: z.enum(EMPLOYMENT_TYPES),
  status: z.enum(EMPLOYEE_STATUSES),
  dateOfJoining: isoDateSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const createEmployeeSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required').max(80),
  lastName: z.string().trim().min(1, 'Last name is required').max(80),
  email: z.email('Enter a valid email address'),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s-]{7,20}$/, 'Enter a valid phone number')
    .optional(),
  employeeCode: z
    .string()
    .trim()
    .min(2, 'Employee code must be at least 2 characters')
    .max(20)
    .optional(),
  designation: z.string().trim().min(1, 'Designation is required').max(120),
  departmentId: objectIdSchema.optional(),
  managerId: objectIdSchema.optional(),
  role: z.enum(ROLES).default('EMPLOYEE'),
  employmentType: z.enum(EMPLOYMENT_TYPES).default('FULL_TIME'),
  status: z.enum(EMPLOYEE_STATUSES).default('PROBATION'),
  dateOfJoining: isoDateSchema,
});

export const updateEmployeeSchema = createEmployeeSchema.partial();

export type Employee = z.infer<typeof employeeSchema>;
export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
export type UpdateEmployeeInput = z.infer<typeof updateEmployeeSchema>;
