'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { ImagePlus, Loader2 } from 'lucide-react';
import { adminFetch } from './adminUtils';

export default function ImageUpload({ value, onChange, label = 'Image' }: { value: string; onChange: (url: string) => void; label?: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setError('');
    const body = new FormData();
    body.append('file', file);
    try {
      const result = await adminFetch<{ url: string }>('/api/admin/upload', { method: 'POST', body });
      onChange(result.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div>
      <span className="label">{label}</span>
      <div className="mt-2 flex items-center gap-3">
        <button type="button" onClick={() => inputRef.current?.click()} disabled={uploading} className="btn-outline btn-small">
          {uploading ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />} Upload image
        </button>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => upload(event.target.files?.[0])} className="hidden" />
        {value && (
          <span className="relative h-12 w-12 overflow-hidden rounded-xl border-2 border-chocolate/20 bg-cream">
            <Image src={value} alt="Preview" fill sizes="48px" className="object-cover" />
          </span>
        )}
      </div>
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder="Or paste an image path" className="field mt-2" />
      {error && <p className="mt-1 text-xs font-semibold text-flame">{error}</p>}
    </div>
  );
}
