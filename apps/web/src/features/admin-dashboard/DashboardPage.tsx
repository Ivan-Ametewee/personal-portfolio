import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ErrorState } from '@/components/shared/ErrorState';
import { LoadingState } from '@/components/shared/LoadingState';
import { useDashboardSummary } from './dashboard.api';

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

function Panel({ title, value, detail, action }: { title: string; value: number; detail: ReactNode; action?: { to: string; label: string } }) {
  return (
    <section aria-label={title} className="flex flex-col rounded-lg border bg-card p-5">
      <h2 className="text-sm font-medium text-muted-foreground">{title}</h2>
      <p className="mt-2 text-3xl font-semibold tabular-nums">{value}</p>
      <p className="mt-1 text-sm text-muted-foreground">{detail}</p>
      {action && (
        <Link to={action.to} className="mt-4 text-sm font-medium text-primary underline-offset-4 hover:underline">
          {action.label}
        </Link>
      )}
    </section>
  );
}

export function DashboardPage() {
  const summary = useDashboardSummary();

  return (
    <div className="max-w-5xl">
      <h1 className="text-3xl font-semibold">Dashboard</h1>
      <div className="mt-8">
        {summary.isPending && <LoadingState label="Loading summary…" />}
        {summary.isError && <ErrorState title="The summary could not be loaded" error={summary.error} onRetry={() => void summary.refetch()} />}
        {summary.data && (
          <>
            {summary.data.contactMessages.unread > 0 && (
              <p className="mb-6 rounded-md border border-primary/30 bg-accent px-4 py-3 text-sm text-accent-foreground">
                You have {plural(summary.data.contactMessages.unread, 'unread message', 'unread messages')}.{' '}
                <Link to="/admin/messages" className="font-medium underline underline-offset-4">
                  Open the inbox
                </Link>
              </p>
            )}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Panel
                title="Projects"
                value={summary.data.projects.total}
                detail={`${summary.data.projects.published} published, ${plural(summary.data.projects.drafts, 'draft', 'drafts')}`}
                action={{ to: '/admin/projects', label: 'Manage projects' }}
              />
              <Panel
                title="Messages"
                value={summary.data.contactMessages.total}
                detail={`${summary.data.contactMessages.unread} unread`}
                action={{ to: '/admin/messages', label: 'View messages' }}
              />
              <Panel title="Experience" value={summary.data.experienceRecords} detail={plural(summary.data.experienceRecords, 'record', 'records')} />
              <Panel title="Education" value={summary.data.educationRecords} detail={plural(summary.data.educationRecords, 'record', 'records')} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
