import { useState } from 'react'

export default function IngredientPicker({ catalog, selected, onChange }) {
  const [activeCategory, setActiveCategory] = useState(catalog?.categories?.[0]?.key || '')
  const [search, setSearch] = useState('')

  if (!catalog?.categories) return null

  const toggle = (id) => {
    onChange(
      selected.includes(id)
        ? selected.filter((s) => s !== id)
        : [...selected, id]
    )
  }

  const clearAll = () => onChange([])

  // If searching, search all categories. Else, show active one.
  const visibleItems = search
    ? catalog.categories.flatMap((c) =>
        c.items.filter((i) => i.name.toLowerCase().includes(search.toLowerCase()))
      )
    : (catalog.categories.find((c) => c.key === activeCategory)?.items || [])

  return (
    <div className="bg-white rounded-3xl shadow-md ring-card overflow-hidden">
      {/* Header with search */}
      <div className="p-5 pb-3 border-b border-black/5">
        <div className="flex items-center justify-between mb-3 gap-3">
          <h2 className="font-extrabold text-lg flex items-center gap-2">
            <span className="text-2xl">🥦</span> What's in your fridge?
          </h2>
          {selected.length > 0 && (
            <button
              onClick={clearAll}
              className="text-xs text-tomato font-bold hover:underline"
            >
              Clear ({selected.length})
            </button>
          )}
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="🔍 Search ingredients..."
          className="w-full px-4 py-2.5 rounded-xl bg-cream border border-black/10 text-sm focus:outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/20"
        />
      </div>

      {/* Category tabs */}
      {!search && (
        <div className="flex gap-1 px-3 pt-3 overflow-x-auto scrollbar-hide">
          {catalog.categories.map((c) => (
            <button
              key={c.key}
              onClick={() => setActiveCategory(c.key)}
              className={`flex-shrink-0 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeCategory === c.key
                  ? 'bg-ink text-cream'
                  : 'bg-transparent text-ink/50 hover:bg-black/5'
              }`}
            >
              <span className="mr-1">{c.icon}</span>
              {c.label}
            </button>
          ))}
        </div>
      )}

      {/* Items grid */}
      <div className="p-4 max-h-72 overflow-y-auto scrollbar-hide">
        {visibleItems.length === 0 ? (
          <p className="text-sm text-ink/40 text-center py-8">
            No ingredients found for "{search}"
          </p>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {visibleItems.map((item) => {
              const active = selected.includes(item.id)
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggle(item.id)}
                  className={`p-3 rounded-2xl border-2 transition-all text-center ${
                    active
                      ? 'bg-leaf border-leaf text-white shadow-md scale-105'
                      : 'bg-cream border-transparent hover:border-leaf/40 hover:scale-105'
                  }`}
                >
                  <div className="text-2xl mb-1">{item.icon}</div>
                  <div className="text-[11px] font-bold leading-tight">{item.name}</div>
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Selected chips */}
      {selected.length > 0 && (
        <div className="p-4 border-t border-black/5 bg-cream/50">
          <div className="flex flex-wrap gap-1.5">
            {selected.map((id) => {
              const item = catalog.categories
                .flatMap((c) => c.items)
                .find((i) => i.id === id)
              if (!item) return null
              return (
                <button
                  key={id}
                  onClick={() => toggle(id)}
                  className="bg-leaf text-white text-xs font-bold px-2.5 py-1 rounded-full hover:bg-leaf/80 transition flex items-center gap-1"
                >
                  <span>{item.icon}</span>
                  <span>{item.name}</span>
                  <span className="opacity-70">✕</span>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
