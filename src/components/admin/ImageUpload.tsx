'use client';

import { useState, useRef, useCallback } from 'react';
import Image from 'next/image';
import ReactCrop, { type Crop, centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';

interface ImageUploadProps {
  value?: string;
  onChange: (url: string, publicId: string) => void;
  onRemove?: () => void;
  aspect?: number; // default 1 (square)
  label?: string;
}

export default function ImageUpload({ value, onChange, onRemove, aspect = 1, label = 'Upload Image' }: ImageUploadProps) {
  const [src, setSrc] = useState<string>('');
  const [crop, setCrop] = useState<Crop>();
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setSrc(reader.result as string);
      setCropModalOpen(true);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const onImageLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const { width, height } = e.currentTarget;
    const c = centerCrop(makeAspectCrop({ unit: '%', width: 90 }, aspect, width, height), width, height);
    setCrop(c);
  }, [aspect]);

  async function handleUpload() {
    if (!imgRef.current || !crop) return;

    // Draw cropped area on a canvas
    const canvas = document.createElement('canvas');
    const img = imgRef.current;
    const scaleX = img.naturalWidth / img.width;
    const scaleY = img.naturalHeight / img.height;
    const pixelCrop = {
      x: (crop.x / 100) * img.width * scaleX,
      y: (crop.y / 100) * img.height * scaleY,
      width: (crop.width / 100) * img.width * scaleX,
      height: (crop.height / 100) * img.height * scaleY,
    };
    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height, 0, 0, pixelCrop.width, pixelCrop.height);

    canvas.toBlob(async (blob) => {
      if (!blob) return;
      setUploading(true);
      setCropModalOpen(false);
      try {
        const formData = new FormData();
        formData.append('file', blob, 'upload.jpg');
        const res = await fetch('/api/upload', { method: 'POST', body: formData });
        if (!res.ok) throw new Error('Upload failed');
        const { url, public_id } = await res.json();
        onChange(url, public_id);
        toast.success('Image uploaded');
      } catch {
        toast.error('Upload failed');
      } finally {
        setUploading(false);
      }
    }, 'image/jpeg', 0.92);
  }

  return (
    <div>
      {value ? (
        <div className="relative group w-32 h-32">
          <Image src={value} alt="Uploaded" fill className="object-cover rounded border border-matrons-border" />
          {onRemove && (
            <button
              onClick={onRemove}
              className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X size={12} />
            </button>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex flex-col items-center justify-center w-32 h-32 border-2 border-dashed border-matrons-border rounded text-white/30 hover:text-white/60 hover:border-gold/40 transition-colors text-xs font-body gap-2"
        >
          <Upload size={20} />
          {uploading ? 'Uploading...' : label}
        </button>
      )}
      <input ref={inputRef} type="file" accept="image/*" onChange={onFileChange} className="hidden" />

      {/* Crop modal */}
      <Modal open={cropModalOpen} onClose={() => setCropModalOpen(false)} title="Crop Image">
        <div className="space-y-4">
          {src && (
            <ReactCrop crop={crop} onChange={setCrop} aspect={aspect} className="max-h-72">
              <img ref={imgRef} src={src} onLoad={onImageLoad} alt="Crop preview" className="max-h-72 mx-auto" />
            </ReactCrop>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setCropModalOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleUpload} loading={uploading}>Upload</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
