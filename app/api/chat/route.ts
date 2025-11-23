import { NextRequest, NextResponse } from 'next/server';
import { run } from '@openai/agents';
import { onboardingAgent } from '@/lib/agent';
import { saveMessage, getMessages } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { message, sessionId } = await req.json();

    if (!message || !sessionId) {
      return NextResponse.json(
        { error: 'Message and sessionId are required' },
        { status: 400 }
      );
    }

    // Save the user's message
    await saveMessage(sessionId, 'user', message);

    // Get conversation history
    const history = await getMessages(sessionId);

    // Format context messages properly
    const contextMessages = history.slice(0, -1).map((msg) => ({
      role: msg.role as 'user' | 'assistant',
      content: msg.content,
    }));

    // Add system context about the session
    const systemContext = `You are helping user in session ${sessionId}. Remember what they've told you and don't repeat questions.`;

    // Run the agent with proper context
    const result = await run(
      onboardingAgent, 
      message,
      {
        context: [
          { role: 'user', content: systemContext },
          ...contextMessages
        ]
      }
    );

    const response = result.finalOutput || 'Sorry, I had an error.';

    // Save  agent's response
    await saveMessage(sessionId, 'assistant', response);

    return NextResponse.json({ message: response });

  } catch (error) {
    console.error('ERROR:', error);
    return NextResponse.json(
      { error: 'Something went wrong' },
      { status: 500 }
    );
  }
}