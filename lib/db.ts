import { neon } from '@neondatabase/serverless';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set');
}

// Remove any quotes or extra formatting
const cleanUrl = process.env.DATABASE_URL.replace(/^['"]|['"]$/g, '');

export const sql = neon(cleanUrl);

// Save a message to the database
export async function saveMessage(
  sessionId: string,
  role: 'user' | 'assistant',
  content: string
) {
  await sql`
    INSERT INTO conversations (session_id, role, content)
    VALUES (${sessionId}, ${role}, ${content})
  `;
}

// Get all messages for a session
export async function getMessages(sessionId: string) {
  const messages = await sql`
    SELECT role, content, created_at
    FROM conversations
    WHERE session_id = ${sessionId}
    ORDER BY created_at ASC
  `;
  return messages;
}

// Save user profile after onboarding
export async function saveProfile(sessionId: string, data: {
  name: string;
  interests: string[];
  goals: string;
}) {
  await sql`
    INSERT INTO user_profiles (session_id, name, interests, goals, onboarding_complete)
    VALUES (${sessionId}, ${data.name}, ${data.interests}, ${data.goals}, true)
    ON CONFLICT (session_id)
    DO UPDATE SET
      name = ${data.name},
      interests = ${data.interests},
      goals = ${data.goals},
      onboarding_complete = true
  `;
}