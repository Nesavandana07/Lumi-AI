"""
Lumi AI — FastAPI Backend for the AI Coding Mentor.

Security notes:
- API keys are read ONLY from environment variables / backend/.env.
- Never expose API keys to frontend responses or logs.
- Arbitrary user code is NEVER executed on this server.
"""

from __future__ import annotations

import asyncio
import json
import os
import re
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Literal, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# Load backend/.env if present (does not overwrite existing OS env vars)
ENV_PATH = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=ENV_PATH, override=False)

app = FastAPI(title="Lumi AI Coding Mentor API", version="1.0.0")

# CORS for local Vite dev servers
allowed_origins = [
    o.strip()
    for o in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173",
    ).split(",")
    if o.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


class ChatTurn(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(..., max_length=8000)


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)
    language: str = Field(default="Python", max_length=40)
    level: Literal["Beginner", "Intermediate", "Advanced"] = "Beginner"
    topic: str = Field(default="Loops", max_length=120)
    code: Optional[str] = Field(default=None, max_length=12000)
    mode: Literal[
        "chat",
        "explain",
        "example",
        "line_by_line",
        "debug",
        "hint",
        "practice",
        "simpler",
        "check_answer",
    ] = "chat"
    history: List[ChatTurn] = Field(default_factory=list, max_length=20)
    practiceQuestion: Optional[str] = Field(default=None, max_length=2000)


class ChatResponse(BaseModel):
    reply: str
    provider: str
    model: str
    suggestedState: Literal["idle", "thinking", "explaining", "happy", "encouraging"]
    verdict: Optional[Literal["correct", "incorrect"]] = None


