'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { JobPosting, SearchProfile, FreelancerProfile, JobStatus, AIAnalysis } from '@/types';
import { auth, db, signInWithGoogle, logOut } from './firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, collection, onSnapshot, setDoc, deleteDoc, writeBatch } from 'firebase/firestore';

interface AppState {
  user: User | null;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  jobs: JobPosting[];
  searchProfiles: SearchProfile[];
  freelancerProfile: FreelancerProfile | null;
  addJob: (job: JobPosting) => void;
  updateJobStatus: (id: string, status: JobStatus) => void;
  updateJobAnalysis: (id: string, analysis: AIAnalysis, score: number) => void;
  updateProposalDraft: (id: string, draft: string) => void;
  saveSearchProfile: (profile: SearchProfile) => void;
  deleteSearchProfile: (id: string) => void;
  saveFreelancerProfile: (profile: FreelancerProfile) => void;
  clearJobs: () => void;
}

const defaultFreelancerProfile: FreelancerProfile = {
  name: 'Alex Developer',
  skills: ['React', 'Next.js', 'TypeScript', 'Node.js', 'Python'],
  portfolioDescriptions: 'Built 3 SaaS platforms using Next.js and Supabase. Developed a custom CRM for a real estate agency. Experienced in building high-performance web applications.',
  tonePreferences: 'Professional, concise, and confident. Focus on business value and technical expertise.',
  hourlyRateMin: 50,
  hourlyRateMax: 100,
  specializationSummary: 'Full-stack web developer specializing in React ecosystems and AI integrations.',
};

