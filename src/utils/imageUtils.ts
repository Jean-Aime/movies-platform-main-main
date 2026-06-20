export function extractDirectImageUrl(url: string): string {
  if (!url) return url;

  try {
    if (url.includes('google.com/imgres')) {
      const urlObj = new URL(url);
      const imgurl = urlObj.searchParams.get('imgurl');
      if (imgurl) return decodeURIComponent(imgurl);
    }
    return url;
  } catch {
    return url;
  }
}

export function cleanImageUrl(url: string): string {
  if (!url) return '';
  let cleaned = url.trim();
  cleaned = extractDirectImageUrl(cleaned);
  return cleaned;
}