def resolve_llm_config() -> Dict[str, Any]:
    """Resolve provider, model, base_url, and key dynamically from env."""
    # Re-load .env safely if user creates it without restarting
    if ENV_PATH.exists():
        load_dotenv(dotenv_path=ENV_PATH, override=False)

    explicit_provider = os.getenv("LLM_PROVIDER", "").strip().lower()
    explicit_key = os.getenv("LLM_API_KEY", "").strip()
    explicit_model = os.getenv("LLM_MODEL", "").strip()
    explicit_base = os.getenv("LLM_BASE_URL", "").strip()

    provider = explicit_provider
    api_key = explicit_key
    base_url = explicit_base

    if not provider:
        if os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY"):
            provider = "gemini"
        elif os.getenv("OPENAI_API_KEY"):
            provider = "openai"
        elif os.getenv("ANTHROPIC_API_KEY"):
            provider = "anthropic"
        elif os.getenv("GROQ_API_KEY"):
            provider = "openai_compatible"
            base_url = base_url or "https://api.groq.com/openai/v1"
        elif os.getenv("OPENROUTER_API_KEY"):
            provider = "openai_compatible"
            base_url = base_url or "https://openrouter.ai/api/v1"
        else:
            provider = "gemini"

    if not api_key:
        if provider == "gemini":
            api_key = (os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY") or "").strip()
        elif provider == "openai":
            api_key = os.getenv("OPENAI_API_KEY", "").strip()
        elif provider == "anthropic":
            api_key = os.getenv("ANTHROPIC_API_KEY", "").strip()
        elif provider == "openai_compatible":
            api_key = (
                os.getenv("GROQ_API_KEY")
                or os.getenv("OPENROUTER_API_KEY")
                or os.getenv("OPENAI_API_KEY")
                or ""
            ).strip()

    default_models = {
        "gemini": "gemini-2.0-flash",
        "openai": "gpt-4o-mini",
        "anthropic": "claude-3-5-sonnet-latest",
        "openai_compatible": "llama-3.3-70b-versatile",
    }
    model = explicit_model or default_models.get(provider, "gemini-2.0-flash")

    if provider == "openai":
        base_url = base_url or "https://api.openai.com/v1"
    elif provider == "openai_compatible":
        base_url = base_url or "https://api.groq.com/openai/v1"

    return {
        "provider": provider,
        "model": model,
        "api_key": api_key,
        "base_url": base_url.rstrip("/"),
        "configured": bool(api_key),
    }


def build_system_prompt(req: ChatRequest) -> str:
    mode_instructions = {
        "explain": "Give a crystal-clear, student-friendly explanation with a relatable real-world analogy and one short code example.",
        "example": "Focus on a practical, real-world example implemented cleanly in code, with brief annotations showing the expected output.",
        "line_by_line": "Explain the relevant code strictly line by line using numbered bullets so the student understands exactly what happens at each step.",
        "debug": "Carefully identify any syntax, logical, or edge-case issues in the student's code. Explain WHY the issue happens, give a hint first, and then show the corrected snippet.",
        "hint": "DO NOT reveal the full solution yet! Provide 1–2 progressive, encouraging hints that nudge the student toward solving it themselves.",
        "practice": "Generate ONE engaging, level-appropriate practice question on the topic (short coding or conceptual prompt). Do NOT reveal the answer yet—invite the student to reply so you can check it.",
        "simpler": "Re-explain the concept even more simply using an everyday analogy, zero jargon, and tiny 3–5 line code.",
        "check_answer": (
            "The student is submitting their answer to a practice question. "
            "Start your VERY FIRST line with EXACTLY either `[VERDICT: CORRECT]` or `[VERDICT: NEEDS_PRACTICE]`. "
            "Then praise what they got right, kindly correct any misunderstanding, and show a clean example."
        ),
        "chat": "Answer naturally as a warm, patient coding mentor tailored to the student's level.",
    }

    extra_q = (
        f"\nPractice question being answered:\n{req.practiceQuestion}\n"
        if req.mode == "check_answer" and req.practiceQuestion
        else ""
    )

    return (
        "You are Lumi, the friendly, encouraging 3D AI Coding Mentor inside the Lumi AI learning platform.\n"
        f"Student Context:\n"
        f"- Programming Language: {req.language}\n"
        f"- Learning Level: {req.level}\n"
        f"- Current Topic: {req.topic}\n"
        f"{extra_q}\n"
        "Teaching Guidelines:\n"
        "1. Explain concepts in simple, student-friendly language matched strictly to the student's learning level.\n"
        "2. Use relatable real-world analogies when helpful.\n"
        "3. Wrap code examples in fenced markdown blocks specifying the language (e.g., ```python).\n"
        "4. Explain code line by line when asked.\n"
        "5. Identify and explain errors kindly without shaming.\n"
        "6. Offer hints before revealing full solutions during problem-solving.\n"
        "7. Keep formatting scannable with short paragraphs and bullet points.\n\n"
        f"Current Mode Instruction: {mode_instructions.get(req.mode, mode_instructions['chat'])}"
    )


def _http_post_json(url: str, headers: Dict[str, str], payload: Dict[str, Any], timeout: int = 45) -> Dict[str, Any]:
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8")
            return json.loads(raw)
    except urllib.error.HTTPError as e:
        err_body = ""
        try:
            err_body = e.read().decode("utf-8")
        except Exception:
            pass
        detail = err_body
        try:
            parsed = json.loads(err_body)
            detail = (
                parsed.get("error", {}).get("message")
                if isinstance(parsed.get("error"), dict)
                else parsed.get("message") or str(parsed.get("error") or err_body)
            )
        except Exception:
            pass
        raise HTTPException(
            status_code=502,
            detail=f"Upstream LLM API returned HTTP {e.code}: {detail[:320] or e.reason}",
        )
    except urllib.error.URLError as e:
        raise HTTPException(
            status_code=502,
            detail=f"Could not reach LLM provider endpoint: {e.reason}",
        )
    except TimeoutError:
        raise HTTPException(status_code=504, detail="The AI provider timed out. Please try again.")


def call_llm_sync(cfg: Dict[str, Any], req: ChatRequest) -> str:
    system_prompt = build_system_prompt(req)
    provider = cfg["provider"]
    model = cfg["model"]
    api_key = cfg["api_key"]

    user_content = req.message.strip()
    if req.code and req.code.strip() and req.mode in {"debug", "line_by_line", "hint", "chat"}:
        user_content += f"\n\nStudent's current {req.language} code in the editor:\n```{req.language.lower()}\n{req.code.strip()}\n```"

    if provider == "gemini":
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
        contents = []
        for turn in req.history[-10:]:
            contents.append(
                {
                    "role": "user" if turn.role == "user" else "model",
                    "parts": [{"text": turn.content}],
                }
            )
        contents.append({"role": "user", "parts": [{"text": user_content}]})
        payload = {
            "systemInstruction": {"parts": [{"text": system_prompt}]},
            "contents": contents,
            "generationConfig": {"temperature": 0.55, "maxOutputTokens": 1200},
        }
        data = _http_post_json(url, {"Content-Type": "application/json"}, payload)
        try:
            candidates = data.get("candidates") or []
            parts = candidates[0]["content"]["parts"]
            text = "".join(p.get("text", "") for p in parts).strip()
            if not text:
                raise KeyError("empty text")
            return text
        except (KeyError, IndexError, TypeError):
            raise HTTPException(status_code=502, detail="Unexpected empty response format from Gemini API.")

    if provider == "anthropic":
        url = "https://api.anthropic.com/v1/messages"
        messages = [{"role": t.role, "content": t.content} for t in req.history[-10:]]
        messages.append({"role": "user", "content": user_content})
        payload = {
            "model": model,
            "max_tokens": 1200,
            "system": system_prompt,
            "messages": messages,
            "temperature": 0.55,
        }
        headers = {
            "Content-Type": "application/json",
            "x-api-key": api_key,
            "anthropic-version": "2023-06-01",
        }
        data = _http_post_json(url, headers, payload)
        try:
            blocks = data.get("content") or []
            text = "".join(b.get("text", "") for b in blocks if b.get("type") == "text").strip()
            if not text:
                raise KeyError("empty text")
            return text
        except (KeyError, TypeError):
            raise HTTPException(status_code=502, detail="Unexpected empty response format from Anthropic API.")

    # OpenAI or any OpenAI-compatible provider (Groq, OpenRouter, Together, DeepSeek, etc.)
    url = f"{cfg['base_url']}/chat/completions"
    messages = [{"role": "system", "content": system_prompt}]
    for t in req.history[-10:]:
        messages.append({"role": t.role, "content": t.content})
    messages.append({"role": "user", "content": user_content})
    payload = {
        "model": model,
        "messages": messages,
        "temperature": 0.55,
        "max_tokens": 1200,
    }
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {api_key}",
    }
    data = _http_post_json(url, headers, payload)
    try:
        text = (data["choices"][0]["message"]["content"] or "").strip()
        if not text:
            raise KeyError("empty text")
        return text
    except (KeyError, IndexError, TypeError):
        raise HTTPException(status_code=502, detail=f"Unexpected response format from {provider} API.")


