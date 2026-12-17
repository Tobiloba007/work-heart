'use client';

import { useRouter } from 'next/navigation';
import type { CreateEmployeeInput } from '@workheart/shared';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { useCreateEmployee } from '../hooks/use-employees';

const FIELDS = [
  { name: 'firstName', label: 'First name', type: 'text', required: true },
  { name: 'lastName', label: 'Last name', type: 'text', required: true },
  { name: 'email', label: 'Work email', type: 'email', required: true },
  { name: 'phone', label: 'Phone', type: 'tel', required: false },
  { name: 'designation', label: 'Designation', type: 'text', required: true },
  { name: 'dateOfJoining', label: 'Date of joining', type: 'date', required: true },
] as const;

export function NewEmployeeForm() {
  const router = useRouter();
  const createEmployee = useCreateEmployee();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const input = Object.fromEntries(
      FIELDS.map((field) => [field.name, String(formData.get(field.name) ?? '').trim()]).filter(
        ([, value]) => value !== '',
      ),
    ) as unknown as CreateEmployeeInput;

    createEmployee.mutate(input, {
      onSuccess: () => router.push('/employees'),
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Add employee"
        description="Validated by createEmployeeSchema from @workheart/shared on both the client and the API."
      />

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border border-line bg-surface p-6"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          {FIELDS.map((field) => (
            <label key={field.name} className="block text-sm">
              <span className="font-medium">
                {field.label}
                {field.required ? <span className="text-brand"> *</span> : null}
              </span>
              <input
                name={field.name}
                type={field.type}
                required={field.required}
                className="mt-1.5 h-10 w-full rounded-lg border border-line bg-background px-3 text-sm outline-none focus:border-brand"
              />
            </label>
          ))}
        </div>

        {createEmployee.isError ? (
          <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-400">
            {createEmployee.error.message}
          </p>
        ) : null}

        <div className="flex items-center gap-3">
          <Button type="submit" disabled={createEmployee.isPending}>
            {createEmployee.isPending ? 'Saving…' : 'Create employee'}
          </Button>
          <Button variant="ghost" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
