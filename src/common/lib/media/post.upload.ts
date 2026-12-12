import {RequestHandler} from "express";
import {MulterError} from "multer";
import {AppError} from "../../pkg/error/error";
import {uploadArray} from "../../pkg/media/multer";
import {POST_ATTACHMENTS} from "../../../modules/post/enum/post.enum";

const uploadAttachments = uploadArray('attachments', POST_ATTACHMENTS.maxCount, {
    allowedTypes: [...POST_ATTACHMENTS.allowedMimeTypes],
    maxSizeMB: POST_ATTACHMENTS.maxSizeBytes / (1024 * 1024),
});

export const uploadAttachmentsMiddleware: RequestHandler = (req, res, next) => {
    uploadAttachments(req, res, (err: unknown) => {
        if (err instanceof MulterError) {
            const message = err.code === 'LIMIT_FILE_COUNT'
                ? `a post can have at most ${POST_ATTACHMENTS.maxCount} attachments`
                : err.message;
            return next(new AppError(message, 400));
        }
        if (err instanceof Error && err.message.startsWith('Invalid file type')) {
            return next(new AppError(`attachment type is not allowed`, 400));
        }
        next(err);
    });
};
