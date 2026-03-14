import { GoogleGenAI, Type } from '@google/genai';
import { JobPosting, FreelancerProfile, AIAnalysis } from '@/types';

export async function analyzeJob(
  job: JobPosting,
  freelancerProfile: FreelancerProfile
): Promise<AIAnalysis> {
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('NEXT_PUBLIC_GEMINI_API_KEY is not set');
  }

  const ai = new GoogleGenAI({ apiKey });

  const systemInstruction = `You are an elite freelance strategist and technical copywriter. Your task is to analyze the provided job posting and the extracted client history. You must output a strict JSON object mapping your analysis to the exact schema provided. Do not include markdown formatting outside of the JSON structure.`;

  const prompt = `
    Analyze this job posting and client history for a freelancer.
    
    Job Title: ${job.title}
    Job Description: ${job.description}
    Budget: ${job.budget.type === 'fixed' ? job.budget.fixed : `${job.budget.min} - ${job.budget.max}/hr`}
    Client History: Spent $${job.client.totalSpent}, Rating: ${job.client.feedbackRating}, Hires: ${job.client.hireCount}
    
    Freelancer Profile:
    Name: ${freelancerProfile.name}
    Skills: ${freelancerProfile.skills.join(', ')}
    Portfolio: ${freelancerProfile.portfolioDescriptions}
    Tone Preferences: ${freelancerProfile.tonePreferences}
    Specialization: ${freelancerProfile.specializationSummary}
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3.1-pro-preview',
    contents: prompt,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          opportunitySummary: {
            type: Type.STRING,
            description: 'A concise, 2-sentence executive summary of the core project requirements.',
          },
          likelyPainPoints: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'An array of exactly 3 inferred underlying business problems driving this request.',
          },
          clientCaresMostAbout: {
            type: Type.STRING,
            description: 'A targeted statement identifying the client primary implicit value driver.',
          },
          urgencyLevel: {
            type: Type.STRING,
            description: 'A classification of Low, Medium, High, or Critical.',
          },
          idealFreelancerType: {
            type: Type.STRING,
            description: 'A brief description of the specific persona required.',
          },
          proposalHook: {
            type: Type.STRING,
            description: 'A highly specific, single-sentence opening hook that directly addresses the primary pain point.',
          },
          suggestedTalkingPoints: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'An array of 3 strategic questions or technical suggestions to include in the proposal.',
          },
          likelyObjections: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                objection: { type: Type.STRING },
                rebuttal: { type: Type.STRING },
              },
              required: ['objection', 'rebuttal'],
            },
            description: 'An array of 2 potential client objections based on the scope or the freelancer profile, accompanied by exact strategies to address them.',
          },
          proposalDraft: {
            type: Type.STRING,
            description: 'A complete, highly personalized 3-paragraph proposal. Avoid generic greetings. Inject specific, contextual references.',
          },
        },
        required: [
          'opportunitySummary',
          'likelyPainPoints',
          'clientCaresMostAbout',
          'urgencyLevel',
          'idealFreelancerType',
          'proposalHook',
          'suggestedTalkingPoints',
          'likelyObjections',
          'proposalDraft',
        ],
      },
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error('No text returned from Gemini');
  }

  const analysis: AIAnalysis = JSON.parse(text);
  
  // Add timestamp
  analysis.analyzedAt = new Date().toISOString();
  
  return analysis;
}
