import { useState } from 'react'

const DIFFICULTY_COLOR = {
  easy: 'bg-emerald-100 text-emerald-700',
  medium: 'bg-amber-100 text-amber-700',
  hard: 'bg-rose-100 text-rose-700',
}

export default function RecipeCard({ recipe, isAi = false, isClose = false, ingredientsCatalog }) {
  const [open, setOpen] = useState(false)

  const lookupName = (id) => {
    if (!ingredientsCatalog) return id
    const item = ingredientsCatalog.categories
      .flatMap((c) => c.items)
      .find((i) => i.id === id)
    return item ? item.name : id.replace(/_/g, ' ')
  }

  const matchPctColor = recipe.match_pct >= 100
    ? 'bg-leaf text-white'
    : recipe.match_pct >= 80
      ? 'bg-emerald-100 text-emerald-700'
      : 'bg-amber-100 text-amber-700'

  return (
    <div
      className={`bg-white rounded-3xl shadow-md ring-card overflow-hidden transition-all hover:shadow-xl hover:scale-[1.01] animate-fade-up ${
        isClose ? 'border-2 border-dashed border-amber-300' : ''
      } ${isAi ? 'border-2 border-leaf' : ''}`}
    >
      {/* Top */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full text-left p-5 hover:bg-cream/40 transition"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className="text-4xl flex-shrink-0">{recipe.emoji || '🍽️'}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                {isAi && (
                  <span className="text-[10px] font-extrabold uppercase tracking-widest bg-gradient-to-r from-leaf to-emerald-600 text-white px-2 py-0.5 rounded-full">
                    ✨ AI Created
                  </span>
                )}
                {!isAi && recipe.match_pct !== undefined && (
                  <span className={`text-[10px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-full ${matchPctColor}`}>
                    {recipe.match_pct}% match
                  </span>
                )}
                <span className="text-[10px] font-bold uppercase tracking-widest bg-ink/5 text-ink/60 px-2 py-0.5 rounded-full">
                  {recipe.cuisine}
                </span>
              </div>
              <h3 className="font-extrabold text-base mt-1 leading-tight">{recipe.name}</h3>
              <div className="flex items-center gap-3 mt-1.5 text-xs text-ink/60 font-semibold">
                <span>⏱️ {recipe.time_min} min</span>
                <span>🍽️ Serves {recipe.serves}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${DIFFICULTY_COLOR[recipe.difficulty] || 'bg-gray-100 text-gray-600'}`}>
                  {recipe.difficulty}
                </span>
              </div>
            </div>
          </div>
          <div className="text-ink/30 text-xl flex-shrink-0 mt-1">
            {open ? '▲' : '▼'}
          </div>
        </div>

        {/* Missing ingredients hint for close matches */}
        {isClose && recipe.missing_required?.length > 0 && (
          <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-xs">
            <span className="font-bold text-amber-700">Missing: </span>
            <span className="text-amber-900">
              {recipe.missing_required.map(lookupName).join(', ')}
            </span>
          </div>
        )}
      </button>

      {/* Expanded recipe */}
      {open && (
        <div className="px-5 pb-5 space-y-5 border-t border-black/5 pt-5 animate-fade-up">
          {/* Ingredients used */}
          {(recipe.matched_required?.length > 0 || recipe.matched_optional?.length > 0) && (
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-ink/40 mb-2">
                You'll use
              </p>
              <div className="flex flex-wrap gap-1.5">
                {recipe.matched_required?.map((i) => (
                  <span key={i} className="bg-leaf/15 text-leaf text-xs font-bold px-2 py-0.5 rounded-full">
                    ✓ {lookupName(i)}
                  </span>
                ))}
                {recipe.matched_optional?.map((i) => (
                  <span key={i} className="bg-cream text-ink/60 text-xs font-medium px-2 py-0.5 rounded-full border border-black/10">
                    + {lookupName(i)}
                  </span>
                ))}
              </div>
            </div>
          )}

          {recipe.ingredients_used && (
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-ink/40 mb-2">
                Ingredients
              </p>
              <div className="flex flex-wrap gap-1.5">
                {recipe.ingredients_used.map((i, idx) => (
                  <span key={idx} className="bg-cream text-ink text-xs font-medium px-2 py-0.5 rounded-full">
                    {i}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Steps */}
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-ink/40 mb-2">
              How to make it
            </p>
            <ol className="space-y-2.5">
              {recipe.steps?.map((step, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-ink text-cream font-extrabold text-xs flex items-center justify-center">
                    {i + 1}
                  </span>
                  <span className="text-ink/85 leading-relaxed pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Pro tip */}
          {recipe.pro_tip && (
            <div className="bg-gradient-to-br from-amber-100 to-yellow-100 border-2 border-amber-200 rounded-2xl p-4 relative">
              <div className="absolute -top-2 left-4 bg-amber-500 text-white text-[10px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-full">
                Pro Tip
              </div>
              <p className="scribble text-lg leading-tight text-amber-900 mt-1">
                "{recipe.pro_tip}"
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
