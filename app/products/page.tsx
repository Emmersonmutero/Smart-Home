'use client'
import { useState } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { StarIcon, ShoppingCartIcon, FunnelIcon } from '@heroicons/react/24/outline'
import { StarIcon as StarSolid } from '@heroicons/react/24/solid'
import { useStore } from '@/store/useStore'
import Link from 'next/link'

// Mock products data
const allProducts = [
  {
    id: 1,
    name: 'Smart Hub Pro',
    category: 'Central Control',
    price: 299.99,
    originalPrice: 349.99,
    rating: 4.9,
    reviews: 1247,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
    description: 'Complete smart home control center with AI-powered automation and voice control.',
    features: ['Voice Control', 'AI Automation', 'Cloud Sync', '24/7 Support'],
    inStock: true,
  },
  {
    id: 2,
    name: 'Smart Security System',
    category: 'Security',
    price: 449.99,
    originalPrice: 499.99,
    rating: 4.8,
    reviews: 892,
    image: 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
    description: '360° home security with smart cameras, motion sensors, and instant alerts.',
    features: ['HD Cameras', 'Motion Detection', 'Night Vision', 'Mobile Alerts'],
    inStock: true,
  },
  {
    id: 3,
    name: 'Smart Lighting Kit',
    category: 'Lighting',
    price: 159.99,
    originalPrice: 199.99,
    rating: 4.7,
    reviews: 2156,
    image: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
    description: 'Color-changing smart bulbs with scheduling and mood lighting presets.',
    features: ['16M Colors', 'Voice Control', 'Scheduling', 'Energy Saving'],
    inStock: true,
  },
  {
    id: 4,
    name: 'Smart Thermostat Pro',
    category: 'Climate Control',
    price: 249.99,
    originalPrice: null,
    rating: 4.6,
    reviews: 543,
    image: '../public/assets/smartHome.svg',
    description: 'Energy-efficient climate control with learning algorithms and remote access.',
    features: ['Learning AI', 'Energy Saving', 'Remote Control', 'Weather Integration'],
    inStock: true,
  },
  {
    id: 5,
    name: 'Smart Door Lock',
    category: 'Security',
    price: 199.99,
    originalPrice: 229.99,
    rating: 4.5,
    reviews: 324,
    image: 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
    description: 'Keyless entry with fingerprint recognition and mobile app control.',
    features: ['Fingerprint Access', 'Mobile Control', 'Guest Codes', 'Auto-lock'],
    inStock: false,
  },
  {
    id: 6,
    name: 'Smart Smoke Detector',
    category: 'Security',
    price: 89.99,
    originalPrice: null,
    rating: 4.8,
    reviews: 756,
    image: 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
    description: 'Advanced smoke and CO detection with smartphone notifications.',
    features: ['Dual Detection', 'Phone Alerts', 'Self-Testing', 'Long Battery'],
    inStock: true,
  },
]

const categories = ['All', 'Central Control', 'Security', 'Lighting', 'Climate Control']
const sortOptions = ['Popular', 'Price: Low to High', 'Price: High to Low', 'Rating']

export default function ProductsPage() {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [sortBy, setSortBy] = useState('Popular')
  const [showFilters, setShowFilters] = useState(false)
  const { addToCart } = useStore()

  const filteredProducts = allProducts.filter(product => 
    selectedCategory === 'All' || product.category === selectedCategory
  )

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case 'Price: Low to High':
        return a.price - b.price
      case 'Price: High to Low':
        return b.price - a.price
      case 'Rating':
        return b.rating - a.rating
      default:
        return b.reviews - a.reviews // Popular = most reviews
    }
  })

  const handleAddToCart = (product: any) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
    })
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Smart Home Products</h1>
          <p className="text-lg text-gray-600">Discover our complete range of intelligent home solutions</p>
        </div>

        {/* Filters and Sort */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <FunnelIcon className="h-5 w-5" />
              Filters
            </button>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    selectedCategory === category
                      ? 'bg-primary-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            {sortOptions.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {sortedProducts.map((product, index) => (
            <Link key={product.id} href={`/products/${product.id}`}>
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="card group hover:scale-105 transition-transform duration-300"
              >
                <div className="aspect-w-16 aspect-h-9 mb-4 overflow-hidden rounded-lg">
                  <Image
                    src={product.image}
                    alt={product.name}
                    width={400}
                    height={300}
                    className="w-full h-48 object-cover group-hover:opacity-90 transition-opacity"
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-primary-600">{product.category}</span>
                    <div className="flex items-center gap-1">
                      <StarSolid className="h-4 w-4 text-yellow-400" />
                      <span className="text-sm text-gray-600">{product.rating}</span>
                      <span className="text-sm text-gray-400">({product.reviews})</span>
                    </div>
                  </div>

                  <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                    {product.name}
                  </h3>

                  <p className="text-sm text-gray-600 line-clamp-2">{product.description}</p>

                  <div className="flex flex-wrap gap-2">
                    {product.features.slice(0, 2).map((feature) => (
                      <span
                        key={feature}
                        className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold text-gray-900">${product.price}</span>
                      {product.originalPrice && (
                        <span className="text-lg text.gray-500 line-through">${product.originalPrice}</span>
                      )}
                    </div>
                    <button
                      onClick={() => handleAddToCart(product)}
                      disabled={!product.inStock}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                        product.inStock
                          ? 'bg-primary-600 text-white hover:bg-primary-700'
                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      <ShoppingCartIcon className="h-4 w-4" />
                      {product.inStock ? 'Add to Cart' : 'Out of Stock'}
                    </button>
                  </div>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}