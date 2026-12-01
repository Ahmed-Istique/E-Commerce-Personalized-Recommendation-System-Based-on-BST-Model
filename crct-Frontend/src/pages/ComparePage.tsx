import { useState } from 'react'
import { getRecommendations } from '../api/crctApi'
import type { RecommendedItem } from '../types'
import ScoreBar from '../components/recommendations/ScoreBar'
import ScoreComparisonChart from '../components/recommendations/ScoreComparisonChart'

export default function ComparePage() {
  const [history, setHistory] = useState<string[]>([])
  const [input, setInput] = useState('')
  const [chinaRecs, setChinaRecs] = useState<RecommendedItem[]>([])
  const [usaRecs, setUsaRecs] = useState<RecommendedItem[]>([])
  const [loading, setLoading] = useState(false)

  const handleCompare = async () => {
    if (history.length === 0) return
    setLoading(true)
    try {
      const [china, usa] = await Promise.all([
        getRecommendations(history, 'china', 5),
        getRecommendations(history, 'usa', 5)
      ])
      setChinaRecs(china.recommendations)
      setUsaRecs(usa.recommendations)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const addItem = () => {
    if (input.trim() && !history.includes(input.trim()) && history.length < 4) {
      setHistory([...history, input.trim()])
      setInput('')
    }
  }

  const removeHistoryItem = (indexToRemove: number) => {
    setHistory(history.filter((_, idx) => idx !== indexToRemove))
    setChinaRecs([])
    setUsaRecs([])
  }

  const removeUsaRec = (indexToRemove: number) => {
    setUsaRecs(usaRecs.filter((_, idx) => idx !== indexToRemove))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30">
      <div className="relative z-10 page-container px-4 md:px-6 py-6 md:py-8">
        <div className="max-w-7xl mx-auto flex flex-col gap-8">
          {/* Header with glassmorphism */}
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-5 border border-white/40 shadow-lg">
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-violet-700 via-purple-700 to-pink-700 bg-clip-text text-transparent">
              China vs USA Comparison
            </h1>
            <p className="text-base text-gray-600 mt-2">
              Same browsing history — different regional recommendations
            </p>
          </div>

          {/* Input section – glass card */}
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-5 border border-white/40 shadow-lg">
            <h3 className="font-semibold text-gray-800 mb-3">Enter Browsing History</h3>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addItem()}
                placeholder="Type a product name and press Enter"
                className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-transparent transition-all bg-white/80"
              />
              <button
                onClick={addItem}
                className="px-5 py-2.5 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-xl text-sm font-medium hover:shadow-lg hover:shadow-violet-200 transition-all duration-200"
              >
                Add
              </button>
            </div>

            {history.length > 0 && (
              <div className="flex flex-col gap-2 mb-3">
                {history.map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-sm bg-white/70 backdrop-blur-sm text-gray-700 px-3 py-2 rounded-xl border border-gray-100">
                    <span>
                      <span className="font-mono mr-2 text-violet-600 font-semibold">{i + 1}.</span> {item}
                    </span>
                    <button
                      onClick={() => removeHistoryItem(i)}
                      className="text-gray-400 hover:text-red-500 ml-2 text-base transition-colors"
                      aria-label="Remove"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={handleCompare}
              disabled={history.length === 0 || loading}
              className="w-full py-2.5 bg-gradient-to-r from-gray-800 to-gray-900 text-white rounded-xl text-sm font-medium hover:from-violet-700 hover:to-purple-700 disabled:opacity-50 transition-all duration-200 shadow-md"
            >
              {loading ? 'Comparing...' : 'Compare China vs USA →'}
            </button>
          </div>

          {/* Results */}
          {(chinaRecs.length > 0 || usaRecs.length > 0) && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* China */}
                <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-5 border border-white/40 shadow-lg hover:shadow-xl transition-all duration-200">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-2xl">🇨🇳</span>
                    <h3 className="font-semibold text-gray-800">China Recommendations</h3>
                  </div>
                  <div className="space-y-3">
                    {chinaRecs.map((rec, i) => (
                      <div key={i}>
                        <p className="text-sm text-gray-700 mb-1">
                          <span className="font-mono mr-2 text-violet-600 font-semibold">{i + 1}.</span>
                          {rec.item.length > 35 ? rec.item.slice(0, 35) + '...' : rec.item}
                        </p>
                        <ScoreBar score={rec.score} />
                      </div>
                    ))}
                  </div>
                </div>

                {/* USA */}
                <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-5 border border-white/40 shadow-lg hover:shadow-xl transition-all duration-200">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-2xl">🇺🇸</span>
                    <h3 className="font-semibold text-gray-800">USA Recommendations</h3>
                  </div>
                  <div className="space-y-3">
                    {usaRecs.map((rec, i) => (
                      <div key={i} className="group">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm text-gray-700 mb-1 flex-1">
                            <span className="font-mono mr-2 text-violet-600 font-semibold">{i + 1}.</span>
                            {rec.item.length > 35 ? rec.item.slice(0, 35) + '...' : rec.item}
                          </p>
                          <button
                            onClick={() => removeUsaRec(i)}
                            className="text-gray-400 hover:text-red-500 text-base shrink-0 transition-colors"
                            aria-label="Remove this recommendation"
                          >
                            ✕
                          </button>
                        </div>
                        <ScoreBar score={rec.score} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bar chart comparison */}
              <ScoreComparisonChart chinaRecs={chinaRecs} usaRecs={usaRecs} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}