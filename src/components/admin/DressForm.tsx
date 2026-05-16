'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import toast from 'react-hot-toast';
import { Trash2, Plus } from 'lucide-react';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, horizontalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';
import Button from '@/components/ui/Button';
import ImageUpload from './ImageUpload';
import BlockEditor from './BlockEditor';
import type { Dress, Collection, FilterCategory, ContentBlock, DressImage } from '@/types';

interface DressFormProps {
  dress?: Partial<Dress>;
  collections: Collection[];
  filterCategories: FilterCategory[];
  existingImages?: DressImage[];
  activeFilterOptionIds?: string[];
}

function SortableImage({ img, onDelete }: { img: { id: string; url: string }; onDelete: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: img.id });
  const style = { transform: CSS.Transform.toString(transform), transition };
  return (
    <div ref={setNodeRef} style={style} className="relative group flex-shrink-0 w-20 h-20">
      <Image src={img.url} alt="" fill className="object-cover rounded border border-matrons-border" />
      <button
        type="button"
        onClick={onDelete}
        className="absolute -top-1.5 -right-1.5 bg-red-600 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity z-10"
      >
        <Trash2 size={10} />
      </button>
      <div {...attributes} {...listeners} className="absolute inset-0 cursor-grab" />
    </div>
  );
}

