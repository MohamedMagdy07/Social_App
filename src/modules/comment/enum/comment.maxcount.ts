export const COMMENT_ATTACHMENTS = {
    maxCount: 5,
    maxSizeBytes: 5 * 1024 * 1024,
    allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
} as const;

export const COMMENT_CONTENT_MAX_LENGTH = 2000;
export const COMMENT_PAGE_MAX_LIMIT = 50;
export const COMMENT_MAX_MENTIONS = 50;

