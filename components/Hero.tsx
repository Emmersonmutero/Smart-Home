'use client'
import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { 
  PlayCircleIcon, 
  HomeIcon, 
  ShieldCheckIcon, 
  LightBulbIcon,
  StarIcon,
  ArrowDownIcon,
  SparklesIcon
} from '@heroicons/react/24/outline'
import { useGSAP, useHoverAnimation } from '@/hooks/useGSAP'
import GSAPAnimations from '@/lib/gsap-utils'
import gsap from 'gsap'



export default function Hero() {
  const containerRef = useRef<HTMLElement>(null)
  const parallaxRef = useRef<HTMLDivElement>(null)
  const floatingElementsRef = useRef<HTMLDivElement>(null)
  const imageSpinnerRef = useRef<HTMLDivElement>(null)
  

  // GSAP animations for hero elements
  useGSAP(() => {
    GSAPAnimations.animateHeroElements()

    // Stagger animation for stats
    gsap.from('.stat-item', {
      duration: 1,
      y: 50,
      opacity: 0,
      stagger: 0.2,
      delay: 1.2,
      ease: 'back.out(1.7)'
    })

    // Typing animation for subtitle
    const subtitle = document.querySelector('.hero-subtitle-animated')
    if (subtitle) {
      const text = subtitle.textContent
      subtitle.textContent = ''
      
      gsap.to({}, {
        duration: 2,
        delay: 0.8,
        onUpdate: function() {
          const progress = this.progress()
          const currentLength = Math.floor(progress * text.length)
          subtitle.textContent = text.slice(0, currentLength)
        }
      })
    }

    // Continuous rotation for orbiting icons
    if (imageSpinnerRef.current) {
      const orbitingIcons = imageSpinnerRef.current.querySelectorAll('.orbiting-icon')
      orbitingIcons.forEach((icon, index) => {
        gsap.to(icon, {
          rotation: 360,
          duration: 20, // Fixed duration for consistency and potential optimization
          ease: 'none',
          repeat: -1,
          transformOrigin: 'center center',
          willChange: 'transform' // Hint to the browser for optimization
        })
      })
    }

    // Particle animation
    gsap.utils.toArray('.hero-particle').forEach((particle: any) => {
      gsap.to(particle, {
        x: () => Math.random() * 100 - 50, // Move horizontally
        y: () => Math.random() * 100 - 50, // Move vertically
        opacity: 0,
        scale: 0,
        duration: () => Math.random() * 3 + 2, // Random duration
        delay: () => Math.random() * 2, // Random delay
        ease: 'power1.inOut',
        repeat: -1,
        yoyo: true,
        stagger: {
          each: 0.1,
          from: 'random'
        }
      });
    });

  }, { scope: containerRef })

  // Enhanced hover animation for primary button
  const primaryButtonRef = useHoverAnimation<HTMLAnchorElement>(
    (element) => {
      const tl = gsap.timeline()
      tl.to(element, {
        scale: 1.08,
        boxShadow: '0 15px 35px rgba(59, 130, 246, 0.4)',
        duration: 0.3,
        ease: 'power2.out'
      })
      .to(element.querySelector('.button-bg'), {
        scaleX: 1.1,
        duration: 0.3,
        ease: 'power2.out'
      }, 0)
      .to(element.querySelector('.button-shine'), {
        x: '200%',
        duration: 0.6,
        ease: 'power2.out'
      }, 0)
      return tl
    },
    (element) => {
      const tl = gsap.timeline()
      tl.to(element, {
        scale: 1,
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        duration: 0.3,
        ease: 'power2.out'
      })
      .to(element.querySelector('.button-bg'), {
        scaleX: 1,
        duration: 0.3,
        ease: 'power2.out'
      }, 0)
      return tl
    }
  )

  // Enhanced hover animation for demo button
  const demoButtonRef = useHoverAnimation<HTMLAnchorElement>(
    (element) => {
      const tl = gsap.timeline()
      tl.to(element, {
        x: 15,
        duration: 0.3,
        ease: 'power2.out'
      })
      .to(element.querySelector('.play-icon'), {
        scale: 1.2,
        rotation: 5,
        duration: 0.3,
        ease: 'back.out(1.7)'
      }, 0)
      return tl
    },
    (element) => {
      const tl = gsap.timeline()
      tl.to(element, {
        x: 0,
        duration: 0.3,
        ease: 'power2.out'
      })
      .to(element.querySelector('.play-icon'), {
        scale: 1,
        rotation: 0,
        duration: 0.3,
        ease: 'power2.out'
      }, 0)
      return tl
    }
  )

  return (
    <section ref={containerRef} className="relative overflow-hidden bg-gradient-to-br from-primary-50 via-blue-50 to-indigo-100 py-24 sm:py-32 min-h-screen flex items-center">
      {/* Enhanced parallax background */}
      <div 
        ref={parallaxRef}
        className="absolute inset-0 bg-gradient-to-br from-primary-100/30 to-blue-200/30"
      />

      {/* Floating geometric shapes */}
      <div ref={floatingElementsRef} className="absolute inset-0 pointer-events-none">
        <div className="floating-element absolute top-20 left-10 w-4 h-4 bg-primary-400/20 rounded-full blur-sm" />
        <div className="floating-element absolute top-40 right-20 w-6 h-6 bg-blue-400/20 rounded-full blur-sm" />
        <div className="floating-element absolute bottom-40 left-20 w-3 h-3 bg-indigo-400/20 rounded-full blur-sm" />
        <div className="floating-element absolute bottom-20 right-40 w-5 h-5 bg-primary-400/20 rounded-full blur-sm" />
      </div>

      {/* Grid pattern overlay */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            linear-gradient(rgba(59, 130, 246, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(59, 130, 246, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '20px 20px'
        }} />
      </div>

      <div className="mx-auto max-w-7xl px-6 lg:px-8 relative z-10">
        <div className="mx-auto max-w-2xl lg:mx-0 lg:max-w-none">
          <div className="grid grid-cols-1 gap-x-8 gap-y-16 lg:grid-cols-2">
            <div>
              {/* Badge */}
              <div className="hero-badge inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium bg-primary-100 text-primary-800 mb-8 opacity-0">
                <SparklesIcon className="h-4 w-4" />
                <span>New: AI-Powered Home Assistant</span>
              </div>

              <div>
                <h1 className="hero-title text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl opacity-0 leading-tight">
                  Transform Your Home Into a{' '}
                  <span className="text-primary-600 relative inline-block">
                    Smart Heaven
                    <svg className="absolute -bottom-2 left-0 w-full h-3" viewBox="0 0 300 12" fill="none">
                      <path d="M0 6 Q150 0 300 6 Q150 12 0 6" fill="currentColor" fillOpacity="0.2"/>
                    </svg>
                  </span>
                </h1>
                
                <p className="hero-subtitle-animated mt-6 text-lg leading-8 text-gray-600 opacity-0">
                  Experience the future of living with our cutting-edge smart home solutions. 
                  Control everything from lighting to security with just a tap, creating the 
                  perfect environment for modern life.
                </p>

                {/* Trust indicators */}
                <div className="hero-trust mt-4 flex items-center gap-4 opacity-0">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <StarIcon key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                    <span className="text-sm text-gray-600 ml-1">4.9/5 from 2,500+ reviews</span>
                  </div>
                </div>

                <div className="hero-buttons mt-10 flex flex-col sm:flex-row items-start sm:items-center gap-4 opacity-0">
                  <Link
                    href="/products"
                    ref={primaryButtonRef}
                    className="relative inline-flex items-center justify-center rounded-lg bg-primary-600 px-8 py-4 text-base font-medium text-white shadow-lg hover:bg-primary-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 overflow-hidden group"
                  >
                    <span className="button-bg absolute inset-0 rounded-lg bg-gradient-to-r from-primary-600 to-primary-700" />
                    <span className="button-shine absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 -translate-x-full" />
                    <span className="relative flex items-center gap-2">
                      <HomeIcon className="h-5 w-5" />
                      Shop Smart Home
                    </span>
                  </Link>
                  
                  <Link
                    href="/demo"
                    ref={demoButtonRef}
                    className="text-base font-semibold leading-6 text-gray-900 flex items-center gap-3 hover:text-primary-600 transition-colors group"
                  >
                    <PlayCircleIcon className="play-icon h-6 w-6 text-primary-600" />
                    <span>Watch Demo</span>
                    <ArrowDownIcon className="h-4 w-4 transform rotate-[-45deg] group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>

              {/* Enhanced stats */}
              <div className="hero-stats mt-16 grid grid-cols-3 gap-8 opacity-0">
                <div className="stat-item text-center group cursor-pointer">
                  <div className="relative mb-3">
                    <HomeIcon className="h-10 w-10 text-primary-600 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                    <div className="absolute -inset-2 bg-primary-100 rounded-full opacity-0 group-hover:opacity-100 transition-opacity -z-10" />
                  </div>
                  <p className="text-3xl font-bold text-gray-900 tabular-nums">10K+</p>
                  <p className="text-sm text-gray-600 font-medium">Homes Connected</p>
                </div>
                
                <div className="stat-item text-center group cursor-pointer">
                  <div className="relative mb-3">
                    <ShieldCheckIcon className="h-10 w-10 text-emerald-600 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                    <div className="absolute -inset-2 bg-emerald-100 rounded-full opacity-0 group-hover:opacity-100 transition-opacity -z-10" />
                  </div>
                  <p className="text-3xl font-bold text-gray-900 tabular-nums">99.9%</p>
                  <p className="text-sm text-gray-600 font-medium">Uptime Guaranteed</p>
                </div>
                
                <div className="stat-item text-center group cursor-pointer">
                  <div className="relative mb-3">
                    <LightBulbIcon className="h-10 w-10 text-amber-600 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                    <div className="absolute -inset-2 bg-amber-100 rounded-full opacity-0 group-hover:opacity-100 transition-opacity -z-10" />
                  </div>
                  <p className="text-3xl font-bold text-gray-900 tabular-nums">50+</p>
                  <p className="text-sm text-gray-600 font-medium">Smart Devices</p>
                </div>
              </div>
            </div>

            {/* Enhanced image section */}
            <div className="hero-image relative flex items-center justify-center h-[500px] self-start">
              {/* Glow effect behind the main animation */}
              <div className="absolute inset-0 rounded-full blur-3xl opacity-50 bg-gradient-to-r from-primary-400/30 to-blue-400/30 animate-pulse-slow" />
              <div className="absolute inset-4 rounded-full blur-2xl opacity-40 bg-gradient-to-r from-blue-400/30 to-indigo-400/30 animate-pulse-medium" />
              <div className="absolute inset-8 rounded-full blur-xl opacity-30 bg-gradient-to-r from-indigo-400/30 to-purple-400/30 animate-pulse-fast" />
              
              {/* Main spinning container */}
              <div 
                ref={imageSpinnerRef}
                className="relative w-full h-full flex items-center justify-center"
              >
                {/* Outer rings */}
                <div className="absolute inset-0 border-2 border-primary-200 rounded-full opacity-50 animate-ring-pulse-slow" />
                <div className="absolute inset-4 border border-blue-200 rounded-full opacity-30 animate-ring-pulse-medium" />
                
                {/* Smart device icons orbiting around */}
                <div className="absolute inset-0 orbiting-icons-container">
                  <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2 orbiting-icon">
                    <div className="w-12 h-12 bg-white rounded-lg shadow-lg flex items-center justify-center">
                      <LightBulbIcon className="h-6 w-6 text-amber-500" />
                    </div>
                  </div>
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-2 orbiting-icon">
                    <div className="w-12 h-12 bg-white rounded-lg shadow-lg flex items-center justify-center">
                      <ShieldCheckIcon className="h-6 w-6 text-emerald-500" />
                    </div>
                  </div>
                  <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-2 orbiting-icon">
                    <div className="w-12 h-12 bg-white rounded-lg shadow-lg flex items-center justify-center">
                      <HomeIcon className="h-6 w-6 text-primary-500" />
                    </div>
                  </div>
                  <div className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-2 orbiting-icon">
                    <div className="w-12 h-12 bg-white rounded-lg shadow-lg flex items-center justify-center">
                      <SparklesIcon className="h-6 w-6 text-purple-500" />
                    </div>
                  </div>
                </div>
                
                {/* Main smart home video */}
                <div className="relative z-10 w-96 h-96 flex items-center justify-center">
                  <video
                    src="/assets/PixVerse_V5_Image_Text_360P_creater_a_3d_intar.mp4"
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover rounded-lg"
                  />
                </div>
              </div>

              {/* Particle effect */}
              <div className="absolute inset-0 pointer-events-none">
                {[...Array(8)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-2 h-2 bg-primary-400/30 rounded-full hero-particle"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <ArrowDownIcon className="h-6 w-6 text-gray-400" />
      </div>

      <style jsx>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes spin-reverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 30s linear infinite;
        }
        .animate-spin-reverse {
          animation: spin-reverse 25s linear infinite;
        }

        @keyframes pulse-slow {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.05); }
        }
        @keyframes pulse-medium {
          0%, 100% { opacity: 0.4; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(1.03); }
        }
        @keyframes pulse-fast {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.02); }
        }

        .animate-pulse-slow { animation: pulse-slow 8s infinite ease-in-out; }
        .animate-pulse-medium { animation: pulse-medium 6s infinite ease-in-out; }
        .animate-pulse-fast { animation: pulse-fast 4s infinite ease-in-out; }

        @keyframes ring-pulse-slow {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 0.7; }
        }
        @keyframes ring-pulse-medium {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.5; }
        }

        .animate-ring-pulse-slow { animation: ring-pulse-slow 5s infinite ease-in-out; }
        .animate-ring-pulse-medium { animation: ring-pulse-medium 3s infinite ease-in-out; }
      `}</style>
    </section>
  )
}