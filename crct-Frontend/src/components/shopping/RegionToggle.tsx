import { useEffect } from 'react'
import useStore from '../../store/useStore'
import { getRecommendations } from '../../api/crctApi'
import type { Region } from '../../types'

// List of all supported regions with flags and display names
const REGIONS: { value: Region; label: string; flag: string }[] = [
  { value: 'china', label: 'China', flag: '🇨🇳' },
  { value: 'usa', label: 'USA', flag: '🇺🇸' },
  { value: 'japan', label: 'Japan', flag: '🇯🇵' },
  { value: 'india', label: 'India', flag: '🇮🇳' },
  { value: 'germany', label: 'Germany', flag: '🇩🇪' },
  { value: 'brazil', label: 'Brazil', flag: '🇧🇷' },
  { value: 'uk', label: 'UK', flag: '🇬🇧' },
]

export default function RegionToggle() {
  const {
    region, setRegion,
    history, setRecommendations, setLoadingRecommend
  } = useStore()

  // When region changes, re-fetch recommendations for the same history
  useEffect(() => {
    if (history.length === 0) return

    const fetchForNewRegion = async () => {
      setLoadingRecommend(true)
      try {
        const data = await getRecommendations(history, region, 10)
        setRecommendations(data.recommendations)
      } catch (err) {
        console.error(err)
      } finally {
        setLoadingRecommend(false)
      }
    }

    fetchForNewRegion()
  }, [region, history, setRecommendations, setLoadingRecommend])

  const handleRegionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRegion = e.target.value as Region
    if (newRegion === region) return
    setRegion(newRegion)
  }

  // Get current region's display info
  const currentRegion = REGIONS.find(r => r.value === region) || REGIONS[0]

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm font-medium text-white">Market:</span>
      <div className="relative">
        <select
          value={region}
          onChange={handleRegionChange}
          className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-8 text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-violet-500 cursor-pointer"
        >
          {REGIONS.map(r => (
            <option key={r.value} value={r.value}>
              {r.flag} {r.label}
            </option>
          ))}
        </select>
        {/* Custom dropdown arrow */}
        <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
          <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </div>
  )
}