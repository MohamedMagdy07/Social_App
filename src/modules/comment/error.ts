import {AppError} from "../../common/pkg/error/error";
import {COMMENT_ATTACHMENTS} from "./enum/comment.maxcount";

export const commentsNotFound = new AppError("No comments found", 404);
export const commentNotFound = new AppError("Comment not found", 404);
export const notCommentOwner = new AppError("You are not the owner of this comment", 403);
export const CantComment = new AppError("comments aren't allowed on this post", 403);
export const CommentContentRequired = new AppError('comment needs content', 400);
export const ParentCommentMismatch = new AppError('parent comment does not belong to this post', 400);
export const InvalidMentions = new AppError('one or more mentioned users do not exist', 400);
export const TooManyAttachments = new AppError(`a comment can have at most ${COMMENT_ATTACHMENTS.maxCount} attachments`, 400);
