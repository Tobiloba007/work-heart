import type { Metadata } from 'next';
import { NewEmployeeForm } from '@/features/employees/components/new-employee-form';

export const metadata: Metadata = { title: 'New employee' };

export default function NewEmployeePage() {
  return (
    <div className="mx-auto w-full max-w-[1180px] px-5 pb-10 pt-5 sm:px-8 lg:py-9">
      <NewEmployeeForm />
    </div>
  );
}
