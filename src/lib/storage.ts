// ============================================
// Supabase Storage Utilities
// ============================================

import { supabase } from './supabase';
import { getCurrentUserId } from './supabase';

export async function uploadProductImage(
  file: File,
  productId: number
): Promise<string> {
  const userId = await getCurrentUserId();
  if (!userId) throw new Error('Not authenticated');

  const fileExt = file.name.split('.').pop();
  const fileName = `${productId}/${Date.now()}.${fileExt}`;
  const filePath = `${userId}/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from('product-images')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage
    .from('product-images')
    .getPublicUrl(filePath);

  return data.publicUrl;
}

export async function deleteProductImage(imageUrl: string): Promise<void> {
  // Extract file path from URL
  const urlParts = imageUrl.split('/product-images/');
  if (urlParts.length < 2) return;

  const filePath = urlParts[1].split('?')[0]; // Remove query params if any
  const { error } = await supabase.storage
    .from('product-images')
    .remove([filePath]);

  if (error) throw error;
}

