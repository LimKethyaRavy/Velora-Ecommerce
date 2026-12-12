import React from "react";

const PulseBlock = ({ className = "" }) => (
  <div className={`animate-pulse bg-[#ece9e5] ${className}`} />
);

const ProductDetailSkeleton = () => {
  return (
    <div
      className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12"
      aria-busy="true"
      aria-label="Loading product details"
    >
   
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
 
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
        
          <div className="flex sm:flex-col gap-3 shrink-0">
            {[1, 2, 3].map((thumb) => (
              <PulseBlock
                key={thumb}
                className="w-16 h-20 sm:w-20 sm:h-24 rounded-sm"
              />
            ))}
          </div>

  
          <PulseBlock className="w-full aspect-[4/5] sm:aspect-[4/4.3] rounded-sm" />
        </div>

     
        <div className="lg:col-span-5 space-y-6">
       
          <div className="space-y-2.5">
            <PulseBlock className="h-3 w-16 rounded-full" />
            <PulseBlock className="h-8 w-4/5 rounded-sm" />
            <PulseBlock className="h-6 w-24 rounded-sm" />
          </div>

          <div className="space-y-2 pt-1">
            <PulseBlock className="h-3.5 w-full rounded-full" />
            <PulseBlock className="h-3.5 w-11/12 rounded-full" />
            <PulseBlock className="h-3.5 w-3/4 rounded-full" />
          </div>

     
          <div className="space-y-2.5 pt-1">
            <PulseBlock className="h-3.5 w-20 rounded-full" />
            <div className="flex items-center gap-3">
              <PulseBlock className="w-6 h-6 rounded-full" />
              <PulseBlock className="w-6 h-6 rounded-full" />
            </div>
          </div>

    
          <div className="space-y-2.5 pt-1">
            <PulseBlock className="h-3.5 w-12 rounded-full" />
            <div className="flex items-center gap-2.5">
              {[1, 2, 3, 4].map((size) => (
                <PulseBlock key={size} className="w-11 h-9 rounded-sm" />
              ))}
            </div>
            <PulseBlock className="h-3 w-28 rounded-full mt-2" />
          </div>

     
          <div className="flex items-center gap-3 pt-2">
            <PulseBlock className="w-28 h-11 rounded-sm shrink-0" />
            <PulseBlock className="flex-1 h-11 rounded-sm" />
            <PulseBlock className="w-11 h-11 rounded-sm shrink-0" />
          </div>

      
          <div className="border-t border-gray-100 pt-5 space-y-3">
            <PulseBlock className="h-4 w-28 rounded-sm" />
            <PulseBlock className="h-3 w-36 rounded-full" />
            <PulseBlock className="h-3 w-40 rounded-full" />
            <div className="flex flex-wrap gap-2 pt-2">
              {[44, 48, 56, 48, 84, 60].map((width, i) => (
                <PulseBlock
                  key={i}
                  style={{ width: `${width}px` }}
                  className="h-6 rounded-sm"
                />
              ))}
            </div>
          </div>
        </div>
      </div>


      <div className="mt-16 pt-8 border-t border-gray-100">
        <PulseBlock className="h-6 w-44 rounded-sm mb-6" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((card) => (
            <div key={card} className="space-y-3">
              <PulseBlock className="w-full aspect-[3/4] rounded-sm" />
              <PulseBlock className="h-4 w-3/4 rounded-sm" />
              <PulseBlock className="h-3.5 w-1/3 rounded-sm" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProductDetailSkeleton;