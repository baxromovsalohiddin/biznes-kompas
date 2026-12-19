"""Groq chat-completions client (standard library only).

Configuration is read from the environment at request time so a key can be
added without reloading code or baking it into the frontend:

  GROQ_API_KEY   required for AI features (never sent to the browser)
  GROQ_MODEL     default openai/gpt-oss-120b
  GROQ_API_BASE  default https://api.groq.com/openai/v1
  GROQ_TIMEOUT   seconds, default 25
"""
from __future__ import annotations

import json
import os
import urllib.error
import urllib.request


class AiUnavailable(Exception):
    """No Groq API key configured."""


class AiError(Exception):
    """Groq request failed or returned unusable output."""


def _config() -> dict:
    return {
        "key": (os.environ.get("GROQ_API_KEY") or "").strip(),
        "model": (os.environ.get("GROQ_MODEL") or "openai/gpt-oss-120b").strip(),
        "base": (os.environ.get("GROQ_API_BASE") or "https://api.groq.com/openai/v1")
        .rstrip("/"),
        "timeout": float(os.environ.get("GROQ_TIMEOUT") or "25"),
    }


def is_configured() -> bool:
    return bool(_config()["key"])


def _extract_json(content: str) -> dict:
    text = content.strip()
    if text.startswith("```"):
        text = text.split("\n", 1)[1] if "\n" in text else text
        if text.endswith("```"):
            text = text[:-3]
        text = text.strip()
    try:
        value = json.loads(text)
    except json.JSONDecodeError:
        start = text.find("{")
        end = text.rfind("}")
        if start == -1 or end <= start:
            raise AiError("model did not return JSON")
        try:
            value = json.loads(text[start : end + 1])
        except json.JSONDecodeError as exc:
            raise AiError("model returned invalid JSON") from exc
    if not isinstance(value, dict):
        raise AiError("model JSON is not an object")
    return value


def chat_json(messages: list[dict], max_tokens: int = 900) -> dict:
    """Call Groq chat completions and parse the reply as a JSON object."""
    cfg = _config()
    if not cfg["key"]:
        raise AiUnavailable("GROQ_API_KEY is not configured")
    payload = json.dumps(
        {
            "model": cfg["model"],
            "messages": messages,
            "temperature": 0.2,
            "max_tokens": max_tokens,
        }
    ).encode("utf-8")
    request = urllib.request.Request(
        cfg["base"] + "/chat/completions",
        data=payload,
        method="POST",
        headers={
            "Authorization": f"Bearer {cfg['key']}",
            "Content-Type": "application/json",
            "Accept": "application/json",
            "User-Agent": "biznes-kompas-backend/0.1",
        },
    )
    try:
        with urllib.request.urlopen(request, timeout=cfg["timeout"]) as response:
            body = json.load(response)
    except urllib.error.HTTPError as exc:
        detail = ""
        try:
            detail = exc.read(300).decode("utf-8", "replace")
        except Exception:
            pass
        raise AiError(f"Groq HTTP {exc.code}: {detail}") from exc
    except (urllib.error.URLError, TimeoutError, OSError) as exc:
        raise AiError(f"Groq request failed: {exc}") from exc

    try:
        content = body["choices"][0]["message"]["content"]
    except (KeyError, IndexError, TypeError) as exc:
        raise AiError("unexpected Groq response shape") from exc
    if not isinstance(content, str) or not content.strip():
        raise AiError("empty Groq response")
    return _extract_json(content)
