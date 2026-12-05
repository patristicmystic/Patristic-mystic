import { accessToken } from '../auth/Auth';
/**
 * Patristic AI Service
 * Sends Chat with the Fathers messages to our server function, which holds the
 * Anthropic key and the patristic system prompt. No secret lives in the app.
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
  token?: string
): Promise<ChatResponse> {
  if (!FATHERS_API_URL) {
    throw new Error('The account service is not configured. Please contact the ministry.');
  }

  const messages = [
    ...conversationHistory.slice(-10).map((msg) => ({
      role: msg.role === 'father' ? 'assistant' : 'user',
      content: msg.content,
    })),
    { role: 'user', content: userMessage },
  ];

  const controller = new AbortController();
  const timer = setTimeout(()=>controller.abort(), 50000);
  try {
  const response = await fetch(FATHERS_API_URL, {
    signal: controller.signal,
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey:publicKey, Authorization: `Bearer ${token || accessToken() || ''}` },
    body: JSON.stringify({ messages, profile }),
  });

  const data = await response.json().catch(()=>null);

  if (!response.ok) {
    throw new Error(data?.error || 'The research service is unavailable. Please retry.');
  }

  if(typeof data?.text !== "string" || !data.text.trim()) throw new Error("No answer was returned. Please retry.");
  return {
    text: data.text,
    // Citations in generated text remain unverified.
  };
  } catch(error) {
    if(controller.signal.aborted) throw new Error("The request timed out. Your question is still available to retry.");
    throw error;
  } finally { clearTimeout(timer); }
}

/**
 * Pre-cached answers for offline use (not yet wired in)
 */
export const COMMON_PATRISTIC_RESPONSES = {
  theosis:
    'Theosis, or deification, is the central goal of the Christian life in the patristic tradition. Saint Athanasius famously wrote: "God became man so that man might become god." This is not divinization in essence, but rather participation in the divine energies—becoming one with God by grace as God is one by nature. Through Christ\'s Incarnation, Passion, and Resurrection, humanity is healed and transformed into the image of Christ.',

  kenosis:
    'Kenosis (self-emptying) describes Christ\'s descent into human nature and His voluntary acceptance of human weakness and suffering. As stated in Philippians 2:7, the Word "emptied himself." This self-emptying paradoxically reveals true divinity and becomes the pattern for human transformation. By imitating Christ\'s self-surrender, we participate in the ascent of deification.',

  liturgy:
    'The Divine Liturgy is not merely a commemoration but the place where theosis is accomplished in the Church. Through the liturgical action, the community participates in the ascended Christ\'s offering to the Father. The liturgy transforms the material world (bread, wine, water) and human persons, making present the kingdom of heaven on earth.',
};
