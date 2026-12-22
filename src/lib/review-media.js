// Limits for review uploads. Used by the form (browser) and checked again on the server and in the database.
export const REVIEW_BUCKET = "review-media";
export const MAX_IMAGES = 3;
export const MAX_VIDEO_SECONDS = 15;
export const MAX_VIDEO_BYTES = 40 * 1024 * 1024;
export const MAX_IMAGE_BYTES = 3 * 1024 * 1024; // after the browser has made it smaller
export const VIDEO_TYPES = { "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" };
export const IMAGE_TYPES = { "image/jpeg": "jpg" };

export const mediaUrl = (path) => `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${REVIEW_BUCKET}/${path}`;
