import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Register ScrollTrigger plugin
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

export interface AnimationOptions {
  duration?: number
  delay?: number
  ease?: string
  stagger?: number
}

export class GSAPAnimations {
  // Hero section animations
  static animateHeroElements() {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

    tl.fromTo('.hero-badge',
      { opacity: 0, x: -50, willChange: 'transform, opacity' },
      { opacity: 1, x: 0, duration: 0.7 }
    )
    .fromTo('.hero-title',
      { opacity: 0, yPercent: 100, willChange: 'transform, opacity' },
      { opacity: 1, yPercent: 0, duration: 1, delay: 0.2 },
      '-=0.5' // Start title animation slightly before badge finishes
    )
    .fromTo('.hero-subtitle-animated', // Target the animated subtitle
      { opacity: 0, yPercent: 50, willChange: 'transform, opacity' },
      { opacity: 1, yPercent: 0, duration: 0.8 },
      '-=0.6' // Start subtitle animation slightly before title finishes
    )
    .fromTo('.hero-trust', // Animate trust indicators
      { opacity: 0, y: 20, willChange: 'transform, opacity' },
      { opacity: 1, y: 0, duration: 0.6 },
      '-=0.4'
    )
    .fromTo('.hero-buttons',
      { opacity: 0, y: 30, willChange: 'transform, opacity' },
      { opacity: 1, y: 0, duration: 0.6 },
      '-=0.3'
    )
    .fromTo('.hero-stats',
      { opacity: 0, y: 30, willChange: 'transform, opacity' },
      { opacity: 1, y: 0, duration: 0.6, stagger: 0.1 },
      '-=0.2'
    )
    .fromTo('.hero-image',
      { opacity: 0, scale: 0.8, willChange: 'transform, opacity' },
      { opacity: 1, scale: 1, duration: 1.2 },
      '-=0.8'
    )

    return tl
  }

  // Parallax effect for hero background
  static createParallaxEffect(element: string | Element) {
    return gsap.to(element, {
      yPercent: -50,
      ease: 'none',
      scrollTrigger: {
        trigger: element,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    })
  }

  // Product card animations
  static animateProductCards() {
    const cards = gsap.utils.toArray('.product-card')

    cards.forEach((card: any, index: number) => {
      const direction = index % 2 === 0 ? -100 : 100

      gsap.fromTo(card, 
        { 
          opacity: 0, 
          x: direction,
          scale: 0.8
        }, 
        {
          opacity: 1, 
          x: 0,
          scale: 1,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 80%',
            end: 'bottom 20%',
            toggleActions: 'play none none reverse'
          }
        }
      )
    })
  }

  // Hover animations for buttons
  static createButtonHoverAnimation(button: Element) {
    const tl = gsap.timeline({ paused: true })

    tl.to(button, {
      scale: 1.05,
      duration: 0.3,
      ease: 'power2.out'
    })
    .to(button.querySelector('.button-bg'), {
      scale: 1.1,
      duration: 0.3,
      ease: 'power2.out'
    }, 0)

    button.addEventListener('mouseenter', () => tl.play())
    button.addEventListener('mouseleave', () => tl.reverse())

    return tl
  }

  // Image hover effects
  static createImageHoverEffect(image: Element) {
    const overlay = image.querySelector('.image-overlay')
    const tl = gsap.timeline({ paused: true })

    tl.to(image, {
      scale: 1.1,
      duration: 0.6,
      ease: 'power2.out'
    })
    .to(overlay, {
      opacity: 0.8,
      duration: 0.4,
      ease: 'power2.out'
    }, 0)

    image.addEventListener('mouseenter', () => tl.play())
    image.addEventListener('mouseleave', () => tl.reverse())

    return tl
  }

  // Staggered fade-in animation
  static staggeredFadeIn(elements: string | Element[], options: AnimationOptions = {}) {
    const {
      duration = 0.6,
      delay = 0,
      ease = 'power3.out',
      stagger = 0.1
    } = options

    return gsap.fromTo(elements, 
      { opacity: 0, y: 50 },
      { 
        opacity: 1, 
        y: 0, 
        duration,
        delay,
        ease,
        stagger,
        scrollTrigger: {
          trigger: elements,
          start: 'top 80%',
          toggleActions: 'play none none reverse'
        }
      }
    )
  }

  // Floating animation
  static createFloatingAnimation(element: string | Element) {
    return gsap.to(element, {
      y: '-10px',
      duration: 2,
      repeat: -1,
      yoyo: true,
      ease: 'power2.inOut'
    })
  }

  // Clean up ScrollTriggers on component unmount
  static cleanup() {
    ScrollTrigger.getAll().forEach(trigger => trigger.kill())
  }

  // Refresh ScrollTriggers (useful for dynamic content)
  static refresh() {
    ScrollTrigger.refresh()
  }
}

export default GSAPAnimations
