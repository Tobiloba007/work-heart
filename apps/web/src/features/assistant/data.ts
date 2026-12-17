export type ChatRole = 'user' | 'assistant';

export type ChatMessage = {
  id: number;
  role: ChatRole;
  text: string;
  source?: string;
};

// The sheet opens on the conversation in the mock, so the layout is visible at
// a glance — from here it behaves like a normal chat.
export function buildSeedMessages(firstName: string): ChatMessage[] {
  return [
    {
      id: 1,
      role: 'assistant',
      text: `Hi ${firstName} 👋 I can help with company policies, leave rules and more. What would you like to know?`,
    },
    { id: 2, role: 'user', text: 'How much leave can I carry over to next year?' },
    {
      id: 3,
      role: 'assistant',
      text: 'Staff can carry over a limited number of unused annual leave days, and they must be used within the first quarter. Ask HR if your role has an exception.',
      source: 'Leave Policy',
    },
    { id: 4, role: 'user', text: 'What does the sales team earn?' },
    {
      id: 5,
      role: 'assistant',
      text: "I can't help with that. Salary information is only available to finance and executive roles.",
    },
  ];
}

export const TRY_ASKING = [
  'What are the public holidays?',
  'How do I claim an expense?',
  'What is the remote work policy?',
  'When is payday?',
];

export const MOBILE_CHIPS = ['Public holidays', 'Expense rules'];

export const GOOD_TO_KNOW =
  "I only use information you're allowed to see, and I always show where an answer came from.";

// Keyword answers, checked in order. The first match wins, so the refusal for
// salary questions sits above nothing else that could swallow it.
const ANSWERS: { match: RegExp; text: string; source?: string }[] = [
  {
    match: /salary|salaries|earn|earning|pay ?slip/i,
    text: "I can't help with that. Salary information is only available to finance and executive roles.",
  },
  {
    match: /carry|carried|roll ?over/i,
    text: 'Staff can carry over a limited number of unused annual leave days, and they must be used within the first quarter. Ask HR if your role has an exception.',
    source: 'Leave Policy',
  },
  {
    match: /public holiday|holidays/i,
    text: 'We observe the federal public holidays, plus two company days in December. The calendar lists every date your team is off.',
    source: 'Holiday Calendar',
  },
  {
    match: /expense|reimburse|receipt/i,
    text: 'Send an expense claim with the amount, the date and a receipt photo. Your Line Manager and HR approve it, then Finance pays out with the next payroll run.',
    source: 'Expense Policy',
  },
  {
    match: /remote|work from home|wfh/i,
    text: 'You can work remotely up to two days a week, agreed with your Line Manager. Fully remote weeks need HR sign-off.',
    source: 'Remote Work Policy',
  },
  {
    match: /payday|pay day|salary date|paid/i,
    text: 'Salaries land on the 25th of every month, or the last working day before it when the 25th falls on a weekend.',
    source: 'Payroll Calendar',
  },
  {
    match: /leave|days off|time off|holiday balance/i,
    text: 'You get 20 days of annual leave a year, and your balance is on the Requests page. Unused days carry over as described in the Leave Policy.',
    source: 'Leave Policy',
  },
];

export function answerFor(question: string): { text: string; source?: string } {
  const found = ANSWERS.find((answer) => answer.match.test(question));

  return (
    found ?? {
      text: "I don't have that in the handbook yet. Try rewording it, or ask HR and I'll log the gap.",
    }
  );
}
