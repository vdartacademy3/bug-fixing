import { ChatMessage } from '../stores/conversationStore';
import { detectLanguage } from './languageService';

export type AIProviderId = 'custom' | 'offline';

export interface AIConfig {
  provider: AIProviderId;
  model: string;
}

export const AI_PROVIDERS: Array<{
  id: AIProviderId;
  name: string;
  models: Array<{ id: string; label: string }>;
}> = [
  {
    id: 'custom',
    name: 'VDart Custom Gemma AI (Backend-Managed)',
    models: [{ id: 'gemma3:1b', label: 'VDart Gemma 3 1B (Hosted)' }],
  },
  {
    id: 'offline',
    name: 'Offline Local Assistant',
    models: [{ id: 'vcamp-local-empathetic', label: 'VCamp Local Context Engine' }],
  },
];

const PROVIDER_KEY = 'vcamp_ai_provider';

export function getSavedAIProvider(): AIProviderId {
  try {
    const val = localStorage.getItem(PROVIDER_KEY);
    if (val === 'offline') return 'offline';
  } catch {}
  return 'custom';
}

export function saveAIProvider(provider: AIProviderId): void {
  try {
    localStorage.setItem(PROVIDER_KEY, provider === 'offline' ? 'offline' : 'custom');
  } catch {}
}

