'use client';

import { useAppStore } from '@/lib/store';
import { JobPosting } from '@/types';
import { BadgeDollarSign, Clock, Star, Users, Zap, Search, Filter, LucideIcon } from 'lucide-react';
import Link from 'next/link';

export default function Dashboard() {
  const { jobs } = useAppStore();

  const newJobs = jobs.filter((j) => j.status === 'new');
  const appliedJobs = jobs.filter((j) => j.status === 'applied');
  const highRelevanceJobs = jobs.filter((j) => (j.relevanceScore || 0) > 80);

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Dashboard</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Real-time pipeline status and AI proposal intelligence.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/simulator"
            className="inline-flex items-center justify-center rounded-md bg-zinc-800 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-zinc-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-zinc-900"
          >
            <Zap className="mr-2 h-4 w-4 text-emerald-500" />
            Run Simulator
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Jobs Scanned" value={jobs.length} icon={Search} />
        <StatCard title="New Matches" value={newJobs.length} icon={Filter} />
        <StatCard title="High Relevance (>80)" value={highRelevanceJobs.length} icon={Star} color="text-yellow-500" />
        <StatCard title="Proposals Sent" value={appliedJobs.length} icon={BadgeDollarSign} color="text-emerald-500" />
      </div>

      <div className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white">Recent High-Relevance Matches</h2>
          <Link href="/jobs" className="text-sm font-medium text-emerald-500 hover:text-emerald-400">
            View all jobs &rarr;
          </Link>
        </div>
        
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {highRelevanceJobs.slice(0, 4).map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
          {highRelevanceJobs.length === 0 && (
            <div className="col-span-full rounded-xl border border-zinc-800 bg-zinc-900/50 p-12 text-center">
              <Zap className="mx-auto h-12 w-12 text-zinc-600" />
              <h3 className="mt-4 text-lg font-medium text-zinc-300">No high-relevance matches yet</h3>
              <p className="mt-2 text-sm text-zinc-500">
                Run the simulator to inject mock jobs into your pipeline.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color = "text-emerald-500" }: { title: string; value: number; icon: LucideIcon; color?: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
      <div className="flex items-center justify-between">
        <p className="truncate text-sm font-medium text-zinc-400">{title}</p>
        <Icon className={`h-5 w-5 ${color}`} />
      </div>
      <div className="mt-4 flex items-baseline">
        <p className="text-3xl font-semibold text-white">{value}</p>
      </div>
    </div>
  );
}

function JobCard({ job }: { job: JobPosting }) {
  return (
    <div className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 transition-all hover:border-zinc-700 hover:bg-zinc-900">
      <div>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-lg font-medium text-white line-clamp-1">{job.title}</h3>
            <p className="mt-1 text-sm text-zinc-400 line-clamp-2">{job.description}</p>
          </div>
          <div className="ml-4 flex flex-col items-end">
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-500">
              {job.relevanceScore}% Match
            </span>
            <span className="mt-2 text-sm font-medium text-zinc-300">
              {job.budget.type === 'fixed' ? `$${job.budget.fixed}` : `$${job.budget.min} - $${job.budget.max}/hr`}
            </span>
          </div>
        </div>
        
        <div className="mt-4 flex flex-wrap gap-2">
          {job.skills.slice(0, 3).map((skill) => (
            <span key={skill} className="inline-flex items-center rounded-md bg-zinc-800 px-2 py-1 text-xs font-medium text-zinc-300">
              {skill}
            </span>
          ))}
          {job.skills.length > 3 && (
            <span className="inline-flex items-center rounded-md bg-zinc-800 px-2 py-1 text-xs font-medium text-zinc-500">
              +{job.skills.length - 3} more
            </span>
          )}
        </div>
      </div>
      
      <div className="mt-6 flex items-center justify-between border-t border-zinc-800 pt-4">
        <div className="flex items-center gap-4 text-sm text-zinc-500">
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 text-yellow-500" />
            <span>{job.client.feedbackRating}</span>
          </div>
          <div className="flex items-center gap-1">
            <BadgeDollarSign className="h-4 w-4" />
            <span>${job.client.totalSpent.toLocaleString()}+ spent</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span>{job.proposalCount} proposals</span>
          </div>
        </div>
        <Link
          href={`/jobs/${job.id}`}
          className="text-sm font-medium text-emerald-500 hover:text-emerald-400"
        >
          Analyze &rarr;
        </Link>
      </div>
    </div>
  );
}
