import { useEffect, useState } from 'react'
import axios from 'axios'
import IngredientPicker from './components/IngredientPicker'
import FilterBar from './components/FilterBar'
import RecipeCard from './components/RecipeCard'
import SuggestionStrip from './components/SuggestionStrip'

const API_BASE = import.meta.env.VITE_API_URL || '/api'

export default function App() {
  const [catalog, setCatalog] = useState(null)
  const [selected, setSelected] = useState([])
  const [filters, setFilters] = useState({ max_time: null, moods: [], diet: [] })
  const [useAi, setUseAi] = useState(false)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    axios
      .get(`${API_BASE}/ingredients`)
      .then((res) => setCatalog(res.data))
      .catch(() => setError('Could not load ingredients. Is the backend running on :8003?'))
  }, [])

  const handleCook = async () => {
    if (selected.length === 0) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const { data } = await axios.post(`${API_BASE}/cook`, {
        ingredients: selected,
        max_time: filters.max_time,
        moods: filters.moods?.length ? filters.moods : null,
        diet: filters.diet?.length ? filters.diet : null,
        use_ai: useAi,
      })
      setResult(data)
      setTimeout(() => {
        document.getElementById('result-anchor')?.scrollIntoView({ behavior: 'smooth' })
      }, 80)
    } catch (err) {
      setError(err.response?.data?.detail || 'Something went wrong. Check the backend.')
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setResult(null)
    setError(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleAddSuggestion = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 glass border-b border-black/5">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🍳</span>
            <span className="font-black text-lg">
              What<span className="text-carrot">To</span><span className="text-leaf">Cook</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            {result && (
              <button
                onClick={reset}
                className="text-sm font-bold text-ink/60 hover:text-ink transition"
              >
                ← Start over
              </button>
            )}
            <a
              href="https://github.com/FaZ07/WhatToCook"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs bg-ink text-cream font-bold px-3 py-1.5 rounded-full hover:bg-ink/85 transition"
            >
              ★ GitHub
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-8 sm:pt-12">
        {/* Hero */}
        {!result && (
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-leaf/10 text-leaf font-extrabold text-xs px-3 py-1.5 rounded-full mb-5 uppercase tracking-wider">
              🍳 50+ recipes · AI-creative · 30 sec
            </div>
            <h1 className="text-4xl sm:text-6xl font-black leading-tight">
              It's 7 PM.<br />
              <span className="bg-gradient-to-r from-carrot to-leaf bg-clip-text text-transparent">
                What's for dinner?
              </span>
            </h1>
            <p className="text-ink/60 mt-5 text-lg max-w-2xl mx-auto leading-relaxed">
              Tap what's in your fridge → get 3 recipes you can make{' '}
              <span className="font-bold text-ink">right now</span>. No more "ordering Swiggy
              again" guilt.
            </p>
          </div>
        )}

        {error && (
          <div className="mb-6 bg-rose-50 border-2 border-rose-200 rounded-2xl p-4 text-rose-800 font-medium">
            ⚠️ {error}
          </div>
        )}

        {!result && catalog && (
          <div className="grid lg:grid-cols-5 gap-5">
            <div className="lg:col-span-3 space-y-5">
              <IngredientPicker
                catalog={catalog}
                selected={selected}
                onChange={setSelected}
              />
              <FilterBar filters={filters} onChange={setFilters} />

              {/* AI toggle */}
              <div
                onClick={() => setUseAi(!useAi)}
                className={`bg-white rounded-3xl p-5 ring-card shadow-sm cursor-pointer transition-all ${
                  useAi ? 'ring-2 ring-leaf' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">✨</span>
                    <div>
                      <div className="font-extrabold text-sm">Also generate an AI recipe</div>
                      <div className="text-xs text-ink/50">
                        Get one extra creative recipe made just for your ingredients (needs Groq key)
                      </div>
                    </div>
                  </div>
                  <div
                    className={`w-12 h-7 rounded-full transition flex-shrink-0 relative ${
                      useAi ? 'bg-leaf' : 'bg-black/15'
                    }`}
                  >
                    <div
                      className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow transition-all ${
                        useAi ? 'left-5' : 'left-0.5'
                      }`}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="lg:sticky lg:top-20">
                <div className="bg-white rounded-3xl p-5 ring-card shadow-md">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-ink/40 mb-2">
                    Selected
                  </h3>
                  <div className="text-5xl font-black text-display">{selected.length}</div>
                  <p className="text-xs text-ink/50 mt-1 mb-4">
                    {selected.length === 0
                      ? 'Tap items to begin'
                      : selected.length < 4
                      ? 'Add a few more for better results'
                      : 'Looking good — let\'s cook!'}
                  </p>
                  <button
                    disabled={selected.length === 0 || loading}
                    onClick={handleCook}
                    className="w-full py-4 rounded-2xl bg-gradient-to-r from-carrot to-tomato text-white font-extrabold shadow-lg hover:shadow-xl hover:scale-[1.02] transition disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
                          <path fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" className="opacity-75" />
                        </svg>
                        Cooking up ideas...
                      </span>
                    ) : (
                      <>🍳 Find My Recipes</>
                    )}
                  </button>
                </div>

                {selected.length === 0 && (
                  <div className="mt-4 bg-cream/60 rounded-2xl p-4 text-xs text-ink/50">
                    💡 Tip: 4-8 ingredients gives you the best variety of recipes.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        <div id="result-anchor">
          {result && (
            <div className="space-y-6 animate-pop">
              {/* Summary */}
              <div className="bg-gradient-to-br from-leaf to-emerald-700 text-white rounded-3xl p-6 shadow-xl">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div>
                    <h2 className="text-3xl font-black leading-tight">
                      {result.perfect_matches.length > 0
                        ? `🎉 ${result.perfect_matches.length} recipes ready to cook!`
                        : '🔍 Almost there...'}
                    </h2>
                    <p className="opacity-90 text-sm mt-1">
                      Using {result.have_count} ingredients you selected
                      {result.ai_recipe && ' + 1 AI-created recipe'}
                    </p>
                  </div>
                  <button
                    onClick={reset}
                    className="bg-white/20 backdrop-blur text-white text-sm font-bold px-4 py-2 rounded-xl hover:bg-white/30 transition"
                  >
                    Edit ingredients
                  </button>
                </div>
              </div>

              {/* AI Recipe */}
              {result.ai_recipe && (
                <RecipeCard
                  recipe={result.ai_recipe}
                  isAi={true}
                  ingredientsCatalog={catalog}
                />
              )}

              {/* Perfect matches */}
              {result.perfect_matches.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-extrabold text-lg flex items-center gap-2">
                    <span className="text-2xl">✅</span> You can cook these now
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    {result.perfect_matches.map((r) => (
                      <RecipeCard key={r.id} recipe={r} ingredientsCatalog={catalog} />
                    ))}
                  </div>
                </div>
              )}

              {/* Suggestions */}
              {result.one_ingredient_away?.length > 0 && (
                <SuggestionStrip
                  suggestions={result.one_ingredient_away}
                  ingredientsCatalog={catalog}
                  onAdd={handleAddSuggestion}
                />
              )}

              {/* Close matches */}
              {result.close_matches.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-extrabold text-lg flex items-center gap-2">
                    <span className="text-2xl">🛒</span> Almost there — grab 1-2 things
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    {result.close_matches.map((r) => (
                      <RecipeCard
                        key={r.id}
                        recipe={r}
                        isClose={true}
                        ingredientsCatalog={catalog}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Empty state */}
              {result.perfect_matches.length === 0 &&
                result.close_matches.length === 0 &&
                !result.ai_recipe && (
                  <div className="bg-white rounded-3xl p-10 text-center ring-card">
                    <div className="text-6xl mb-3">🤷</div>
                    <h3 className="text-xl font-extrabold">No matches found</h3>
                    <p className="text-ink/50 text-sm mt-2 max-w-md mx-auto">
                      Try removing some filters or adding more ingredients to find recipes.
                    </p>
                    <button
                      onClick={reset}
                      className="mt-5 bg-ink text-cream px-6 py-3 rounded-xl font-bold hover:bg-ink/85 transition"
                    >
                      Try again
                    </button>
                  </div>
                )}
            </div>
          )}
        </div>
      </main>

      <footer className="border-t border-black/5 mt-16 py-8 text-center text-sm text-ink/50">
        <p className="scribble text-xl text-ink/70 mb-1">
          "The smell of food is half the meal"
        </p>
        <p>Built with React + FastAPI · Optional AI via Groq Llama 3.3</p>
        <p className="mt-1">
          Made by{' '}
          <a
            href="https://github.com/FaZ07"
            className="font-bold text-ink hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Mohamed Fazil
          </a>
        </p>
      </footer>
    </div>
  )
}
