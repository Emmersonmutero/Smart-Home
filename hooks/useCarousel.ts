import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

export interface CarouselOptions {
  numImages: number;
  radius: number;
}

export const useCarousel = (options: CarouselOptions) => {
  const { numImages, radius } = options;
  const containerRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const imageRefs = useRef<(HTMLImageElement | null)[]>([]);
  const rotationRef = useRef(0);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const startRotationRef = useRef(0);
  const velocityRef = useRef(0);
  const lastXRef = useRef(0);
  const lastTimeRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const autoRotateTimelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const images = imageRefs.current.filter((img) => img !== null) as HTMLImageElement[];
    const angle = 360 / numImages;

    gsap.set(containerRef.current, { perspective: 1200 });
    gsap.set(carouselRef.current, { transformStyle: 'preserve-3d', width: 200, height: 200 });

    const updateActiveIndex = () => {
      const index = (Math.round(-rotationRef.current / angle) % numImages + numImages) % numImages;
      setActiveIndex(index);
    };

    autoRotateTimelineRef.current = gsap.timeline({
      onUpdate: () => {
        rotationRef.current = gsap.getProperty(carouselRef.current, 'rotationY') as number;
        updateActiveIndex();
      },
    }).to(carouselRef.current, {
      rotationY: '-=360',
      duration: 30,
      ease: 'none',
      repeat: -1,
    });

    images.forEach((img, i) => {
      const rotY = i * angle;
      gsap.set(img, {
        rotationY: rotY,
        transformOrigin: `50% 50% ${-radius}px`,
        backfaceVisibility: 'hidden',
        scale: 1,
      });
    });

    return () => {
      autoRotateTimelineRef.current?.kill();
    };
  }, [numImages, radius]);

  return {
    containerRef,
    carouselRef,
    imageRefs,
    activeIndex,
  };
};