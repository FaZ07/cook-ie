"""
LLM-powered creative recipe generator.

When GROQ_API_KEY is set, generates a fresh, on-the-fly recipe using only the
user's available ingredients. Falls back to None if no key or API fails.
"""
import os
import json
from typing import List, Dict, Any, Optional

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "").strip()
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

SYSTEM_PROMPT = """You are a friendly home chef. Generate ONE creative recipe using ONLY the
ingredients the user has on hand (plus basic pantry: salt, pepper, oil, sugar, water).

Rules:
- Use only ingredients in the provided list (assume basic pantry available).
- Match the requested mood, time, and dietary preferences.
- Steps must be clear, numbered, and beginner-friendly.
- Include a "pro_tip" — one specific actionable trick that elevates the dish.
- Output STRICT JSON. No markdown fences, no commentary.

JSON shape:
{
  "name": "Dish name",
  "emoji": "single emoji",
  "cuisine": "string",
  "time_min": number,
  "difficulty": "easy" | "medium" | "hard",
  "serves": number,
  "ingredients_used": ["ingredient1", "ingredient2", ...],
  "steps": ["step 1", "step 2", ...],
  "pro_tip": "one specific tip"
}"""


def generate_recipe(
    have: List[str],
    *,
    max_time: Optional[int] = None,
    diet: Optional[List[str]] = None,
    moods: Optional[List[str]] = None,
) -> Optional[Dict[str, Any]]:
    """Generate a fresh creative recipe via LLM. Returns None if no key set."""
    if not GROQ_API_KEY:
        return None

    import urllib.request
    import urllib.error

    constraints = []
    if max_time:
        constraints.append(f"Must take at most {max_time} minutes.")
    if diet:
        constraints.append(f"Must be: {', '.join(diet)}.")
    if moods:
        constraints.append(f"Should be: {', '.join(moods)}.")

    user_msg = (
        f"Ingredients I have: {', '.join(have)}\n"
        + ("\n".join(constraints) if constraints else "")
        + "\n\nGenerate ONE creative, delicious recipe."
    )

    payload = {
        "model": GROQ_MODEL,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_msg},
        ],
        "temperature": 0.7,
        "response_format": {"type": "json_object"},
    }

    req = urllib.request.Request(
        "https://api.groq.com/openai/v1/chat/completions",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=45) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        content = data["choices"][0]["message"]["content"]
        recipe = json.loads(content)
        recipe["generated_by_ai"] = True
        return recipe
    except (urllib.error.URLError, urllib.error.HTTPError, KeyError, json.JSONDecodeError):
        return None
