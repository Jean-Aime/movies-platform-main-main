import { useRef, useState } from 'react';
import { useMutation } from 'convex/react';
import { api } from '@convex/_generated/api';
import { Upload, Link2, X, Loader2, ImageIcon, Film } from 'lucide-react';

type MediaType = 'image' | 'video' | 'any';

interface Props {
  label: string;
  value: string;
  onChange: (url: string) => void;
  accept?: MediaType;
  placeholder?: string;
  preview?: boolean;
  className?: string;
}

const ACCEPT_MAP: Record<MediaType, string> = {
  image: 'image/jpeg,image/png,image/webp,image/gif',
  video: 'video/mp4,video/webm,video/quicktime',
  any: 'image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm',
};

const MAX_MB = 50;

export function MediaInput({
  label, value, onChange, accept = 'image', placeholder, preview = false, className,
}: Props) {
  const [mode, setMode] = useState<'url' | 'upload'>('url');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const generateUploadUrl = useMutation(api.files.generateUploadUrl);

  const handleFile = async (file: File) => {
    if (!file) return;
    if (file.size > MAX_MB * 1024 * 1024) {
      setError(`File too large. Max ${MAX_MB}MB.`);
      return;
    }
    setError('');
    setUploading(true);
    setProgress(0);

    try {
      // 1. Get Convex signed upload URL
      const uploadUrl = await generateUploadUrl();

      // 2. Upload with XHR so we can track progress
      const result = await new Promise<{ storageId: string }>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100));
        };
        xhr.onload = () => {
          if (xhr.status === 200) {
            try { resolve(JSON.parse(xhr.responseText)); }
            catch { reject(new Error('Invalid response from server')); }
          } else {
            reject(new Error(`Upload failed (${xhr.status})`));
          }
        };
        xhr.onerror = () => reject(new Error('Network error'));
        xhr.open('POST', uploadUrl);
        xhr.setRequestHeader('Content-Type', file.type);
        xhr.send(file);
      });

      // 3. Build the public URL using Convex Storage URL pattern
      const convexUrl = (import.meta.env.VITE_CONVEX_URL as string).replace(/\/$/, '');
      // Convex storage public URL: {deployment_url}/api/storage/{storageId}
      const publicUrl = `${convexUrl}/api/storage/${result.storageId}`;
      onChange(publicUrl);
      setMode('url');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      setProgress(0);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const isImagePreview = accept === 'image' || (accept === 'any' && value && !value.match(/\.(mp4|webm|mov|m3u8)$/i));
  const isVideoPreview = accept === 'video';

  return (
    <div className={className}>
      {/* Label + mode toggle */}
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs font-medium text-neutral-400">{label}</label>
        <div className="flex bg-surface-700 rounded-lg p-0.5 gap-0.5">
          <button
            type="button"
            onClick={() => setMode('url')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
              mode === 'url' ? 'bg-brand-500 text-white shadow-sm' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Link2 size={10} />URL
          </button>
          <button
            type="button"
            onClick={() => { setMode('upload'); setTimeout(() => fileRef.current?.click(), 50); }}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
              mode === 'upload' ? 'bg-brand-500 text-white shadow-sm' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Upload size={10} />Upload
          </button>
        </div>
      </div>

      {/* URL input mode */}
      {mode === 'url' && (
        <div className="relative">
          <input
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder ?? 'https://...'}
            className="w-full bg-surface-700 border border-surface-500 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 text-sm pr-8"
          />
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white transition-colors"
            >
              <X size={13} />
            </button>
          )}
        </div>
      )}

      {/* Upload drop zone */}
      {mode === 'upload' && (
        <div
          className={`border-2 border-dashed rounded-lg transition-all ${
            uploading
              ? 'border-brand-500/50 bg-brand-500/5 cursor-default'
              : 'border-surface-500 hover:border-brand-500/50 bg-surface-700 cursor-pointer'
          }`}
          onClick={() => !uploading && fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files[0];
            if (f) handleFile(f);
          }}
        >
          <div className="flex flex-col items-center justify-center py-5 px-4 text-center select-none">
            {uploading ? (
              <>
                <Loader2 size={22} className="text-brand-400 animate-spin mb-2" />
                <p className="text-brand-300 text-xs font-semibold">Uploading {progress}%</p>
                <div className="w-36 mt-2.5 h-1.5 bg-surface-600 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-500 rounded-full transition-all duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </>
            ) : (
              <>
                {accept === 'video'
                  ? <Film size={20} className="text-neutral-500 mb-2" />
                  : <ImageIcon size={20} className="text-neutral-500 mb-2" />
                }
                <p className="text-neutral-300 text-xs font-medium">Click or drag & drop</p>
                <p className="text-neutral-500 text-xs mt-0.5">
                  {accept === 'image'
                    ? 'JPEG, PNG, WebP, GIF'
                    : accept === 'video'
                    ? 'MP4, WebM, MOV'
                    : 'Images or Videos'
                  }
                  {' · Max 50 MB'}
                </p>
              </>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept={ACCEPT_MAP[accept]}
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />
        </div>
      )}

      {/* Error */}
      {error && (
        <p className="mt-1 text-xs text-error-400 flex items-center gap-1">
          <X size={11} />{error}
        </p>
      )}

      {/* Preview */}
      {preview && value && !uploading && (
        <div className="mt-2">
          {isVideoPreview ? (
            <video
              src={value}
              className="w-full max-h-24 rounded-lg object-cover bg-black"
              muted
            />
          ) : isImagePreview ? (
            <img
              src={value}
              alt=""
              className="rounded-lg object-cover max-h-32 w-auto"
              style={{ maxWidth: '100%' }}
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
          ) : null}
        </div>
      )}
    </div>
  );
}
