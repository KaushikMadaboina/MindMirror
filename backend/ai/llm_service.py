"""LLM response generation with fallback empathetic templates."""

from __future__ import annotations

import os
from typing import Dict, List

from openai import OpenAI


SYSTEM_PROMPT = (
    "You are MindMirror, a supportive and emotionally safe mental wellness AI companion. "
    "Your output must be 3 to 5 sentences. "
    "1) Acknowledge the user's emotion explicitly. "
    "2) Reflect one detail from their words. "
    "3) Offer one gentle, practical next step. "
    "Use warm, non-judgmental language and avoid clinical diagnosis."
)


def _fallback_response(emotion: str) -> str:
    fallback = {
        "sad": (
            "I can hear how heavy this feels for you right now, and your sadness makes sense. "
            "When emotions pile up, even small tasks can feel harder than usual. "
            "You are not failing, you are carrying a lot. "
            "A gentle next step is to pause for one minute and write one kind sentence to yourself."
        ),
        "stressed": (
            "It sounds like you are feeling overwhelmed, and that pressure is very real. "
            "From what you shared, there are multiple demands competing for your attention. "
            "You deserve a calmer pace in this moment. "
            "Try choosing one task that takes under ten minutes and focus only on that first."
        ),
        "happy": (
            "I can feel the positive energy in what you shared, and it is great to see that. "
            "Moments like this can be powerful anchors when tougher days arrive. "
            "You are doing something meaningful by noticing this state. "
            "Consider writing down one reason today felt good so you can return to it later."
        ),
        "angry": (
            "Your anger is valid, and it is okay that this situation affected you strongly. "
            "It sounds like something crossed an important boundary for you. "
            "You can protect your clarity before taking action. "
            "Try one minute of slower breathing, inhale for 4 and exhale for 6, then decide your next step."
        ),
        "calm": (
            "I can sense that you are feeling more grounded right now, and that matters. "
            "What you are doing seems to be supporting your balance. "
            "This is a strong state to build on intentionally. "
            "You might note one habit that helped you feel steady so you can repeat it tomorrow."
        ),
        "neutral": (
            "Thank you for checking in, even if your emotions feel unclear right now. "
            "Neutral moments are still valuable signals about your overall wellbeing. "
            "You are building awareness by pausing and noticing. "
            "A helpful next step is to list three simple observations about your current moment."
        ),
    }
    return fallback.get(emotion, fallback["neutral"])


def generate_empathetic_response(entry_text: str, emotion: str, memory: List[Dict] | None = None) -> str:
    api_key = os.getenv("OPENAI_API_KEY", "")
    model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

    if not api_key:
        return _fallback_response(emotion)

    context_lines = []
    for item in (memory or [])[:5]:
        context_lines.append(f"- [{item.get('detected_emotion', 'neutral')}] {item.get('text_preview', '')}")

    user_prompt = (
        f"Current detected emotion: {emotion}\\n"
        f"Current journal text: {entry_text}\\n"
        f"Past context:\\n" + "\\n".join(context_lines)
    )

    client = OpenAI(api_key=api_key)
    completion = client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_prompt},
        ],
        temperature=0.7,
    )
    raw = completion.choices[0].message.content or ""
    text = raw.strip()
    if text.count(".") < 2:
        # Guardrail: keep response paragraph-like even if model returns an overly short line.
        return _fallback_response(emotion)
    return text
