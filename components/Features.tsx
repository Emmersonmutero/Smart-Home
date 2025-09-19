'use client'
import { motion } from 'framer-motion'
import {
  HomeModernIcon,
  ShieldCheckIcon,
  BoltIcon,
  DevicePhoneMobileIcon,
  CloudIcon,
  CpuChipIcon,
} from '@heroicons/react/24/outline'

const features = [
  {
    name: 'Smart Automation',
    description: 'Automate your entire home with intelligent scenes and schedules that adapt to your lifestyle.',
    icon: HomeModernIcon,
    color: 'text-primary-600',
    bgColor: 'bg-primary-100',
  },
  {
    name: 'Advanced Security',
    description: 'Protect your home with smart cameras, sensors, and real-time alerts sent directly to your phone.',
    icon: ShieldCheckIcon,
    color: 'text-smart-green',
    bgColor: 'bg-green-100',
  },
  {
    name: 'Energy Efficiency',
    description: 'Save up to 30% on energy bills with intelligent climate control and smart power management.',
    icon: BoltIcon,
    color: 'text-smart-orange',
    bgColor: 'bg-orange-100',
  },
  {
    name: 'Mobile Control',
    description: 'Control every aspect of your home from anywhere in the world with our intuitive mobile app.',
    icon: DevicePhoneMobileIcon,
    color: 'text-smart-purple',
    bgColor: 'bg-purple-100',
  },
  {
    name: 'Cloud Integration',
    description: 'Seamlessly sync your data across all devices with secure cloud storage and backup.',
    icon: CloudIcon,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
  },
  {
    name: 'AI-Powered',
    description: 'Learn your preferences and automatically adjust settings for optimal comfort and efficiency.',
    icon: CpuChipIcon,
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-100',
  },
]

export default function Features() {
  return (
    <section className="py-24 bg-white">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Everything you need for a smarter home
          </h2>
          <p className="mt-6 text-lg leading-8 text-gray-600">
            Our comprehensive smart home ecosystem provides all the tools and features you need to 
            create an intelligent, secure, and energy-efficient living space.
          </p>
        </motion.div>

        <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
          <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3">
            {features.map((feature, index) => (
              <motion.div
                key={feature.name}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="flex flex-col"
              >
                <dt className="flex items-center gap-x-3 text-base font-semibold leading-7 text-gray-900">
                  <div className={`rounded-lg p-2 ${feature.bgColor}`}>
                    <feature.icon className={`h-6 w-6 ${feature.color}`} aria-hidden="true" />
                  </div>
                  {feature.name}
                </dt>
                <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-gray-600">
                  <p className="flex-auto">{feature.description}</p>
                </dd>
              </motion.div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
