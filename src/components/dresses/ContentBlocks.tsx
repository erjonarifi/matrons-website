import Link from 'next/link';
import Image from 'next/image';
import InstagramIcon from '@/components/ui/InstagramIcon';
import type { ContentBlock } from '@/types';

interface ContentBlocksProps {
  blocks: ContentBlock[];
  instagramUrl?: string | null;
}

export default function ContentBlocks({ blocks, instagramUrl }: ContentBlocksProps) {
  return (
    <div className="flex flex-col gap-4">
      {blocks.map((block) => {
        switch (block.type) {
          case 'heading':
            return (
              <h2 key={block.id} className="font-heading text-2xl sm:text-3xl text-gold">
                {block.text}
              </h2>
            );

          case 'paragraph':
            return (
              <div
                key={block.id}
                className="prose prose-invert prose-sm max-w-none font-body text-white/70 [&_a]:text-gold [&_a]:no-underline [&_a:hover]:underline"
                dangerouslySetInnerHTML={{ __html: block.html || '' }}
              />
            );

          case 'button': {
            const Comp = block.href?.startsWith('http') ? 'a' : Link;
            const compProps = block.href?.startsWith('http')
              ? { href: block.href, target: '_blank', rel: 'noopener noreferrer' }
              : { href: block.href || '#' };
            return (
              <div key={block.id}>
                <Comp
                  {...(compProps as any)}
                  className={`inline-flex items-center justify-center uppercase tracking-widest text-sm font-body px-6 py-3 rounded transition-colors ${
                    block.variant === 'outline'
                      ? 'border border-gold text-gold hover:bg-gold/10'
                      : 'bg-gold text-black hover:bg-gold-light'
                  }`}
                >
                  {block.label}
                </Comp>
              </div>
            );
          }

          case 'instagram_dm': {
            const url = instagramUrl || '#';
            return (
              <a
                key={block.id}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-3 w-full bg-gold text-black font-body text-sm uppercase tracking-widest px-6 py-4 rounded hover:bg-gold-light transition-colors"
              >
                <InstagramIcon size={20} />
                Message on Instagram
              </a>
            );
          }

          case 'spacer': {
            const heights = { sm: 'h-4', md: 'h-8', lg: 'h-16' };
            return <div key={block.id} className={heights[block.size || 'md']} />;
          }

          case 'image':
            return block.image_url ? (
              <div key={block.id} className="relative w-full aspect-[4/3] sm:aspect-[16/9]">
                <Image
                  src={block.image_url}
                  alt=""
                  fill
                  className="object-cover rounded"
                  sizes="(max-width: 640px) 100vw, 672px"
                />
              </div>
            ) : null;

          default:
            return null;
        }
      })}
    </div>
  );
}
