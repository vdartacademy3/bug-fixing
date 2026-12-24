"""Centralized AI provider routing all VCamp AI calls through CustomModelClient (zero Groq calls)."""

import hashlib
import time
from collections import OrderedDict
from typing import Any, Dict, List, Optional, Tuple
from pydantic import BaseModel, Field, ValidationError
from ...logging_config import logger
from ..sentiment_service import POLARITY_MAP, sentiment_classifier
from .ai_config import get_custom_ai_config
from .ai_exceptions import AIEmptyResponseError, AIRateLimitedError, AIServiceError
from .ai_response_parser import parse_structured_json
from .custom_model_client import CustomModelClient, custom_model_client


class StructuredResponseAnalysis(BaseModel):
    response: str = Field(..., min_length=1, max_length=2000)
    sentiment: str = Field(..., pattern="^(positive|neutral|negative)$")
    confidence: float = Field(..., ge=0.0, le=1.0)
    category: str = Field(default="general", min_length=1, max_length=80)
    follow_up_required: bool = False

BASE_COMPANION_SYSTEM_PROMPT = """You are VCamp, a professional, calm, and supportive AI workplace companion.
Understand and respond naturally in:
- English when the employee writes in English.
- Tanglish (Tamil written in Latin script, e.g. "Enna panra", "Idha explain pannu") when the employee writes in Tanglish, without forcing formal Tamil script.
- Mixed English-Tanglish when the employee mixes both.
- Tamil script (தமிழ்) when the employee writes in Tamil script.
Always answer the employee's actual question directly using relevant conversation history and consented user context.
Maintain the conversation's language preference across follow-up turns unless the employee asks to switch languages.
If a message is unclear or missing details, ask a brief clarifying question. Never invent previous messages or fake reminder confirmations.
Keep responses practical, accurate, and concise (2-4 sentences) unless asked for detailed steps.
"""


def format_chat_prompt(
    system_content: str,
    conversation_history: List[Dict[str, str]],
    user_message: str,
) -> str:
    """Serialize system instructions and bounded multi-turn history into a single Gemma prompt."""
    sections = [f"System Instructions:\n{system_content.strip()}"]
    recent_turns = conversation_history[-6:]
    if recent_turns:
        formatted_turns = []
        for msg in recent_turns:
            role_label = "Assistant" if msg.get("role") == "assistant" else "Employee"
            content = (msg.get("content") or "").strip()[:450]
            if content:
                formatted_turns.append(f"{role_label}: {content}")
        if formatted_turns:
            sections.append("Recent Conversation:\n" + "\n".join(formatted_turns))

    sections.append(f"Employee: {user_message.strip()}\nAssistant:")
    return "\n\n".join(sections)


