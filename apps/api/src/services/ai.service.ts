import { AiQuery } from '../models';
import { can, type Permission } from '../rbac';
import { sha256 } from '../utils/crypto';

interface ActorLike {
  tenantId: string;
  userId: string;
  roles: string[];
  permissions: Set<Permission>;
  user: Record<string, any>;
}

const SALARY_PATTERN = /\b(salary|salaries|pay|paid|payslip|compensation|net pay|gross|paye|pension)\b/i;

const ANSWERS: Array<{ pattern: RegExp; answer: string; citation: string }> = [
  {
    pattern: /holiday|public holiday|closure/i,
    answer:
      'Public holidays and company closure days are shown on your Calendar. They are excluded from leave working-day counts and do not break your clock-in streak.',
    citation: 'Source: Leave Policy',
  },
  {
    pattern: /expense|claim|receipt|reimburse/i,
    answer:
      'Expense claims need a receipt (PDF, JPG or PNG up to 10 MB). Each entry becomes its own request, so one problem does not block the others. Claims above the executive limit also need the CEO step.',
    citation: 'Source: Expense Policy',
  },
  {
    pattern: /leave|annual|sick|casual|balance/i,
    answer:
      'Your leave balance is on your Profile and in the leave form. Annual leave is 20 days, sick leave 10 and casual leave 5 by default. Working days exclude weekends, public holidays and closure days.',
    citation: 'Source: Leave Policy',
  },
  {
    pattern: /clock|attendance|remote|office/i,
    answer:
      'Clock in from Home. Your location is checked against the office geofence or allow-listed IP ranges. If you are working remotely, choose Remote so the day is recorded correctly.',
    citation: 'Source: Attendance Policy',
  },
];

export async function chat(actor: ActorLike, message: string) {
  const question = message.trim();
  if (!question) throw new Error('Ask a question');

  const asksSalary = SALARY_PATTERN.test(question);
  if (asksSalary && !can(actor, 'ai.salary')) {
    await AiQuery.create({
      tenantId: actor.tenantId,
      userId: actor.userId,
      questionHash: sha256(question),
      refused: true,
      toolsUsed: [],
    });
    return {
      refused: true,
      answer:
        "I can't help with that. Salary information is only available to finance and executive roles.",
      citations: [],
    };
  }

  const match = ANSWERS.find((entry) => entry.pattern.test(question));
  const answer = match
    ? match.answer
    : 'I can help with leave, expenses, attendance, holidays and company policies. Ask me about one of those and I will point you to the right place.';

  await AiQuery.create({
    tenantId: actor.tenantId,
    userId: actor.userId,
    questionHash: sha256(question),
    refused: false,
    toolsUsed: match ? ['policy_search'] : [],
  });

  return {
    refused: false,
    answer,
    citations: match ? [match.citation] : [],
  };
}
