'use client';

import { useAppStore } from '@/lib/store';
import { FileText, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function ProposalsPage() {
  const { jobs } = useAppStore();

  const jobsWithProposals = jobs.filter((j) => j.aiAnalysis?.proposalDraft);

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Proposals</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Review and refine your AI-generated proposals.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {jobsWithProposals.map((job) => (
          <div key={job.id} className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 flex flex-col">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-medium text-white line-clamp-1">{job.title}</h3>
                <p className="text-sm text-zinc-500 mt-1">{new Date(job.aiAnalysis!.analyzedAt).toLocaleString()}</p>
              </div>
              <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                job.status === 'applied' ? 'bg-blue-500/10 text-blue-500' : 'bg-emerald-500/10 text-emerald-500'
              }`}>
                {job.status === 'applied' ? 'Applied' : 'Draft Ready'}
              </span>
            </div>
            
            <div className="flex-1 rounded-lg bg-zinc-950 p-4 border border-zinc-800 mb-4">
              <p className="text-sm text-zinc-300 line-clamp-4 whitespace-pre-wrap">
                {job.aiAnalysis!.proposalDraft}
              </p>
            </div>

            <div className="flex justify-end">
              <Link
                href={`/jobs/${job.id}`}
                className="inline-flex items-center gap-2 rounded-md bg-zinc-800 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 transition-colors"
              >
                <FileText className="h-4 w-4" /> Open Studio <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ))}

        {jobsWithProposals.length === 0 && (
          <div className="col-span-full rounded-xl border border-zinc-800 bg-zinc-900/50 p-12 text-center">
            <FileText className="mx-auto h-12 w-12 text-zinc-600" />
            <h3 className="mt-4 text-lg font-medium text-zinc-300">No proposals generated yet</h3>
            <p className="mt-2 text-sm text-zinc-500">
              Run the simulator or wait for new jobs to be analyzed.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
