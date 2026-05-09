# 🍳 WhatToCook — From your fridge to your plate

> **Tap what's in your fridge → get 3 recipes you can cook RIGHT NOW.**
> No more "ordering Swiggy again" guilt at 7 PM.

The everyday meal-anxiety killer. Visual ingredient picker, smart recipe matching from a curated database of 50+ Indian/Italian/Chinese/Continental favourites, plus optional AI-generated creative recipes from your exact fridge contents.

---

## ✨ Features

| Feature | What it does |
|---|---|
| 🥦 **Visual ingredient picker** | 90+ ingredients grouped by category with emoji icons & instant search |
| 🎯 **Smart recipe matching** | Scores recipes by match % — perfect matches you can cook right now + close ones missing 1-2 things |
| ⚡ **Mood / time / diet filters** | Quick? Comfort? Healthy? Fancy? Vegan? 30-min only? Filter to your vibe |
| 💡 **One-ingredient-away nudge** | "Grab carrots and unlock 4 more recipes" — gamifies your shopping list |
| ✨ **AI-creative recipe** | Optional: Llama 3.3 generates a fresh recipe using *only* your ingredients |
| 📋 **Pro tips on every recipe** | One specific actionable trick that elevates every dish (e.g., "Use day-old rice for fried rice") |
| 🍽️ **50+ curated recipes** | Real recipes across Indian, Italian, Chinese, Mexican, Thai, Continental |

---

## 🛠️ Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | FastAPI (Python) |
| Recipe DB | Curated JSON of 50 recipes with required + optional ingredients |
| Matching | Score-based engine with pantry-staple smart-defaults |
| AI Generator | Groq API (Llama 3.3 70B) — optional |

---

## 🚀 Run Locally

### Backend

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env       # optional — add GROQ_API_KEY for AI recipes
uvicorn main:app --reload --port 8003
# API at http://localhost:8003 · docs at /docs
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# App at http://localhost:5176
```

> Works **fully out of the box** — AI is purely optional. Without a Groq key you still get all 50+ curated recipes with smart matching.

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/cook` | Find recipes matching your ingredients + filters |
| `GET` | `/ingredients` | Catalog of all ingredients organized by category |
| `GET` | `/recipes` | Browse the full recipe database |
| `GET` | `/recipes/{id}` | Get a specific recipe |
| `GET` | `/cuisines` | List all cuisines available |
| `GET` | `/moods` | List all mood tags |

### Example Request

```json
POST /cook
{
  "ingredients": ["egg", "onion", "tomato", "rice", "garlic"],
  "max_time": 30,
  "moods": ["quick"],
  "use_ai": true
}
```

### Example Response (truncated)

```json
{
  "have_count": 5,
  "perfect_matches": [
    {
      "id": "fried_egg_rice",
      "name": "Egg Fried Rice",
      "emoji": "🍳",
      "cuisine": "Chinese",
      "time_min": 12,
      "match_pct": 100,
      "is_complete": true,
      "steps": ["Use cold rice. Beat eggs...", "..."],
      "pro_tip": "Drizzle a tiny bit of MSG..."
    }
  ],
  "close_matches": [...],
  "one_ingredient_away": [
    { "ingredient": "soy_sauce", "unlocks": [...] }
  ],
  "ai_recipe": {
    "name": "Tomato Egg Drop Rice Bowl",
    "generated_by_ai": true,
    ...
  }
}
```

---

## 🧠 How the Matching Works

1. **Pantry staples** (salt, oil, pepper, sugar) are auto-assumed as "you have them"
2. **Required ingredients** must be matched (full match = "perfect")
3. **Optional ingredients** add bonus to relevance score
4. **Filters** narrow down by time / mood / diet / cuisine
5. Recipes sorted by: complete-first → score → shorter-time

Recipes you're **just 1 ingredient short of** are surfaced separately as "shopping list" suggestions, ranked by which missing ingredient unlocks the most recipes.

---

## 📁 Project Structure

```
whattocook/
├── backend/
│   ├── main.py              # FastAPI routes
│   ├── matcher.py           # Recipe matching engine
│   ├── llm.py               # Optional AI recipe generator
│   ├── data/
│   │   ├── recipes.json     # 50+ curated recipes
│   │   └── ingredients.json # 90+ ingredients by category
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── components/
│   │   │   ├── IngredientPicker.jsx
│   │   │   ├── FilterBar.jsx
│   │   │   ├── RecipeCard.jsx
│   │   │   └── SuggestionStrip.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## 🍴 Recipes Currently Included

**Indian:** Masala Omelette · Dal Tadka · Khichdi · Chana Masala · Paneer Butter Masala · Rajma Chawal · Poha · Upma · Pav Bhaji · Egg Bhurji · Veg Pulao · Tomato Rice · Curd Rice · Lemon Rice · Aloo Paratha · Paneer Paratha · Kathi Roll · Veg Biryani · Paneer Tikka · Egg Curry · Butter Chicken · Dhokla · Aloo Tikki Burger

**Italian:** Aglio e Olio · Pesto Pasta · Bruschetta · Garlic Bread · Pizza Toast · Mac & Cheese

**Chinese / Asian:** Veg Fried Rice · Egg Fried Rice · Schezwan Noodles · Veg Manchurian · Ramen · Tofu Stir Fry · Thai Green Curry · Chilli Chicken

**Continental:** Scrambled Eggs · French Toast · Pancakes · Tomato Soup · Shakshuka · Grilled Cheese · Smoothie Bowl · Apple Cinnamon Porridge · Savoury Oats Bowl

**Mexican:** Quesadilla · Guacamole

---

## 📄 License

MIT — Cook freely.

---

## 👨‍💻 Author

**Mohamed Fazil** — AI/ML & Full Stack Developer
[GitHub](https://github.com/FaZ07) · [Email](mailto:mohamedfazil1812700@gmail.com)
