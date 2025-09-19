import Link from 'next/link'
import { 
  HomeIcon, 
  EnvelopeIcon, 
  PhoneIcon,
  MapPinIcon
} from '@heroicons/react/24/outline'

const navigation = {
  products: [
    { name: 'Smart Hubs', href: '/products/hubs' },
    { name: 'Security Systems', href: '/products/security' },
    { name: 'Lighting', href: '/products/lighting' },
    { name: 'Climate Control', href: '/products/climate' },
  ],
  support: [
    { name: 'Help Center', href: '/support' },
    { name: 'Installation Guide', href: '/support/installation' },
    { name: 'Contact Support', href: '/support/contact' },
    { name: 'Warranty', href: '/support/warranty' },
  ],
  company: [
    { name: 'About Us', href: '/about' },
    { name: 'Careers', href: '/careers' },
    { name: 'Press', href: '/press' },
    { name: 'Partners', href: '/partners' },
  ],
  legal: [
    { name: 'Privacy Policy', href: '/privacy' },
    { name: 'Terms of Service', href: '/terms' },
    { name: 'Cookie Policy', href: '/cookies' },
    { name: 'GDPR', href: '/gdpr' },
  ],
}

const social = [
  {
    name: 'Facebook',
    href: '#',
    icon: (props: any) => (
      <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
        <path
          fillRule="evenodd"
          d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
  {
    name: 'Instagram',
    href: '#',
    icon: (props: any) => (
      <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
        <path
          fillRule="evenodd"
          d="M12.017 0C8.396 0 8.025.044 6.854.207 5.712.37 4.905.648 4.246.986c-.66.338-1.22.686-1.778 1.244-.562.558-.906 1.118-1.244 1.778C.648 4.667.37 5.474.207 6.616.044 7.787 0 8.158 0 11.779v.44c0 3.621.044 3.992.207 5.163.163 1.142.441 1.949.779 2.609.338.66.686 1.22 1.244 1.778.558.562 1.118.906 1.778 1.244.66.338 1.467.616 2.609.779 1.171.163 1.542.207 5.163.207h.44c3.621 0 3.992-.044 5.163-.207 1.142-.163 1.949-.441 2.609-.779.66-.338 1.22-.686 1.778-1.244.562-.558.906-1.118 1.244-1.778.338-.66.616-1.467.779-2.609.163-1.171.207-1.542.207-5.163v-.44c0-3.621-.044-3.992-.207-5.163-.163-1.142-.441-1.949-.779-2.609-.338-.66-.686-1.22-1.244-1.778C19.598.686 19.038.342 18.378.004 17.718-.334 16.911-.612 15.769-.775 14.598-.938 14.227-.982 10.606-.982h1.411zm0 5.351A6.648 6.648 0 1 0 18.665 12 6.648 6.648 0 0 0 12.017 5.351zm0 10.965A4.317 4.317 0 1 1 16.334 12a4.317 4.317 0 0 1-4.317 4.316zM19.54 3.924a1.554 1.554 0 1 0 0 3.108 1.554 1.554 0 0 0 0-3.108z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
  {
    name: 'Twitter',
    href: '#',
    icon: (props: any) => (
      <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
        <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
      </svg>
    ),
  },
]

export default function Footer() {
  return (
    <footer className="bg-gray-900" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>
      <div className="mx-auto max-w-7xl px-6 pb-8 pt-16 sm:pt-24 lg:px-8 lg:pt-32">
        <div className="xl:grid xl:grid-cols-3 xl:gap-8">
          <div className="space-y-8">
            <div className="flex items-center">
              <HomeIcon className="h-8 w-8 text-primary-400" />
              <span className="ml-2 text-2xl font-bold text-white">SmartHome Pro</span>
            </div>
            <p className="text-sm leading-6 text-gray-300">
              Transforming homes with intelligent technology for a more comfortable, secure, and efficient living experience.
            </p>
            <div className="space-y-3">
              <div className="flex items-center text-sm text-gray-300">
                <MapPinIcon className="h-5 w-5 mr-2" />
                123 Smart Street, Tech City, TC 12345
              </div>
              <div className="flex items-center text-sm text-gray-300">
                <PhoneIcon className="h-5 w-5 mr-2" />
                +1 (555) 123-SMART
              </div>
              <div className="flex items-center text-sm text-gray-300">
                <EnvelopeIcon className="h-5 w-5 mr-2" />
                support@smarthomepro.com
              </div>
            </div>
            <div className="flex space-x-6">
              {social.map((item) => (
                <a key={item.name} href={item.href} className="text-gray-400 hover:text-gray-300">
                  <span className="sr-only">{item.name}</span>
                  <item.icon className="h-6 w-6" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
          <div className="mt-16 grid grid-cols-2 gap-8 xl:col-span-2 xl:mt-0">
            <div className="md:grid md:grid-cols-2 md:gap-8">
              <div>
                <h3 className="text-sm font-semibold leading-6 text-white">Products</h3>
                <ul role="list" className="mt-6 space-y-4">
                  {navigation.products.map((item) => (
                    <li key={item.name}>
                      <Link href={item.href} className="text-sm leading-6 text-gray-300 hover:text-white">
                        {item.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-10 md:mt-0">
                <h3 className="text-sm font-semibold leading-6 text-white">Support</h3>
                <ul role="list" className="mt-6 space-y-4">
                  {navigation.support.map((item) => (
                    <li key={item.name}>
                      <Link href={item.href} className="text-sm leading-6 text-gray-300 hover:text-white">
                        {item.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="md:grid md:grid-cols-2 md:gap-8">
              <div>
                <h3 className="text-sm font-semibold leading-6 text-white">Company</h3>
                <ul role="list" className="mt-6 space-y-4">
                  {navigation.company.map((item) => (
                    <li key={item.name}>
                      <Link href={item.href} className="text-sm leading-6 text-gray-300 hover:text-white">
                        {item.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-10 md:mt-0">
                <h3 className="text-sm font-semibold leading-6 text-white">Legal</h3>
                <ul role="list" className="mt-6 space-y-4">
                  {navigation.legal.map((item) => (
                    <li key={item.name}>
                      <Link href={item.href} className="text-sm leading-6 text-gray-300 hover:text-white">
                        {item.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-16 border-t border-gray-900/10 pt-8 sm:mt-20 lg:mt-24">
          <p className="text-xs leading-5 text-gray-400">
            &copy; 2024 SmartHome Pro. All rights reserved. | Built with ♥️ for smart living.
          </p>
        </div>
      </div>
    </footer>
  )
}
