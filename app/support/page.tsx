'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  ChatBubbleLeftRightIcon,
  PhoneIcon,
  EnvelopeIcon,
  DocumentTextIcon,
  QuestionMarkCircleIcon,
  ChevronDownIcon,
} from '@heroicons/react/24/outline'

const faqs = [
  {
    id: 1,
    question: 'How do I set up my smart home system?',
    answer: 'Setting up your smart home system is easy! Start by unboxing your Smart Hub Pro and connecting it to your Wi-Fi network using our mobile app. The app will guide you through adding your devices one by one. Most devices connect automatically using our Smart Discover feature.',
  },
  {
    id: 2,
    question: 'What devices are compatible with SmartHome Pro?',
    answer: 'SmartHome Pro is compatible with over 1000+ devices from major brands including Philips Hue, Nest, Ring, Ecobee, and many more. Our system supports WiFi, Zigbee, Z-Wave, and Matter protocols to ensure maximum compatibility.',
  },
  {
    id: 3,
    question: 'How secure is my smart home data?',
    answer: 'Security is our top priority. All data is encrypted end-to-end using AES-256 encryption. Your personal information never leaves your local network unless you explicitly choose cloud backup. We also provide regular security updates and 24/7 monitoring.',
  },
  {
    id: 4,
    question: 'Can I control my devices when away from home?',
    answer: 'Yes! With our cloud connectivity feature, you can control all your smart devices from anywhere in the world using our mobile app. You can monitor security cameras, adjust temperature, control lights, and receive notifications in real-time.',
  },
  {
    id: 5,
    question: 'What happens if my internet goes down?',
    answer: 'Your smart home system will continue to work locally even without internet. Automated schedules, local sensor triggers, and device-to-device communication will continue functioning. Only remote access and cloud features require internet connectivity.',
  },
]

const supportChannels = [
  {
    name: 'Live Chat',
    description: 'Get instant help from our support team',
    icon: ChatBubbleLeftRightIcon,
    action: 'Start Chat',
    available: 'Available 24/7',
    color: 'text-blue-600 bg-blue-100',
  },
  {
    name: 'Phone Support',
    description: 'Speak directly with our experts',
    icon: PhoneIcon,
    action: 'Call Now',
    available: '9 AM - 9 PM EST',
    color: 'text-green-600 bg-green-100',
  },
  {
    name: 'Email Support',
    description: 'Send us a detailed message',
    icon: EnvelopeIcon,
    action: 'Send Email',
    available: '24-48 hour response',
    color: 'text-purple-600 bg-purple-100',
  },
  {
    name: 'Documentation',
    description: 'Browse our comprehensive guides',
    icon: DocumentTextIcon,
    action: 'View Docs',
    available: 'Always available',
    color: 'text-orange-600 bg-orange-100',
  },
]

export default function SupportPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [chatOpen, setChatOpen] = useState(false)

  const toggleFaq = (id: number) => {
    setOpenFaq(openFaq === id ? null : id)
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <QuestionMarkCircleIcon className="mx-auto h-16 w-16 text-primary-600 mb-4" />
            <h1 className="text-4xl font-bold text-gray-900 mb-4">How can we help you?</h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Find answers to common questions or get in touch with our expert support team
            </p>
          </motion.div>
        </div>

        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-2xl mx-auto mb-12"
        >
          <div className="relative">
            <input
              type="text"
              placeholder="Search for help topics..."
              className="w-full px-6 py-4 text-lg border border-gray-300 rounded-full focus:ring-2 focus:ring-primary-500 focus:border-primary-500 shadow-sm"
            />
            <button className="absolute right-2 top-2 px-6 py-2 bg-primary-600 text-white rounded-full hover:bg-primary-700 transition-colors">
              Search
            </button>
          </div>
        </motion.div>

        {/* Support Channels */}
        <div className="mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-2xl font-bold text-gray-900 text-center mb-8"
          >
            Get Support
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {supportChannels.map((channel, index) => (
              <motion.div
                key={channel.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 + index * 0.1 }}
                className="card text-center hover:scale-105 transition-transform duration-300"
              >
                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-lg ${channel.color} mb-4`}>
                  <channel.icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{channel.name}</h3>
                <p className="text-gray-600 text-sm mb-4">{channel.description}</p>
                <p className="text-xs text-gray-500 mb-4">{channel.available}</p>
                <button
                  onClick={() => {
                    if (channel.name === 'Live Chat') {
                      setChatOpen(true)
                    }
                  }}
                  className="btn-primary text-sm"
                >
                  {channel.action}
                </button>
              </motion.div>
            ))}
          </div>
        </div>

        {/* FAQ Section */}
        <div className="max-w-4xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="text-2xl font-bold text-gray-900 text-center mb-8"
          >
            Frequently Asked Questions
          </motion.h2>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <motion.div
                key={faq.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 + index * 0.1 }}
                className="bg-white rounded-lg shadow-sm border border-gray-200"
              >
                <button
                  onClick={() => toggleFaq(faq.id)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <h3 className="text-lg font-medium text-gray-900">{faq.question}</h3>
                  <ChevronDownIcon
                    className={`h-5 w-5 text-gray-500 transform transition-transform duration-200 ${
                      openFaq === faq.id ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === faq.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="px-6 pb-4"
                  >
                    <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Contact Form */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="max-w-2xl mx-auto mt-16"
        >
          <div className="bg-white rounded-lg shadow-sm p-8">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Still need help? Contact us</h3>
            <form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="your@email.com"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                <input
                  type="text"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="How can we help?"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                <textarea
                  rows={6}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Please describe your issue in detail..."
                />
              </div>
              <button type="submit" className="w-full btn-primary">
                Send Message
              </button>
            </form>
          </div>
        </motion.div>
      </div>

      {/* Chat Widget */}
      {chatOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="fixed bottom-6 right-6 w-80 h-96 bg-white rounded-lg shadow-xl border border-gray-200 z-50"
        >
          <div className="bg-primary-600 text-white p-4 rounded-t-lg flex items-center justify-between">
            <h4 className="font-semibold">Live Support</h4>
            <button
              onClick={() => setChatOpen(false)}
              className="text-white hover:text-gray-200"
            >
              ×
            </button>
          </div>
          <div className="p-4 h-64 overflow-y-auto bg-gray-50">
            <div className="text-center text-gray-600 text-sm">
              <p className="mb-2">👋 Hi! I&apos;m here to help.</p>
              <p>How can I assist you today?</p>
            </div>
          </div>
          <div className="p-4 border-t">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Type your message..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
              />
              <button className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm">
                Send
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
