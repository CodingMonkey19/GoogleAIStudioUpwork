'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { JobPosting, JobStatus } from '@/types';
import { analyzeJob } from '@/lib/ai';
import { Play, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

const MOCK_JOBS: Partial<JobPosting>[] = [
  {
    title: 'Senior React Developer for SaaS MVP',
    description: 'We are looking for an experienced React developer to help us build the MVP for our new SaaS platform. You should be comfortable with Next.js, Tailwind CSS, and integrating with REST APIs. The project will take about 2 months.',
    budget: { type: 'hourly', min: 40, max: 80 },
    experienceLevel: 'expert',
    category: 'Web Development',
    skills: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS'],
    proposalCount: '5-10',
    client: {
      name: 'Acme Corp',
      totalSpent: 150000,
      feedbackRating: 4.9,
      hireCount: 25,
      hireRate: 80,
      location: 'United States',
      paymentVerified: true,
      memberSince: '2020-01-15',
    },
  },
  {
    title: 'Need a quick WordPress fix',
    description: 'My WordPress site is broken after a plugin update. Need someone to fix it ASAP.',
    budget: { type: 'fixed', fixed: 50 },
    experienceLevel: 'entry',
    category: 'Web Development',
    skills: ['WordPress', 'PHP', 'CSS'],
    proposalCount: '20-50',
    client: {
      name: 'Local Bakery',
      totalSpent: 200,
      feedbackRating: 3.5,
      hireCount: 2,
      hireRate: 50,
      location: 'United Kingdom',
      paymentVerified: true,
      memberSince: '2023-05-10',
    },
  },
  {
    title: 'Full Stack Engineer (Node.js + React) for FinTech Startup',
    description: 'Looking for a strong full-stack engineer to join our fast-growing FinTech startup. You will be responsible for building new features on our core platform. Experience with financial data is a plus.',
    budget: { type: 'hourly', min: 60, max: 120 },
    experienceLevel: 'expert',
    category: 'Software Engineering',
    skills: ['Node.js', 'React', 'PostgreSQL', 'AWS'],
    proposalCount: 'Less than 5',
    client: {
      name: 'FinTech Innovators',
      totalSpent: 500000,
      feedbackRating: 5.0,
      hireCount: 50,
      hireRate: 95,
      location: 'Canada',
      paymentVerified: true,
      memberSince: '2018-11-20',
    },
  }
];

export default function Simulator() {
  const { addJob, searchProfiles, freelancerProfile, updateJobAnalysis } = useAppStore();
  const [logs, setLogs] = useState<{ message: string; type: 'info' | 'success' | 'error' }[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const router = useRouter();

  const log = (message: string, type: 'info' | 'success' | 'error' = 'info') => {
    setLogs((prev) => [...prev, { message, type }]);
  };

  const runPipeline = async () => {
    setIsRunning(true);
    setLogs([]);
    log('Starting simulation pipeline...', 'info');

    if (!freelancerProfile) {
      log('Freelancer profile not found. Please configure it in settings.', 'error');
      setIsRunning(false);
      return;
    }

    const activeProfile = searchProfiles.find((p) => p.isActive) || searchProfiles[0];
    if (!activeProfile) {
      log('No active search profile found.', 'error');
      setIsRunning(false);
      return;
    }

    log(`Using search profile: ${activeProfile.name}`, 'info');

    for (const mockJob of MOCK_JOBS) {
      const jobId = crypto.randomUUID();
      const job: JobPosting = {
        ...mockJob,
        id: jobId,
        postedAt: new Date().toISOString(),
        status: 'new',
        statusHistory: [{ status: 'new', timestamp: new Date().toISOString() }],
      } as JobPosting;

      log(`Captured new job: "${job.title}"`, 'info');

      // 1. Filtering
      const isExcluded = activeProfile.excludedTerms.some((term) =>
        job.title.toLowerCase().includes(term.toLowerCase()) ||
        job.description.toLowerCase().includes(term.toLowerCase())
      );

      if (isExcluded) {
        log(`Job rejected: Contains excluded terms.`, 'error');
        continue;
      }

      const budgetValue = job.budget.type === 'fixed' ? job.budget.fixed : job.budget.min;
      if (budgetValue && budgetValue < activeProfile.budgetFloor) {
        log(`Job rejected: Budget (${budgetValue}) below floor (${activeProfile.budgetFloor}).`, 'error');
        continue;
      }

      // 2. Scoring (Simple mock algorithm)
      let score = 50;
      const titleMatch = activeProfile.targetKeywords.some((kw) => job.title.toLowerCase().includes(kw.toLowerCase()));
      if (titleMatch) score += 30;
      
      if (job.client.totalSpent > 10000) score += 10;
      if (job.client.feedbackRating >= 4.5) score += 10;

      job.relevanceScore = score;
      log(`Job passed filters. Relevance Score: ${score}`, 'success');

      // Save job to store
      addJob(job);

      // 3. AI Analysis (if score > threshold, e.g., 70)
      if (score >= 70) {
        log(`Initiating AI Analysis for "${job.title}"...`, 'info');
        try {
          const analysis = await analyzeJob(job, freelancerProfile);
          updateJobAnalysis(job.id, analysis, score);
          log(`AI Analysis complete for "${job.title}".`, 'success');
        } catch (error) {
          log(`AI Analysis failed: ${error instanceof Error ? error.message : String(error)}`, 'error');
        }
      } else {
        log(`Skipping AI Analysis (Score ${score} < 70).`, 'info');
      }
    }

    log('Simulation complete.', 'success');
    setIsRunning(false);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-white">Pipeline Simulator</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Simulate the Chrome Extension capturing jobs, filtering them, and generating AI proposals.
        </p>
      </div>

      <div className="mb-8">
        <button
          onClick={runPipeline}
          disabled={isRunning}
          className="inline-flex items-center justify-center rounded-md bg-emerald-600 px-6 py-3 text-sm font-medium text-white shadow-sm hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isRunning ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Play className="mr-2 h-5 w-5" />}
          {isRunning ? 'Running Pipeline...' : 'Inject Mock Jobs'}
        </button>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-6 font-mono text-sm">
        <div className="flex items-center justify-between mb-4 border-b border-zinc-800 pb-4">
          <h2 className="text-zinc-300 font-semibold">Execution Logs</h2>
          {logs.length > 0 && !isRunning && (
            <button onClick={() => router.push('/jobs')} className="text-emerald-500 hover:text-emerald-400">
              View Results &rarr;
            </button>
          )}
        </div>
        <div className="space-y-3 h-[400px] overflow-y-auto">
          {logs.length === 0 ? (
            <p className="text-zinc-600 italic">Waiting to start...</p>
          ) : (
            logs.map((log, i) => (
              <div key={i} className="flex items-start gap-3">
                <span className="text-zinc-600 shrink-0">[{new Date().toLocaleTimeString()}]</span>
                {log.type === 'info' && <span className="text-blue-400 shrink-0">INFO</span>}
                {log.type === 'success' && <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />}
                {log.type === 'error' && <AlertCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />}
                <span className={`${log.type === 'error' ? 'text-red-400' : log.type === 'success' ? 'text-emerald-400' : 'text-zinc-300'}`}>
                  {log.message}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
