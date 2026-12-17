'use client';

import { EMPLOYEE_STATUS_LABELS, type Employee } from '@workheart/shared';
import { ButtonLink } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { formatDate, initials } from '@/lib/utils';
import { useEmployees } from '../hooks/use-employees';

export function EmployeeListView() {
  const { data, isLoading, isError, error, refetch } = useEmployees({ page: 1, limit: 20 });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Employees"
        description="Everyone on the WorkHeart roster."
        actions={<ButtonLink href="/employees/new">Add employee</ButtonLink>}
      />

      {isLoading ? (
        <p className="text-sm text-muted">Loading employees…</p>
      ) : isError ? (
        <div className="rounded-xl border border-line bg-surface p-6">
          <p className="text-sm font-medium">Could not load employees</p>
          <p className="mt-1 text-sm text-muted">{error.message}</p>
          <p className="mt-3 text-xs text-muted">
            Is the API running on http://localhost:4000 and is{' '}
            <code className="font-mono">GET /api/v1/employees</code> implemented yet?
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 text-sm font-medium text-brand hover:underline"
          >
            Try again
          </button>
        </div>
      ) : data && data.data.length > 0 ? (
        <div className="overflow-hidden rounded-xl border border-line bg-surface">
          {/* Four columns don't fit a 640px phone-width table, so the card list
              below carries 640–767 and the table starts at `md`. */}
          <div className="overflow-x-auto">
          <table className="hidden w-full min-w-[560px] text-left text-sm md:table">
            <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Designation</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {data.data.map((employee: Employee) => (
                <tr key={employee.id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="grid size-8 place-items-center rounded-full border border-line text-xs font-semibold">
                        {initials(employee.firstName, employee.lastName)}
                      </span>
                      <div>
                        <p className="font-medium">
                          {employee.firstName} {employee.lastName}
                        </p>
                        <p className="text-xs text-muted">{employee.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted">{employee.designation}</td>
                  <td className="px-4 py-3">
                    {EMPLOYEE_STATUS_LABELS[employee.status] ?? employee.status}
                  </td>
                  <td className="px-4 py-3 text-muted">{formatDate(employee.dateOfJoining)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>

          <ul className="divide-y divide-line md:hidden">
            {data.data.map((employee: Employee) => (
              <li key={employee.id} className="px-4 py-3.5">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line text-xs font-semibold">
                    {initials(employee.firstName, employee.lastName)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-semibold">
                      {employee.firstName} {employee.lastName}
                    </p>
                    <p className="truncate text-xs text-muted">{employee.email}</p>
                  </div>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-[13px]">
                  <div className="min-w-0">
                    <dt className="text-[11px] uppercase tracking-wide text-muted">Designation</dt>
                    <dd className="truncate">{employee.designation}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[11px] uppercase tracking-wide text-muted">Status</dt>
                    <dd className="truncate">
                      {EMPLOYEE_STATUS_LABELS[employee.status] ?? employee.status}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[11px] uppercase tracking-wide text-muted">Joined</dt>
                    <dd>{formatDate(employee.dateOfJoining)}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-line p-12 text-center text-sm text-muted">
          No employees yet. Add the first one to get started.
        </div>
      )}
    </div>
  );
}
