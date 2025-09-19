import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface CartItem {
  id: number
  name: string
  price: number
  quantity: number
  image: string
}

export interface User {
  id: string
  name: string
  email: string
  avatar?: string
}

export interface Device {
  id: string
  name: string
  type: 'light' | 'thermostat' | 'security' | 'camera' | 'speaker'
  status: 'online' | 'offline'
  isOn: boolean
  room: string
  value?: number // for temperature, brightness, etc.
  unit?: string
}

interface StoreState {
  // User state
  user: User | null
  setUser: (user: User | null) => void

  // Cart state
  cartItems: CartItem[]
  addToCart: (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => void
  removeFromCart: (id: number) => void
  updateCartItemQuantity: (id: number, quantity: number) => void
  clearCart: () => void

  // Devices state
  devices: Device[]
  setDevices: (devices: Device[]) => void
  toggleDevice: (deviceId: string) => void
  updateDeviceValue: (deviceId: string, value: number) => void
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      // User state
      user: null,
      setUser: (user) => set({ user }),

      // Cart state
      cartItems: [],
      addToCart: (item) =>
        set((state) => {
          const existingItem = state.cartItems.find((cartItem) => cartItem.id === item.id)
          if (existingItem) {
            return {
              cartItems: state.cartItems.map((cartItem) =>
                cartItem.id === item.id
                  ? { ...cartItem, quantity: cartItem.quantity + (item.quantity || 1) }
                  : cartItem
              ),
            }
          }
          return {
            cartItems: [...state.cartItems, { ...item, quantity: item.quantity || 1 }],
          }
        }),
      removeFromCart: (id) =>
        set((state) => ({
          cartItems: state.cartItems.filter((item) => item.id !== id),
        })),
      updateCartItemQuantity: (id, quantity) =>
        set((state) => ({
          cartItems: quantity <= 0
            ? state.cartItems.filter((item) => item.id !== id)
            : state.cartItems.map((item) =>
                item.id === id ? { ...item, quantity } : item
              ),
        })),
      clearCart: () => set({ cartItems: [] }),

      // Devices state
      devices: [
        {
          id: '1',
          name: 'Living Room Lights',
          type: 'light',
          status: 'online',
          isOn: true,
          room: 'Living Room',
          value: 80,
          unit: '%'
        },
        {
          id: '2',
          name: 'Main Thermostat',
          type: 'thermostat',
          status: 'online',
          isOn: true,
          room: 'Living Room',
          value: 72,
          unit: '°F'
        },
        {
          id: '3',
          name: 'Front Door Camera',
          type: 'camera',
          status: 'online',
          isOn: true,
          room: 'Entrance',
        },
        {
          id: '4',
          name: 'Security System',
          type: 'security',
          status: 'online',
          isOn: false,
          room: 'House',
        },
        {
          id: '5',
          name: 'Kitchen Lights',
          type: 'light',
          status: 'online',
          isOn: false,
          room: 'Kitchen',
          value: 60,
          unit: '%'
        },
        {
          id: '6',
          name: 'Bedroom Speaker',
          type: 'speaker',
          status: 'offline',
          isOn: false,
          room: 'Bedroom',
          value: 45,
          unit: '%'
        },
      ],
      setDevices: (devices) => set({ devices }),
      toggleDevice: (deviceId) =>
        set((state) => ({
          devices: state.devices.map((device) =>
            device.id === deviceId ? { ...device, isOn: !device.isOn } : device
          ),
        })),
      updateDeviceValue: (deviceId, value) =>
        set((state) => ({
          devices: state.devices.map((device) =>
            device.id === deviceId ? { ...device, value } : device
          ),
        })),
    }),
    {
      name: 'smart-home-storage',
      partialize: (state) => ({
        user: state.user,
        cartItems: state.cartItems,
        devices: state.devices,
      }),
    }
  )
)
