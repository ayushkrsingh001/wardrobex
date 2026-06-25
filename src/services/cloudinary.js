/**
 * Cloudinary Image Upload Service
 * Adapted from CampusOLX storage.js — added multi-image upload with progress.
 */

const CLOUD_NAME = 'dnibuk426';
const UPLOAD_PRESET = 'WardrobeX';

/**
 * Upload a single image to Cloudinary.
 * @param {File} file - The image file to upload.
 * @returns {Promise<string>} The secure URL of the uploaded image.
 */
export async function uploadImage(file) {
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', UPLOAD_PRESET);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
      { method: 'POST', body: formData }
    );

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.statusText}`);
    }

    const data = await response.json();
    return data.secure_url;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw error;
  }
}

/**
 * Upload multiple images in parallel.
 * @param {File[]} files - Array of image files.
 * @param {function} onProgress - Callback with (completed, total).
 * @returns {Promise<string[]>} Array of secure URLs.
 */
export async function uploadMultipleImages(files, onProgress) {
  const urls = [];
  let completed = 0;

  const promises = Array.from(files).map(async (file) => {
    const url = await uploadImage(file);
    completed++;
    if (onProgress) onProgress(completed, files.length);
    return url;
  });

  const results = await Promise.all(promises);
  return results;
}
