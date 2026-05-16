'use client';

import { useState } from 'react';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import type { ContentBlock, ContentBlockType } from '@/types';
import ImageUpload from './ImageUpload';

interface BlockEditorProps {
  value: ContentBlock[];
  onChange: (blocks: ContentBlock[]) => void;
}

function generateId() {
  return Math.random().toString(36).slice(2, 9);
}

function SortableBlock({
  block,
  onUpdate,
  onDelete,
}: {
  block: ContentBlock;
  onUpdate: (updated: ContentBlock) => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: block.id });
  const [collapsed, setCollapsed] = useState(false);
  const style = { transform: CSS.Transform.toString(transform), transition };

  const editor = useEditor({
    extensions: [StarterKit, Link],
    content: block.html || '',
    onUpdate: ({ editor }) => onUpdate({ ...block, html: editor.getHTML() }),
  });

  return (
    <div ref={setNodeRef} style={style} className="bg-matrons-surface border border-matrons-border rounded-lg">
      {/* Block header */}
      <div className="flex items-center gap-2 p-3 border-b border-matrons-border">
        <button {...attributes} {...listeners} className="cursor-grab text-white/20 hover:text-white/50">
          <GripVertical size={16} />
        </button>
        <span className="text-xs font-body text-white/40 uppercase tracking-wide flex-1">{block.type}</span>
        <button onClick={() => setCollapsed(!collapsed)} className="text-white/30 hover:text-white/60">
          {collapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </button>
        <button onClick={onDelete} className="text-red-500/60 hover:text-red-400">
          <Trash2 size={14} />
        </button>
      </div>

      {/* Block content */}
      {!collapsed && (
        <div className="p-3 space-y-2">
          {block.type === 'heading' && (
            <input
              type="text"
              value={block.text || ''}
              onChange={(e) => onUpdate({ ...block, text: e.target.value })}
              placeholder="Heading text..."
              className="w-full bg-black/40 border border-matrons-border rounded px-3 py-2 text-white font-heading text-lg outline-none focus:border-gold/50"
            />
          )}

          {block.type === 'paragraph' && editor && (
            <div className="border border-matrons-border rounded bg-black/40">
              <div className="flex gap-1 p-2 border-b border-matrons-border">
                {[
                  { label: 'B', action: () => editor.chain().focus().toggleBold().run() },
                  { label: 'I', action: () => editor.chain().focus().toggleItalic().run() },
                ].map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    onMouseDown={(e) => { e.preventDefault(); btn.action(); }}
                    className="w-7 h-7 text-xs font-bold text-white/50 hover:text-white hover:bg-white/10 rounded"
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
              <EditorContent editor={editor} className="p-2 text-sm text-white/80 font-body min-h-[60px] outline-none" />
            </div>
          )}

          {block.type === 'button' && (
            <div className="space-y-2">
              <input
                type="text"
                value={block.label || ''}
                onChange={(e) => onUpdate({ ...block, label: e.target.value })}
                placeholder="Button label"
                className="w-full bg-black/40 border border-matrons-border rounded px-3 py-2 text-sm text-white font-body outline-none focus:border-gold/50"
              />
              <input
                type="text"
                value={block.href || ''}
                onChange={(e) => onUpdate({ ...block, href: e.target.value })}
                placeholder="https://... or /path"
                className="w-full bg-black/40 border border-matrons-border rounded px-3 py-2 text-sm text-white font-body outline-none focus:border-gold/50"
              />
              <select
                value={block.variant || 'filled'}
                onChange={(e) => onUpdate({ ...block, variant: e.target.value as 'filled' | 'outline' })}
                className="bg-black/40 border border-matrons-border rounded px-3 py-2 text-sm text-white font-body outline-none"
              >
                <option value="filled">Filled</option>
                <option value="outline">Outline</option>
              </select>
            </div>
          )}

          {block.type === 'instagram_dm' && (
            <p className="text-xs text-white/40 font-body">Uses the dress Instagram URL. No configuration needed.</p>
          )}

          {block.type === 'spacer' && (
            <select
              value={block.size || 'md'}
              onChange={(e) => onUpdate({ ...block, size: e.target.value as 'sm' | 'md' | 'lg' })}
              className="bg-black/40 border border-matrons-border rounded px-3 py-2 text-sm text-white font-body outline-none"
            >
              <option value="sm">Small</option>
              <option value="md">Medium</option>
              <option value="lg">Large</option>
            </select>
          )}

          {block.type === 'image' && (
            <ImageUpload
              value={block.image_url}
              aspect={16 / 9}
              onChange={(url, publicId) => onUpdate({ ...block, image_url: url, cloudinary_public_id: publicId })}
              onRemove={() => onUpdate({ ...block, image_url: undefined, cloudinary_public_id: undefined })}
            />
          )}
        </div>
      )}
    </div>
  );
}

const BLOCK_TYPES: { type: ContentBlockType; label: string }[] = [
  { type: 'heading', label: 'Heading' },
  { type: 'paragraph', label: 'Paragraph' },
  { type: 'button', label: 'Button' },
  { type: 'instagram_dm', label: 'Instagram DM' },
  { type: 'spacer', label: 'Spacer' },
  { type: 'image', label: 'Image' },
];

export default function BlockEditor({ value, onChange }: BlockEditorProps) {
  const [showAddMenu, setShowAddMenu] = useState(false);
  const sensors = useSensors(useSensor(PointerSensor));

  function addBlock(type: ContentBlockType) {
    const newBlock: ContentBlock = { id: generateId(), type };
    onChange([...value, newBlock]);
    setShowAddMenu(false);
  }

  function updateBlock(id: string, updated: ContentBlock) {
    onChange(value.map((b) => (b.id === id ? updated : b)));
  }

  function deleteBlock(id: string) {
    onChange(value.filter((b) => b.id !== id));
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIdx = value.findIndex((b) => b.id === active.id);
      const newIdx = value.findIndex((b) => b.id === over.id);
      onChange(arrayMove(value, oldIdx, newIdx));
    }
  }

  return (
    <div className="space-y-3">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={value.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          {value.map((block) => (
            <SortableBlock
              key={block.id}
              block={block}
              onUpdate={(updated) => updateBlock(block.id, updated)}
              onDelete={() => deleteBlock(block.id)}
            />
          ))}
        </SortableContext>
      </DndContext>

      {/* Add block */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setShowAddMenu(!showAddMenu)}
          className="flex items-center gap-2 text-sm text-gold/70 hover:text-gold font-body border border-dashed border-gold/20 hover:border-gold/40 rounded-lg px-4 py-2 w-full justify-center transition-colors"
        >
          <Plus size={14} />
          Add Block
        </button>
        {showAddMenu && (
          <div className="absolute top-full left-0 mt-1 bg-matrons-surface border border-matrons-border rounded-lg p-2 grid grid-cols-2 gap-1 z-10 w-full shadow-xl">
            {BLOCK_TYPES.map((bt) => (
              <button
                key={bt.type}
                type="button"
                onClick={() => addBlock(bt.type)}
                className="text-left px-3 py-2 text-xs font-body text-white/60 hover:text-white hover:bg-white/5 rounded transition-colors"
              >
                {bt.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
