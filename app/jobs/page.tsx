'use client';

import { useAppStore } from '@/lib/store';
import { JobPosting, JobStatus } from '@/types';
import { BadgeDollarSign, Star, Users, ArrowRight, Clock } from 'lucide-react';
import Link from 'next/link';

export default function JobsPage() {
  const { jobs, updateJobStatus } = useAppStore();

  const handleStatusChange = (id: string, status: JobStatus) => {
    updateJobStatus(id, status);
  };

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Job Pipeline</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Manage your matched jobs and track application status.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* New & Notified */}
        <div className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold text-zinc-300 border-b border-zinc-800 pb-2">New Matches</h2>
          {jobs.filter(j => j.status === 'new' || j.status === 'notified').map(job => (
            <JobListItem key={job.id} job={job} onStatusChange={handleStatusChange} />
          ))}
        </div>

        {/* Opened & Reviewing */}
        <div className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold text-zinc-300 border-b border-zinc-800 pb-2">In Review</h2>
          {jobs.filter(j => j.status === 'opened').map(job => (
            <JobListItem key={job.id} job={job} onStatusChange={handleStatusChange} />
          ))}
        </div>

        {/* Applied & Archived */}
        <div className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold text-zinc-300 border-b border-zinc-800 pb-2">Applied</h2>
          {jobs.filter(j => j.status === 'applied').map(job => (
            <JobListItem key={job.id} job={job} onStatusChange={handleStatusChange} />
          ))}
        </div>
      </div>
    </div>
  );
}

function JobListItem({ job, onStatusChange }: { job: JobPosting, onStatusChange: (id: string, status: JobStatus) => void }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 transition-all hover:border-zinc-700 hover:bg-zinc-900">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="text-base font-medium text-white line-clamp-2">{job.title}</h3>
          <div className="mt-2 flex items-center gap-3 text-xs text-zinc-400">
            <span className="flex items-center gap-1">
              <BadgeDollarSign className="h-3 w-3" />
              {job.budget.type === 'fixed' ? `$${job.budget.fixed}` : `$${job.budget.min} - $${job.budget.max}/hr`}
            </span>
            <span className="flex items-center gap-1">
              <Star className="h-3 w-3 text-yellow-500" />
              {job.client.feedbackRating}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {new Date(job.postedAt).toLocaleDateString()}
            </span>
          </div>
        </div>
        <div className="ml-4 flex flex-col items-end gap-2">
          {job.relevanceScore && (
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-500">
              {job.relevanceScore}%
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-zinc-800 pt-4">
        <select
          value={job.status}
          onChange={(e) => onStatusChange(job.id, e.target.value as JobStatus)}
          className="rounded-md border border-zinc-700 bg-zinc-800 px-2 py-1 text-xs font-medium text-zinc-300 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
        >
          <option value="new">New</option>
          <option value="notified">Notified</option>
          <option value="opened">In Review</option>
          <option value="applied">Applied</option>
          <option value="archived">Archived</option>
        </select>
        
        <Link
          href={`/jobs/${job.id}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-emerald-500 hover:text-emerald-400"
        >
          Details <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
