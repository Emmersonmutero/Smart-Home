'use client'
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { useCarousel } from '../hooks/useCarousel';
import { gsap } from 'gsap';

// Import all images
import SmartHomeImage1 from '../public/assets/smart home for green and sustainable home.jpeg';
import SmartHomeImage2 from '../public/assets/Transform your living space with these 13….jpeg';
import SmartHomeImage3 from '../public/assets/The rapid advancement of smart technology has….jpeg';
import SmartHomeImage4 from '../public/assets/Looking to declutter and elevate your home_ This….jpeg';
import SmartHomeImage5 from '../public/assets/Descubre los dispositivos inteligentes más….jpeg';
import SmartHomeImage6 from '../public/assets/Create a seamless smart home experience with….jpeg';
import SmartHomeImage7 from '../public/assets/worldwide-shipping.jpeg';
import SmartHomeImage8 from '../public/assets/_Smart Thermostat Control your home.jpeg';

const image_data = [
  { src: SmartHomeImage1, title: 'Sustainable Living', description: 'Embrace a greener lifestyle with our eco-friendly smart home solutions.' },
  { src: SmartHomeImage2, title: 'Transform Your Space', description: 'Elevate your home with our 13 essential smart devices.' },
  { src: SmartHomeImage3, title: 'Cutting-Edge Tech', description: 'Experience the future with the rapid advancement of smart technology.' },
  { src: SmartHomeImage4, title: 'Declutter and Elevate', description: 'Simplify your life and elevate your home with our minimalist smart devices.' },
  { src: SmartHomeImage5, title: 'Discover Smart Devices', description: 'Explore the most popular smart devices for your home.' },
  { src: SmartHomeImage6, title: 'Seamless Experience', description: 'Create a seamless smart home experience with our integrated ecosystem.' },
  { src: SmartHomeImage7, title: 'Worldwide Shipping', description: 'We ship our smart home products to customers all over the world.' },
  { src: SmartHomeImage8, title: 'Smart Thermostat', description: "Control your home's climate with our intelligent thermostat." },
];


const SmartHomeAnimation = () => {
  const {
    containerRef,
    carouselRef,
    imageRefs,
    activeIndex,
  } = useCarousel({ numImages: image_data.length, radius: 250 });

  const textContainerRef = useRef<HTMLDivElement>(null);
  const [prevActiveIndex, setPrevActiveIndex] = useState(0);
  const [displayedData, setDisplayedData] = useState(image_data[0]);

  useEffect(() => {
    if (activeIndex !== prevActiveIndex) {
      if (textContainerRef.current) {
        gsap.to(textContainerRef.current, {
          opacity: 0,
          duration: 0.3,
          onComplete: () => {
            setDisplayedData(image_data[activeIndex]);
            gsap.to(textContainerRef.current, {
              opacity: 1,
              duration: 0.3,
            });
          },
        });
      }
      setPrevActiveIndex(activeIndex);
    }
  }, [activeIndex, prevActiveIndex]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center">
        <div ref={containerRef} className="smart-home-animation w-full h-96 flex flex-col items-center justify-center relative">
          <div ref={carouselRef} className="carousel-container relative">
            {image_data.map((data, index) => (
              <Image
                key={index}
                src={data.src}
                alt={data.title}
                width={200}
                height={200}
                className="absolute rounded-lg shadow-2xl cursor-pointer"
                ref={(el) => { imageRefs.current[index] = el; }}
                style={{ objectFit: 'cover', userSelect: 'none' }}
              />
            ))}
          </div>
          <div ref={textContainerRef} className="text-center mt-8 absolute bottom-0">
              <h3 className="text-2xl font-bold text-gray-900">{displayedData.title}</h3>
              <p className="text-lg text-gray-600 mt-2">{displayedData.description}</p>
          </div>
        </div>
    </div>
  );
};

export default SmartHomeAnimation;
