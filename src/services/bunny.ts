export function getBunnyStreamUrl(libraryId: string, videoId: string): string {
  return `https://iframe.mediadelivery.net/embed/${libraryId}/${videoId}?autoplay=true&responsive=true`;
}

export function getBunnyHLSUrl(cdnHostname: string, videoId: string): string {
  const host = cdnHostname || import.meta.env.VITE_BUNNY_CDN_HOSTNAME;
  return `https://${host}/${videoId}/playlist.m3u8`;
}

export async function createBunnyVideo(apiKey: string, libraryId: string, title: string): Promise<{ guid: string } | null> {
  try {
    const res = await fetch(`https://video.bunnycdn.com/library/${libraryId}/videos`, {
      method: 'POST',
      headers: { 'AccessKey': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

export async function uploadVideoToBunny(apiKey: string, libraryId: string, videoId: string, file: File, onProgress?: (pct: number) => void): Promise<boolean> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100));
    });
    xhr.addEventListener('load', () => resolve(xhr.status === 200));
    xhr.addEventListener('error', () => resolve(false));
    xhr.open('PUT', `https://video.bunnycdn.com/library/${libraryId}/videos/${videoId}`);
    xhr.setRequestHeader('AccessKey', apiKey);
    xhr.send(file);
  });
}
