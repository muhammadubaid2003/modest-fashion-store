/**
 * Image Upload Architecture
 * 
 * Supports:
 * - Direct Cloudinary / Supabase Storage uploads when configured
 * - Local file fallback upload handler for development
 */

export interface ImageUploadResult {
  url: string;
  publicId?: string;
  provider: 'cloudinary' | 'supabase' | 'local';
}

export async function uploadProductImage(file: File): Promise<ImageUploadResult> {
  const cloudinaryCloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const cloudinaryUploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;

  if (cloudinaryCloudName && cloudinaryUploadPreset) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', cloudinaryUploadPreset);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudinaryCloudName}/image/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!res.ok) {
      throw new Error('Failed to upload image to Cloudinary');
    }

    const data = await res.json();
    return {
      url: data.secure_url,
      publicId: data.public_id,
      provider: 'cloudinary',
    };
  }

  // Fallback upload API route (saves to /public/uploads in dev)
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    throw new Error('Image upload failed');
  }

  const data = await res.json();
  return {
    url: data.url,
    provider: 'local',
  };
}
