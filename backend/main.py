from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional

from matcher import find_recipes, suggest_one_ingredient_to_add, INGREDIENTS, RECIPES
from llm import generate_recipe

app = FastAPI(
    title="WhatToCook API",
    description=(
        "Tell us what's in your fridge — get recipes you can make right now. "
        "50+ curated recipes + AI-generated creative ideas."
    ),
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class CookRequest(BaseModel):
    ingredients: List[str] = Field(..., description="Ingredient IDs you have")
    max_time: Optional[int] = Field(None, ge=5, le=180, description="Max cook time in minutes")
    diet: Optional[List[str]] = Field(None, description="vegetarian | vegan | non_vegetarian")
    moods: Optional[List[str]] = Field(None, description="quick | comfort | healthy | fancy | spicy | breakfast | snack")
    cuisines: Optional[List[str]] = Field(None, description="indian | italian | chinese | mexican | etc.")
    use_ai: bool = Field(False, description="Also generate a creative AI recipe")


@app.get("/", tags=["Health"])
def root():
    return {
        "status": "running",
        "name": "WhatToCook API",
        "recipes_in_db": len(RECIPES),
        "docs": "/docs",
    }


@app.post("/cook", tags=["Recipes"])
def cook(payload: CookRequest):
    """Find recipes you can make right now from your ingredients."""
    if not payload.ingredients:
        raise HTTPException(status_code=400, detail="Please pick at least one ingredient.")

    result = find_recipes(
        have=payload.ingredients,
        max_time=payload.max_time,
        diet=payload.diet,
        moods=payload.moods,
        cuisines=payload.cuisines,
    )

    suggestions = suggest_one_ingredient_to_add(payload.ingredients)
    result["one_ingredient_away"] = suggestions

    if payload.use_ai:
        ai_recipe = generate_recipe(
            have=payload.ingredients,
            max_time=payload.max_time,
            diet=payload.diet,
            moods=payload.moods,
        )
        result["ai_recipe"] = ai_recipe

    return result


@app.get("/ingredients", tags=["Catalog"])
def list_ingredients():
    """Return the ingredient catalog organized by category."""
    return INGREDIENTS


@app.get("/recipes", tags=["Catalog"])
def list_recipes():
    """All recipes in the curated database."""
    return {"total": len(RECIPES), "recipes": RECIPES}


@app.get("/recipes/{recipe_id}", tags=["Catalog"])
def get_recipe(recipe_id: str):
    for r in RECIPES:
        if r["id"] == recipe_id:
            return r
    raise HTTPException(status_code=404, detail="Recipe not found")


@app.get("/cuisines", tags=["Meta"])
def list_cuisines():
    return {"cuisines": sorted(list({r["cuisine"] for r in RECIPES}))}


@app.get("/moods", tags=["Meta"])
def list_moods():
    moods = set()
    for r in RECIPES:
        moods.update(r.get("moods", []))
    return {"moods": sorted(list(moods))}