const defaultSearchProfile: SearchProfile = {
  id: 'default-1',
  name: 'React/Next.js Projects',
  targetKeywords: ['react', 'next.js', 'typescript', 'frontend'],
  excludedTerms: ['wordpress', 'php', 'wix', 'squarespace'],
  budgetFloor: 500,
  experienceLevels: ['intermediate', 'expert'],
  locationWhitelist: ['United States', 'United Kingdom', 'Canada', 'Australia', 'Germany'],
  maxProposalCount: 20,
  isActive: true,
};

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [searchProfiles, setSearchProfiles] = useState<SearchProfile[]>([]);
  const [freelancerProfile, setFreelancerProfile] = useState<FreelancerProfile | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        // Load from local storage if not logged in
        const storedJobs = localStorage.getItem('upwork_jobs');
        const storedProfiles = localStorage.getItem('upwork_search_profiles');
        const storedFreelancer = localStorage.getItem('upwork_freelancer_profile');

        if (storedJobs) setJobs(JSON.parse(storedJobs));
        if (storedProfiles) setSearchProfiles(JSON.parse(storedProfiles));
        else setSearchProfiles([defaultSearchProfile]);
        if (storedFreelancer) setFreelancerProfile(JSON.parse(storedFreelancer));
        else setFreelancerProfile(defaultFreelancerProfile);
        
        setIsLoaded(true);
      }
    });
    return () => unsubscribe();
  }, []);

  // Firebase sync for user data
  useEffect(() => {
    if (!user) return;
    
    const userDocRef = doc(db, 'users', user.uid);
    const jobsColRef = collection(db, 'users', user.uid, 'jobs');

    const unsubscribeUser = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.freelancerProfile) setFreelancerProfile(data.freelancerProfile);
        else setFreelancerProfile(defaultFreelancerProfile);
        
        if (data.searchProfiles) setSearchProfiles(data.searchProfiles);
        else setSearchProfiles([defaultSearchProfile]);
      } else {
        // Initialize user doc
        setDoc(userDocRef, {
          freelancerProfile: defaultFreelancerProfile,
          searchProfiles: [defaultSearchProfile]
        });
      }
      setIsLoaded(true);
    });

    const unsubscribeJobs = onSnapshot(jobsColRef, (snapshot) => {
      const fetchedJobs: JobPosting[] = [];
      snapshot.forEach((doc) => {
        fetchedJobs.push(doc.data() as JobPosting);
      });
      // Sort by postedAt descending
      fetchedJobs.sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime());
      setJobs(fetchedJobs);
    });

    return () => {
      unsubscribeUser();
      unsubscribeJobs();
    };
  }, [user]);

  // Local storage sync
  useEffect(() => {
    if (isLoaded && !user) {
      localStorage.setItem('upwork_jobs', JSON.stringify(jobs));
      localStorage.setItem('upwork_search_profiles', JSON.stringify(searchProfiles));
      localStorage.setItem('upwork_freelancer_profile', JSON.stringify(freelancerProfile));
    }
  }, [jobs, searchProfiles, freelancerProfile, isLoaded, user]);

  const login = async () => {
    await signInWithGoogle();
  };

  const logout = async () => {
    await logOut();
  };

  const addJob = useCallback((job: JobPosting) => {
    setJobs((prev) => {
      if (prev.some((j) => j.id === job.id)) return prev;
      return [job, ...prev];
    });
    if (user) {
      setDoc(doc(db, 'users', user.uid, 'jobs', job.id), job);
    }
  }, [user]);

  const updateJobStatus = useCallback((id: string, status: JobStatus) => {
    setJobs((prev) =>
      prev.map((job) => {
        if (job.id === id) {
          const updatedJob = {
            ...job,
            status,
            statusHistory: [...job.statusHistory, { status, timestamp: new Date().toISOString() }],
          };
          if (user) setDoc(doc(db, 'users', user.uid, 'jobs', id), updatedJob);
          return updatedJob;
        }
        return job;
      })
    );
  }, [user]);

  const updateJobAnalysis = useCallback((id: string, analysis: AIAnalysis, score: number) => {
    setJobs((prev) =>
      prev.map((job) => {
        if (job.id === id) {
          const updatedJob = { ...job, aiAnalysis: analysis, relevanceScore: score };
          if (user) setDoc(doc(db, 'users', user.uid, 'jobs', id), updatedJob);
          return updatedJob;
        }
        return job;
      })
    );
  }, [user]);

  const updateProposalDraft = useCallback((id: string, draft: string) => {
    setJobs((prev) =>
      prev.map((job) => {
        if (job.id === id && job.aiAnalysis) {
          const updatedJob = {
            ...job,
            aiAnalysis: {
              ...job.aiAnalysis,
              proposalDraft: draft,
            },
          };
          if (user) setDoc(doc(db, 'users', user.uid, 'jobs', id), updatedJob);
          return updatedJob;
        }
        return job;
      })
    );
  }, [user]);

  const saveSearchProfile = useCallback((profile: SearchProfile) => {
    setSearchProfiles((prev) => {
      const exists = prev.some((p) => p.id === profile.id);
      const newProfiles = exists 
        ? prev.map((p) => (p.id === profile.id ? profile : p))
        : [...prev, profile];
      
      if (user) {
        setDoc(doc(db, 'users', user.uid), { searchProfiles: newProfiles }, { merge: true });
      }
      return newProfiles;
    });
  }, [user]);

  const deleteSearchProfile = useCallback((id: string) => {
    setSearchProfiles((prev) => {
      const newProfiles = prev.filter((p) => p.id !== id);
      if (user) {
        setDoc(doc(db, 'users', user.uid), { searchProfiles: newProfiles }, { merge: true });
      }
      return newProfiles;
    });
  }, [user]);

  const saveFreelancerProfile = useCallback((profile: FreelancerProfile) => {
    setFreelancerProfile(profile);
    if (user) {
      setDoc(doc(db, 'users', user.uid), { freelancerProfile: profile }, { merge: true });
    }
  }, [user]);

  const clearJobs = useCallback(async () => {
    if (user) {
      const batch = writeBatch(db);
      jobs.forEach((job) => {
        batch.delete(doc(db, 'users', user.uid, 'jobs', job.id));
      });
      await batch.commit();
    }
    setJobs([]);
  }, [user, jobs]);

  const contextValue = React.useMemo(() => ({
    user,
    login,
    logout,
    jobs,
    searchProfiles,
    freelancerProfile,
    addJob,
    updateJobStatus,
    updateJobAnalysis,
    updateProposalDraft,
    saveSearchProfile,
    deleteSearchProfile,
    saveFreelancerProfile,
    clearJobs,
  }), [
    user,
    jobs,
    searchProfiles,
    freelancerProfile,
    addJob,
    updateJobStatus,
    updateJobAnalysis,
    updateProposalDraft,
    saveSearchProfile,
    deleteSearchProfile,
    saveFreelancerProfile,
    clearJobs
  ]);

  if (!isLoaded) return null; // Or a loading spinner

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppStore() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppStore must be used within an AppProvider');
  }
  return context;
}
