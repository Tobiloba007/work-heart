'use client';

import { useEffect, useRef, useState } from 'react';
import {
 ChevronDownIcon,
 ChevronLeftIcon,
 CloseIcon,
 PaperclipIcon,
} from '@/components/ui/icons';
import { DateField } from '@/features/requests/components/date-field';
import { cn } from '@/lib/utils';

type AddEmployeeSheetProps = {
 open: boolean;
 onClose: () => void;
 onSubmit: (name: string) => void;
 defaultValues?: {
  fullName?: string;
  workEmail?: string;
  department?: string;
  jobTitle?: string;
  lineManager?: string;
  startDate?: string;
  employmentType?: string;
  accessLevel?: string;
 };
};

const DEPARTMENTS = [
 'Sales',
 'Operations',
 'Engineering',
 'Finance',
 'Marketing',
 'Design',
 'People',
];
const MANAGERS = ['Obinnah Okoye', 'Emeka Nwosu', 'Ngozi Adeyemi'];
const EMPLOYMENT_TYPES = ['Permanent', 'Contract', 'Intern'];
const ACCESS_LEVELS = ['Employee', 'Line manager', 'HR Manager'];

const SECTION =
 'text-[11.5px] font-medium uppercase tracking-[0.13em] text-[#667085] lg:text-[12.5px]';
const LABEL = 'block text-[14px] font-medium text-[#101828] lg:text-[15px]';
const FIELD =
 'mt-2 h-[54px] w-full rounded-[12px] border border-[#d0d5dd] bg-white px-3.5 text-[14px] text-[#101828] outline-none transition placeholder:text-[#98a2b3] focus:border-[#0f766e] focus:ring-4 focus:ring-[#0f766e]/10 lg:h-[56px] lg:text-[15px]';
const SELECT = cn(FIELD, 'appearance-none pr-11');

