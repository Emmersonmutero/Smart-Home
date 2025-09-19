import { useEffect, useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Use useLayoutEffect for better performance, fallback to useEffect for SSR
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

export interface UseGSAPOptions {
  scope?: React.RefObject<Element>
  dependencies?: React.DependencyList
  revertOnUpdate?: boolean
}

export function useGSAP(
  callback: () => void | (() => void),
  options: UseGSAPOptions = {}
) {
  const { scope, dependencies = [], revertOnUpdate = false } = options
  const contextRef = useRef<gsap.Context>()

  useIsomorphicLayoutEffect(() => {
    // Register ScrollTrigger plugin
    if (typeof window !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger)
    }

    // Create GSAP context for cleanup
    const context = gsap.context(() => {
      const cleanup = callback()
      return cleanup
    }, scope?.current || undefined)

    contextRef.current = context

    return () => {
      context.revert()
    }
  }, dependencies)

  useIsomorphicLayoutEffect(() => {
    if (revertOnUpdate && contextRef.current) {
      contextRef.current.revert()
    }
  })

  return contextRef.current
}

// Custom hook specifically for scroll-triggered animations
export function useScrollTrigger(
  callback: () => void,
  dependencies: React.DependencyList = []
) {
  const triggerRef = useRef<Element>(null)

  useGSAP(() => {
    if (triggerRef.current) {
      callback()
    }
  }, { dependencies, scope: triggerRef })

  return triggerRef
}

// Custom hook for hover animations
export function useHoverAnimation<T extends HTMLElement>(
  enterAnimation: (element: T) => gsap.core.Tween | gsap.core.Timeline,
  leaveAnimation?: (element: T) => gsap.core.Tween | gsap.core.Timeline
) {
  const elementRef = useRef<T>(null)
  const timelineRef = useRef<gsap.core.Timeline>()

  useIsomorphicLayoutEffect(() => {
    const element = elementRef.current
    if (!element) return

    const handleMouseEnter = () => {
      if (timelineRef.current) {
        timelineRef.current.kill()
      }
      timelineRef.current = gsap.timeline()
      enterAnimation(element)
    }

    const handleMouseLeave = () => {
      if (timelineRef.current) {
        timelineRef.current.kill()
      }
      if (leaveAnimation) {
        timelineRef.current = gsap.timeline()
        leaveAnimation(element)
      } else {
        gsap.to(element, {
          scale: 1,
          rotation: 0,
          duration: 0.3,
          ease: 'power2.out'
        })
      }
    }

    element.addEventListener('mouseenter', handleMouseEnter)
    element.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      element.removeEventListener('mouseenter', handleMouseEnter)
      element.removeEventListener('mouseleave', handleMouseLeave)
      if (timelineRef.current) {
        timelineRef.current.kill()
      }
    }
  }, [])

  return elementRef
}

export default useGSAP
