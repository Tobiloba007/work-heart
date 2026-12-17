'use client';

import { useRef, useState } from 'react';
import { Logo } from '@/components/brand/logo';
import { cn } from '@/lib/utils';
import { FIELD, LABEL, PRIMARY_BUTTON, Select, StatusDot } from './form-controls';

export const WORKSPACE_DOMAIN = 'workheartq.com';

const TAKEN_SLUGS = [
  'admin',
  'app',
  'api',
  'billing',
  'careers',
  'support',
  'workheart',
  'www',
];

const INDUSTRIES = [
  'Logistics and transport',
  'Financial services',
  'Healthcare',
  'Technology',
  'Retail and commerce',
  'Education',
  'Manufacturing',
  'Other',
];

const SIZES = ['1 to 10', '11 to 50', '51 to 100', '101 to 250', '251 to 500', '501 to 1,000', '1,000+'];

const COUNTRIES = ['Nigeria', 'Ghana', 'Kenya', 'South Africa', 'United Kingdom'];
const TIME_ZONES = ['Africa/Lagos (WAT)', 'Africa/Accra (GMT)', 'Africa/Nairobi (EAT)', 'Africa/Johannesburg (SAST)'];
const CURRENCIES = ['Naira (₦)', 'Cedi (₵)', 'Shilling (KSh)', 'Rand (R)'];

function PaperclipIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M8 12l6-6a3 3 0 0 1 4 4l-8 8a5 5 0 0 1-7-7l7-7" />
    </svg>
  );
}

function ChevronLeft({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="m15 6-6 6 6 6" />
    </svg>
  );
}

export function StepWorkspace({
  onNext,
  onBack,
}: {
  onNext: () => void;
  onBack: () => void;
}) {
  const [company, setCompany] = useState('Brightfield Logistics');
  const [slug, setSlug] = useState('brightfield');
  const [fileName, setFileName] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const formatOk = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(slug) && slug.length >= 3;
  const taken = TAKEN_SLUGS.includes(slug);
  const available = formatOk && !taken;

  const address = `${slug || 'your-company'}.${WORKSPACE_DOMAIN}`;

  return (
    <form
      id="onboard-form"
      className="mt-6 space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        onNext();
      }}
    >
      <label className="block">
        <span className={LABEL}>Company name</span>
        <input
          className={FIELD}
          value={company}
          onChange={(event) => setCompany(event.target.value)}
          autoComplete="organization"
        />
      </label>

      <div>
        <span className={LABEL}>Workspace address</span>
        <div className="flex">
          <input
            className={cn(FIELD, 'rounded-r-none', !available && 'border-[#f0b4ae]')}
            value={slug}
            onChange={(event) =>
              setSlug(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))
            }
            aria-describedby="workspace-address-help"
            spellCheck={false}
          />
          <span className="inline-flex h-11 shrink-0 items-center rounded-r-xl border border-l-0 border-edge bg-page px-3 text-[13.5px] text-muted">
            .{WORKSPACE_DOMAIN}
          </span>
        </div>

        <p className="mt-1.5 flex items-start gap-1.5 text-[11.5px] leading-relaxed">
          <StatusDot tone={available ? 'ok' : taken ? 'bad' : 'warn'} />
          <span className={available ? 'text-[#0f7b5f]' : taken ? 'text-danger-ink' : 'text-[#b45309]'}>
            {available
              ? `${address} is available`
              : taken
                ? `${address} is already taken — try another address`
                : 'Use 3 or more letters, numbers or hyphens'}
          </span>
        </p>
        <p id="workspace-address-help" className="mt-1 text-[11.5px] leading-relaxed text-muted">
          This is where your people sign in. Use letters, numbers and hyphens only.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={LABEL}>Industry</span>
          <Select defaultValue="Logistics and transport">
            {INDUSTRIES.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </Select>
        </label>
        <label className="block">
          <span className={LABEL}>Company size</span>
          <Select defaultValue="101 to 250">
            {SIZES.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </Select>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={LABEL}>
            Registered business name <span className="font-normal text-muted">(optional)</span>
          </span>
          <input className={FIELD} defaultValue="Brightfield Logistics Limited" />
        </label>
        <label className="block">
          <span className={LABEL}>
            CAC registration number <span className="font-normal text-muted">(optional)</span>
          </span>
          <input className={FIELD} placeholder="RC 1234567" />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block">
          <span className={LABEL}>Country</span>
          <Select defaultValue="Nigeria">
            {COUNTRIES.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </Select>
        </label>
        <label className="block">
          <span className={LABEL}>Time zone</span>
          <Select defaultValue="Africa/Lagos (WAT)">
            {TIME_ZONES.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </Select>
        </label>
        <label className="block">
          <span className={LABEL}>Currency</span>
          <Select defaultValue="Naira (₦)">
            {CURRENCIES.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </Select>
        </label>
      </div>

      <div>
        <span className={LABEL}>
          Company logo <span className="font-normal text-muted">(optional)</span>
        </span>
        <div className="flex items-center gap-2.5 rounded-xl border border-dashed border-[#cdc5ea] bg-[#f7f5fd] px-3.5 py-3">
          <PaperclipIcon className="size-4 shrink-0 text-[#6b5ba8]" />
          <p className="text-[12.5px] leading-relaxed text-muted">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="font-semibold text-[#5b4b9c] underline underline-offset-2 transition hover:text-[#463a7c] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#5b4b9c]/20"
            >
              {fileName ? 'Replace file' : 'Upload a file'}
            </button>{' '}
            {fileName ? (
              <span className="font-medium text-ink">{fileName}</span>
            ) : (
              <>· PNG or SVG · shown on your sign-in page and payslips</>
            )}
          </p>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/svg+xml"
            className="sr-only"
            onChange={(event) => setFileName(event.target.files?.[0]?.name ?? null)}
          />
        </div>
      </div>

      <div className="rounded-xl border border-edge bg-page p-3.5">
        <p className="text-[11.5px] font-medium text-muted">
          Your sign-in page will look like this
        </p>
        <div className="mt-2 flex items-center gap-3 rounded-xl border border-edge bg-surface px-3.5 py-3">
          <Logo className="size-9 rounded-[10px]" />
          <div className="min-w-0">
            <p className="truncate text-[13.5px] font-bold text-ink">Welcome back</p>
            <p className="truncate text-[11.5px] text-muted">
              Sign in to {company.trim() || 'your company'} workspace
            </p>
          </div>
        </div>
      </div>

      <div className="hidden items-center justify-between gap-4 pt-2 lg:flex">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 text-[13px] font-semibold text-muted transition hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
        >
          <ChevronLeft className="size-4" />
          Back
        </button>
        <button type="submit" className={PRIMARY_BUTTON}>
          Continue
        </button>
      </div>
    </form>
  );
}
