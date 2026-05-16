'use client';

import { useState, useCallback } from 'react';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface GalleryImage {
  url: string;
  alt: string;
}

export default function DressGallery({ images }: { images: GalleryImage[] }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false });

  const scrollPrev = useCallback(() => {
    if (emblaApi) {
      emblaApi.scrollPrev();
      setSelectedIndex(emblaApi.selectedScrollSnap());
    }
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) {
      emblaApi.scrollNext();
      setSelectedIndex(emblaApi.selectedScrollSnap());
    }
  }, [emblaApi]);

  const scrollTo = useCallback((index: number) => {
    if (emblaApi) {
      emblaApi.scrollTo(index);
      setSelectedIndex(index);
    }
  }, [emblaApi]);

  if (!images.length) return null;

  return (
    <div>
      {/* Mobile: swipeable carousel */}
      <div className="md:hidden">
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex">
            {images.map((img, i) => (
              <div key={i} className="flex-[0_0_100%] relative aspect-square">
                <Image
                  src={img.url}
                  alt={img.alt}
                  fill
                  className="object-cover"
                  sizes="100vw"
                  priority={i === 0}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Dots */}
        <div className="flex justify-center gap-1.5 mt-3">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={() => scrollTo(i)}
              className={`w-1.5 h-1.5 rounded-full transition-colors ${
                i === selectedIndex ? 'bg-gold' : 'bg-white/20'
              }`}
            />
          ))}
        </div>

        {/* Prev/Next */}
        {images.length > 1 && (
          <div className="flex justify-between px-2 mt-2">
            <button onClick={scrollPrev} className="text-white/40 hover:text-white transition-colors">
              <ChevronLeft size={20} />
            </button>
            <button onClick={scrollNext} className="text-white/40 hover:text-white transition-colors">
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>

      {/* Desktop: main image + thumbnails */}
      <div className="hidden md:block">
        <div className="relative aspect-square w-full max-w-2xl mx-auto">
          <Image
            src={images[selectedIndex].url}
            alt={images[selectedIndex].alt}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 672px"
            priority
          />
        </div>

        {images.length > 1 && (
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => setSelectedIndex(i)}
                className={`relative flex-shrink-0 w-16 h-16 rounded overflow-hidden border-2 transition-colors ${
                  i === selectedIndex ? 'border-gold' : 'border-transparent opacity-50 hover:opacity-80'
                }`}
              >
                <Image
                  src={img.url}
                  alt={img.alt}
                  fill
                  className="object-cover"
                  sizes="64px"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
