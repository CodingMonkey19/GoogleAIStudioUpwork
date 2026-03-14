'use client';

import { useAppStore } from '@/lib/store';
import { FreelancerProfile, SearchProfile } from '@/types';
import { useState, useEffect } from 'react';
import { Save, User, Search, CheckCircle2, Download } from 'lucide-react';

export default function SettingsPage() {
  const { freelancerProfile, searchProfiles, saveFreelancerProfile, saveSearchProfile, jobs } = useAppStore();
  const [freelancer, setFreelancer] = useState<FreelancerProfile | null>(freelancerProfile);
  const [activeProfile, setActiveProfile] = useState<SearchProfile | null>(searchProfiles[0] || null);
  const [saved, setSaved] = useState(false);
  const [skillsInput, setSkillsInput] = useState(freelancerProfile?.skills.join(', ') || '');
  const [keywordsInput, setKeywordsInput] = useState(searchProfiles[0]?.targetKeywords.join(', ') || '');
  const [excludedInput, setExcludedInput] = useState(searchProfiles[0]?.excludedTerms.join(', ') || '');

  const [prevFreelancerProfile, setPrevFreelancerProfile] = useState(freelancerProfile);
  const [prevSearchProfiles, setPrevSearchProfiles] = useState(searchProfiles);

  if (freelancerProfile !== prevFreelancerProfile) {
    setPrevFreelancerProfile(freelancerProfile);
    setFreelancer(freelancerProfile);
    setSkillsInput(freelancerProfile?.skills.join(', ') || '');
  }

  if (searchProfiles !== prevSearchProfiles) {
    setPrevSearchProfiles(searchProfiles);
    if (searchProfiles.length > 0) {
      setActiveProfile(searchProfiles[0]);
      setKeywordsInput(searchProfiles[0].targetKeywords.join(', '));
      setExcludedInput(searchProfiles[0].excludedTerms.join(', '));
    }
  }

  const handleSaveFreelancer = () => {
    if (freelancer) {
      saveFreelancerProfile(freelancer);
      showSaved();
    }
  };

  const handleSaveSearchProfile = () => {
    if (activeProfile) {
      saveSearchProfile(activeProfile);
      showSaved();
    }
  };

  const showSaved = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleExportCSV = () => {
    if (!jobs || jobs.length === 0) {
      alert("No jobs to export.");
      return;
    }

    // Define CSV headers
    const headers = [
      'Job ID',
      'Title',
      'Status',
      'Budget',
      'Posted Date',
      'Relevance Score',
      'Match Reason',
      'Proposal Draft'
    ];

    // Format rows
    const rows = jobs.map(job => {
      const budgetStr = job.budget.type === 'fixed' 
        ? `$${job.budget.fixed}` 
        : `$${job.budget.min} - $${job.budget.max}/hr`;

      return [
        job.id,
        `"${job.title.replace(/"/g, '""')}"`,
        job.status,
        `"${budgetStr.replace(/"/g, '""')}"`,
        job.postedAt,
        job.relevanceScore || '',
        `"${(job.aiAnalysis?.opportunitySummary || '').replace(/"/g, '""')}"`,
        `"${(job.aiAnalysis?.proposalDraft || '').replace(/"/g, '""')}"`
      ].join(',');
    });

    // Combine headers and rows
    const csvContent = [headers.join(','), ...rows].join('\n');

    // Create a Blob and trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `freelance_jobs_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!freelancer || !activeProfile) return null;

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Settings</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Configure your freelancer identity and search parameters.
          </p>
        </div>
        {saved && (
          <span className="inline-flex items-center gap-2 text-sm font-medium text-emerald-500">
            <CheckCircle2 className="h-4 w-4" /> Saved Successfully
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Freelancer Profile */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
          <div className="mb-6 flex items-center gap-3 border-b border-zinc-800 pb-4">
            <User className="h-5 w-5 text-emerald-500" />
            <h2 className="text-lg font-semibold text-white">Freelancer Profile</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-zinc-300">Name</label>
              <input
                type="text"
                value={freelancer.name}
                onChange={(e) => setFreelancer({ ...freelancer, name: e.target.value })}
                className="mt-1 block w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300">Skills (comma separated)</label>
              <input
                type="text"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                onBlur={() => setFreelancer({ ...freelancer, skills: skillsInput.split(',').map(s => s.trim()).filter(Boolean) })}
                className="mt-1 block w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300">Specialization Summary</label>
              <textarea
                value={freelancer.specializationSummary}
                onChange={(e) => setFreelancer({ ...freelancer, specializationSummary: e.target.value })}
                rows={2}
                className="mt-1 block w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300">Portfolio Descriptions</label>
              <textarea
                value={freelancer.portfolioDescriptions}
                onChange={(e) => setFreelancer({ ...freelancer, portfolioDescriptions: e.target.value })}
                rows={3}
                className="mt-1 block w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300">Tone Preferences</label>
              <input
                type="text"
                value={freelancer.tonePreferences}
                onChange={(e) => setFreelancer({ ...freelancer, tonePreferences: e.target.value })}
                className="mt-1 block w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-zinc-300">Min Hourly Rate ($)</label>
                <input
                  type="number"
                  value={freelancer.hourlyRateMin}
                  onChange={(e) => setFreelancer({ ...freelancer, hourlyRateMin: Number(e.target.value) })}
                  className="mt-1 block w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-300">Max Hourly Rate ($)</label>
                <input
                  type="number"
                  value={freelancer.hourlyRateMax}
                  onChange={(e) => setFreelancer({ ...freelancer, hourlyRateMax: Number(e.target.value) })}
                  className="mt-1 block w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>

            <button
              onClick={handleSaveFreelancer}
              className="mt-4 inline-flex items-center justify-center rounded-md bg-zinc-800 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-zinc-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-zinc-900 w-full"
            >
              <Save className="mr-2 h-4 w-4" /> Save Profile
            </button>
          </div>
        </div>

        {/* Search Profile */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
          <div className="mb-6 flex items-center gap-3 border-b border-zinc-800 pb-4">
            <Search className="h-5 w-5 text-emerald-500" />
            <h2 className="text-lg font-semibold text-white">Active Search Profile</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-zinc-300">Profile Name</label>
              <input
                type="text"
                value={activeProfile.name}
                onChange={(e) => setActiveProfile({ ...activeProfile, name: e.target.value })}
                className="mt-1 block w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300">Target Keywords (comma separated)</label>
              <input
                type="text"
                value={keywordsInput}
                onChange={(e) => setKeywordsInput(e.target.value)}
                onBlur={() => setActiveProfile({ ...activeProfile, targetKeywords: keywordsInput.split(',').map(s => s.trim()).filter(Boolean) })}
                className="mt-1 block w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300">Excluded Terms (comma separated)</label>
              <input
                type="text"
                value={excludedInput}
                onChange={(e) => setExcludedInput(e.target.value)}
                onBlur={() => setActiveProfile({ ...activeProfile, excludedTerms: excludedInput.split(',').map(s => s.trim()).filter(Boolean) })}
                className="mt-1 block w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-zinc-300">Budget Floor ($)</label>
                <input
                  type="number"
                  value={activeProfile.budgetFloor}
                  onChange={(e) => setActiveProfile({ ...activeProfile, budgetFloor: Number(e.target.value) })}
                  className="mt-1 block w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-300">Max Proposals</label>
                <input
                  type="number"
                  value={activeProfile.maxProposalCount}
                  onChange={(e) => setActiveProfile({ ...activeProfile, maxProposalCount: Number(e.target.value) })}
                  className="mt-1 block w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>

            <button
              onClick={handleSaveSearchProfile}
              className="mt-4 inline-flex items-center justify-center rounded-md bg-zinc-800 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-zinc-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-zinc-900 w-full"
            >
              <Save className="mr-2 h-4 w-4" /> Save Search Profile
            </button>
          </div>
        </div>
        {/* Export Data */}
        <div className="col-span-1 lg:col-span-2 rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
          <div className="mb-6 flex items-center gap-3 border-b border-zinc-800 pb-4">
            <Download className="h-5 w-5 text-emerald-500" />
            <h2 className="text-lg font-semibold text-white">Export Data</h2>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <p className="text-sm text-zinc-400 flex-1">
              Download all your analyzed jobs and generated proposals as a CSV file. This is useful for keeping a backup or analyzing your application history.
            </p>
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center justify-center rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-zinc-900 whitespace-nowrap"
            >
              <Download className="mr-2 h-4 w-4" /> Export Jobs to CSV
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