function FieldLabel({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
 return (
  <label htmlFor={htmlFor} className={LABEL}>
   {children}
  </label>
 );
}

export function AddEmployeeSheet({
 open,
 onClose,
 onSubmit,
 defaultValues,
}: AddEmployeeSheetProps) {
 const [fullName, setFullName] = useState('');
 const [workEmail, setWorkEmail] = useState('');
 const [department, setDepartment] = useState('Sales');
 const [jobTitle, setJobTitle] = useState('');
 const [lineManager, setLineManager] = useState('Obinnah Okoye');
 const [startDate, setStartDate] = useState('2026-11-16');
 const [employmentType, setEmploymentType] = useState('Permanent');
 const [accessLevel, setAccessLevel] = useState('Employee');
 const [fileName, setFileName] = useState('');
 const [fileError, setFileError] = useState('');

 const onCloseRef = useRef(onClose);
 const defaultsRef = useRef(defaultValues);
 onCloseRef.current = onClose;
 defaultsRef.current = defaultValues;

 useEffect(() => {
  if (!open) return;

  const defaults = defaultsRef.current;
  setFullName(defaults?.fullName ?? '');
  setWorkEmail(defaults?.workEmail ?? '');
  setDepartment(defaults?.department ?? 'Sales');
  setJobTitle(defaults?.jobTitle ?? '');
  setLineManager(defaults?.lineManager ?? 'Obinnah Okoye');
  setStartDate(defaults?.startDate ?? '2026-11-16');
  setEmploymentType(defaults?.employmentType ?? 'Permanent');
  setAccessLevel(defaults?.accessLevel ?? 'Employee');
  setFileName('');
  setFileError('');

  const previous = document.body.style.overflow;
  document.body.style.overflow = 'hidden';

  const onKeyDown = (event: KeyboardEvent) => {
   if (event.key === 'Escape') onCloseRef.current();
  };
  window.addEventListener('keydown', onKeyDown);

  return () => {
   document.body.style.overflow = previous;
   window.removeEventListener('keydown', onKeyDown);
  };
 }, [open]);

 if (!open) return null;

 function submit(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();
  onSubmit(fullName.trim());
 }

 function chooseFile(file: File | undefined) {
  if (!file) {
   setFileName('');
   return;
  }
  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
   setFileName('');
   setFileError('Please choose a PDF file.');
   return;
  }
  if (file.size > 10 * 1024 * 1024) {
   setFileName('');
   setFileError('The file must be 10 MB or smaller.');
   return;
  }
  setFileError('');
  setFileName(file.name);
 }

 return (
  <div
   className="fixed inset-0 z-50 lg:flex lg:items-center lg:justify-center"
   role="dialog"
   aria-modal="true"
   aria-label="Add employee"
  >
   <button
    type="button"
    aria-label="Close"
    tabIndex={-1}
    onClick={() => onCloseRef.current()}
    className="absolute inset-0 hidden cursor-default bg-ink/40 backdrop-blur-[1px] lg:block"
   />

   <form
    onSubmit={submit}
    className="relative flex h-full animate-fade-up flex-col overflow-hidden bg-white lg:h-[min(calc(100vh-4rem),880px)] lg:w-full lg:max-w-[760px] xl:max-w-[900px] lg:rounded-[28px] lg:shadow-2xl"
   >
    <header className="flex items-start justify-between gap-4 border-b border-hairline bg-white px-5 pb-4 pt-5 lg:px-9 xl:px-12 lg:pb-5 lg:pt-7">
     <div className="flex items-start gap-4">
      <button
       type="button"
       onClick={() => onCloseRef.current()}
       aria-label="Back"
       className="mt-0.5 grid size-14 shrink-0 place-items-center rounded-[14px] border border-[#d0d5dd] bg-white text-[#101828] transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0f766e]/15 lg:hidden"
      >
       <ChevronLeftIcon className="size-[22px]" />
      </button>
      <div>
       <h2 className="text-[25px] font-bold leading-tight tracking-[-0.02em] text-ink lg:text-[34px]">
        Add employee
       </h2>
       <p className="mt-1 hidden text-[16px] text-muted lg:block">
        Create an account and start onboarding
       </p>
      </div>
     </div>
     <button
      type="button"
      onClick={() => onCloseRef.current()}
      aria-label="Close"
      className="hidden size-12 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink transition hover:bg-page focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 lg:grid"
     >
      <CloseIcon className="size-[20px]" />
     </button>
    </header>

    <div className="min-h-0 flex-1 overflow-y-auto px-6 py-7 lg:px-9 xl:px-12 lg:py-9">
     <section>
      <h3 className={SECTION}>Personal details</h3>
      <div className="mt-5 grid gap-x-6 gap-y-6 lg:mt-6 lg:grid-cols-2 lg:gap-x-9">
       <div>
        <FieldLabel htmlFor="employee-name">Full name</FieldLabel>
        <input
         id="employee-name"
         required
         value={fullName}
         onChange={(event) => setFullName(event.target.value)}
         placeholder="e.g. Chiamaka Eze"
         className={FIELD}
        />
       </div>

       <div>
        <FieldLabel htmlFor="employee-email">Work email</FieldLabel>
        <input
         id="employee-email"
         type="email"
         required
         value={workEmail}
         onChange={(event) => setWorkEmail(event.target.value)}
         placeholder="name@brightfield.com"
         className={FIELD}
        />
       </div>
      </div>
     </section>

     <section className="mt-9 lg:mt-10">
      <h3 className={SECTION}>Job details</h3>
      <div className="mt-5 grid gap-x-6 gap-y-6 lg:mt-6 lg:grid-cols-2 lg:gap-x-9">
       <div>
        <FieldLabel htmlFor="employee-department">Department</FieldLabel>
        <div className="relative">
         <select
          id="employee-department"
          value={department}
          onChange={(event) => setDepartment(event.target.value)}
          className={SELECT}
         >
          {DEPARTMENTS.map((option) => (
           <option key={option}>{option}</option>
          ))}
         </select>
         <ChevronDownIcon className="pointer-events-none absolute right-4 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
        </div>
       </div>

       <div>
        <FieldLabel htmlFor="employee-title">Job title</FieldLabel>
        <input
         id="employee-title"
         value={jobTitle}
         onChange={(event) => setJobTitle(event.target.value)}
         placeholder="e.g. Sales Executive"
         className={FIELD}
        />
       </div>

       <div>
        <FieldLabel htmlFor="employee-manager">Line manager</FieldLabel>
        <div className="relative">
         <select
          id="employee-manager"
          value={lineManager}
          onChange={(event) => setLineManager(event.target.value)}
          className={SELECT}
         >
          {MANAGERS.map((option) => (
           <option key={option}>{option}</option>
          ))}
         </select>
         <ChevronDownIcon className="pointer-events-none absolute right-4 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
        </div>
       </div>

       <DateField
        id="employee-start-date"
        label="Start date"
        value={startDate}
        onChange={setStartDate}
        displayFormat="numeric"
       />
      </div>

      <fieldset className="mt-6 lg:mt-7">
       <legend className={LABEL}>Employment type</legend>
       <div className="mt-3 flex flex-wrap items-center gap-x-8 gap-y-4 lg:gap-x-14">
        {EMPLOYMENT_TYPES.map((option) => {
         const selected = employmentType === option;
         return (
          <label
           key={option}
           className="inline-flex cursor-pointer items-center gap-3.5 text-[16px] font-medium text-[#101828] transition-colors focus-within:text-[#0f766e] lg:text-[18px]"
          >
           <input
            type="radio"
            name="employment-type"
            value={option}
            checked={selected}
            onChange={() => setEmploymentType(option)}
            className="sr-only"
           />
           <span
            aria-hidden
            className={cn(
             'grid size-[22px] place-items-center rounded-full border-2 transition',
             selected ? 'border-[#0f766e]' : 'border-[#98a2b3]',
            )}
           >
            {selected ? <span className="size-[10px] rounded-full bg-[#0f766e]" /> : null}
           </span>
           {option}
          </label>
         );
        })}
       </div>
      </fieldset>

      <div className="mt-5 lg:mt-6">
       <FieldLabel htmlFor="employee-access">Access level</FieldLabel>
       <div className="relative">
        <select
         id="employee-access"
         value={accessLevel}
         onChange={(event) => setAccessLevel(event.target.value)}
         className={SELECT}
        >
         {ACCESS_LEVELS.map((option) => (
          <option key={option}>{option}</option>
         ))}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute right-4 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
       </div>
       <p className="mt-2 text-[13.5px] leading-relaxed text-muted lg:text-[14px]">
        HR, finance and executive access is granted by a Super Admin.
       </p>
      </div>
     </section>

     <section className="mt-9 lg:mt-10">
      <h3 className={SECTION}>Documents</h3>
      <FieldLabel htmlFor="employee-contract">Signed contract</FieldLabel>
      <label
       htmlFor="employee-contract"
       className="mt-2 flex cursor-pointer items-center gap-4 rounded-[12px] border-2 border-dashed border-[#c7b6ff] bg-[#f7f4ff] px-4 py-4 transition-all duration-200 hover:border-[#a98cff] hover:bg-[#f2edff] focus-within:border-[#a98cff] focus-within:ring-4 focus-within:ring-[#6941c6]/10 lg:px-5"
      >
       <PaperclipIcon className="size-[22px] shrink-0 text-[#6941c6]" />
       <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-bold text-[#6941c6] lg:text-[16px]">
         {fileName || 'Upload a file'}
        </span>
        <span className="block text-[13px] text-muted lg:text-[13.5px]">
         PDF · up to 10 MB
        </span>
       </span>
       <input
        id="employee-contract"
        type="file"
        accept="application/pdf,.pdf"
        className="sr-only"
        onChange={(event) => chooseFile(event.target.files?.[0])}
       />
      </label>
      {fileError ? (
       <p role="alert" className="mt-2 text-[13.5px] font-medium text-danger-ink">
        {fileError}
       </p>
      ) : null}

      <div className="mt-5 rounded-[13px] bg-[#effaf5] px-4 py-4 text-[15px] leading-relaxed text-[#0f766e] lg:px-6 lg:py-5 lg:text-[16px]">
       The new hire gets a welcome email with sign-in steps and a short onboarding checklist.
      </div>
     </section>
    </div>

    <footer className="flex items-center gap-4 border-t border-hairline bg-surface px-6 py-4 lg:px-11">
     <p className="hidden flex-1 text-[14.5px] text-muted lg:block">
      Welcome email is sent when you save
     </p>
     <div className="flex w-full gap-3 lg:w-auto">
      <button
       type="button"
       onClick={() => onCloseRef.current()}
       className="h-14 flex-1 rounded-[12px] border border-[#d0d5dd] bg-white px-7 text-[16px] font-medium text-[#101828] transition-all duration-200 ease-out hover:bg-page active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0f766e]/15 lg:h-[58px] lg:flex-none"
      >
       Cancel
      </button>
      <button
       type="submit"
       className="h-14 flex-1 rounded-[12px] bg-[#0f766e] px-7 text-[16px] font-medium text-white transition-all duration-200 ease-out hover:bg-[#0d6660] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0f766e]/20 lg:h-[58px] lg:flex-none"
      >
       Add employee
      </button>
     </div>
    </footer>
   </form>
  </div>
 );
}
