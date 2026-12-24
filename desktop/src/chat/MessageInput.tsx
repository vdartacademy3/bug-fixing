import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, AlertCircle, Loader2 } from 'lucide-react';
import { useConversationStore } from '../stores/conversationStore';
import { useCompanionStore } from '../stores/companionStore';
import { detectLanguage } from '../services/languageService';
import {
  generateCompanionReply,
  getSavedAIProvider,
} from '../services/aiProviderService';
import { analyzeSentimentLocal } from '../services/sentimentService';
import {
  applySentimentAdaptation,
  evaluatePatternQuestionTrigger,
  markPatternQuestionShown,
} from '../services/sentimentAdaptation';
import { LocalSpeechCaptureService } from '../services/transcriptionService';
import { speechService } from '../services/speechService';
import { formatReminderIST, reminderService } from '../services/reminderService';
import { moodTimelineService } from '../services/moodTimelineService';
import { userProfileService } from '../services/userProfileService';
import { questionEngineService } from '../services/questionEngineService';
import { apiClient } from '../services/apiClient';
import { animationController } from '../services/animationController';
import {
  detectChatAnimationIntent,
  resolveResponseAnimationAction,
} from '../characters/animationMapping';

const speechCapture = new LocalSpeechCaptureService();

export const MessageInput: React.FC = () => {
  const [input, setInput] = useState('');
  const [transcribing, setTranscribing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const id = window.setTimeout(() => {
      setCooldownSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [cooldownSeconds]);

  const { addMessage, messages, conversationId, setConversationId, setIsLoading, setError, isLoading } = useConversationStore();
  const {
    setState,
    setSentiment,
    isRecording,
    setIsRecording,
    isSpeaking,
    setIsSpeaking,
    aiModel,
    systemPrompt,
    autoSpeak,
    speechRate,
    speechPitch,
    speechVoice,
  } = useCompanionStore();

  useEffect(() => {
    inputRef.current?.focus();
    const onQuickPrompt = (evt: Event) => {
      const prompt = (evt as CustomEvent<string>).detail;
      if (!prompt || isLoading || cooldownSeconds > 0) return;
      void handleSend(prompt);
    };
    window.addEventListener('vcamp:chat-quick-prompt', onQuickPrompt);
    return () => window.removeEventListener('vcamp:chat-quick-prompt', onQuickPrompt);
  }, [isLoading, cooldownSeconds]);

  const handleSend = async (customText?: string) => {
    const textToSend = (customText ?? input).trim();
    if (!textToSend || isLoading || cooldownSeconds > 0) return;

    setInput('');
    setStatusMessage(null);

    if (isSpeaking) {
      speechService.stop();
      setIsSpeaking(false);
    }

    const activeProfile = userProfileService.getActiveProfile();
    const consentSentiment = activeProfile.enableMoodTracking !== false;

    const localSentiment = analyzeSentimentLocal(textToSend);
    if (consentSentiment) {
      setSentiment(localSentiment.sentiment, localSentiment.confidence);
      moodTimelineService.recordMood(
        localSentiment.sentiment,
        localSentiment.confidence,
        textToSend
      );
      applySentimentAdaptation(textToSend, localSentiment.sentiment);
    }

    const userMsg = addMessage({
      role: 'user',
      content: textToSend,
      language: detectLanguage(textToSend),
      sentiment: consentSentiment ? localSentiment.sentiment : undefined,
      sentimentConfidence: consentSentiment ? localSentiment.confidence : undefined,
    });

    // 1. Handle explicit reminder management commands ("show my reminders", "cancel ... reminder", "mark ... completed")
    const lowerCmd = textToSend.toLowerCase();
    const isListRemindersCmd =
      /\b(show|list|view|what|en|my)\b.*\breminders?\b/i.test(lowerCmd) &&
      !/\bremind\s+me\b/i.test(lowerCmd) &&
      !/\b(cancel|delete|remove|complete|completed|done)\b/i.test(lowerCmd);
    const isCancelReminderCmd =
      /\b(cancel|delete|remove)\b.*\breminder\b/i.test(lowerCmd) && !/\bremind\s+me\b/i.test(lowerCmd);
    const isCompleteReminderCmd =
      /\b(mark|complete|completed|done|finish)\b.*\breminder\b/i.test(lowerCmd) && !/\bremind\s+me\b/i.test(lowerCmd);

    if (isListRemindersCmd || isCancelReminderCmd || isCompleteReminderCmd) {
      setIsLoading(true);
      setState('thinking');
      try {
        await reminderService.syncFromBackend();
        const activeList = reminderService
          .getReminders()
          .filter((r) => r.status === 'pending' || r.status === 'snoozed');

        let replyText = '';
        if (isListRemindersCmd) {
          if (activeList.length === 0) {
            replyText = 'You have no pending reminders right now.';
          } else {
            const lines = activeList.slice(0, 8).map((r, i) =>
              `${i + 1}. ${r.title} — ${formatReminderIST(r.dueTime)} (notify at ${formatReminderIST(r.notifyAt || r.dueTime)})`
            );
            replyText = `Here are your pending reminders:\n${lines.join('\n')}`;
          }
        } else {
          const keyword = lowerCmd
            .replace(/\b(cancel|delete|remove|mark|complete|completed|done|finish|my|the|as|reminder|please)\b/gi, ' ')
            .replace(/\s+/g, ' ')
            .trim();
          const match =
            activeList.find((r) => keyword && r.title.toLowerCase().includes(keyword)) ||
            (activeList.length === 1 ? activeList[0] : undefined);
          if (!match) {
            replyText =
              activeList.length === 0
                ? 'You have no pending reminders to update.'
                : `Could not find a matching reminder${keyword ? ` for "${keyword}"` : ''}. Please specify the reminder title.`;
          } else if (isCancelReminderCmd) {
            reminderService.cancelReminder(match.id);
            replyText = `Cancelled your reminder "${match.title}".`;
          } else {
            reminderService.completeReminder(match.id);
            replyText = `Marked your reminder "${match.title}" as completed.`;
          }
        }
        addMessage({
          role: 'assistant',
          content: replyText,
          language: detectLanguage(textToSend),
          sentiment: 'neutral',
        });
      } catch (err: any) {
        addMessage({
          role: 'assistant',
          content: err?.message || 'Unable to access reminders right now.',
          language: 'en',
          sentiment: 'neutral',
        });
      } finally {
        setIsLoading(false);
        setState('idle');
      }
      return;
    }

    // 2. Handle "REMIND ME" requests directly against DB & 2-minute early scheduler
    const parsedReminder = reminderService.parseReminderRequest(textToSend);
    if (parsedReminder) {
      if (parsedReminder.status === 'missing_details' || parsedReminder.status === 'invalid_date') {
        setStatusMessage(parsedReminder.message);
        addMessage({
          role: 'assistant',
          content: parsedReminder.message,
          language: detectLanguage(textToSend),
          sentiment: 'neutral',
        });
        return;
      }
      if (parsedReminder.status === 'ok') {
        setIsLoading(true);
        setState('thinking');
        try {
          const createdReminder = await reminderService.createReminder({
            title: parsedReminder.title,
            dueTime: parsedReminder.dueTime,
            priority: parsedReminder.priority,
            recurring: parsedReminder.recurring,
          });
          const dueLabel = formatReminderIST(createdReminder.dueTime);
          const notifyLabel = formatReminderIST(createdReminder.notifyAt || createdReminder.dueTime);
          setStatusMessage(`Reminder scheduled: "${createdReminder.title}" at ${dueLabel}`);
          addMessage({
            role: 'assistant',
            content: `Your reminder "${createdReminder.title}" has been saved for ${dueLabel}. I'll notify you at ${notifyLabel}.`,
            language: detectLanguage(textToSend),
            sentiment: 'happy',
          });
        } catch (remErr: any) {
          const errText = remErr?.message || 'Unable to save reminder to database.';
          setStatusMessage(errText);
          addMessage({
            role: 'assistant',
            content: errText,
            language: 'en',
            sentiment: 'neutral',
          });
        } finally {
          setIsLoading(false);
          setState('idle');
        }
        return;
      }
    }

    const chatIntent = detectChatAnimationIntent(textToSend);
    if (chatIntent) {
      animationController.trigger(chatIntent, { source: 'intent' });
    }

    setIsLoading(true);
    setState('thinking');

    try {
      let replyContent = '';
      let replyLanguage: 'ta' | 'en' | 'tanglish' = 'en';
      let backendSuggestedQuestion: any = null;

      // Use enterprise backend when authenticated against backend server
      if (!apiClient.isLocalSession()) {
        try {
          const chatRes = await apiClient.post('/conversations/chat', {
            conversation_id: conversationId ?? undefined,
            message: textToSend,
            ai_provider: getSavedAIProvider(),
            ai_model: aiModel,
          });
          if (typeof chatRes.conversation_id === 'number') {
            const isNewConv = conversationId !== chatRes.conversation_id;
            setConversationId(chatRes.conversation_id);
            if (isNewConv) {
              void useConversationStore.getState().loadConversationsFromBackend();
            }
          }
          replyContent = chatRes.companion_message?.text || '';
          const lang = chatRes.companion_message?.language;
          replyLanguage = lang === 'ta' || lang === 'tanglish' ? lang : 'en';
          backendSuggestedQuestion = chatRes.suggested_question || null;

          if (consentSentiment && chatRes.detected_emotion) {
            setSentiment(chatRes.detected_emotion, chatRes.confidence || 0.85);
            applySentimentAdaptation(textToSend, chatRes.detected_emotion);
          }
        } catch (backendErr: any) {
          if (backendErr?.status === 429 || /rate limit/i.test(String(backendErr?.message || ''))) {
            const retrySec = Math.max(5, Number(backendErr?.retryAfterSeconds) || 15);
            setCooldownSeconds(retrySec);
            setStatusMessage(`Safe rate limit active — please wait ${retrySec}s before next AI message.`);
            throw backendErr;
          }
          console.warn('Backend chat fallback to modular local AI provider:', backendErr);
        }
      }

      if (!replyContent) {
        const provider = getSavedAIProvider();
        const response = await generateCompanionReply({
          provider,
          model: aiModel,
          systemPrompt,
          companionNickname: useCompanionStore.getState().companionNickname,
          messages: [...messages, userMsg],
          detectedSentiment: localSentiment.sentiment,
        });
        replyContent = response.content;
        replyLanguage = response.language;
      }

      addMessage({
        role: 'assistant',
        content: replyContent,
        language: replyLanguage,
        sentiment: 'neutral',
      });

      // Check intelligent pattern-based question trigger (non-intrusive cooldown)
      const qConfig = questionEngineService.getConfig();
      if (backendSuggestedQuestion && activeProfile.enableQuestions && !qConfig.isPaused) {
        markPatternQuestionShown();
        questionEngineService.presentBackendSuggestion(backendSuggestedQuestion);
        setStatusMessage(`Check-in: ${backendSuggestedQuestion.generated_question || backendSuggestedQuestion.question_text}`);
      } else {
        const patternPrompt = evaluatePatternQuestionTrigger(
          activeProfile.enableQuestions && !qConfig.isPaused,
          false
        );
        if (patternPrompt) {
          markPatternQuestionShown();
          setStatusMessage(`Check-in: ${patternPrompt.text}`);
        }
      }

      const syncedAction = resolveResponseAnimationAction({
        userText: textToSend,
        replyText: replyContent,
        sentiment: consentSentiment ? localSentiment.sentiment : undefined,
      });
      const isExpressive = replyContent.length > 110 || /[!?]/.test(replyContent);
      const speechSupported =
        autoSpeak && typeof window !== 'undefined' && 'speechSynthesis' in window;

      // Sync 3D character action directly with AI reply (explicit actions, sentiment, TTS audio, or timed text response)
      animationController.playResponseSync({
        actionHint: syncedAction,
        replyText: replyContent,
        hasSpeechAudio: speechSupported,
        isExpressive,
        onTimedComplete: () => {
          setIsSpeaking(false);
          setState('idle');
        },
      });

      if (speechSupported) {
        setState('speaking');
        speechService.speak(replyContent, {
          rate: speechRate,
          pitch: speechPitch,
          voiceName: speechVoice,
          expressive: isExpressive,
          onStart: () => {
            setIsSpeaking(true);
            setState('speaking');
          },
          onEnd: () => {
            setIsSpeaking(false);
            setState('idle');
          },
          onError: () => {
            setIsSpeaking(false);
            setState('idle');
          },
        });
      } else {
        setIsSpeaking(true);
        setState('speaking');
      }
    } catch (err: any) {
      const errMsg = err.message || 'Unable to generate companion response.';
      setError(errMsg);
      setState('confused');
      addMessage({
        role: 'assistant',
        content: `Error: ${errMsg}`,
        sentiment: 'confused',
      });
    } finally {
      animationController.onAIProcessingEnd();
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleToggleVoice = async () => {
    if (isRecording) {
      try {
        setIsRecording(false);
        setTranscribing(true);
        setStatusMessage('Finalizing voice input...');
        setState('thinking');

        const transcription = await speechCapture.stopListening();

        setTranscribing(false);
        setStatusMessage(null);

        if (transcription.text) {
          await handleSend(transcription.text);
        } else {
          setStatusMessage('No speech detected. Please try again.');
          animationController.onAIProcessingEnd();
          setState('idle');
        }
      } catch (err: any) {
        setTranscribing(false);
        setIsRecording(false);
        animationController.onAIProcessingEnd();
        setStatusMessage(`Voice error: ${err.message}`);
        setState('confused');
      }
    } else {
      try {
        if (!speechCapture.isSupported()) {
          setStatusMessage('Voice dictation requires Web Speech support; please type your message.');
          return;
        }
        if (isSpeaking) {
          speechService.stop();
          setIsSpeaking(false);
        }
        setStatusMessage('Listening... Click microphone again to send.');
        setIsRecording(true);
        setState('listening');
        await speechCapture.startListening();
      } catch (err: any) {
        setIsRecording(false);
        setStatusMessage(err.message);
        setState('idle');
      }
    }
  };

  return (
    <div className="p-2.5 border-t border-vcamp-border bg-white shrink-0">
      {(statusMessage || isRecording || transcribing || cooldownSeconds > 0) && (
        <div
          data-testid="chat-status-banner"
          className={`flex items-center gap-1.5 px-2.5 py-1.5 mb-2 rounded-lg text-[11px] border ${
            isRecording
              ? 'bg-red-50 border-red-200 text-vcamp-error recording-pulse'
              : transcribing
              ? 'bg-vcamp-secondary border-blue-200 text-vcamp-primary'
              : 'bg-amber-50 border-amber-200 text-amber-800'
          }`}
        >
          {isRecording ? (
            <span className="w-2 h-2 rounded-full bg-vcamp-error animate-ping inline-block mr-1" />
          ) : transcribing ? (
            <Loader2 className="w-3 h-3 animate-spin text-vcamp-primary shrink-0" />
          ) : (
            <AlertCircle className="w-3 h-3 shrink-0" />
          )}
          <span className="truncate">
            {cooldownSeconds > 0
              ? `Rate limit cooldown: wait ${cooldownSeconds}s`
              : statusMessage || 'Listening...'}
          </span>
        </div>
      )}

      <div className="flex items-end gap-1.5 bg-slate-50 rounded-xl border border-vcamp-border p-1.5 focus-within:border-vcamp-primary focus-within:bg-white transition-colors">
        <textarea
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message VCamp (English, Tamil, or Tanglish)..."
          rows={1}
          data-testid="chat-input"
          className="flex-1 bg-transparent text-vcamp-text placeholder-vcamp-muted text-xs resize-none outline-none min-h-[34px] max-h-20 py-1.5 px-2 leading-normal"
          disabled={isLoading || isRecording || transcribing}
        />

        <button
          id="vcamp-mic-button"
          type="button"
          onClick={handleToggleVoice}
          disabled={isLoading || transcribing}
          aria-label={isRecording ? 'Finish voice recording' : 'Start voice input'}
          className={`p-2 rounded-lg transition-colors ${
            isRecording
              ? 'bg-vcamp-error text-white'
              : 'hover:bg-vcamp-secondary text-vcamp-primary'
          }`}
          title={isRecording ? 'Finish recording' : 'Voice input'}
        >
          {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        <button
          type="button"
          data-testid="chat-send-btn"
          aria-label="Send chat message"
          onClick={() => handleSend()}
          disabled={!input.trim() || isLoading || isRecording || cooldownSeconds > 0}
          className="p-2 bg-vcamp-primary hover:bg-vcamp-primaryHover disabled:opacity-40 text-white rounded-lg transition-colors"
          title={cooldownSeconds > 0 ? `Cooldown ${cooldownSeconds}s` : 'Send message'}
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
