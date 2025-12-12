import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Heart, MessageCircle, Share2, MoreHorizontal } from "lucide-react";
import { UserAvatar } from "./UserAvatar";
import type { DiscussionPost as DiscussionPostType, User } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface DiscussionPostProps {
  post: DiscussionPostType & { user: User };
  replies?: (DiscussionPostType & { user: User })[];
  currentUserId?: string;
  onReply?: (content: string) => void;
  onLike?: () => void;
  onDelete?: () => void;
  isNested?: boolean;
}

export function DiscussionPost({
  post,
  replies = [],
  currentUserId,
  onReply,
  onLike,
  onDelete,
  isNested = false,
}: DiscussionPostProps) {
  const [showReplyInput, setShowReplyInput] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleReply = async () => {
    if (!replyContent.trim()) return;
    setIsSubmitting(true);
    await onReply?.(replyContent);
    setReplyContent("");
    setShowReplyInput(false);
    setIsSubmitting(false);
  };

  const formatDate = (date: Date | null) => {
    if (!date) return "";
    return formatDistanceToNow(new Date(date), { addSuffix: true });
  };

  return (
    <div className={isNested ? "pl-12 border-l-2 border-muted" : ""}>
      <Card className={`p-6 ${isNested ? "border-0 shadow-none bg-transparent" : ""}`}>
        <div className="flex items-start gap-4">
          <UserAvatar user={post.user} size="md" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-4 mb-2">
              <div>
                <span className="font-semibold">
                  {post.user.firstName} {post.user.lastName}
                </span>
                <span className="text-sm text-muted-foreground ml-2">
                  {formatDate(post.createdAt)}
                </span>
              </div>
              {currentUserId === post.userId && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button size="icon" variant="ghost" data-testid="button-post-menu">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={onDelete}
                      className="text-destructive"
                    >
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>

            {post.title && (
              <h4 className="text-lg font-semibold mb-2">{post.title}</h4>
            )}
            <p className="text-foreground whitespace-pre-wrap">{post.content}</p>

            <div className="flex items-center gap-4 mt-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={onLike}
                className="text-muted-foreground"
                data-testid="button-like-post"
              >
                <Heart className="h-4 w-4 mr-1" />
                {post.likesCount || 0}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowReplyInput(!showReplyInput)}
                className="text-muted-foreground"
                data-testid="button-reply-post"
              >
                <MessageCircle className="h-4 w-4 mr-1" />
                Reply
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground"
                data-testid="button-share-post"
              >
                <Share2 className="h-4 w-4 mr-1" />
                Share
              </Button>
            </div>

            {showReplyInput && (
              <div className="mt-4 space-y-3">
                <Textarea
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  placeholder="Write your reply..."
                  className="min-h-[80px]"
                  data-testid="input-reply"
                />
                <div className="flex items-center gap-2 justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowReplyInput(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleReply}
                    disabled={!replyContent.trim() || isSubmitting}
                    data-testid="button-submit-reply"
                  >
                    {isSubmitting ? "Posting..." : "Reply"}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>

      {replies.length > 0 && (
        <div className="mt-4 space-y-4">
          {replies.map((reply) => (
            <DiscussionPost
              key={reply.id}
              post={reply}
              currentUserId={currentUserId}
              onDelete={onDelete}
              isNested
            />
          ))}
        </div>
      )}
    </div>
  );
}
