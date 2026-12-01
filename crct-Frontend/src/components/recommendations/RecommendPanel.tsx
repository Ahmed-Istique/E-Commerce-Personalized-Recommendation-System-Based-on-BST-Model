import useStore from '../../store/useStore'
import ScoreBar from './ScoreBar'

export default function RecommendPanel() {
  const {
    recommendations,
    loadingRecommend,
    history,
    region,
    setWhyModalOpen
  } = useStore()

  if (loadingRecommend) {
    return (
      <div className="card space-y-3">
        <h3 className="font-medium text-gray-800">Recommended For You</h3>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="animate-pulse h-10 bg-gray-100 rounded-lg" />
        ))}
      </div>
    )
  }

  if (recommendations.length === 0) {
    return (
      <div className="card text-center py-8">
        <p className="text-gray-400 text-sm">
          Click a product to get recommendations
        </p>
      </div>
    )
  }

  return (
    <div className="card space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-gray-800">Recommended For You</h3>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
          region === 'china'
            ? 'bg-red-100 text-red-600'
            : 'bg-blue-100 text-blue-600'
        }`}>
          {region === 'china' ? '🇨🇳 China' : '🇺🇸 USA'}
        </span>
      </div>

      <div className="space-y-3">
        {recommendations.map((rec, i) => (
          <div key={i} className="space-y-1">
            <div className="flex items-start gap-2">
              <span className="text-xs text-gray-400 w-4 shrink-0 mt-0.5">
                {i + 1}
              </span>
              <p className="text-sm text-gray-800 flex-1 line-clamp-1">
                {rec.item}
              </p>
            </div>
            <div className="pl-6">
              <ScoreBar score={rec.score} />
            </div>
          </div>
        ))}
      </div>

      {history.length > 0 && (
        <button
          onClick={() => setWhyModalOpen(true)}
          className="w-full mt-2 text-sm text-purple-600 hover:text-purple-800 font-medium border border-purple-200 hover:border-purple-400 rounded-lg py-2 transition-colors"
        >
          Why these? →
        </button>
      )}
    </div>
  )
}