export type JobStatus = 'new' | 'notified' | 'opened' | 'applied' | 'archived' | 'expired';
export type JobType = 'fixed' | 'hourly';
export type ExperienceLevel = 'entry' | 'intermediate' | 'expert';

export interface Client {
  name?: string;
  totalSpent: number;
  feedbackRating: number;
  hireCount: number;
  hireRate: number;
  location: string;
  paymentVerified: boolean;
  memberSince: string;
}

export interface JobPosting {
  id: string;
  title: string;
  description: string;
  budget: {
    type: JobType;
    min?: number;
    max?: number;
    fixed?: number;
  };
  experienceLevel: ExperienceLevel;
  category: string;
  skills: string[];
  proposalCount: string; // e.g., "10-15", "50+"
  postedAt: string;
  client: Client;
  status: JobStatus;
  statusHistory: { status: JobStatus; timestamp: string }[];
  relevanceScore?: number;
  aiAnalysis?: AIAnalysis;
}

export interface SearchProfile {
  id: string;
  name: string;
  targetKeywords: string[];
  excludedTerms: string[];
  budgetFloor: number;
  experienceLevels: ExperienceLevel[];
  locationWhitelist: string[];
  maxProposalCount: number; // e.g., 20
  isActive: boolean;
}

export interface FreelancerProfile {
  name: string;
  skills: string[];
  portfolioDescriptions: string;
  tonePreferences: string;
  hourlyRateMin: number;
  hourlyRateMax: number;
  specializationSummary: string;
}

export interface AIAnalysis {
  opportunitySummary: string;
  likelyPainPoints: string[];
  clientCaresMostAbout: string;
  urgencyLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  idealFreelancerType: string;
  proposalHook: string;
  suggestedTalkingPoints: string[];
  likelyObjections: { objection: string; rebuttal: string }[];
  proposalDraft: string;
  analyzedAt: string;
}
