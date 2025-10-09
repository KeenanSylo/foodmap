import * as ImagePicker from 'expo-image-picker';
import { supabase } from './supabase';
import { getCurrentUser } from './supabase';

export interface MediaUploadResult {
  success: boolean;
  mediaId?: string;
  error?: string;
}

export const requestMediaPermissions = async (): Promise<boolean> => {
  const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
  const { status: libraryStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  
  return cameraStatus === 'granted' && libraryStatus === 'granted';
};

export const pickImageFromLibrary = async (): Promise<ImagePicker.ImagePickerResult> => {
  return await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.All,
    allowsEditing: true,
    aspect: [16, 9],
    quality: 0.8,
  });
};

export const takePhoto = async (): Promise<ImagePicker.ImagePickerResult> => {
  return await ImagePicker.launchCameraAsync({
    allowsEditing: true,
    aspect: [16, 9],
    quality: 0.8,
  });
};

export const uploadMediaToSupabase = async (
  uri: string,
  sourceApp: 'tiktok' | 'instagram' | 'gallery',
  type: 'video' | 'photo'
): Promise<MediaUploadResult> => {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, error: 'User not authenticated' };
    }

    // Create a unique filename
    const fileExt = uri.split('.').pop()?.toLowerCase() || 'jpg';
    const fileName = `${user.id}/${Date.now()}.${fileExt}`;
    const filePath = `media/${fileName}`;

    // Convert URI to blob for upload
    const response = await fetch(uri);
    const blob = await response.blob();

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('media')
      .upload(filePath, blob, {
        contentType: type === 'video' ? 'video/mp4' : 'image/jpeg',
        upsert: false,
      });

    if (uploadError) {
      return { success: false, error: `Upload failed: ${uploadError.message}` };
    }

    // Get public URL for the uploaded file
    const { data: { publicUrl } } = supabase.storage
      .from('media')
      .getPublicUrl(filePath);

    // Create media record in database
    const { data: mediaData, error: dbError } = await supabase
      .from('media')
      .insert({
        user_id: user.id,
        storage_path: filePath,
        source_app: sourceApp,
        type: type,
        status: 'uploaded',
      })
      .select()
      .single();

    if (dbError) {
      // Clean up uploaded file if database insert fails
      await supabase.storage.from('media').remove([filePath]);
      return { success: false, error: `Database error: ${dbError.message}` };
    }

    // Trigger OCR processing
    await triggerOCRProcessing(mediaData.id, publicUrl);

    return { success: true, mediaId: mediaData.id };
  } catch (error) {
    return { success: false, error: `Unexpected error: ${error.message}` };
  }
};

const triggerOCRProcessing = async (mediaId: string, imageUrl: string): Promise<void> => {
  try {
    const { data, error } = await supabase.functions.invoke('process-ocr', {
      body: {
        media_id: mediaId,
        image_url: imageUrl,
      },
    });

    if (error) {
      console.error('OCR processing trigger failed:', error);
    } else {
      console.log('OCR processing triggered successfully:', data);
    }
  } catch (error) {
    console.error('Failed to trigger OCR processing:', error);
  }
};

export const getMediaWithOCR = async (userId: string) => {
  const { data, error } = await supabase
    .from('media')
    .select(`
      *,
      restaurants (
        id,
        name,
        address,
        lat,
        lng
      )
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch media: ${error.message}`);
  }

  return data;
};

export const deleteMedia = async (mediaId: string): Promise<boolean> => {
  try {
    const user = await getCurrentUser();
    if (!user) {
      throw new Error('User not authenticated');
    }

    // Get media record to find storage path
    const { data: mediaData, error: fetchError } = await supabase
      .from('media')
      .select('storage_path')
      .eq('id', mediaId)
      .eq('user_id', user.id)
      .single();

    if (fetchError) {
      throw new Error(`Failed to fetch media: ${fetchError.message}`);
    }

    // Delete from storage
    const { error: storageError } = await supabase.storage
      .from('media')
      .remove([mediaData.storage_path]);

    if (storageError) {
      console.warn('Failed to delete from storage:', storageError);
    }

    // Delete from database
    const { error: dbError } = await supabase
      .from('media')
      .delete()
      .eq('id', mediaId)
      .eq('user_id', user.id);

    if (dbError) {
      throw new Error(`Failed to delete media: ${dbError.message}`);
    }

    return true;
  } catch (error) {
    console.error('Delete media error:', error);
    return false;
  }
};
