import useStore from '../../store/useStore'
import { getRecommendations } from '../../api/crctApi'

export default function BrowsingHistory() {
  const {
    history, clearHistory, removeFromHistory,
    region, setRecommendations, setLoadingRecommend
  } = useStore()

  const handleRemove = async (item: string) => {
    const newHistory = history.filter(h => h !== item)
    removeFromHistory(item)

    if (newHistory.length === 0) {
      setRecommendations([])
      return
    }

    setLoadingRecommend(true)
    try {
      const data = await getRecommendations(newHistory, region, 10)
      setRecommendations(data.recommendations)
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingRecommend(false)
    }
  }

  if (history.length === 0) {
    return (
      <div className="card text-center text-gray-400 text-sm py-6">
        Click products to start browsing
      </div>
    )
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-medium text-gray-800">
          Your History
          <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${
            region === 'china'
              ? 'bg-red-100 text-red-600'
              : 'bg-blue-100 text-blue-600'
          }`}>
            {region === 'china' ? '🇨🇳 China' : '🇺🇸 USA'}
          </span>
        </h3>
        <button
          onClick={clearHistory}
          className="text-xs text-gray-400 hover:text-red-500 transition-colors"
        >
          Clear All
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {history.map((item, i) => (
          <span
            key={i}
            className="flex items-center gap-1 text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full"
          >
            <span>{i + 1}. {item.length > 20 ? item.slice(0, 20) + '...' : item}</span>
            <button
              onClick={() => handleRemove(item)}
              className="ml-1 text-gray-400 hover:text-red-500 transition-colors font-bold"
              title="Remove from history"
            >
              ❌
            </button>
          </span>
        ))}
      </div>
    </div>
  )
}