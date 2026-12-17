export type RemittanceItem = {
  id: string;
  title: string;
  subtitle: string;
  paidTo: string;
  amount: number;
  dueShort: string;
  dueLong: string;
  status: string;
  statusTone: 'info' | 'warning' | 'neutral';
};

export const REMITTANCE_ITEMS: RemittanceItem[] = [
  {
    id: 'paye',
    title: 'PAYE tax',
    subtitle: "Employees' PAYE",
    paidTo: 'Lagos State Internal Revenue Service (LIRS)',
    amount: 13711793,
    dueShort: 'Thu 10 Dec',
    dueLong: 'Thu 10 Dec',
    status: 'Schedule ready',
    statusTone: 'info',
  },
  {
    id: 'pension',
    title: 'Pension',
    subtitle: '8% employee + 10% employer',
    paidTo: 'Pension fund administrators (4)',
    amount: 15633000,
    dueShort: 'Tue 8 Dec',
    dueLong: 'Tue 8 Dec',
    status: 'Due in 5 days',
    statusTone: 'warning',
  },
  {
    id: 'nhf',
    title: 'NHF',
    subtitle: '2.5% of basic pay',
    paidTo: 'Federal Mortgage Bank (FMBN)',
    amount: 1206250,
    dueShort: 'Tue 15 Dec',
    dueLong: 'Tue 15 Dec',
    status: 'Schedule ready',
    statusTone: 'info',
  },
  {
    id: 'nsitf',
    title: 'NSITF',
    subtitle: '1% of payroll, paid by the company',
    paidTo: 'Nigeria Social Insurance Trust Fund',
    amount: 965000,
    dueShort: 'Wed 16 Dec',
    dueLong: 'Wed 16 Dec',
    status: 'Schedule ready',
    statusTone: 'info',
  },
  {
    id: 'itf',
    title: 'ITF',
    subtitle: '1% of yearly payroll, set aside monthly',
    paidTo: 'Industrial Training Fund',
    amount: 965000,
    dueShort: 'Yearly · due Sep 2027',
    dueLong: 'Yearly · due Sep 2027',
    status: 'Accruing',
    statusTone: 'neutral',
  },
];

export type PensionAdministrator = {
  name: string;
  employees: number;
  employeeShare: number;
  employerShare: number;
  total: number;
};

export const PENSION_ADMINISTRATORS: PensionAdministrator[] = [
  { name: 'ARM Pension Managers', employees: 38, employeeShare: 2062688, employerShare: 2578359, total: 4641047 },
  { name: 'Stanbic IBTC Pension', employees: 31, employeeShare: 1682719, employerShare: 2103398, total: 3786117 },
  { name: 'Premium Pension', employees: 27, employeeShare: 1465594, employerShare: 1831992, total: 3297586 },
  { name: 'Leadway Pension', employees: 20, employeeShare: 1085625, employerShare: 1357031, total: 2442656 },
  { name: 'Other administrators', employees: 12, employeeShare: 651375, employerShare: 814219, total: 1465594 },
];
