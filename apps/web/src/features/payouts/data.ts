export type PayoutStatus = 'to-verify' | 'verified' | 'mismatch' | 'needs-approver';

export type PayoutClaim = {
  id: string;
  name: string;
  initials: string;
  tint: string;
  purpose: string;
  approvedAt: string;
  bank: string;
  account: string;
  amount: number;
  status: PayoutStatus;
  selected: boolean;
  own?: boolean;
};

export type PaidClaim = {
  id: string;
  name: string;
  initials: string;
  tint: string;
  purpose: string;
  amount: number;
  paidAt: string;
  bank: string;
  account: string;
};

export const PAYOUT_CLAIMS: PayoutClaim[] = [
  {
    id: 'halima',
    name: 'Halima Bello',
    initials: 'HB',
    tint: 'bg-[#eef2f7] text-[#3f5670]',
    purpose: 'Printing materials',
    approvedAt: 'today, 09:40',
    bank: 'GTBank',
    account: '7730',
    amount: 18500,
    status: 'to-verify',
    selected: false,
  },
  {
    id: 'samuel',
    name: 'Samuel Eze',
    initials: 'SE',
    tint: 'bg-[#eaeefc] text-[#4152a8]',
    purpose: 'Client lunch',
    approvedAt: 'yesterday',
    bank: 'Access Bank',
    account: '1166',
    amount: 32000,
    status: 'verified',
    selected: true,
  },
  {
    id: 'tolu',
    name: 'Tolu Adeniyi',
    initials: 'TA',
    tint: 'bg-[#fbf0e2] text-[#8a5b1c]',
    purpose: 'Taxi to site visit',
    approvedAt: 'yesterday',
    bank: 'Zenith Bank',
    account: '5509',
    amount: 12750,
    status: 'verified',
    selected: true,
  },
  {
    id: 'ada',
    name: 'Ada Okafor',
    initials: 'AO',
    tint: 'bg-[#fdeef0] text-[#a33a4c]',
    purpose: 'Client travel',
    approvedAt: 'today, 11:05',
    bank: 'GTBank',
    account: '4821',
    amount: 45000,
    status: 'verified',
    selected: true,
  },
  {
    id: 'kunle',
    name: 'Kunle Ajayi',
    initials: 'KA',
    tint: 'bg-[#eef0f5] text-[#4a5570]',
    purpose: 'Taxi fares',
    approvedAt: 'Fri 6 Nov',
    bank: 'UBA',
    account: '2074',
    amount: 9800,
    status: 'mismatch',
    selected: false,
  },
  {
    id: 'funmi',
    name: 'Funmi Adebisi',
    initials: 'FB',
    tint: 'bg-[#e9f3ef] text-[#2b6b57]',
    purpose: 'Courier fees',
    approvedAt: 'today, 08:50',
    bank: 'GTBank',
    account: '9027',
    amount: 7200,
    status: 'needs-approver',
    selected: false,
    own: true,
  },
];

export const PAID_CLAIMS: PaidClaim[] = [
  {
    id: 'femi',
    name: 'Femi Adeyemi',
    initials: 'FA',
    tint: 'bg-[#e9f3ef] text-[#2b6b57]',
    purpose: 'Printer ink',
    amount: 22000,
    paidAt: 'today, 10:15',
    bank: 'GTBank',
    account: '0912',
  },
  {
    id: 'rita',
    name: 'Rita Obi',
    initials: 'RO',
    tint: 'bg-[#eaeefc] text-[#4152a8]',
    purpose: 'Design software',
    amount: 15400,
    paidAt: 'Fri 6 Nov',
    bank: 'Access Bank',
    account: '8841',
  },
  {
    id: 'chioma',
    name: 'Chioma Obi',
    initials: 'CO',
    tint: 'bg-[#fbf0e2] text-[#8a5b1c]',
    purpose: 'Conference ticket',
    amount: 64000,
    paidAt: 'Thu 5 Nov',
    bank: 'Zenith Bank',
    account: '3305',
  },
];

export const PAYOUT_STATUS_LABEL: Record<PayoutStatus, string> = {
  'to-verify': 'To verify',
  verified: 'Verified',
  mismatch: 'Amount mismatch',
  'needs-approver': 'Needs another approver',
};

export function payoutClaimSlug(name: string) {
  return name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export type PayoutDetail = {
  claimDate: string;
  description: string;
  accountName: string;
  merchant: string;
  merchantSub: string;
  receiptDate: string;
  lines: { label: string; amount: number }[];
  receiptNote: string;
};

const ADA_DETAIL: PayoutDetail = {
  claimDate: '6 Nov',
  description: 'Airport transfer and return from the client site',
  accountName: 'Ada Okafor',
  merchant: 'KINGS CAB SERVICES',
  merchantSub: 'Lagos · Receipt No. 20931',
  receiptDate: '06 Nov 2026',
  lines: [
    { label: 'Airport transfer', amount: 25000 },
    { label: 'Client site return', amount: 15000 },
    { label: 'Waiting time', amount: 5000 },
  ],
  receiptNote: 'Thank you for riding with us',
};

export function payoutDetailFor(claim: PayoutClaim): PayoutDetail {
  if (claim.id === 'ada') return ADA_DETAIL;

  return {
    claimDate: claim.approvedAt,
    description: claim.purpose,
    accountName: claim.name,
    merchant: claim.purpose.toUpperCase(),
    merchantSub: `${claim.bank} · Receipt No. ${claim.account}`,
    receiptDate: claim.approvedAt,
    lines: [{ label: claim.purpose, amount: claim.amount }],
    receiptNote: 'Thank you',
  };
}
