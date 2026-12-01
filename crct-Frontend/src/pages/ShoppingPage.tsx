import { useEffect } from 'react'
import useStore from '../store/useStore'
import { getRecommendations } from '../api/crctApi'
import RegionToggle from '../components/shopping/RegionToggle'
import ProductGrid from '../components/shopping/ProductGrid'
import BrowsingHistory from '../components/shopping/BrowsingHistory'
import RecommendPanel from '../components/recommendations/RecommendPanel'

export default function ShoppingPage() {
  const { history, region, setRecommendations, setLoadingRecommend } = useStore()

  useEffect(() => {
    if (history.length === 0) {
      setRecommendations([])
      return
    }

    const fetchRecs = async () => {
      setLoadingRecommend(true)
      try {
        const response = await getRecommendations(history, region, 10)
        setRecommendations(response.recommendations)
      } catch (err) {
        console.error('Recommendation error:', err)
        setRecommendations([])
      } finally {
        setLoadingRecommend(false)
      }
    }

    fetchRecs()
  }, [history, region, setRecommendations, setLoadingRecommend])

  return (
    // Replace the outer div in ShoppingPage with:
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-indigo-950">
      {/* Decorative blobs with violet/purple */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-violet-600/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl" />
        <div className="absolute top-1/3 left-1/2 w-96 h-96 bg-fuchsia-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 page-container px-4 md:px-6 py-6 md:py-8">
        <div className="max-w-7xl mx-auto flex flex-col gap-8">
          {/* Header with dark glassmorphism */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gray-800/60 backdrop-blur-sm rounded-2xl p-5 border border-gray-700 shadow-xl">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Live Demo
              </h1>
              <p className="text-base text-gray-300 mt-2">
                Browse products and see <span className="font-semibold text-violet-400">CRCT recommendations</span> update in real time.
              </p>
            </div>
            <div className="flex-shrink-0">
              <RegionToggle /> {/* You'll need to style RegionToggle for dark mode */}
            </div>
          </div>

          {/* Two‑column section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="rounded-2xl bg-gray-800/40 backdrop-blur-sm border border-gray-700">
              <BrowsingHistory />
            </div>
            <div className="rounded-2xl bg-gray-800/40 backdrop-blur-sm border border-gray-700">
              <RecommendPanel />
            </div>
          </div>

          {/* Product Grid */}
          <div className="rounded-2xl bg-gray-800/40 backdrop-blur-sm p-1 border border-gray-700">
            <ProductGrid />
          </div>
        </div>
      </div>
    </div>
  )
}