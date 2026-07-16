import { useRef, useState, useEffect } from 'react';
import { Upload, Link2, X, Loader2, ImageIcon, Film, AlertCircle, CheckCircle } from 'lucide-react';
import * as tus from 'tus-js-client';
import { cleanImageUrl } from '../../utils/imageUtils';
import { uploadToImgBB } from '../../services/imgbb';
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

const MAX_IMAGE_MB = 10;

export function MediaInput({
  label, value, onChange, accept = 'image', placeholder, preview = false, className,
}: Props) {
  const [mode, setMode] = useState<'url' | 'upload'>('url');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadedMB, setUploadedMB] = useState(0);
  const [totalMB, setTotalMB] = useState(0);
  const [error, setError] = useState('');
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const uploadStartRef = useRef<number>(0);

  // Reset image states when value changes
  useEffect(() => {
    setImageError(false);
    setImageLoaded(false);
  }, [value]);

  const handleFile = async (file: File) => {
    if (!file) return;

    // Images: 10MB limit
    if (accept === 'image' && file.size > MAX_IMAGE_MB * 1024 * 1024) {
      setError(`File too large. Max ${MAX_IMAGE_MB}MB.`);
      return;
    }

    setError('');
    setUploading(true);
    setProgress(0);
    setUploadedMB(0);
    setTotalMB(file.size / (1024 * 1024));
    uploadStartRef.current = Date.now();

    try {
      // Images → ImgBB
      if (accept === 'image') {
        const url = await uploadToImgBB(file);
        if (!url) throw new Error('ImgBB upload failed');
        onChange(url);
        setMode('url');
        return;
      }

      // Videos → Bunny Stream via TUS chunked upload (supports any file size)
      const apiKey = import.meta.env.VITE_BUNNY_API_KEY;
      const libraryId = import.meta.env.VITE_BUNNY_LIBRARY_ID;

      // Step 1: create video slot to get GUID
      const createRes = await fetch(`https://video.bunnycdn.com/library/${libraryId}/videos`, {
        method: 'POST',
        headers: { AccessKey: apiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: file.name }),
      });
      if (!createRes.ok) throw new Error('Failed to create video on Bunny');
      const { guid } = await createRes.json();

      // Step 2: TUS chunked upload — handles any size, resumable
      await new Promise<void>((resolve, reject) => {
        const upload = new tus.Upload(file, {
          endpoint: 'https://video.bunnycdn.com/tusupload',
          retryDelays: [0, 3000, 5000, 10000, 20000],
          chunkSize: 50 * 1024 * 1024, // 50MB chunks
          headers: {
            AuthorizationSignature: apiKey,
            AuthorizationExpire: String(Math.floor(Date.now() / 1000) + 86400),
            VideoId: guid,
            LibraryId: libraryId,
          },
          metadata: { filetype: file.type, title: file.name },
          onProgress: (bytesUploaded, bytesTotal) => {
            const pct = Math.round((bytesUploaded / bytesTotal) * 100);
            setProgress(pct);
            setUploadedMB(bytesUploaded / (1024 * 1024));
          },
          onSuccess: () => resolve(),
          onError: (err) => reject(err),
        });
        upload.start();
      });

      onChange(`bunny:${libraryId}:${guid}`);
      setMode('url');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      setProgress(0);
      setUploadedMB(0);
      setTotalMB(0);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const isBunnyValue = value.startsWith('bunny:');
  const isImagePreview = !isBunnyValue && (accept === 'image' || (accept === 'any' && value && !value.match(/\.(mp4|webm|mov|m3u8)$/i)));
  const isVideoPreview = !isBunnyValue && accept === 'video';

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
            value={isBunnyValue ? '' : value}
            onChange={(e) => {
              const cleaned = cleanImageUrl(e.target.value);
              onChange(cleaned);
            }}
            onBlur={(e) => {
              const cleaned = cleanImageUrl(e.target.value);
              if (cleaned !== value) onChange(cleaned);
            }}
            placeholder={placeholder ?? 'https://...'}
            className="w-full bg-surface-700 border border-surface-500 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 text-sm pr-8"
          />
          {(value && !isBunnyValue) && (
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
                <p className="text-brand-300 text-xs font-semibold">{progress}% uploaded</p>
                <p className="text-neutral-500 text-xs mt-0.5">{uploadedMB.toFixed(1)} / {totalMB.toFixed(1)} MB</p>
                <div className="w-48 mt-2.5 h-2 bg-surface-600 rounded-full overflow-hidden">
                  <div className="h-full bg-brand-500 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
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
                    ? 'JPEG, PNG, WebP, GIF · Max 10 MB'
                    : accept === 'video'
                    ? 'MP4, WebM, MOV · No size limit'
                    : 'Images (10MB) or Videos (1GB)'
                  }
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

      {/* Bunny upload success badge */}
      {isBunnyValue && (
        <div className="mt-1.5 flex items-center gap-1.5 text-success-400 text-xs">
          <CheckCircle size={12} />
          <span>Uploaded to Bunny Stream · {value.split(':')[2]?.slice(0, 8)}…</span>
          <button type="button" onClick={() => onChange('')} className="ml-auto text-neutral-500 hover:text-white transition-colors"><X size={11} /></button>
        </div>
      )}

      {/* Preview */}
      {preview && value && !uploading && (
        <div className="mt-2">
          {isVideoPreview ? (
            <div className="relative">
              <video
                src={value}
                className="w-full max-h-24 rounded-lg object-cover bg-black"
                muted
                onError={() => setImageError(true)}
                onLoadedData={() => setImageLoaded(true)}
              />
              {imageError && (
                <div className="absolute inset-0 flex items-center justify-center bg-surface-700 rounded-lg">
                  <div className="text-center">
                    <AlertCircle size={20} className="text-error-400 mx-auto mb-1" />
                    <p className="text-xs text-error-400">Video failed to load</p>
                  </div>
                </div>
              )}
            </div>
          ) : isImagePreview ? (
            <div className="relative inline-block">
              {!imageLoaded && !imageError && (
                <div className="flex items-center gap-2 text-neutral-400 text-xs">
                  <Loader2 size={14} className="animate-spin" />
                  <span>Loading image...</span>
                </div>
              )}
              <img
                src={value}
                alt="Preview"
                className={`rounded-lg object-cover max-h-32 w-auto transition-opacity ${
                  imageLoaded ? 'opacity-100' : 'opacity-0'
                }`}
                style={{ maxWidth: '100%', display: imageError ? 'none' : 'block' }}
                onError={() => {
                  setImageError(true);
                  setImageLoaded(false);
                }}
                onLoad={() => {
                  setImageLoaded(true);
                  setImageError(false);
                }}
              />
              {imageError && (
                <div className="flex items-center gap-2 p-3 bg-error-500/10 border border-error-500/30 rounded-lg">
                  <AlertCircle size={16} className="text-error-400 flex-shrink-0" />
                  <div className="text-xs">
                    <p className="text-error-400 font-medium">Image failed to load</p>
                    <p className="text-neutral-500 mt-0.5">Check URL or CORS settings</p>
                  </div>
                </div>
              )}
              {imageLoaded && !imageError && (
                <div className="flex items-center gap-1.5 mt-1.5 text-success-400 text-xs">
                  <CheckCircle size={12} />
                  <span>Image loaded successfully</span>
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
