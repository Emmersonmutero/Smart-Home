'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  HomeIcon,
  LightBulbIcon,
  ShieldCheckIcon,
  VideoCameraIcon,
  SpeakerWaveIcon,
  FireIcon,
  PowerIcon,
  ChevronRightIcon,
} from '@heroicons/react/24/outline'
import { useStore } from '@/store/useStore'

const roomIcons = {
  'Living Room': HomeIcon,
  'Kitchen': HomeIcon,
  'Bedroom': HomeIcon,
  'Entrance': HomeIcon,
  'House': HomeIcon,
}

const deviceIcons = {
  light: LightBulbIcon,
  thermostat: FireIcon,
  security: ShieldCheckIcon,
  camera: VideoCameraIcon,
  speaker: SpeakerWaveIcon,
}

const deviceColors = {
  light: 'text-yellow-500 bg-yellow-100',
  thermostat: 'text-red-500 bg-red-100',
  security: 'text-green-500 bg-green-100',
  camera: 'text-blue-500 bg-blue-100',
  speaker: 'text-purple-500 bg-purple-100',
}

export default function DashboardPage() {
  const { devices, toggleDevice, updateDeviceValue } = useStore()
  const [selectedRoom, setSelectedRoom] = useState('All Rooms')

  const rooms = ['All Rooms', ...Array.from(new Set(devices.map(device => device.room)))]
  const filteredDevices = selectedRoom === 'All Rooms' 
    ? devices 
    : devices.filter(device => device.room === selectedRoom)

  const onlineDevices = devices.filter(device => device.status === 'online').length
  const activeDevices = devices.filter(device => device.isOn).length

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Smart Home Dashboard</h1>
          <p className="text-lg text-gray-600">Monitor and control all your connected devices</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="card bg-gradient-to-r from-blue-500 to-blue-600 text-white"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100">Total Devices</p>
                <p className="text-3xl font-bold">{devices.length}</p>
              </div>
              <HomeIcon className="h-10 w-10 text-blue-200" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="card bg-gradient-to-r from-green-500 to-green-600 text-white"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100">Online Devices</p>
                <p className="text-3xl font-bold">{onlineDevices}</p>
              </div>
              <PowerIcon className="h-10 w-10 text-green-200" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="card bg-gradient-to-r from-orange-500 to-orange-600 text-white"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100">Active Devices</p>
                <p className="text-3xl font-bold">{activeDevices}</p>
              </div>
              <LightBulbIcon className="h-10 w-10 text-orange-200" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="card bg-gradient-to-r from-purple-500 to-purple-600 text-white"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100">Energy Saved</p>
                <p className="text-3xl font-bold">32%</p>
              </div>
              <FireIcon className="h-10 w-10 text-purple-200" />
            </div>
          </motion.div>
        </div>

        {/* Room Filter */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-3">
            {rooms.map((room) => (
              <button
                key={room}
                onClick={() => setSelectedRoom(room)}
                className={`px-6 py-3 rounded-full font-medium transition-colors ${
                  selectedRoom === room
                    ? 'bg-primary-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
                }`}
              >
                {room}
              </button>
            ))}
          </div>
        </div>

        {/* Devices Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDevices.map((device, index) => {
            const DeviceIcon = deviceIcons[device.type]
            const colorClasses = deviceColors[device.type]

            return (
              <motion.div
                key={device.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="device-card"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-lg ${colorClasses}`}>
                      <DeviceIcon className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{device.name}</h3>
                      <p className="text-sm text-gray-600">{device.room}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${
                      device.status === 'online' ? 'bg-green-400' : 'bg-gray-400'
                    }`} />
                    <span className="text-sm text-gray-600 capitalize">{device.status}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => toggleDevice(device.id)}
                      disabled={device.status === 'offline'}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
                        device.isOn && device.status === 'online'
                          ? 'bg-primary-600'
                          : 'bg-gray-200'
                      } ${device.status === 'offline' ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          device.isOn && device.status === 'online' ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                    <span className="text-sm font-medium text-gray-900">
                      {device.isOn ? 'On' : 'Off'}
                    </span>
                  </div>

                  {device.value !== undefined && (
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-semibold text-gray-900">
                        {device.value}{device.unit}
                      </span>
                      {device.type === 'light' && device.isOn && (
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={device.value}
                          onChange={(e) => updateDeviceValue(device.id, parseInt(e.target.value))}
                          className="w-20 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                        />
                      )}
                      {device.type === 'thermostat' && (
                        <div className="flex gap-1">
                          <button
                            onClick={() => updateDeviceValue(device.id, Math.max(50, device.value! - 1))}
                            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 font-bold"
                          >
                            -
                          </button>
                          <button
                            onClick={() => updateDeviceValue(device.id, Math.min(90, device.value! + 1))}
                            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 font-bold"
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {device.type === 'camera' && device.isOn && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-blue-900">Live Feed</span>
                      <button className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
                        View <ChevronRightIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                {device.type === 'security' && device.isOn && (
                  <div className="mt-4 p-3 bg-red-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-red-900">Armed</span>
                      <span className="text-sm text-red-600">All sensors active</span>
                    </div>
                  </div>
                )}
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
