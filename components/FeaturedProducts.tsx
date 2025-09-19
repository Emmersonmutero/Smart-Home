'use client'
import Link from 'next/link'
import Image from 'next/image'
import React, { useRef } from 'react'
import { StarIcon, ShoppingCartIcon } from '@heroicons/react/24/solid'
import { useStore } from '@/store/useStore'
import { gsap } from 'gsap'
import { useGSAP, useHoverAnimation } from '@/hooks/useGSAP'
import GSAPAnimations from '@/lib/gsap-utils'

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
]

export default function FeaturedProducts() {
  const { addToCart } = useStore()
  const containerRef = useRef<HTMLElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const viewAllButtonRef = useRef<HTMLAnchorElement>(null)

  const handleAddToCart = (product: any) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: 1
    })
  }

  // GSAP animations for the entire section
  useGSAP(() => {
    // Animate header
    GSAPAnimations.staggeredFadeIn('.section-header > *', {
      duration: 0.8,
      stagger: 0.2
    })

    // Animate product cards with scroll trigger
    GSAPAnimations.animateProductCards()

    // Animate view all button
    GSAPAnimations.staggeredFadeIn('.view-all-button', {
      duration: 0.6,
      delay: 0.8
    })
  }, { scope: containerRef })

  // Hover animation for view all button
  let viewAllBtnRef: React.RefObject<HTMLAnchorElement>;
  viewAllBtnRef = useHoverAnimation<HTMLAnchorElement>(
    () => {
      return gsap.to(viewAllBtnRef.current, {
        scale: 1.05,
        boxShadow: '0 10px 25px rgba(59, 130, 246, 0.3)',
        duration: 0.3,
        ease: 'power2.out'
      })
    },
    () => {
      return gsap.to(viewAllBtnRef.current, {
        scale: 1,
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        duration: 0.3,
        ease: 'power2.out'
      })
    }
  )

  return (
    <section ref={containerRef} className="py-24 bg-gray-50">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="section-header mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl opacity-0">
            Featured Products
          </h2>
          <p className="mt-6 text-lg leading-8 text-gray-600 opacity-0">
            Discover our most popular smart home devices, carefully selected to transform your living experience.
          </p>
        </div>

        <div className="mx-auto mt-16 grid max-w-2xl grid-cols-1 gap-x-8 gap-y-20 lg:mx-0 lg:max-w-none lg:grid-cols-3">
          {featuredProducts.map((product, index) => {
            // Create individual hover animations for each product card
            const ProductCard = () => {
              let cardRef: React.RefObject<HTMLElement>;
              cardRef = useHoverAnimation<HTMLElement>(
                () => {
                  const timeline = gsap.timeline().to(cardRef.current, {
                    y: -10,
                    scale: 1.02,
                    duration: 0.4,
                    ease: 'power2.out',
                  });

                  const productImage = cardRef.current?.querySelector('.product-image');
                  if (productImage) {
                    timeline.to(
                      productImage,
                      {
                        scale: 1.1,
                        duration: 0.4,
                        ease: 'power2.out',
                      },
                      0
                    );
                  }

                  const imageOverlay = cardRef.current?.querySelector('.image-overlay');
                  if (imageOverlay) {
                    timeline.to(
                      imageOverlay,
                      {
                        opacity: 0.1,
                        duration: 0.4,
                        ease: 'power2.out',
                      },
                      0
                    );
                  }

                  return timeline;
                },
                () => {
                  const timeline = gsap.timeline().to(cardRef.current, {
                    y: 0,
                    scale: 1,
                    duration: 0.4,
                    ease: 'power2.out',
                  });

                  const productImage = cardRef.current?.querySelector('.product-image');
                  if (productImage) {
                    timeline.to(
                      productImage,
                      {
                        scale: 1,
                        duration: 0.4,
                        ease: 'power2.out',
                      },
                      0
                    );
                  }

                  const imageOverlay = cardRef.current?.querySelector('.image-overlay');
                  if (imageOverlay) {
                    timeline.to(
                      imageOverlay,
                      {
                        opacity: 0,
                        duration: 0.4,
                        ease: 'power2.out',
                      },
                      0
                    );
                  }

                  return timeline;
                }
              );

              let addToCartBtnRef: React.RefObject<HTMLButtonElement>;
              addToCartBtnRef = useHoverAnimation<HTMLButtonElement>(
                () => {
                  return gsap.to(addToCartBtnRef.current, {
                    scale: 1.05,
                    duration: 0.2,
                    ease: 'power2.out'
                  })
                },
                () => {
                  return gsap.to(addToCartBtnRef.current, {
                    scale: 1,
                    duration: 0.2,
                    ease: 'power2.out'
                  })
                }
              )

              return (
                <article
                  ref={cardRef}
                  className="product-card bg-white rounded-2xl shadow-lg overflow-hidden opacity-0 transform translate-y-20"
                >
                  <div className="relative">
                    {product.badge && (
                      <span className="absolute top-4 left-4 bg-primary-600 text-white text-xs font-semibold px-3 py-1 rounded-full z-10">
                        {product.badge}
                      </span>
                    )}
                    <div className="aspect-[16/9] w-full overflow-hidden bg-gray-200 relative">
                      <Image
                        src={product.image}
                        alt={product.name}
                        width={500}
                        height={300}
                        className="product-image h-full w-full object-cover object-center transition-transform duration-500"
                      />
                      <div className="image-overlay absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 transition-opacity duration-300" />
                    </div>

                    <div className="p-6">
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-primary-600 font-medium">{product.category}</p>
                        <div className="flex items-center gap-1">
                          <StarIcon className="h-4 w-4 text-yellow-400 fill-current" />
                          <span className="text-sm text-gray-600">{product.rating}</span>
                          <span className="text-sm text-gray-400">({product.reviews})</span>
                        </div>
                      </div>

                      <h3 className="mt-2 text-lg font-semibold text-gray-900 hover:text-primary-600 transition-colors">
                        <Link href={`/products/${product.id}`}>
                          <span className="absolute inset-0" />
                          {product.name}
                        </Link>
                      </h3>

                      <p className="mt-3 text-sm text-gray-600 line-clamp-2">{product.description}</p>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {product.features.slice(0, 2).map((feature) => (
                          <span
                            key={feature}
                            className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800"
                          >
                            {feature}
                          </span>
                        ))}
                      </div>

                      <div className="mt-6 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl font-bold text-gray-900">${product.price}</span>
                          {product.originalPrice && (
                            <span className="text-lg text-gray-500 line-through">${product.originalPrice}</span>
                          )}
                        </div>
                        <button
                          ref={addToCartBtnRef}
                          onClick={(e) => {
                            e.preventDefault()
                            handleAddToCart(product)
                          }}
                          className="relative z-10 flex items-center gap-2 bg-primary-600 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors shadow-md"
                        >
                          <ShoppingCartIcon className="h-4 w-4" />
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              )
            }

            return <ProductCard key={product.id} />
          })}
        </div>

        <div className="view-all-button mt-12 text-center opacity-0">
          <Link
            href="/products"
            ref={viewAllBtnRef}
            className="inline-flex items-center justify-center rounded-lg border border-transparent bg-primary-600 px-8 py-3 text-base font-medium text-white hover:bg-primary-700 transition-colors shadow-lg"
          >
            View All Products
          </Link>
        </div>
      </div>
    </section>
  )
}
