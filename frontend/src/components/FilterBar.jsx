const TIME_OPTIONS = [
  { value: 15, label: '⚡ Under 15 min' },
  { value: 30, label: '🕐 Under 30 min' },
  { value: 60, label: '🕒 Under 1 hour' },
  { value: null, label: '∞ Any time' },
]

const MOOD_OPTIONS = [
  { value: 'quick', label: '⚡ Quick' },
  { value: 'comfort', label: '🤗 Comfort' },
  { value: 'healthy', label: '🥗 Healthy' },
  { value: 'fancy', label: '✨ Fancy' },
  { value: 'spicy', label: '🌶️ Spicy' },
  { value: 'breakfast', label: '🌅 Breakfast' },
  { value: 'snack', label: '🍿 Snack' },
]

const DIET_OPTIONS = [
  { value: 'vegetarian', label: '🥬 Vegetarian' },
  { value: 'vegan', label: '🌱 Vegan' },
  { value: 'non_vegetarian', label: '🍗 Non-Veg' },
]

export default function FilterBar({ filters, onChange }) {
  const update = (key, value) => onChange({ ...filters, [key]: value })

  const toggleArr = (key, value) => {
    const arr = filters[key] || []
    update(key, arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value])
  }

  return (
    <div className="bg-white rounded-3xl shadow-md ring-card p-5 space-y-5">
      {/* Time */}
      <div>
        <p className="text-xs font-extrabold uppercase tracking-wider text-ink/40 mb-2">Time</p>
        <div className="flex flex-wrap gap-2">
          {TIME_OPTIONS.map((t) => {
            const active = filters.max_time === t.value
            return (
              <button
                key={String(t.value)}
                onClick={() => update('max_time', t.value)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all border-2 ${
                  active
                    ? 'bg-carrot border-carrot text-white shadow'
                    : 'bg-white border-black/10 text-ink/60 hover:border-carrot/40'
                }`}
              >
                {t.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Mood */}
      <div>
        <p className="text-xs font-extrabold uppercase tracking-wider text-ink/40 mb-2">Mood</p>
        <div className="flex flex-wrap gap-2">
          {MOOD_OPTIONS.map((m) => {
            const active = (filters.moods || []).includes(m.value)
            return (
              <button
                key={m.value}
                onClick={() => toggleArr('moods', m.value)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all border-2 ${
                  active
                    ? 'bg-leaf border-leaf text-white shadow'
                    : 'bg-white border-black/10 text-ink/60 hover:border-leaf/40'
                }`}
              >
                {m.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Diet */}
      <div>
        <p className="text-xs font-extrabold uppercase tracking-wider text-ink/40 mb-2">Diet</p>
        <div className="flex flex-wrap gap-2">
          {DIET_OPTIONS.map((d) => {
            const active = (filters.diet || []).includes(d.value)
            return (
              <button
                key={d.value}
                onClick={() => toggleArr('diet', d.value)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all border-2 ${
                  active
                    ? 'bg-ink border-ink text-cream shadow'
                    : 'bg-white border-black/10 text-ink/60 hover:border-ink/40'
                }`}
              >
                {d.label}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