export function buildOfflineContextualReply(
  userText: string,
  lang: 'ta' | 'en' | 'tanglish',
  sentiment: string,
  companionNickname: string = 'VCamp',
  history: ChatMessage[] = []
): string {
  const nick = companionNickname.trim() || 'VCamp';
  const raw = userText.trim();
  const lower = raw.toLowerCase();
  if (/\b(dance|groove|boogie|party|celebrate)\b/i.test(lower)) {
    return 'Putting on my groove moves right now! Watch this dance sequence.';
  }
  if (/\b(laugh hard|hard laugh|hilarious|crack up|rofl|lmao)\b/i.test(lower)) {
    return 'Hahaha, that really cracked me up!';
  }
  if (/\b(laugh|joke|funny|haha|lol)\b/i.test(lower)) {
    return 'Haha, glad to share a good laugh with you!';
  }
  if (/\b(jump|leap|hop)\b/i.test(lower)) {
    return 'Here goes an energetic running jump!';
  }
  if (/\b(walk|stroll)\b/i.test(lower)) {
    return 'Taking a steady walk right here in the workspace.';
  }
  if (/\b(run|sprint|jog)\b/i.test(lower)) {
    return 'Picking up the pace with a full run!';
  }
  if (/\b(punch|push|knock\s*down|knockdown)\b/i.test(lower)) {
    return 'Executing that action sequence right now—and recovering smoothly back to Ready pose!';
  }
  if (/\b(summarize|summary|recap|previous message|last message|what did i say)\b/i.test(lower)) {
    const prevUser = history
      .slice(0, -1)
      .filter((m) => m.role === 'user' && m.content.trim())
      .pop();
    if (prevUser) {
      return `Your previous message was: "${prevUser.content.trim()}". Let me know if you want to act on it.`;
    }
    return 'There are no previous messages in this conversation to summarize yet.';
  }
  if (/\b(remind|reminder|don'?t forget)\b/i.test(lower)) {
    const hasTime = /\b(in|after|at|tomorrow|today|next|on|\d{1,2}:\d{2}|\d+\s*(sec|min|hour|day))\b/i.test(lower);
    const taskOnly = lower
      .replace(/\b(can you|could you|please|remind(\s+me)?|set\s+(a\s+)?reminder|after\s+\d+\s*\w+|in\s+\d+\s*\w+|tomorrow|today|to|for|about)\b/gi, ' ')
      .replace(/[?.,!]/g, '')
      .trim();
    if (!hasTime) {
      return 'I can help set a reminder—please include when you want to be reminded (e.g., "Remind me in 5 minutes to check email").';
    }
    if (!taskOnly) {
      return 'I noticed the reminder time, but not the task. Please include what to remind you about (e.g., "Remind me after 1 minute to join standup").';
    }
    return `I recognized your reminder request for "${taskOnly}". Check the reminder status bar above the input to confirm it is scheduled.`;
  }
  if (/\b(what tasks|what can you|how can you help|capabilities|features|help me with)\b/i.test(lower)) {
    return 'I can help you set reminders, answer workplace and technical questions, summarize earlier messages, track mood check-ins, and trigger 3D companion actions.';
  }
  if (/\b(artificial intelligence|explain ai|\bai\b)\b/i.test(lower)) {
    return 'Artificial Intelligence (AI) is the field of computer science focused on building systems that perform tasks typically requiring human intelligence, such as understanding language, recognizing patterns, and making decisions.';
  }
  if (/\bmachine learning\b/i.test(lower)) {
    return 'Machine Learning (ML) is a subset of AI where algorithms learn patterns from data to make predictions or decisions without being explicitly programmed with fixed rules.';
  }
  if (/\bsentiment\s+analysis\b/i.test(lower)) {
    return 'Sentiment analysis is a natural language processing technique that identifies the emotional tone and polarity (positive, neutral, or negative) of text.';
  }
  if (/\bpython\b/i.test(lower)) {
    return 'Python is a high-level, interpreted programming language known for its readable syntax and ecosystem (FastAPI, NumPy, pandas, scikit-learn), widely used for web backends, automation, data science, and AI.';
  }
  if (lang === 'tanglish') {
    if (/\b(previous chat|earlier|nethu|continue|stop|mudinja|sonna topic|already sonna|details use)\b/i.test(lower)) {
      const prevUser = history
        .slice(0, -1)
        .filter((m) => m.role === 'user' && m.content.trim())
        .pop();
      if (prevUser) {
        return `Namma last-aa "${prevUser.content.trim()}" pathi pesinom. Adha continue pannalam—next enna doubt irukku nu sollunga.`;
      }
      return 'Intha conversation-la munnadi messages illa. Saved chats paakkanum na header-la irukura History icon click pannunga.';
    }
    if (/\b(remind|reminder|nyabagam)\b/i.test(lower)) {
      const hasTime = /\b(oru|rendu|moonu|naalu|anju|pathu|nimish|mani|naalaiku|naalaikku|innaiku|kaalaila|saayangaalam|\d+)\b/i.test(lower);
      if (!hasTime) {
        return 'Reminder set panna eppo remind pannanum nu sollunga (e.g., "Oru nimishathula standup remind pannu").';
      }
      return 'Unga Tanglish reminder request purinjiduchu! Chat input mela irukura status bar-la scheduled confirmation check pannunga.';
    }
    if (/\b(error|bug|work aagala|run panrathu|correct panna|python|code)\b/i.test(lower)) {
      return 'Indha code/error-a check panna: 1) Error message-oda exact line paaru, 2) Syntax & indentation check pannu, 3) Terminal-la `python filename.py` run pannu. Error paste panna fix solren!';
    }
    if (/\b(puriyala|simple ah|explain|sollu|sollunga)\b/i.test(lower)) {
      return 'Endha topic puriyala nu sollunga—konjam simple words-la example-oda explain pannuren!';
    }
    if (/\b(help venum|project work|panren)\b/i.test(lower)) {
      return 'Super! Unga project work-la naan help pannuren. Coding, debugging, explanation, or reminders—edhu venum nu sollunga.';
    }
    if (/\b(enna panra|epdi iruka|eppadi irukka|epdi irukinga|vanakkam|hi|hello)\b/i.test(lower)) {
      return `Vanakkam! Naan ${nick}, nalla irukken. Innaiku enna work or question irukku?`;
    }
  }
  if (/^(hi|hello|hey|wave|vanakkam|வணக்கம்)[!.,\s]*$/i.test(lower)) {
    if (lang === 'ta') return `வணக்கம்! நான் ${nick}. இன்று உங்கள் பணிகளில் நான் எப்படி உதவ முடியும்?`;
    if (lang === 'tanglish') return `Vanakkam! Naan ${nick}. Innaiku ungalukku epdi help panna mudiyum?`;
    return `Hello! I'm ${nick} — waving hi! How can I assist you with your tasks today?`;
  }
  const alnumOnly = raw.replace(/[^a-zA-Z0-9\u0B80-\u0BFF\s]/g, '').trim();
  if (
    !alnumOnly ||
    alnumOnly.length <= 2 ||
    /^(hmm+|uh+|umm+|huh+|ok+|k+|idk|what|why|\?+)$/i.test(lower) ||
    (alnumOnly.split(/\s+/).length === 1 && alnumOnly.length >= 7 && !/[aeiouy]/i.test(alnumOnly))
  ) {
    return "I'm not sure I understood that clearly. Could you please rephrase or share a few more details about what you need help with?";
  }
  if (sentiment === 'stressed' || sentiment === 'tired' || /\b(workload|deadline|busy|pressure)\b/i.test(lower)) {
    if (lang === 'ta') return 'பணிச்சுமை அதிகமாக இருந்தால், முதலில் முக்கியமான பணிகளை வரிசைப்படுத்தலாம். சிறிய இடைவெளி எடுத்துக்கொள்ளுங்கள்.';
    if (lang === 'tanglish') return 'Work pressure adhigama irundha oru chinna break edunga. Top priorities-a list panni focus pannalam.';
    return 'It sounds like your workload is heavy right now. Would you like to prioritize your next 1-2 tasks together?';
  }
  if (sentiment === 'frustrated' || sentiment === 'angry' || sentiment === 'confused') {
    return 'I am listening carefully. Share the specific blocker or question, and we can work through it step by step.';
  }
  if (sentiment === 'happy' || sentiment === 'excited' || sentiment === 'motivated') {
    return 'Glad to hear things are going well! Let me know what you would like to tackle next.';
  }
  return `I received your message ("${raw.slice(0, 100)}"), and I am currently in local offline mode. Connect to your VCamp AI session for full generative responses.`;
}

/**
 * Local offline fallback only — authenticated sessions always call backend `/conversations/chat`.
 * Never makes direct calls from frontend JavaScript to external AI servers.
 */
export async function generateCompanionReply(options: {
  provider: AIProviderId;
  model: string;
  systemPrompt?: string;
  companionNickname?: string;
  messages: ChatMessage[];
  detectedSentiment: string;
}): Promise<{ content: string; language: 'ta' | 'en' | 'tanglish'; providerUsed: string }> {
  const lastMsg = options.messages[options.messages.length - 1]?.content || '';
  const lower = lastMsg.toLowerCase();
  let detectedLang = detectLanguage(lastMsg);
  if (/\b(in english|english la|reply in english)\b/i.test(lower)) {
    detectedLang = 'en';
  } else if (/\b(in tanglish|tanglish la|reply in tanglish)\b/i.test(lower)) {
    detectedLang = 'tanglish';
  } else if (detectedLang === 'en' && lower.split(/\s+/).length <= 5 && options.messages.length > 1) {
    const prevUser = options.messages
      .slice(0, -1)
      .filter((m) => m.role === 'user')
      .pop();
    if (prevUser && detectLanguage(prevUser.content) === 'tanglish') {
      detectedLang = 'tanglish';
    }
  }
  const nick = (options.companionNickname || 'VCamp').trim() || 'VCamp';

  return {
    content: buildOfflineContextualReply(lastMsg, detectedLang, options.detectedSentiment, nick, options.messages),
    language: detectedLang,
    providerUsed: 'offline_contextual',
  };
}
