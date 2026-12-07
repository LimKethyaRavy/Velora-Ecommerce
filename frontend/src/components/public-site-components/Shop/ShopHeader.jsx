import React from 'react'
import { ArrowRight } from 'lucide-react'

const ShopHeader = () => {
  return (
    <div>

       <section className='relative h-[280px] md:h-[340px] lg:h-[380px] bg-cover bg-center'
       style={{backgroundImage: "url('/src/assets/shop-banner.png')"}}
       >

        <div className='absolute inset-0 bg-black/40'>

        <div className='relative max-w-[1400px] mx-auto h-full px-6 lg:px-8 flex items-center'>

          <div className='max-w-xl text-white'>

            <span className='text-xs tracking-[0.3em] uppercase text-white/80'>

            Shop All Collection

            </span>

             <h1 className="mt-5 text-4xl md:text-5xl lg:text-6xl font-serif leading-tight">
            Discover Your
            <br />
            <span className="italic">
              Perfect Style.
            </span>
          </h1>

          <p className="mt-4 text-sm md:text-base text-white/80 max-w-md leading-relaxed">
            Explore our complete collection of
            carefully curated fashion pieces designed
            to elevate your everyday style.
          </p>

          <button className="mt-7 bg-white text-black px-7 py-3 text-xs tracking-widest uppercase flex items-center gap-3 hover:bg-[#D6C4B0] transition-colors duration-300">
            Explore Collection
            <ArrowRight size={16} />
          </button>

          </div>

        </div>

        </div>



       </section>
    </div>
  )
}

export default ShopHeader