import { Router } from 'express';
import { authenticate, requireMfaEnrolled } from '../middleware';
import { healthRouter } from '../modules/health/health.routes';
import { onboardingRouter } from '../modules/onboarding/onboarding.routes';
import { invitesRouter } from '../modules/invites/invites.routes';
import { authRouter } from '../modules/auth/auth.routes';
import { setupRouter } from '../modules/setup/setup.routes';
import { meRouter } from '../modules/me/me.routes';
import { homeRouter } from '../modules/home/home.routes';
import { attendanceRouter } from '../modules/attendance/attendance.routes';
import { requestsRouter } from '../modules/requests/requests.routes';
import { approvalsRouter } from '../modules/approvals/approvals.routes';
import { tasksRouter } from '../modules/tasks/tasks.routes';
import { peopleRouter } from '../modules/people/people.routes';
import { leaveRouter } from '../modules/leave/leave.routes';
import { noticesRouter } from '../modules/notices/notices.routes';
import { celebrationsRouter } from '../modules/celebrations/celebrations.routes';
import { notificationsRouter } from '../modules/notifications/notifications.routes';
import { payrollRouter } from '../modules/payroll/payroll.routes';
import { remittancesRouter } from '../modules/remittances/remittances.routes';
import { payoutsRouter } from '../modules/payouts/payouts.routes';
import { documentsRouter } from '../modules/documents/documents.routes';
import { aiRouter } from '../modules/ai/ai.routes';
import { adminRouter } from '../modules/admin/admin.routes';

export const apiRouter = Router();

apiRouter.use('/health', healthRouter);

// Public: company registration portal and invite acceptance.
apiRouter.use('/onboarding', onboardingRouter);
apiRouter.use('/onboard', onboardingRouter); // legacy alias
apiRouter.use('/invites', invitesRouter);
apiRouter.use('/auth', authRouter);

// Everything below requires a signed-in user.
apiRouter.use(authenticate);
apiRouter.use(requireMfaEnrolled);

apiRouter.use('/setup', setupRouter);
apiRouter.use('/me', meRouter);
apiRouter.use('/home', homeRouter);
apiRouter.use('/attendance', attendanceRouter);
apiRouter.use('/requests', requestsRouter);
apiRouter.use('/approvals', approvalsRouter);
apiRouter.use('/tasks', tasksRouter);
apiRouter.use('/people', peopleRouter);
apiRouter.use('/leave', leaveRouter);
apiRouter.use('/notices', noticesRouter);
apiRouter.use('/celebrations', celebrationsRouter);
apiRouter.use('/notifications', notificationsRouter);
apiRouter.use('/payroll', payrollRouter);
apiRouter.use('/remittances', remittancesRouter);
apiRouter.use('/payouts', payoutsRouter);
apiRouter.use('/documents', documentsRouter);
apiRouter.use('/ai', aiRouter);
apiRouter.use('/admin', adminRouter);
