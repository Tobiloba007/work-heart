export type PayrollEmployee = {
  name: string;
  mobileName?: string;
  role: string;
  initials: string;
  tint: string;
  gross: number;
  paye: number;
  pension: number;
  nhf: number;
  net: number;
  employerPension: number;
  nsitf: number;
  itf: number;
};

export const PAYROLL_EMPLOYEES: PayrollEmployee[] = [
  {
    name: 'Funmi Adebisi',
    mobileName: 'Ada Okafor',
    role: 'Payroll Officer',
    initials: 'AO',
    tint: 'bg-[#e8eef7] text-[#3f5d86]',
    gross: 650000,
    paye: 89614,
    pension: 46800,
    nhf: 8125,
    net: 505462,
    employerPension: 58500,
    nsitf: 6500,
    itf: 6500,
  },
  {
    name: 'Emeka Nwosu',
    role: 'Line Manager',
    initials: 'EN',
    tint: 'bg-[#e9e7fb] text-[#5b4bb7]',
    gross: 1200000,
    paye: 183206,
    pension: 86400,
    nhf: 15000,
    net: 915394,
    employerPension: 108000,
    nsitf: 12000,
    itf: 12000,
  },
  {
    name: 'Tunde Bello',
    role: 'Software Engineer',
    initials: 'TB',
    tint: 'bg-[#fbead2] text-[#9a6116]',
    gross: 900000,
    paye: 130811,
    pension: 64800,
    nhf: 11250,
    net: 693139,
    employerPension: 81000,
    nsitf: 9000,
    itf: 9000,
  },
  {
    name: 'Chioma Obi',
    role: 'Marketing Lead',
    initials: 'CO',
    tint: 'bg-[#f9e1e7] text-[#a83250]',
    gross: 1000000,
    paye: 147290,
    pension: 72000,
    nhf: 12500,
    net: 768210,
    employerPension: 90000,
    nsitf: 10000,
    itf: 10000,
  },
  {
    name: 'Hauwa Garba',
    role: 'Operations Coordinator',
    initials: 'HG',
    tint: 'bg-[#dff0e9] text-[#166f5c]',
    gross: 480000,
    paye: 61599,
    pension: 34560,
    nhf: 6000,
    net: 377841,
    employerPension: 43200,
    nsitf: 4800,
    itf: 4800,
  },
  {
    name: 'Funke Adebayo',
    role: 'Product Manager',
    initials: 'FA',
    tint: 'bg-[#e5e8f9] text-[#3f51a0]',
    gross: 1100000,
    paye: 163980,
    pension: 79200,
    nhf: 13750,
    net: 843070,
    employerPension: 99000,
    nsitf: 11000,
    itf: 11000,
  },
  {
    name: 'Kunle Ajayi',
    role: 'Illustrator',
    initials: 'KA',
    tint: 'bg-[#e9e7fb] text-[#5b4bb7]',
    gross: 420000,
    paye: 51712,
    pension: 30240,
    nhf: 5250,
    net: 332798,
    employerPension: 37800,
    nsitf: 4200,
    itf: 4200,
  },
  {
    name: 'Amina Yusuf',
    role: 'QA Engineer',
    initials: 'AY',
    tint: 'bg-[#dff0e9] text-[#166f5c]',
    gross: 700000,
    paye: 97853,
    pension: 50400,
    nhf: 8750,
    net: 542997,
    employerPension: 63000,
    nsitf: 7000,
    itf: 7000,
  },
  {
    name: 'David Mensah',
    role: 'Finance Analyst',
    initials: 'DM',
    tint: 'bg-[#fbead2] text-[#9a6116]',
    gross: 520000,
    paye: 68191,
    pension: 37440,
    nhf: 6500,
    net: 407869,
    employerPension: 46800,
    nsitf: 5200,
    itf: 5200,
  },
  {
    name: 'Obinna Okoye',
    role: 'Sales Executive',
    initials: 'OO',
    tint: 'bg-[#f9e1e7] text-[#a83250]',
    gross: 600000,
    paye: 81374,
    pension: 43200,
    nhf: 7500,
    net: 467926,
    employerPension: 54000,
    nsitf: 6000,
    itf: 6000,
  },
];

export function payrollEmployeeSlug(name: string) {
  return name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export const PAYROLL_TOTALS = {
  gross: 96500000,
  paye: 13711793,
  pension: 6948000,
  nhf: 1206250,
  net: 74633957,
  employerPension: 8685000,
  nsitf: 965000,
} as const;

export const PAYE_BANDS = [
  { label: 'First ₦800,000', rate: '0%' },
  { label: 'Next ₦2,200,000', rate: '15%' },
  { label: 'Next ₦9,000,000', rate: '18%' },
  { label: 'Next ₦13,000,000', rate: '21%' },
  { label: 'Next ₦25,000,000', rate: '23%' },
  { label: 'Above ₦50,000,000', rate: '25%' },
] as const;