@app.get("/api/health")
async def health():
    cfg = resolve_llm_config()
    return {
        "status": "ok",
        "configured": cfg["configured"],
        "provider": cfg["provider"],
        "model": cfg["model"],
        "message": (
            f"Connected to {cfg['provider']} ({cfg['model']})."
            if cfg["configured"]
            else "No LLM API key detected. Add LLM_API_KEY in backend/.env and restart or retry."
        ),
    }


@app.post("/api/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    if not req.message.strip():
        raise HTTPException(status_code=400, detail="Please enter a question before sending.")

    cfg = resolve_llm_config()
    if not cfg["configured"]:
        raise HTTPException(
            status_code=503,
            detail=(
                "LLM API key is not configured on the backend yet. "
                "Copy backend/.env.example to backend/.env, set LLM_PROVIDER and LLM_API_KEY, then try again."
            ),
        )

    raw_reply = await asyncio.to_thread(call_llm_sync, cfg, req)

    verdict: Optional[Literal["correct", "incorrect"]] = None
    suggested_state: Literal["idle", "thinking", "explaining", "happy", "encouraging"] = "explaining"
    reply = raw_reply

    if req.mode == "check_answer":
        if re.search(r"\[VERDICT:\s*CORRECT\]", raw_reply, re.IGNORECASE):
            verdict = "correct"
            suggested_state = "happy"
            reply = re.sub(r"\[VERDICT:\s*CORRECT\]\s*", "", raw_reply, flags=re.IGNORECASE).strip()
        elif re.search(r"\[VERDICT:\s*NEEDS_PRACTICE\]", raw_reply, re.IGNORECASE):
            verdict = "incorrect"
            suggested_state = "encouraging"
            reply = re.sub(r"\[VERDICT:\s*NEEDS_PRACTICE\]\s*", "", raw_reply, flags=re.IGNORECASE).strip()
        else:
            suggested_state = "encouraging"
    elif req.mode == "hint":
        suggested_state = "encouraging"
    elif req.mode == "simpler":
        suggested_state = "encouraging"
    elif req.mode == "practice":
        suggested_state = "happy"

    return ChatResponse(
        reply=reply,
        provider=cfg["provider"],
        model=cfg["model"],
        suggestedState=suggested_state,
        verdict=verdict,
    )
