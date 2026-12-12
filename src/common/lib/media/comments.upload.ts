import {RequestHandler} from "express";
import {MulterError} from "multer";
import {COMMENT_ATTACHMENTS} from "../../../modules/comment/enum/comment.maxcount";
import {AppError} from "../../pkg/error/error";
import {uploadArray} from "../../pkg/media/multer";

const uploadAttachments = uploadArray('attachments', COMMENT_ATTACHMENTS.maxCount, {
    allowedTypes: [...COMMENT_ATTACHMENTS.allowedMimeTypes],
    maxSizeMB: COMMENT_ATTACHMENTS.maxSizeBytes / (1024 * 1024),
});

export const uploadAttachmentsMiddleware: RequestHandler = (req, res, next) => {
    uploadAttachments(req, res, (err: unknown) => {
        if (err instanceof MulterError) {
            const message = err.code === 'LIMIT_FILE_COUNT'
                ? `a comment can have at most ${COMMENT_ATTACHMENTS.maxCount} attachments`
                : err.message;
            return next(new AppError(message, 400));
        }
        if (err instanceof Error && err.message.startsWith('Invalid file type')) {
            return next(new AppError(`attachment type is not allowed`, 400));
        }
        next(err);
    });
};
