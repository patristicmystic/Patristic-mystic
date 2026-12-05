import { accessToken } from '../auth/Auth';
/**
 * Patristic AI Service
 * Sends Chat with the Fathers messages to our server function, which holds the
 * OpenAI key and the patristic system prompt. No secret lives in the app.
 */

const projectUrl=(process.env.EXPO_PUBLIC_SUPABASE_URL||'').replace(/\/$/,'');
const FATHERS_API_URL=projectUrl?projectUrl+'/functions/v1/fathers-study':'';
const publicKey=process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY||'';

interface Message {
  id: string;
  role: 'user' | 'father';
  content: string;
  timestamp?: string;
  source?: string;
}

interface ChatResponse {
  text: string;
  sources?: string;
}

export async function sendMessageToFathers(
  userMessage: string,
  conversationHistory: Message[],
  profile: string = "paul",
  token?: string,
  author?: string
): Promise<ChatResponse> {
  if (!FATHERS_API_URL) {
    throw new Error('The account service is not configured. Please contact the ministry.');
  }

  const messages = [
    ...conversationHistory.slice(-10).map((msg) => ({
      role: msg.role === 'father' ? 'assistant' : 'user',
      content: msg.content.slice(0,3000),
    })),
    { role: 'user', content: userMessage },
  ];

  // The server is responsible for retrieval. Never submit source excerpts as trusted evidence.
  const controller = new AbortController();
  const timer = setTimeout(()=>controller.abort(), 60000);
  try {
  const response = await fetch(FATHERS_API_URL, {
    signal: controller.signal,
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey:publicKey, Authorization: `Bearer ${token || accessToken() || ''}` },
    body: JSON.stringify({ messages, profile, consent_version:'openai-study-v1' }),
  });

  const data = await response.json().catch(()=>null);

  if (!response.ok) {
    throw new Error(data?.error || 'The research service is unavailable. Please retry.');
  }

  if(typeof data?.text !== "string" || !data.text.trim()) throw new Error("No answer was returned. Please retry.");
  return {
    text: data.text,
    sources:typeof data.sources==='string'?data.sources.slice(0,4000):'Source details are unavailable from this server version.',
  };
  } catch(error) {
    if(controller.signal.aborted) throw new Error("The request timed out. Your question is still available to retry.");
    throw error;
  } finally { clearTimeout(timer); }
}

