import { create } from 'zustand';
import { apiClient } from '../services/apiClient';
import { SentimentType } from './companionStore';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  language?: 'ta' | 'en' | 'tanglish';
  sentiment?: SentimentType;
  sentimentConfidence?: number;
  isStreaming?: boolean;
}

export interface SavedConversationSummary {
  id: number;
  title: string;
  created_at: string;
  updated_at: string;
  messageCount: number;
}

interface BackendMessageDto {
  id: number;
  conversation_id: number;
  sender: string;
  text: string;
  language?: string;
  sentiment_emotion?: string | null;
  sentiment_confidence?: number | null;
  created_at: string;
}

interface BackendConversationDto {
  id: number;
  title: string;
  created_at: string;
  updated_at: string;
  messages?: BackendMessageDto[];
}

const ACTIVE_CONV_STORAGE_KEY = 'vcamp_active_conversation_id';

function loadSavedConversationId(): number | null {
  try {
    const raw = localStorage.getItem(ACTIVE_CONV_STORAGE_KEY);
    if (!raw) return null;
    const parsed = parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function saveActiveConversationId(id: number | null): void {
  try {
    if (id && id > 0) {
      localStorage.setItem(ACTIVE_CONV_STORAGE_KEY, String(id));
    } else {
      localStorage.removeItem(ACTIVE_CONV_STORAGE_KEY);
    }
  } catch {}
}

function createWelcomeMessage(content?: string): ChatMessage {
  return {
    id: `welcome-${Date.now()}`,
    role: 'assistant',
    content: content || 'வணக்கம்! நான் VCamp, உங்கள் 3D AI desktop companion. How can I assist you today?',
    timestamp: Date.now(),
    language: 'ta',
    sentiment: 'happy',
  };
}

interface ConversationStore {
  messages: ChatMessage[];
  conversationId: number | null;
  savedConversations: SavedConversationSummary[];
  isHistoryLoading: boolean;
  historyError: string | null;
  isLoading: boolean;
  error: string | null;

  addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => ChatMessage;
  updateMessage: (id: string, updates: Partial<ChatMessage>) => void;
  setConversationId: (id: number | null) => void;
  loadConversationsFromBackend: () => Promise<void>;
  openConversation: (id: number) => Promise<void>;
  startNewConversation: () => void;
  resetOnLogout: () => void;
  clearMessages: () => void;
  setIsLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useConversationStore = create<ConversationStore>((set, get) => ({
  messages: [createWelcomeMessage()],
  conversationId: loadSavedConversationId(),
  savedConversations: [],
  isHistoryLoading: false,
  historyError: null,
  isLoading: false,
  error: null,

  addMessage: (msg) => {
    const newMessage: ChatMessage = {
      ...msg,
      id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: Date.now(),
    };
    set((state) => ({
      messages: [...state.messages, newMessage],
      error: null,
    }));
    return newMessage;
  },

  updateMessage: (id, updates) => {
    set((state) => ({
      messages: state.messages.map((m) => (m.id === id ? { ...m, ...updates } : m)),
    }));
  },

  setConversationId: (conversationId) => {
    saveActiveConversationId(conversationId);
    set({ conversationId });
  },

  loadConversationsFromBackend: async () => {
    const token = apiClient.getToken();
    if (!token || apiClient.isLocalSession()) return;

    set({ isHistoryLoading: true, historyError: null });
    try {
      const list = await apiClient.get<BackendConversationDto[]>('/conversations');
      if (!Array.isArray(list)) {
        set({ isHistoryLoading: false });
        return;
      }

      const summaries: SavedConversationSummary[] = list.map((c) => ({
        id: c.id,
        title: (c.title || 'Desktop Chat').trim(),
        created_at: c.created_at,
        updated_at: c.updated_at,
        messageCount: Array.isArray(c.messages) ? c.messages.length : 0,
      }));
      set({ savedConversations: summaries, isHistoryLoading: false });

      const currentId = get().conversationId ?? loadSavedConversationId();
      const targetId =
        currentId && summaries.some((s) => s.id === currentId)
          ? currentId
          : summaries[0]?.id ?? null;

      if (targetId) {
        const onlyWelcome = get().messages.length <= 1 && get().messages[0]?.id?.startsWith('welcome-');
        if (onlyWelcome || get().conversationId === targetId) {
          await get().openConversation(targetId);
        }
      }
    } catch (err: any) {
      set({
        isHistoryLoading: false,
        historyError: err?.message || 'Unable to load conversation history.',
      });
    }
  },

  openConversation: async (id: number) => {
    const token = apiClient.getToken();
    if (!token || apiClient.isLocalSession()) return;

    set({ isHistoryLoading: true, historyError: null });
    try {
      const conv = await apiClient.get<BackendConversationDto>(`/conversations/${id}`);
      const loadedMsgs: ChatMessage[] = (conv.messages || []).map((m) => {
        const lang = m.language === 'ta' || m.language === 'tanglish' ? m.language : 'en';
        return {
          id: `db-${m.id}`,
          role: m.sender === 'user' ? 'user' : 'assistant',
          content: m.text,
          timestamp: m.created_at ? new Date(m.created_at).getTime() : Date.now(),
          language: lang,
          sentiment: (m.sentiment_emotion as SentimentType) || undefined,
          sentimentConfidence: typeof m.sentiment_confidence === 'number' ? m.sentiment_confidence : undefined,
        };
      });

      saveActiveConversationId(conv.id);
      set({
        conversationId: conv.id,
        messages: loadedMsgs.length > 0 ? loadedMsgs : [createWelcomeMessage()],
        isHistoryLoading: false,
        historyError: null,
        error: null,
      });
    } catch (err: any) {
      if (err?.status === 404) {
        saveActiveConversationId(null);
      }
      set({
        isHistoryLoading: false,
        historyError: err?.message || 'Failed to load selected conversation.',
      });
    }
  },

  startNewConversation: () => {
    saveActiveConversationId(null);
    set({
      messages: [createWelcomeMessage()],
      conversationId: null,
      historyError: null,
      error: null,
    });
  },

  resetOnLogout: () => {
    saveActiveConversationId(null);
    set({
      messages: [createWelcomeMessage()],
      conversationId: null,
      savedConversations: [],
      isHistoryLoading: false,
      historyError: null,
      error: null,
    });
  },

  clearMessages: () => {
    saveActiveConversationId(null);
    set({
      messages: [
        createWelcomeMessage('Conversation cleared. நான் உங்களுக்கு உதவ எப்போதும் தயாராக இருக்கிறேன்! How can I help you?'),
      ],
      conversationId: null,
      error: null,
    });
  },

  setIsLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
}));
