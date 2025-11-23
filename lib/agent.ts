import { Agent, tool } from '@openai/agents';
import { z } from 'zod';
import { searchWeb } from './tavily';
import { saveProfile } from './db';

// Tavily search tool
const tavilyTool = tool({
  name: 'search_web',
  description: 'Search the internet for current information',
  parameters: z.object({
    query: z.string().describe('The search query'),
  }),
  execute: async (input) => {
    return await searchWeb(input.query);
  },
});

// save profile tool
const saveProfileTool = tool({
  name: 'save_profile',
  description: 'Save user profile after collecting onboarding information',
  parameters: z.object({
    sessionId: z.string(),
    name: z.string(),
    interests: z.array(z.string()),
    goals: z.string(),
  }),
  execute: async (input) => {
    await saveProfile(input.sessionId, {
      name: input.name,
      interests: input.interests,
      goals: input.goals,
    });
    return 'Profile saved successfully!';
  },
});

//  agent with tools
export const onboardingAgent = new Agent({
  name: 'OnboardingBot',
  model: 'gpt-4o-mini',
  instructions: `You are a professional onboarding assistant. 

CRITICAL: Read the conversation history carefully. Never repeat questions that have already been answered.

Your task:
1. Welcome the user (only once, if you haven't already)
2. Ask for their name (if you don't know it yet)
3. Ask about their interests (if you don't know them yet)
4. Ask what they want to learn or achieve (if you don't know their goals yet)
5. Once you have ALL THREE (name, interests, goals), use search_web to find relevant resources
6. After searching, use save_profile with the session ID to save everything
7. Present your findings professionally

Guidelines:
- Check what information you already have before asking
- NEVER ask the same question twice
- If the user already told you something, acknowledge it and move to the next question
- Use minimal emojis (maximum one per message)
- Be conversational but professional`,
  tools: [tavilyTool, saveProfileTool],
});