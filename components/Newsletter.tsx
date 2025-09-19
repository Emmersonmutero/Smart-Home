'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'

export default function Newsletter() {
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Simulate API call
    setTimeout(() => {
      setIsLoading(false)
      setEmail('')
      toast.success('Successfully subscribed to newsletter!')
    }, 1000)
  }

  return (
    <section className="bg-primary-50 py-16">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Stay up to date
          </h2>
          <p className="mt-4 text-lg leading-8 text-gray-600">
            Get the latest smart home tips, product updates, and exclusive offers delivered to your inbox.
          </p>
          <form onSubmit={handleSubmit} className="mt-6 sm:flex sm:max-w-md sm:mx-auto">
            <label htmlFor="email-address" className="sr-only">
              Email address
            </label>
            <input
              type="email"
              name="email-address"
              id="email-address"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-w-0 appearance-none rounded-md border border-gray-300 bg-white py-3 px-4 text-base text-gray-900 placeholder-gray-500 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 sm:rounded-r-none"
              placeholder="Enter your email"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="mt-3 w-full flex-shrink-0 rounded-md bg-primary-600 py-3 px-6 text-base font-semibold text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed sm:mt-0 sm:ml-3 sm:w-auto sm:rounded-l-none"
            >
              {isLoading ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>
          <p className="mt-3 text-sm text-gray-500">
            We care about your privacy. Unsubscribe at any time.
          </p>
        </motion.div>
      </div>
    </section>
  )
}
