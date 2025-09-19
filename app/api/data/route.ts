import { NextResponse } from 'next/server';

export async function GET() {
  const featuredProducts = [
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
      badge: 'Best Seller'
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
      badge: 'New'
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
      badge: 'Popular'
    },
  ];

  const features = [
    {
      name: 'Smart Automation',
      description: 'Automate your entire home with intelligent scenes and schedules that adapt to your lifestyle.',
      icon: 'HomeModernIcon', // Representing icon as string
      color: 'text-primary-600',
      bgColor: 'bg-primary-100',
    },
    {
      name: 'Advanced Security',
      description: 'Protect your home with smart cameras, sensors, and real-time alerts sent directly to your phone.',
      icon: 'ShieldCheckIcon',
      color: 'text-smart-green',
      bgColor: 'bg-green-100',
    },
    {
      name: 'Energy Efficiency',
      description: 'Save up to 30% on energy bills with intelligent climate control and smart power management.',
      icon: 'BoltIcon',
      color: 'text-smart-orange',
      bgColor: 'bg-orange-100',
    },
    {
      name: 'Mobile Control',
      description: 'Control every aspect of your home from anywhere in the world with our intuitive mobile app.',
      icon: 'DevicePhoneMobileIcon',
      color: 'text-smart-purple',
      bgColor: 'bg-purple-100',
    },
    {
      name: 'Cloud Integration',
      description: 'Seamlessly sync your data across all devices with secure cloud storage and backup.',
      icon: 'CloudIcon',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      name: 'AI-Powered',
      description: 'Learn your preferences and automatically adjust settings for optimal comfort and efficiency.',
      icon: 'CpuChipIcon',
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100',
    },
  ];

  const stats = [
    { id: 1, name: 'Happy Customers', value: '10,000+' },
    { id: 2, name: 'Smart Devices Sold', value: '250,000+' },
    { id: 3, name: 'Average Energy Savings', value: '32%' },
    { id: 4, name: 'Countries Served', value: '25+' },
  ];

  const testimonials = [
    {
      id: 1,
      content: "SmartHome Pro transformed our house into a truly intelligent living space. The energy savings alone have paid for the system twice over!",
      author: {
        name: "Sarah Johnson",
        role: "Homeowner",
        imageUrl: "/assets/smartHome.svg" // Corrected path for API
      },
      rating: 5
    },
    {
      id: 2,
      content: "The security features give us complete peace of mind. Being able to check on our home from anywhere in the world is incredible.",
      author: {
        name: "Michael Chen",
        role: "Business Owner",
        imageUrl: "https://images.unsplash.com/photo-1519244703995-f4e0f30006d5?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80"
      },
      rating: 5
    },
    {
      id: 3,
      content: "Installation was seamless and the customer support is outstanding. The app is intuitive and makes controlling everything so easy.",
      author: {
        name: "Emma Davis",
        role: "Interior Designer",
        imageUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80"
      },
      rating: 5
    }
  ];

  return NextResponse.json({
    featuredProducts,
    features,
    stats,
    testimonials,
  });
}