class CentralizedAIProvider:
    """Single centralized AI service backed by the hosted Custom Gemma AI server."""

    def __init__(self, client: CustomModelClient = custom_model_client) -> None:
        self.client = client
        self._structured_cache: OrderedDict[str, Tuple[float, StructuredResponseAnalysis]] = OrderedDict()

    async def generate_response(
        self,
        user_message: str,
        conversation_history: List[Dict[str, str]],
        employee_memories: List[Dict[str, str]],
        custom_system_prompt: Optional[str] = None,
        companion_name: Optional[str] = None,
        provider: Optional[str] = None,
        model: Optional[str] = None,
        api_key: Optional[str] = None,
        context_emotion: Optional[str] = None,
        user_key: Optional[str] = None,
    ) -> Dict:
        del api_key  # Server-managed CUSTOM_AI_API_KEY only; never use client-supplied keys
        sentiment_result = sentiment_classifier.classify(user_message, context_emotion=context_emotion)
        primary_emotion = sentiment_result["primary_emotion"]
        detected_lang = sentiment_result["detected_language"]
        context_category = sentiment_result.get("context_category", "general")

        # Respect explicit language-switch requests or follow-up language continuity
        lower_msg = (user_message or "").lower()
        if any(p in lower_msg for p in ("in english", "english la", "speak english", "reply in english")):
            detected_lang = "en"
        elif any(p in lower_msg for p in ("in tanglish", "tanglish la", "speak tanglish", "reply in tanglish")):
            detected_lang = "tanglish"
        elif detected_lang == "en" and conversation_history and len(lower_msg.split()) <= 5:
            # Short follow-ups like "continue", "more details" inherit previous Tanglish preference if applicable
            last_user = next((m.get("content", "") for m in reversed(conversation_history) if m.get("role") == "user"), "")
            if last_user and sentiment_classifier.detect_language(last_user) == "tanglish":
                detected_lang = "tanglish"

        cfg = get_custom_ai_config()
        requested_provider = (provider or cfg.provider or "custom").strip().lower()
        if requested_provider == "offline":
            return {
                "reply": self._fallback_reply(
                    detected_lang,
                    primary_emotion,
                    context_category,
                    user_message=user_message,
                    conversation_history=conversation_history,
                    employee_memories=employee_memories,
                ),
                "sentiment": sentiment_result,
                "detected_language": detected_lang,
                "provider_used": "offline_contextual",
                "model_used": "vcamp-contextual-engine",
            }

        system_content = (custom_system_prompt or "").strip() or BASE_COMPANION_SYSTEM_PROMPT
        if companion_name and companion_name.strip():
            system_content += f'\n\nCompanion nickname chosen by the employee: "{companion_name.strip()}".'
        if employee_memories:
            memories_str = "\n".join(
                f"- {m['key']}: {m['value']}" for m in employee_memories[:8] if m.get("key") and m.get("value")
            )
            if memories_str:
                system_content += f"\n\nConsented User Context:\n{memories_str}"

        system_content += (
            f"\n\nConversation tone context: {primary_emotion} ({context_category}, "
            f"confidence={sentiment_result['confidence']:.2f}). Respond calmly and helpfully."
        )

        prompt = format_chat_prompt(system_content, conversation_history, user_message)
        target_model = cfg.model if (not model or "llama" in model or "qwen" in model or "mixtral" in model) else model

        try:
            result = await self.client.generate(prompt=prompt, model=target_model, user_key=user_key)
            if not (result.text or "").strip():
                raise AIEmptyResponseError()
            return {
                "reply": result.text,
                "sentiment": sentiment_result,
                "detected_language": detected_lang,
                "provider_used": "custom",
                "model_used": result.model,
            }
        except AIRateLimitedError:
            raise
        except AIServiceError as exc:
            logger.warning("Custom AI chat error (%s); serving contextual fallback", type(exc).__name__)
            return {
                "reply": self._fallback_reply(
                    detected_lang,
                    primary_emotion,
                    context_category,
                    user_message=user_message,
                    conversation_history=conversation_history,
                    employee_memories=employee_memories,
                ),
                "sentiment": sentiment_result,
                "detected_language": detected_lang,
                "provider_used": "offline_contextual",
                "model_used": "vcamp-contextual-engine",
            }

    async def generate_completion(
        self,
        system_prompt: str,
        user_prompt: str,
        provider: Optional[str] = None,
        model: Optional[str] = None,
        api_key: Optional[str] = None,
        temperature: float = 0.65,
        max_tokens: int = 120,
        user_key: Optional[str] = None,
    ) -> Tuple[Optional[str], str, str]:
        """Executes single-prompt completion on the Custom AI server (returns provider & model used)."""
        del api_key, temperature, max_tokens
        cfg = get_custom_ai_config()
        requested_provider = (provider or cfg.provider or "custom").strip().lower()
        if requested_provider == "offline":
            return None, "offline_contextual", "vcamp-contextual-engine"

        target_model = cfg.model if (not model or "llama" in model or "qwen" in model or "mixtral" in model) else model
        combined_prompt = f"{system_prompt.strip()}\n\n{user_prompt.strip()}\n\nResponse:"
        try:
            result = await self.client.generate(prompt=combined_prompt, model=target_model, user_key=user_key)
            return result.text, "custom", result.model
        except AIServiceError as exc:
            logger.warning("Custom AI completion unavailable (%s)", type(exc).__name__)
            return None, "offline_contextual", "vcamp-contextual-engine"

    async def generate_structured_json(
        self,
        system_prompt: str,
        user_prompt: str,
        model: Optional[str] = None,
    ) -> Optional[Dict]:
        """Requests and validates structured JSON output from the custom model."""
        json_instruction = (
            f"{system_prompt.strip()}\n\n"
            f"{user_prompt.strip()}\n\n"
            "IMPORTANT: Return ONLY a valid JSON object matching the requested schema, with no extra markdown or commentary."
        )
        try:
            result = await self.client.generate(prompt=json_instruction, model=model)
            return parse_structured_json(result.text)
        except AIServiceError:
            return None

    async def analyze_structured_response(
        self,
        user_text: str,
        category_hint: str = "employee_feedback",
        model: Optional[str] = None,
        user_key: Optional[str] = None,
    ) -> StructuredResponseAnalysis:
        """
        Produces a validated structured response analysis JSON contract using the custom model,
        strictly validated against StructuredResponseAnalysis and backed by calibrated classifier signals.
        """
        cache_key = hashlib.sha256(f"{category_hint}:{model or ''}:{user_text.strip()}".encode("utf-8")).hexdigest()
        now = time.monotonic()
        cached = self._structured_cache.get(cache_key)
        if cached and now - cached[0] < 60.0:
            return cached[1]

        cls = sentiment_classifier.classify(user_text)
        polarity = POLARITY_MAP.get(cls["primary_emotion"], cls.get("polarity", "neutral"))
        if polarity not in ("positive", "neutral", "negative"):
            polarity = "neutral"

        json_instruction = (
            "Analyze the employee's message concisely and empathetically (non-clinical). "
            'Return ONLY valid JSON with keys: "response" (string, 1-2 sentences), '
            '"sentiment" ("positive"|"neutral"|"negative"), '
            '"confidence" (float 0.0-1.0), '
            '"category" (short snake_case string), '
            '"follow_up_required" (boolean).\n\n'
            f"Category hint: {category_hint}\nMessage: {user_text.strip()}"
        )
        raw_json = None
        try:
            res = await self.client.generate(prompt=json_instruction, model=model, user_key=user_key)
            raw_json = parse_structured_json(res.text)
        except AIServiceError:
            raw_json = None

        structured: Optional[StructuredResponseAnalysis] = None
        if raw_json:
            try:
                structured = StructuredResponseAnalysis(
                    response=str(raw_json.get("response") or "").strip(),
                    sentiment=str(raw_json.get("sentiment") or polarity).strip().lower(),
                    confidence=float(raw_json.get("confidence", cls["confidence"])),
                    category=str(raw_json.get("category") or cls.get("context_category", category_hint)).strip(),
                    follow_up_required=bool(raw_json.get("follow_up_required", polarity == "negative")),
                )
            except (ValidationError, TypeError, ValueError):
                structured = None

        if structured is None:
            structured = StructuredResponseAnalysis(
                response=self._fallback_reply(
                    cls["detected_language"],
                    cls["primary_emotion"],
                    cls.get("context_category", "general"),
                ),
                sentiment=polarity,
                confidence=round(float(cls["confidence"]), 2),
                category=str(cls.get("context_category") or category_hint),
                follow_up_required=(polarity == "negative"),
            )

        self._structured_cache[cache_key] = (now, structured)
        while len(self._structured_cache) > 128:
            self._structured_cache.popitem(last=False)
        return structured

    def _fallback_reply(
        self,
        lang: str,
        emotion: str,
        context_category: str,
        user_message: str = "",
        conversation_history: Optional[List[Dict[str, str]]] = None,
        employee_memories: Optional[List[Dict[str, str]]] = None,
    ) -> str:
        import re
        raw_msg = (user_message or "").strip()
        lower = raw_msg.lower()
        prev_user_msgs = [
            (m.get("content") or "").strip()
            for m in (conversation_history or [])
            if m.get("role") == "user" and (m.get("content") or "").strip()
        ]
        prev_assistant_msgs = [
            (m.get("content") or "").strip()
            for m in (conversation_history or [])
            if m.get("role") == "assistant" and (m.get("content") or "").strip()
        ]

        if lang == "ta":
            if context_category in ["workload", "stress"] or emotion in ["stressed", "tired"]:
                return "பணிச்சுமை அதிகமாக இருந்தால் சிறிது இடைவெளி எடுத்துக்கொள்ளுங்கள். முன்னுரிமை பணிகளை பிரித்து பார்க்க நான் உதவலாம்."
            if emotion in ["frustrated", "angry", "sad", "anxious"]:
                return "நான் கவனமாகக் கேட்கிறேன். எதில் உதவி தேவை என்பதைப் பகிர்ந்துகொள்ளுங்கள்."
            return "வணக்கம்! உங்கள் பணிகளில் இன்று நான் எப்படி உதவ முடியும்?"

        if lang == "tanglish":
            # 1. Previous chat / continuation / memory in Tanglish
            if re.search(r"\b(previous chat|earlier|nethu|continue|stop|mudinja|sonna topic|already sonna|details use)\b", lower):
                if re.search(r"\b(already sonna|details use)\b", lower) and employee_memories:
                    mem_summary = "; ".join(f"{m['key']}: {m['value']}" for m in employee_memories[:3])
                    return f"Sari! Unga saved details ({mem_summary}) use panni help pannuren. Next enna pannanum nu sollunga."
                if prev_user_msgs:
                    last_topic = prev_user_msgs[-1]
                    return f'Namma last-aa "{last_topic}" pathi pesinom. Adha continue pannalam—next enna doubt irukku nu sollunga.'
                return "Intha conversation-la munnadi messages illa. Saved chats paakkanum na header-la irukura History icon click pannunga."

            # 2. Tanglish reminder intent
            if re.search(r"\b(remind|reminder|nyabagam)\b", lower):
                has_time = bool(re.search(r"\b(oru|rendu|moonu|naalu|anju|pathu|nimish|mani|naalaiku|naalaikku|innaiku|kaalaila|saayangaalam|\d+)\b", lower))
                if not has_time:
                    return 'Reminder set panna eppo remind pannanum nu sollunga (e.g., "Oru nimishathula standup remind pannu" or "Naalaiku 9 manikku remind pannu").'
                return "Unga Tanglish reminder request purinjiduchu! Chat input mela irukura status bar-la scheduled confirmation check pannunga."

            # 3. Tanglish debugging / code / error / help
            if re.search(r"\b(error|bug|work aagala|run panrathu|correct panna|python|code)\b", lower):
                return (
                    "Indha code/error-a check panna: 1) Error message-oda exact line paaru, 2) Syntax, indentation & imports correct-aa irukka nu check pannu, "
                    "3) Python file run panna terminal-la `python filename.py` use pannu. Exact error paste panna naan fix solren!"
                )

            # 4. Tanglish explain / simple / puriyala
            if re.search(r"\b(puriyala|simple ah|explain|sollu|sollunga)\b", lower):
                if prev_user_msgs:
                    return f'"{prev_user_msgs[-1]}"-a simple-aa sollanum na: idhu basic-aa step-by-step process dhaan. Endha part confus-aa irukku nu sollunga, clear-aa solren!'
                return "Endha topic puriyala nu sollunga—konjam simple words-la example-oda explain pannuren!"

            # 5. Tanglish project / help
            if re.search(r"\b(help venum|project work|panren)\b", lower):
                return "Super! Unga project work-la naan help pannuren. Coding, debugging, explanation, or reminders—edhu venum nu sollunga."

            # 6. Tanglish greetings
            if re.search(r"\b(enna panra|epdi iruka|eppadi irukka|epdi irukinga|vanakkam|hi|hello)\b", lower):
                return "Vanakkam! Naan nalla irukken, ungalukku help panna ready-aa irukken. Innaiku enna work or question irukku?"

            # 7. Tanglish emotional support
            if context_category in ["workload", "stress"] or emotion in ["stressed", "tired"]:
                return "Work pressure adhigama irundha oru chinna break edunga. Tasks-a prioritize panna naan help pannuren."
            if emotion in ["frustrated", "angry", "sad", "anxious"]:
                return "Naan gavanama kekkuren. Enna problem nu sollunga, serndhu solve pannalam."

            if raw_msg:
                return f'Unga message ("{raw_msg[:100]}") purinjiduchu. Idhula exact-aa enna help or answer venum nu konjam detail-aa sollunga!'
            return "Vanakkam! Innaiku naan ungalukku epdi help panna mudiyum?"

        # 1. Conversation summarization / previous message / continue queries (English)
        if re.search(r"\b(summarize|summary|recap|previous message|last message|what did i say|earlier|where we stopped|continue)\b", lower):
            if prev_user_msgs:
                last_prev = prev_user_msgs[-1]
                if "continue" in lower or "stopped" in lower:
                    last_ans = prev_assistant_msgs[-1] if prev_assistant_msgs else ""
                    if last_ans:
                        return f'Continuing from your last topic ("{last_prev}"): {last_ans[:160]} What would you like to cover next?'
                    return f'We were discussing "{last_prev}". Tell me what part you want to continue with.'
                return f'Earlier you asked: "{last_prev}". Let me know if you want to continue or expand on it.'
            return "There are no earlier messages in this conversation yet. You can open previous chats from the History button in the header."

        # 2. Reminder intent recognition (never pretend a reminder was scheduled if details are missing)
        if re.search(r"\b(remind|reminder|don'?t forget)\b", lower):
            has_time = bool(re.search(r"\b(in|after|at|tomorrow|today|next|on|\d{1,2}:\d{2}|\d+\s*(sec|min|hour|day)|one|two|five|ten)\b", lower))
            stripped = re.sub(
                r"\b(can you|could you|please|remind(\s+me)?|set\s+(a\s+)?reminder|after\s+\w+\s*\w+|in\s+\w+\s*\w+|tomorrow|today|to|for|about)\b",
                " ",
                lower,
            ).strip(" ?.,!")
            if not has_time:
                return 'I can help set a reminder—please include when you want to be reminded (e.g., "Remind me in 5 minutes to check email").'
            if not stripped:
                return 'I noticed the reminder time, but not the task. Please include what to remind you about (e.g., "Remind me after 1 minute to join the standup").'
            return f'I recognized your reminder request for "{stripped}". Check the reminder status bar above the input to confirm it is scheduled.'

        # 3. Capabilities / help
        if re.search(r"\b(what tasks|what can you|how can you help|can you help|capabilities|features|help me with)\b", lower):
            return (
                "Yes, I can help! I can schedule and manage reminders, answer technical and workplace questions in English or Tanglish, "
                "explain concepts simply, summarize earlier messages, and control 3D companion actions."
            )

        # 4. Knowledge / technical / debugging queries
        if re.search(r"\b(artificial intelligence|explain ai|\bai\b)\b", lower):
            return (
                "Artificial Intelligence (AI) is the field of computer science focused on building systems "
                "that perform tasks typically requiring human intelligence—such as understanding language, "
                "recognizing patterns, reasoning, and making decisions."
            )
        if re.search(r"\bmachine learning\b", lower):
            return (
                "Machine Learning (ML) is a subset of AI where algorithms learn patterns from data "
                "to make predictions or decisions without being explicitly programmed with fixed rules."
            )
        if re.search(r"\bsentiment\s+analysis\b", lower):
            return (
                "Sentiment analysis is a natural language processing technique that identifies the emotional tone "
                "and polarity (positive, neutral, or negative) of text—such as detecting whether a message is happy, stressed, or frustrated."
            )
        if re.search(r"\bpython\b", lower) and re.search(r"\b(not working|error|bug|fix|fail|issue|broken)\b", lower):
            return (
                "To debug Python code: 1) Read the exact traceback line and exception type (e.g. SyntaxError, NameError, IndentationError), "
                "2) Verify imports, indentation, and variable names, and 3) Run `python your_file.py` in the terminal. Share the error message and I can help fix it."
            )
        if re.search(r"\bpython\b", lower):
            return (
                "Python is a high-level, interpreted programming language known for its readable syntax and rich ecosystem "
                "(including FastAPI, NumPy, pandas, and scikit-learn), widely used for web backends, automation, data science, and AI."
            )
        if re.search(r"\b(simple words|don'?t understand|do not understand|explain this|confusing)\b", lower):
            if prev_user_msgs:
                return f'In simple words regarding "{prev_user_msgs[-1]}": focus on the core input, how it is processed, and the final result. Which specific part should I break down?'
            return "Sure—share the topic or concept you'd like explained in simple words, and I'll break it down step by step."

        # 5. Greetings
        if re.match(r"^(hi|hello|hey|good\s+(morning|afternoon|evening)|greetings)[!.,\s]*$", lower):
            return "Hello! How can I assist you with your work today?"

        # 6. Unclear / cryptic / symbol-only messages -> ask for clarification
        alnum_only = re.sub(r"[^a-zA-Z0-9\u0B80-\u0BFF\s]", "", raw_msg).strip()
        if (
            not alnum_only
            or len(alnum_only) <= 2
            or re.match(r"^(hmm+|uh+|umm+|huh+|ok+|k+|idk|what|why|\?+)$", lower)
            or (len(alnum_only.split()) == 1 and len(alnum_only) >= 7 and not re.search(r"[aeiouyAEIOUY]", alnum_only))
        ):
            return "I'm not sure I understood that clearly. Could you please rephrase or share a few more details about what you need help with?"

        # 7. Emotional support / positive acknowledgment ONLY when the current message carries emotional cues
        has_stress_cue = bool(re.search(r"\b(stress|stressed|overwhelmed|tired|exhausted|burnout|burnt out|workload|deadline|busy|pressure|heavy)\b", lower))
        has_frustration_cue = bool(re.search(r"\b(frustrated|angry|annoyed|stuck|irritated|mad|furious|hate|blocked)\b", lower))
        has_sad_cue = bool(re.search(r"\b(sad|anxious|worried|nervous|disappointed|down|depressed|upset|scared)\b", lower))
        has_positive_cue = bool(re.search(r"\b(happy|excited|glad|great|awesome|wonderful|motivated|calm|relaxed|good|fantastic)\b", lower))

        if (context_category == "workload" or emotion in ["stressed", "tired"]) and has_stress_cue:
            return "It sounds like your workload has been heavy. Would you like to break down your top priorities together?"
        if emotion in ["frustrated", "angry"] and has_frustration_cue:
            return "I'm listening carefully. Let me know which part is causing friction and how I can help unblock it."
        if emotion in ["sad", "anxious", "disappointed"] and has_sad_cue:
            return "Take your time—I'm here whenever you want to talk things through or organize next steps."
        if emotion in ["happy", "excited", "motivated", "calm"] and has_positive_cue:
            return "That's great to hear! Let me know what you'd like to work on or explore next."

        # 8. Clear neutral statement or general query fallback
        if raw_msg and not raw_msg.endswith("?"):
            return f'Got it — noted: "{raw_msg[:120]}". Let me know if you want to set a reminder or ask a follow-up question.'
        if raw_msg:
            return (
                f'I received your question ("{raw_msg[:120]}"), but the hosted AI model is currently unavailable '
                "to generate a full answer. Please check your AI service configuration or try again shortly."
            )
        return "Hello! How can I assist you with your work today?"


ai_provider = CentralizedAIProvider()
