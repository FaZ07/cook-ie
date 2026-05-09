"""
Recipe matching engine.

Scores each recipe against the user's available ingredients.
"""
import json
import os
from typing import Dict, List, Any, Optional

DATA_DIR = os.path.join(os.path.dirname(__file__), "data")

# Pantry staples are assumed available even when not selected explicitly.
# Most kitchens have these — being strict about them kills useful matches.
PANTRY_STAPLES = {"salt", "oil", "pepper", "sugar"}


def _load(name: str) -> Any:
    with open(os.path.join(DATA_DIR, name), "r", encoding="utf-8") as f:
        return json.load(f)


RECIPES = _load("recipes.json")
INGREDIENTS = _load("ingredients.json")


def score_recipe(recipe: Dict[str, Any], have: set, generous_pantry: bool = True) -> Dict[str, Any]:
    """
    Compute match score against the user's available ingredients.
    Returns enriched recipe dict with scoring metadata.
    """
    required = set(recipe["required"])
    optional = set(recipe.get("optional", []))

    # Treat pantry staples as 'have' if generous_pantry
    effective_have = have | (PANTRY_STAPLES if generous_pantry else set())

    matched_required = required & effective_have
    missing_required = required - effective_have
    matched_optional = optional & effective_have

    if not required:
        match_pct = 0
    else:
        match_pct = round(len(matched_required) / len(required) * 100)

    # Optional matches give bonus
    optional_bonus = round(
        (len(matched_optional) / max(len(optional), 1)) * 30
    ) if optional else 0

    score = match_pct + optional_bonus

    return {
        **recipe,
        "match_pct": match_pct,
        "matched_required": list(matched_required),
        "missing_required": list(missing_required),
        "matched_optional": list(matched_optional),
        "score": score,
        "is_complete": len(missing_required) == 0,
    }


def find_recipes(
    have: List[str],
    *,
    max_time: Optional[int] = None,
    diet: Optional[List[str]] = None,
    moods: Optional[List[str]] = None,
    cuisines: Optional[List[str]] = None,
    min_match: int = 60,
    limit: int = 12,
) -> Dict[str, Any]:
    """
    Returns the best matching recipes given user inputs.

    Splits into:
      - perfect_matches  (have everything required)
      - close_matches    (missing 1-2 required, can buy/sub)
    """
    have_set = set(h.strip().lower() for h in have if h.strip())

    scored = []
    for r in RECIPES:
        # Diet filter
        if diet and not any(d in r.get("diet", []) for d in diet):
            continue
        # Time filter
        if max_time is not None and r["time_min"] > max_time:
            continue
        # Mood filter
        if moods and not any(m in r.get("moods", []) for m in moods):
            continue
        # Cuisine filter
        if cuisines and r["cuisine"].lower() not in [c.lower() for c in cuisines]:
            continue

        s = score_recipe(r, have_set)
        if s["match_pct"] >= min_match:
            scored.append(s)

    scored.sort(key=lambda x: (x["is_complete"], x["score"], -x["time_min"]), reverse=True)

    perfect = [r for r in scored if r["is_complete"]][:limit]
    close = [r for r in scored if not r["is_complete"]][:6]

    return {
        "have_count": len(have_set),
        "filters": {
            "max_time": max_time,
            "diet": diet,
            "moods": moods,
            "cuisines": cuisines,
        },
        "perfect_matches": perfect,
        "close_matches": close,
        "total": len(perfect) + len(close),
    }


def suggest_one_ingredient_to_add(have: List[str]) -> List[Dict[str, Any]]:
    """
    Find recipes the user is just ONE required ingredient away from.
    Returns top suggestions of which ingredient to grab to unlock the most recipes.
    """
    have_set = set(have) | PANTRY_STAPLES
    almost = []
    for r in RECIPES:
        required = set(r["required"])
        missing = required - have_set
        if len(missing) == 1:
            almost.append({
                "recipe_id": r["id"],
                "recipe_name": r["name"],
                "emoji": r["emoji"],
                "missing": list(missing)[0],
            })

    # Group by missing ingredient
    by_ingredient: Dict[str, List] = {}
    for a in almost:
        by_ingredient.setdefault(a["missing"], []).append(a)

    suggestions = sorted(
        [{"ingredient": k, "unlocks": v} for k, v in by_ingredient.items()],
        key=lambda x: len(x["unlocks"]),
        reverse=True,
    )[:5]

    return suggestions
