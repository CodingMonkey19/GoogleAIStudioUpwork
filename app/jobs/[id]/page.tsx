'use client';

import { useAppStore } from '@/lib/store';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, BadgeDollarSign, Clock, Star, Users, Zap, AlertTriangle, CheckCircle2, Copy } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function JobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { jobs, updateJobStatus, updateProposalDraft } = useAppStore();
  const jobId = params.id as string;
  const job = jobs.find((j) => j.id === jobId);

  const [copied, setCopied] = useState(false);
  const [editedProposal, setEditedProposal] = useState(job?.aiAnalysis?.proposalDraft || '');
  const [prevProposalDraft, setPrevProposalDraft] = useState(job?.aiAnalysis?.proposalDraft);

  if (job?.aiAnalysis?.proposalDraft !== prevProposalDraft) {
    setPrevProposalDraft(job?.aiAnalysis?.proposalDraft);
    setEditedProposal(job?.aiAnalysis?.proposalDraft || '');
  }

  const handleProposalChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEditedProposal(e.target.value);
  };

  const handleProposalBlur = () => {
    if (editedProposal !== job?.aiAnalysis?.proposalDraft) {
      updateProposalDraft(jobId, editedProposal);
    }
  };

  useEffect(() => {
    if (job && job.status === 'new') {
      updateJobStatus(job.id, 'opened');
    }
  }, [job, updateJobStatus]);

  if (!job) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-white">Job not found</h2>
          <p className="mt-2 text-sm text-zinc-400">The job you are looking for does not exist or has been removed.</p>
          <button onClick={() => router.push('/jobs')} className="mt-4 text-emerald-500 hover:text-emerald-400">
            &larr; Back to Jobs
          </button>
        </div>
      </div>
    );
  }

  const handleCopy = () => {
    if (editedProposal) {
      navigator.clipboard.writeText(editedProposal);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-6">
        <Link href="/jobs" className="inline-flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-white transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back to Pipeline
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left Column: Job Details & Client Info */}
        <div className="lg:col-span-1 space-y-6">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-500">
                {job.relevanceScore}% Match
              </span>
              <span className="text-xs text-zinc-500">{new Date(job.postedAt).toLocaleString()}</span>
            </div>
            <h1 className="text-xl font-bold text-white mb-2">{job.title}</h1>
            
            <div className="flex flex-wrap gap-4 text-sm text-zinc-400 mb-6">
              <div className="flex items-center gap-1.5">
                <BadgeDollarSign className="h-4 w-4 text-zinc-500" />
                <span className="font-medium text-zinc-200">
                  {job.budget.type === 'fixed' ? `$${job.budget.fixed}` : `$${job.budget.min} - $${job.budget.max}/hr`}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-zinc-500" />
                <span className="capitalize">{job.experienceLevel}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Users className="h-4 w-4 text-zinc-500" />
                <span>{job.proposalCount} proposals</span>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-zinc-300 mb-2">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((skill) => (
                    <span key={skill} className="inline-flex items-center rounded-md bg-zinc-800 px-2 py-1 text-xs font-medium text-zinc-300">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-zinc-300 mb-2">Description</h3>
                <p className="text-sm text-zinc-400 whitespace-pre-wrap">{job.description}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
            <h3 className="text-sm font-medium text-zinc-300 mb-4 flex items-center gap-2">
              <Star className="h-4 w-4 text-yellow-500" /> Client Intelligence
            </h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-zinc-500">Name</span>
                <span className="text-sm font-medium text-white">{job.client.name || 'Unknown'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-zinc-500">Total Spent</span>
                <span className="text-sm font-medium text-white">${job.client.totalSpent.toLocaleString()}+</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-zinc-500">Rating</span>
                <span className="text-sm font-medium text-white flex items-center gap-1">
                  {job.client.feedbackRating} <Star className="h-3 w-3 text-yellow-500 fill-current" />
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-zinc-500">Hire Rate</span>
                <span className="text-sm font-medium text-white">{job.client.hireRate}% ({job.client.hireCount} hires)</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-zinc-500">Location</span>
                <span className="text-sm font-medium text-white">{job.client.location}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-zinc-500">Payment</span>
                <span className="text-sm font-medium text-emerald-500 flex items-center gap-1">
                  {job.client.paymentVerified ? <><CheckCircle2 className="h-3 w-3" /> Verified</> : 'Unverified'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: AI Analysis & Proposal Studio */}
        <div className="lg:col-span-2 space-y-6">
          {!job.aiAnalysis ? (
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-12 text-center">
              <Zap className="mx-auto h-12 w-12 text-zinc-600" />
              <h3 className="mt-4 text-lg font-medium text-zinc-300">No AI Analysis Available</h3>
              <p className="mt-2 text-sm text-zinc-500">
                This job was not analyzed by the AI pipeline.
              </p>
            </div>
          ) : (
            <>
              {/* Strategic Insights */}
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Zap className="h-5 w-5 text-emerald-500" /> Strategic Insights
                  </h2>
                  <span className="inline-flex items-center rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs font-medium text-zinc-300">
                    Urgency: <span className={`ml-1 font-bold ${
                      job.aiAnalysis.urgencyLevel === 'Critical' ? 'text-red-500' :
                      job.aiAnalysis.urgencyLevel === 'High' ? 'text-orange-500' :
                      job.aiAnalysis.urgencyLevel === 'Medium' ? 'text-yellow-500' : 'text-emerald-500'
                    }`}>{job.aiAnalysis.urgencyLevel}</span>
                  </span>
                </div>

                <div className="space-y-6">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">Opportunity Summary</h3>
                    <p className="text-sm text-zinc-300 leading-relaxed">{job.aiAnalysis.opportunitySummary}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">Likely Pain Points</h3>
                      <ul className="space-y-2">
                        {job.aiAnalysis.likelyPainPoints.map((point, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-zinc-300">
                            <AlertTriangle className="h-4 w-4 text-orange-500 shrink-0 mt-0.5" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">Suggested Talking Points</h3>
                      <ul className="space-y-2">
                        {job.aiAnalysis.suggestedTalkingPoints.map((point, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-zinc-300">
                            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">Anticipated Objections</h3>
                    <div className="space-y-3">
                      {job.aiAnalysis.likelyObjections.map((obj, i) => (
                        <div key={i} className="rounded-lg bg-zinc-800/50 p-3">
                          <p className="text-sm font-medium text-red-400 mb-1">&quot;{obj.objection}&quot;</p>
                          <p className="text-sm text-emerald-400">&rarr; {obj.rebuttal}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Proposal Studio */}
              <div className="rounded-xl border border-emerald-900/50 bg-zinc-900/50 p-6 shadow-[0_0_15px_rgba(16,185,129,0.05)]">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-white">Proposal Studio</h2>
                  <button
                    onClick={handleCopy}
                    className="inline-flex items-center gap-2 rounded-md bg-zinc-800 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-700 transition-colors"
                  >
                    {copied ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                    {copied ? 'Copied!' : 'Copy to Clipboard'}
                  </button>
                </div>

                <div className="mb-4 rounded-lg bg-zinc-950 p-4 border border-zinc-800">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">Opening Hook</h3>
                  <p className="text-sm font-medium text-emerald-400">{job.aiAnalysis.proposalHook}</p>
                </div>

                <div className="rounded-lg bg-zinc-950 border border-zinc-800 overflow-hidden">
                  <textarea
                    className="w-full h-64 bg-transparent p-4 text-sm text-zinc-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-y"
                    value={editedProposal}
                    onChange={handleProposalChange}
                    onBlur={handleProposalBlur}
                  />
                </div>
                
                <div className="mt-4 flex justify-end">
                  <button
                    onClick={() => {
                      updateJobStatus(job.id, 'applied');
                      router.push('/jobs');
                    }}
                    className="inline-flex items-center justify-center rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-500"
                  >
                    Mark as Applied
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
