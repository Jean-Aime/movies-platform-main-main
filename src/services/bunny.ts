const CONVEX_SITE_URL = import.meta.env.VITE_CONVEX_SITE_URL;

export function getBunnyStreamUrl(libraryId: string, videoId: string): string {
  return `https://iframe.mediadelivery.net/embed/${libraryId}/${videoId}?autoplay=true&responsive=true`;
}

export function getBunnyHLSUrl(videoId: string): string {
  const host = import.meta.env.VITE_BUNNY_CDN_HOSTNAME;
  return `https://${host}/${videoId}/playlist.m3u8`;
}

export async function createBunnyVideo(title: string): Promise<{ guid: string; libraryId: string } | null> {
  try {
    const res = await fetch(`${CONVEX_SITE_URL}/bunny/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

export async function uploadVideoToBunny(videoId: string, file: File, onProgress?: (pct: number) => void): Promise<boolean> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100));
    });
    xhr.addEventListener('load', () => resolve(xhr.status === 200));
    xhr.addEventListener('error', () => resolve(false));
    xhr.open('PUT', `${CONVEX_SITE_URL}/bunny/upload?videoId=${videoId}`);
    xhr.setRequestHeader('Content-Type', 'application/octet-stream');
    xhr.send(file);
  });
}
