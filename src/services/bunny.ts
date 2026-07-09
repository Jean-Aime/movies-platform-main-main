const CONVEX_SITE_URL = import.meta.env.VITE_CONVEX_SITE_URL;

export function getBunnyStreamUrl(libraryId: string, videoId: string): string {
  return `https://iframe.mediadelivery.net/embed/${libraryId}/${videoId}?autoplay=true&responsive=true`;
}

export function getBunnyHLSUrl(videoId: string): string {
  const host = import.meta.env.VITE_BUNNY_CDN_HOSTNAME;
  return `https://${host}/${videoId}/playlist.m3u8`;
}

export async function createBunnyVideo(title: string): Promise<{ guid: string; libraryId: string } | null> {
  const apiKey = import.meta.env.VITE_BUNNY_API_KEY;
  const libraryId = import.meta.env.VITE_BUNNY_LIBRARY_ID;
  try {
    const res = await fetch(`https://video.bunnycdn.com/library/${libraryId}/videos`, {
      method: 'POST',
      headers: { AccessKey: apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return { guid: data.guid, libraryId };
  } catch { return null; }
}

export async function uploadVideoToBunny(videoId: string, file: File, onProgress?: (pct: number) => void): Promise<boolean> {
  const libraryId = import.meta.env.VITE_BUNNY_LIBRARY_ID;
  const apiKey = import.meta.env.VITE_BUNNY_API_KEY;
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100));
    });
    xhr.addEventListener('load', () => resolve(xhr.status === 200));
    xhr.addEventListener('error', () => resolve(false));
    xhr.open('PUT', `https://video.bunnycdn.com/library/${libraryId}/videos/${videoId}`);
    xhr.setRequestHeader('AccessKey', apiKey);
    xhr.setRequestHeader('Content-Type', 'application/octet-stream');
    xhr.send(file);
  });
}
