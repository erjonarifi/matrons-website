'use client';

import { useState, useEffect, useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Plus, Pencil, Trash2, Eye, EyeOff } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import ImageUpload from '@/components/admin/ImageUpload';
import { slugify } from '@/lib/utils';
import type { Collection } from '@/types';

export default function AdminCollectionsPage() {
  const t = useTranslations('admin');
  const locale = useLocale();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Collection | null>(null);
  const [isPending, startTransition] = useTransition();

  // Form state
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [isVisible, setIsVisible] = useState(true);

  async function load() {
    const supabase = createClient();
    const { data } = await supabase.from('collections').select('*').order('display_order');
    setCollections((data || []) as Collection[]);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function openNew() {
    setEditing(null);
    setName(''); setSlug(''); setDescription(''); setCoverUrl(''); setIsVisible(true);
    setModalOpen(true);
  }

  function openEdit(col: Collection) {
    setEditing(col);
    setName(col.name); setSlug(col.slug); setDescription(col.description || ''); setCoverUrl(col.cover_image_url || ''); setIsVisible(col.is_visible);
    setModalOpen(true);
  }

  async function handleSave() {
    if (!name.trim()) return;
    startTransition(async () => {
      const supabase = createClient();
      const data = { name: name.trim(), slug: slug || slugify(name), description: description || null, cover_image_url: coverUrl || null, is_visible: isVisible };
      if (editing) {
        await supabase.from('collections').update(data).eq('id', editing.id);
      } else {
        await supabase.from('collections').insert({ ...data, display_order: collections.length });
      }
      toast.success('Saved');
      setModalOpen(false);
      load();
    });
  }

  async function handleDelete(col: Collection) {
    if (!confirm(t('confirmDelete'))) return;
    const supabase = createClient();
    await supabase.from('collections').delete().eq('id', col.id);
    toast.success('Deleted');
    load();
  }

  async function toggleVisibility(col: Collection) {
    const supabase = createClient();
    await supabase.from('collections').update({ is_visible: !col.is_visible }).eq('id', col.id);
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading text-3xl text-white">{t('collections')}</h1>
        <Button size="sm" onClick={openNew}><Plus size={12} className="mr-1" />{t('addCollection')}</Button>
      </div>

      <div className="bg-matrons-surface border border-matrons-border rounded-lg divide-y divide-matrons-border">
        {collections.map((col) => (
          <div key={col.id} className="flex items-center gap-3 px-4 py-3">
            <span className="flex-1 text-sm font-body text-white/80">{col.name}</span>
            <span className="text-xs text-white/30 font-body hidden sm:inline">{col.slug}</span>
            <button onClick={() => toggleVisibility(col)} className="text-white/30 hover:text-white transition-colors">
              {col.is_visible ? <Eye size={14} className="text-green-400" /> : <EyeOff size={14} />}
            </button>
            <button onClick={() => openEdit(col)} className="text-gold/50 hover:text-gold transition-colors"><Pencil size={14} /></button>
            <button onClick={() => handleDelete(col)} className="text-red-500/50 hover:text-red-400 transition-colors"><Trash2 size={14} /></button>
          </div>
        ))}
        {!loading && collections.length === 0 && (
          <p className="px-4 py-8 text-center text-sm text-white/30 font-body">{t('noCollectionsYet')}</p>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? t('editCollection') : t('addCollection')}>
        <div className="space-y-3">
          <input value={name} onChange={(e) => { setName(e.target.value); if (!editing) setSlug(slugify(e.target.value)); }}
            placeholder="Collection name" className="w-full bg-black/40 border border-matrons-border rounded px-3 py-2 text-sm text-white font-body outline-none focus:border-gold/50" />
          <input value={slug} onChange={(e) => setSlug(e.target.value)}
            placeholder="slug (auto-generated)" className="w-full bg-black/40 border border-matrons-border rounded px-3 py-2 text-sm text-white/50 font-body outline-none focus:border-gold/50" />
          <textarea value={description} onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)" rows={2}
            className="w-full bg-black/40 border border-matrons-border rounded px-3 py-2 text-sm text-white font-body outline-none focus:border-gold/50 resize-none" />
          <div>
            <p className="text-xs text-white/40 font-body mb-2">Cover Image</p>
            <ImageUpload value={coverUrl || undefined} aspect={4 / 3} onChange={(url) => setCoverUrl(url)} onRemove={() => setCoverUrl('')} />
          </div>
          <label className="flex items-center gap-2 text-sm text-white/60 font-body">
            <input type="checkbox" checked={isVisible} onChange={(e) => setIsVisible(e.target.checked)} className="accent-gold" />
            Visible
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setModalOpen(false)}>{t('cancel')}</Button>
            <Button size="sm" onClick={handleSave} loading={isPending}>{t('saveChanges')}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
