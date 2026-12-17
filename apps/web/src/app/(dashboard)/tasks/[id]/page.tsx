import type { Metadata } from 'next';
import { TaskDetailView } from '@/features/tasks/components/task-detail-view';

export const metadata: Metadata = { title: 'Task details' };

export default function TaskDetailPage() {
  return <TaskDetailView />;
}
