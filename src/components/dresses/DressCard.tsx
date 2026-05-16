'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import type { Dress } from '@/types';

interface DressCardProps {
  dress: Dress;
  isSaved?: boolean;
  isLoggedIn?: boolean;
}

export default function DressCard({ dress, isSaved: initialSaved = false, isLoggedIn = false }: DressCardProps) {
  const locale = useLocale();
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  const [isPending, startTransition] = useTransition();

  const handleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isLoggedIn) {
      router.push(`/${locale}/login?returnUrl=/${locale}/dresses/${dress.id}`);
      return;
    }

    startTransition(async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      if (saved) {
        await supabase
          .from('saved_dresses')
          .delete()
          .eq('user_id', user.id)
          .eq('dress_id', dress.id);
        setSaved(false);
        toast.success('Removed from saved');
      } else {
        await supabase
          .from('saved_dresses')
          .insert({ user_id: user.id, dress_id: dress.id });
        setSaved(true);
        toast.success('Saved!');
      }
    });
  };

  return (
    <Link
      href={`/${locale}/dresses/${dress.id}`}
      className="group relative block overflow-hidden rounded-sm animate-fadeIn"
    >
      {/* Square image */}
      <div className="relative aspect-square bg-matrons-surface overflow-hidden">
        {dress.cover_image_url ? (
          <Image
            src={dress.cover_image_url}
            alt={dress.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-matrons-border flex items-center justify-center">
            <span className="text-white/20 text-xs font-body">No image</span>
          </div>
        )}

        {/* Gold overlay on hover */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-300" />
        <div className="absolute inset-0 flex items-end p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <p className="font-heading text-base text-white leading-snug line-clamp-2">{dress.title}</p>
        </div>

        {/* Bookmark */}
        <button
          onClick={handleBookmark}
          disabled={isPending}
          className="absolute top-2 right-2 p-1.5 bg-black/60 rounded backdrop-blur-sm text-white hover:text-gold transition-colors z-10"
          aria-label={saved ? 'Remove from saved' : 'Save dress'}
        >
          {saved ? <BookmarkCheck size={16} className="text-gold" /> : <Bookmark size={16} />}
        </button>
      </div>

      {/* Title below (mobile — hover not available) */}
      <p className="mt-2 px-0.5 font-heading text-sm text-white/80 line-clamp-1 md:hidden">{dress.title}</p>
    </Link>
  );
}
