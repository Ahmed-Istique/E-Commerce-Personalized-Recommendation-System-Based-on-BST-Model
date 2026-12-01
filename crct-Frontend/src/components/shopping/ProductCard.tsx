import useStore from '../../store/useStore'
import { getRecommendations } from '../../api/crctApi'

interface Props {
  name: string
}

export default function ProductCard({ name }: Props) {
  const {
    history, region,
    addToHistory,
    setRecommendations,
    setLoadingRecommend
  } = useStore()

  const handleClick = async () => {
    addToHistory(name)
    const newHistory = history.includes(name) ? history : [...history, name]
    setLoadingRecommend(true)
    try {
      const data = await getRecommendations(newHistory, region, 10)
      setRecommendations(data.recommendations)
    } catch (err) {
      console.error('Recommendation error:', err)
    } finally {
      setLoadingRecommend(false)
    }
  }

  const isInHistory = history.includes(name)

  return (
    <div
      onClick={handleClick}
      className={`
        group relative cursor-pointer rounded-2xl 
        bg-white/80 backdrop-blur-sm 
        border border-white/20 
        shadow-lg 
        transition-all duration-300 
        hover:shadow-2xl 
        hover:-translate-y-1 
        hover:scale-[1.02]
        hover:bg-white/90
        hover:border-indigo-300/50
        ${isInHistory ? 'ring-2 ring-green-400 ring-offset-2 ring-offset-white' : ''}
      `}
      style={{
        transformStyle: 'preserve-3d',
        transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg)',
      }}
      onMouseMove={(e) => {
        // Optional: dynamic 3D tilt based on mouse position
        const rect = e.currentTarget.getBoundingClientRect()
        const x = e.clientX - rect.left
        const y = e.clientY - rect.top
        const centerX = rect.width / 2
        const centerY = rect.height / 2
        const rotateX = (y - centerY) / 20
        const rotateY = (centerX - x) / 20
        e.currentTarget.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)'
      }}
    >
      <div className="p-4 flex flex-col items-center text-center">
        {/* Icon with animated pulse on hover */}
        <div className="text-4xl mb-3 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
          🛒
        </div>

        {/* Product name with gradient text on hover */}
        <p className="text-sm font-semibold text-gray-800 line-clamp-2 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-indigo-600 group-hover:to-purple-600 group-hover:bg-clip-text transition-all duration-300">
          {name}
        </p>

        {/* Browsed badge with checkmark and subtle animation */}
        {isInHistory && (
          <div className="mt-3 flex items-center gap-1 text-xs font-medium text-green-700 bg-green-50/80 backdrop-blur-sm rounded-full px-2 py-0.5 border border-green-200 animate-in fade-in slide-in-from-bottom-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>Browsed</span>
          </div>
        )}
      </div>

      {/* Decorative gradient overlay on hover */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
    </div>
  )
}