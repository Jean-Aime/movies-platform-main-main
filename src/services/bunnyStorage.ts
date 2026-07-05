// Bunny.net Storage API for image uploads

export async function uploadToBunnyStorage(
  storageZone: string,
  apiKey: string,
  path: string,
  file: File
): Promise<string | null> {
  try {
    const res = await fetch(`https://storage.bunnycdn.com/${storageZone}/${path}`, {
      method: 'PUT',
      headers: { 'AccessKey': apiKey, 'Content-Type': file.type },
      body: file,
    });
    if (!res.ok) return null;
    return `https://${import.meta.env.VITE_BUNNY_STORAGE_HOSTNAME}/${path}`;
  } catch {
    return null;
  }
}

export async function deleteBunnyFile(
  storageZone: string,
  apiKey: string,
  path: string
): Promise<boolean> {
  try {
    const res = await fetch(`https://storage.bunnycdn.com/${storageZone}/${path}`, {
      method: 'DELETE',
      headers: { 'AccessKey': apiKey },
    });
    return res.ok;
  } catch {
    return false;
  }
}
