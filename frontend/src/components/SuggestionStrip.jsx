export default function SuggestionStrip({ suggestions, ingredientsCatalog, onAdd }) {
  if (!suggestions || suggestions.length === 0) return null

  const lookup = (id) => {
    const item = ingredientsCatalog?.categories
      .flatMap((c) => c.items)
      .find((i) => i.id === id)
    return item || { id, name: id.replace(/_/g, ' '), icon: '🥄' }
  }

  return (
    <div className="bg-gradient-to-br from-amber-100 to-orange-50 rounded-3xl p-5 border-2 border-amber-200">
      <h3 className="font-extrabold text-base flex items-center gap-2 mb-1">
        <span className="text-2xl">💡</span> Just one ingredient away!
      </h3>
      <p className="text-xs text-ink/60 mb-4">
        Grab one of these and unlock more recipes
      </p>
      <div className="space-y-2">
        {suggestions.slice(0, 3).map((s) => {
          const item = lookup(s.ingredient)
          return (
            <button
              key={s.ingredient}
              onClick={() => onAdd?.(s.ingredient)}
              className="w-full flex items-center gap-3 bg-white rounded-2xl p-3 shadow-sm hover:shadow-md hover:scale-[1.01] transition-all text-left"
            >
              <span className="text-2xl">{item.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="font-extrabold text-sm">{item.name}</div>
                <div className="text-xs text-ink/50">
                  Unlocks {s.unlocks.length} recipe{s.unlocks.length > 1 ? 's' : ''}: {' '}
                  {s.unlocks.slice(0, 2).map((u) => u.recipe_name).join(', ')}
                  {s.unlocks.length > 2 && ` +${s.unlocks.length - 2} more`}
                </div>
              </div>
              <span className="text-leaf font-bold text-sm">+ Add</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
