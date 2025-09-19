import Hero from '@/components/Hero'
import FeaturedProducts from '@/components/FeaturedProducts'
import Features from '@/components/Features'
import Stats from '@/components/Stats'
import Testimonials from '@/components/Testimonials'
import Newsletter from '@/components/Newsletter'

export default function Home() {
  return (
    <div className="space-y-20">
      <Hero />
      <Stats />
      <Features />
      <FeaturedProducts />
      <Testimonials />
      <Newsletter />
    </div>
  )
}
