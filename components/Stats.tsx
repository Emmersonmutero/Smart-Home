'use client'
import { motion } from 'framer-motion'

const stats = [
  { id: 1, name: 'Happy Customers', value: '10,000+' },
  { id: 2, name: 'Smart Devices Sold', value: '250,000+' },
  { id: 3, name: 'Average Energy Savings', value: '32%' },
  { id: 4, name: 'Countries Served', value: '25+' },
]

export default function Stats() {
  return (
    <section className="bg-primary-600 py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl lg:max-w-none">
          <div className="text-center">
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-3xl font-bold tracking-tight text-white sm:text-4xl"
            >
              Trusted by thousands worldwide
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              viewport={{ once: true }}
              className="mt-4 text-lg leading-8 text-primary-200"
            >
              Join the smart home revolution and see why customers love our products
            </motion.p>
          </div>
          <dl className="mt-16 grid grid-cols-1 gap-0.5 overflow-hidden rounded-2xl text-center sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.id}
                initial={{ opacity: 0, scale: 0.5 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="flex flex-col bg-primary-700/40 p-8"
              >
                <dt className="text-sm font-semibold leading-6 text-primary-200">{stat.name}</dt>
                <dd className="order-first text-3xl font-semibold tracking-tight text-white">{stat.value}</dd>
              </motion.div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
