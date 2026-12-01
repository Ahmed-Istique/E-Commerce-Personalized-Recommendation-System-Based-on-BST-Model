import { useEffect, useState } from 'react'
import ProductCard from './ProductCard'
import { getItems } from '../../api/crctApi'

export default function ProductGrid() {
  const [products, setProducts] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fetch real product names for USA (readable names)
    getItems('usa', 50)
      .then(setProducts)
      .catch((err) => {
        console.error('Failed to load products:', err)
        setProducts([])
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="card animate-pulse h-24 bg-gray-100" />
        ))}
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <div className="text-center text-gray-400 py-8">
        No products loaded. Make sure backend /items endpoint is running.
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
      {products.map((name, i) => (
        <ProductCard key={i} name={name} />
      ))}
    </div>
  )
}