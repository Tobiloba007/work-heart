import { model, models } from 'mongoose';
import { defineSchema, json } from './base';

const taskSchema = defineSchema(
  {
    title: { type: String, required: true, trim: true },
    description: String,
    createdBy: { type: String, required: true, index: true },
    dueAt: Date,
    priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], default: 'MEDIUM' },
    status: { type: String, enum: ['OPEN', 'DONE', 'CANCELLED'], default: 'OPEN', index: true },
    requiresDaily: { type: Boolean, default: true },
    requiresWeekly: { type: Boolean, default: true },
    requiresMonthly: { type: Boolean, default: false },
    completedBy: String,
    completedAt: Date,
  },
  { collection: 'tasks' },
);

const taskAssigneeSchema = defineSchema(
  {
    taskId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    isLead: { type: Boolean, default: false },
  },
  { collection: 'task_assignees' },
);
taskAssigneeSchema.index({ tenantId: 1, taskId: 1, userId: 1 }, { unique: true });

const taskReportSchema = defineSchema(
  {
    taskId: { type: String, required: true, index: true },
    authorId: { type: String, required: true, index: true },
    kind: { type: String, enum: ['DAILY', 'WEEKLY', 'MONTHLY'], required: true },
    periodDate: { type: String, required: true },
    body: { type: json, required: true },
    documentId: String,
    submittedAt: { type: Date, default: Date.now },
    onTime: { type: Boolean, default: true },
  },
  { collection: 'task_reports' },
);
taskReportSchema.index(
  { tenantId: 1, taskId: 1, authorId: 1, kind: 1, periodDate: 1 },
  { unique: true },
);

export const Task = models.Task ?? model('Task', taskSchema);
export const TaskAssignee = models.TaskAssignee ?? model('TaskAssignee', taskAssigneeSchema);
export const TaskReport = models.TaskReport ?? model('TaskReport', taskReportSchema);