export default function DressForm({ dress, collections, filterCategories, existingImages = [], activeFilterOptionIds = [] }: DressFormProps) {
  const locale = useLocale();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [title, setTitle] = useState(dress?.title || '');
  const [collectionId, setCollectionId] = useState(dress?.collection_id || '');
  const [instagramUrl, setInstagramUrl] = useState(dress?.instagram_url || '');
  const [isVisible, setIsVisible] = useState(dress?.is_visible ?? true);
  const [isFeatured, setIsFeatured] = useState(dress?.is_featured ?? false);
  const [displayOrder, setDisplayOrder] = useState(dress?.display_order ?? 0);
  const [coverUrl, setCoverUrl] = useState(dress?.cover_image_url || '');
  const [coverPublicId, setCoverPublicId] = useState(dress?.cover_cloudinary_id || '');
  const [blocks, setBlocks] = useState<ContentBlock[]>(dress?.content_blocks || []);
  const [selectedFilterIds, setSelectedFilterIds] = useState<Set<string>>(new Set(activeFilterOptionIds));
  const [galleryImages, setGalleryImages] = useState<{ id: string; url: string; publicId: string }[]>(
    existingImages.map((img) => ({ id: img.id, url: img.image_url, publicId: img.cloudinary_public_id }))
  );
  const [uploading, setUploading] = useState(false);
  const sensors = useSensors(useSensor(PointerSensor));

  async function addGalleryImage(url: string, publicId: string) {
    setGalleryImages((prev) => [...prev, { id: `new_${Date.now()}`, url, publicId }]);
  }

  async function removeGalleryImage(id: string) {
    const img = galleryImages.find((i) => i.id === id);
    if (img && !img.id.startsWith('new_')) {
      // Delete from DB and Cloudinary
      await fetch('/api/delete-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ publicId: img.publicId, dressImageId: id }),
      });
    }
    setGalleryImages((prev) => prev.filter((i) => i.id !== id));
  }

  function handleGalleryDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIdx = galleryImages.findIndex((i) => i.id === active.id);
      const newIdx = galleryImages.findIndex((i) => i.id === over.id);
      setGalleryImages(arrayMove(galleryImages, oldIdx, newIdx));
    }
  }

  function toggleFilter(optionId: string) {
    setSelectedFilterIds((prev) => {
      const next = new Set(prev);
      if (next.has(optionId)) next.delete(optionId);
      else next.add(optionId);
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) { toast.error('Title is required'); return; }

    startTransition(async () => {
      const supabase = createClient();
      const dressData = {
        title: title.trim(),
        collection_id: collectionId || null,
        cover_image_url: coverUrl || null,
        cover_cloudinary_id: coverPublicId || null,
        is_visible: isVisible,
        is_featured: isFeatured,
        display_order: displayOrder,
        instagram_url: instagramUrl || null,
        content_blocks: blocks,
      };

      let dressId = dress?.id;

      if (dressId) {
        const { error } = await supabase.from('dresses').update(dressData).eq('id', dressId);
        if (error) { toast.error('Failed to save'); return; }
      } else {
        const { data, error } = await supabase.from('dresses').insert(dressData).select('id').single();
        if (error || !data) { toast.error('Failed to create'); return; }
        dressId = data.id;
      }

      // Sync gallery images
      await supabase.from('dress_images').delete().eq('dress_id', dressId);
      if (galleryImages.length > 0) {
        await supabase.from('dress_images').insert(
          galleryImages.map((img, idx) => ({
            dress_id: dressId,
            image_url: img.url,
            cloudinary_public_id: img.publicId,
            display_order: idx,
          }))
        );
      }

      // Sync filter options
      await supabase.from('dress_filter_options').delete().eq('dress_id', dressId);
      if (selectedFilterIds.size > 0) {
        await supabase.from('dress_filter_options').insert(
          Array.from(selectedFilterIds).map((fid) => ({ dress_id: dressId, filter_option_id: fid }))
        );
      }

      toast.success('Saved!');
      router.push(`/${locale}/admin/dresses`);
      router.refresh();
    });
  }

  async function handleDelete() {
    if (!dress?.id || !confirm('Delete this dress? This cannot be undone.')) return;
    const supabase = createClient();
    // Delete Cloudinary images
    if (coverPublicId) await fetch('/api/delete-image', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ publicId: coverPublicId }) });
    for (const img of galleryImages) {
      await fetch('/api/delete-image', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ publicId: img.publicId }) });
    }
    await supabase.from('dresses').delete().eq('id', dress.id);
    toast.success('Deleted');
    router.push(`/${locale}/admin/dresses`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Basic info */}
      <section className="bg-matrons-surface border border-matrons-border rounded-lg p-5 space-y-4">
        <h2 className="font-heading text-lg text-white">Basic Info</h2>

        <div>
          <label className="block text-xs text-white/50 font-body uppercase tracking-wide mb-1.5">Title *</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} required
            className="w-full bg-black/40 border border-matrons-border rounded px-3 py-2 text-sm text-white font-body outline-none focus:border-gold/50" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-white/50 font-body uppercase tracking-wide mb-1.5">Collection</label>
            <select value={collectionId} onChange={(e) => setCollectionId(e.target.value)}
              className="w-full bg-black/40 border border-matrons-border rounded px-3 py-2 text-sm text-white font-body outline-none">
              <option value="">— None —</option>
              {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-white/50 font-body uppercase tracking-wide mb-1.5">Instagram URL</label>
            <input value={instagramUrl} onChange={(e) => setInstagramUrl(e.target.value)} placeholder="https://instagram.com/..."
              className="w-full bg-black/40 border border-matrons-border rounded px-3 py-2 text-sm text-white font-body outline-none focus:border-gold/50" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-white/50 font-body uppercase tracking-wide mb-1.5">Order</label>
            <input type="number" value={displayOrder} onChange={(e) => setDisplayOrder(parseInt(e.target.value) || 0)}
              className="w-full bg-black/40 border border-matrons-border rounded px-3 py-2 text-sm text-white font-body outline-none" />
          </div>
          <div className="flex items-center gap-2 pt-5">
            <input type="checkbox" id="visible" checked={isVisible} onChange={(e) => setIsVisible(e.target.checked)} className="accent-gold" />
            <label htmlFor="visible" className="text-xs text-white/60 font-body">Visible</label>
          </div>
          <div className="flex items-center gap-2 pt-5">
            <input type="checkbox" id="featured" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="accent-gold" />
            <label htmlFor="featured" className="text-xs text-white/60 font-body">Featured</label>
          </div>
        </div>
      </section>

      {/* Cover image */}
      <section className="bg-matrons-surface border border-matrons-border rounded-lg p-5 space-y-3">
        <h2 className="font-heading text-lg text-white">Cover Image (1:1)</h2>
        <ImageUpload
          value={coverUrl || undefined}
          aspect={1}
          onChange={(url, pid) => { setCoverUrl(url); setCoverPublicId(pid); }}
          onRemove={() => { setCoverUrl(''); setCoverPublicId(''); }}
        />
      </section>

      {/* Gallery */}
      <section className="bg-matrons-surface border border-matrons-border rounded-lg p-5 space-y-3">
        <h2 className="font-heading text-lg text-white">Gallery Images</h2>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleGalleryDragEnd}>
          <SortableContext items={galleryImages.map((i) => i.id)} strategy={horizontalListSortingStrategy}>
            <div className="flex flex-wrap gap-2">
              {galleryImages.map((img) => (
                <SortableImage key={img.id} img={img} onDelete={() => removeGalleryImage(img.id)} />
              ))}
              <ImageUpload
                aspect={1}
                onChange={addGalleryImage}
                label="Add"
              />
            </div>
          </SortableContext>
        </DndContext>
      </section>

      {/* Filters */}
      {filterCategories.length > 0 && (
        <section className="bg-matrons-surface border border-matrons-border rounded-lg p-5 space-y-4">
          <h2 className="font-heading text-lg text-white">Filter Tags</h2>
          {filterCategories.map((cat) => (
            <div key={cat.id}>
              <p className="text-xs text-white/40 font-body uppercase tracking-wide mb-2">{cat.name}</p>
              <div className="flex flex-wrap gap-2">
                {(cat.options || []).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleFilter(opt.id)}
                    className={`px-3 py-1 text-xs rounded-full font-body border transition-colors ${
                      selectedFilterIds.has(opt.id)
                        ? 'bg-gold/10 border-gold text-gold'
                        : 'border-matrons-border text-white/40 hover:border-white/30 hover:text-white/60'
                    }`}
                  >
                    {opt.value}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Content blocks */}
      <section className="bg-matrons-surface border border-matrons-border rounded-lg p-5 space-y-3">
        <h2 className="font-heading text-lg text-white">Content Blocks</h2>
        <BlockEditor value={blocks} onChange={setBlocks} />
      </section>

      {/* Actions */}
      <div className="flex items-center gap-4">
        <Button type="submit" loading={isPending}>Save Changes</Button>
        <Button type="button" variant="ghost" onClick={() => router.back()}>Cancel</Button>
        {dress?.id && (
          <button type="button" onClick={handleDelete} className="ml-auto text-red-400/60 hover:text-red-400 text-sm font-body flex items-center gap-1 transition-colors">
            <Trash2 size={14} />
            Delete Dress
          </button>
        )}
      </div>
    </form>
  );
}
