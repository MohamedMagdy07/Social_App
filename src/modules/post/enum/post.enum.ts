export const POST_ATTACHMENTS = {
    maxCount: 5,
    maxSizeBytes: 5 * 1024 * 1024,
    allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
} as const;

export const POST_CONTENT_MAX_LENGTH = 5000;
