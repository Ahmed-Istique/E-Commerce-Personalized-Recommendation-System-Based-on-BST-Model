import { useEffect, useState } from 'react'
import useStore from '../../store/useStore'
import { getExplain } from '../../api/crctApi'

export default function WhyModal() {
  const { whyModalOpen, setWhyModalOpen, history, region } = useStore()
  const [weights, setWeights] = useState<number[]>([])
  const [items, setItems] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!whyModalOpen || history.length === 0) return

    const fetchExplain = async () => {
      setLoading(true)
      try {
        const data = await getExplain(history, region)
        setItems(data.item_names)
        setWeights(data.scores)
      } catch (err) {
        console.error('Explain error:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchExplain()
  }, [whyModalOpen])

  if (!whyModalOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">
            Why these recommendations?
          </h2>
          <button
            onClick={() => setWhyModalOpen(false)}
            className="text-gray-400 hover:text-gray-600 text-xl"
          >
            ✕
          </button>
        </div>

        <p className="text-sm text-gray-500 mb-4">
          Attention weights show which items in your history influenced recommendations most.
        </p>

        {loading ? (
          <div className="text-center py-8 text-gray-400">Loading...</div>
        ) : (
          <div className="space-y-3">
            {items.map((item, i) => (
              <div key={i}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-700 truncate mr-2">
                    {i + 1}. {item.length > 30 ? item.slice(0, 30) + '...' : item}
                  </span>
                  <span className="text-gray-500 shrink-0">
                    {Math.round(weights[i] * 100)}%
                  </span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div
                    className="h-2 rounded-full bg-purple-500 transition-all duration-700"
                    style={{ width: `${Math.round(weights[i] * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        <div className={`mt-4 text-xs px-3 py-2 rounded-lg ${
          region === 'china'
            ? 'bg-red-50 text-red-600'
            : 'bg-blue-50 text-blue-600'
        }`}>
          {region === 'china' ? '🇨🇳 China' : '🇺🇸 USA'} market context applied via Regional Bias Gate
        </div>
      </div>
    </div>
  )
}