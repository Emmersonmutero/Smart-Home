'use client'
import { useStore } from '@/store/useStore'
import { useParams } from 'next/navigation'
import Image from 'next/image'
import { toast } from 'react-hot-toast'

export default function ProductDetailsPage() {
  const { id } = useParams()
  const { devices, addToCart } = useStore()

  const product = devices.find((d) => d.id === id)

  if (!product) {
    return <div>Product not found</div>
  }

  const handleAddToCart = () => {
    if (product.value === undefined) {
      toast.error("This product cannot be added to the cart as it has no price.");
      return;
    }
    const cartItem = {
      id: parseInt(id as string, 10),
      name: product.name,
      price: product.value,
      image: `https://picsum.photos/seed/${product.id}/600/600`,
    };
    addToCart(cartItem);
    toast.success(`${product.name} added to cart`);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <Image
                src={`https://picsum.photos/seed/${product.id}/600/600`}
                alt={product.name}
                width={600}
                height={600}
                className="rounded-lg"
              />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>
              <p className="text-lg text-gray-600 mb-4">${product.value}</p>
              <p className="text-gray-500 mb-8">{product.type}</p>
              <button
                onClick={handleAddToCart}
                className="w-full btn-primary"
                disabled={product.value === undefined}
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
