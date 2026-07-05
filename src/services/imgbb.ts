export async function uploadToImgBB(file: File): Promise<string | null> {
  const apiKey = import.meta.env.VITE_IMGBB_API_KEY;
  if (!apiKey) return null;
  try {
    const form = new FormData();
    form.append('image', file);
    const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
      method: 'POST',
      body: form,
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.data?.url ?? null;
  } catch {
    return null;
  }
}
