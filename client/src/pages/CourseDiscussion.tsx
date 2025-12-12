import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DiscussionPost } from "@/components/DiscussionPost";
import { EmptyState } from "@/components/EmptyState";
import { LoadingPage, LoadingSpinner } from "@/components/LoadingSpinner";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { UserAvatar } from "@/components/UserAvatar";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  ArrowLeft,
  MessageSquare,
  Plus,
  Search,
  TrendingUp,
  Clock,
} from "lucide-react";
import type { Course, DiscussionPost as DiscussionPostType, User } from "@shared/schema";

type DiscussionPostWithUser = DiscussionPostType & { user: User; replies?: DiscussionPostWithUser[] };

const postFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(255),
  content: z.string().min(1, "Content is required"),
});

type PostFormValues = z.infer<typeof postFormSchema>;

export default function CourseDiscussion() {
  const { courseId } = useParams<{ courseId: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"recent" | "popular">("recent");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<DiscussionPostWithUser | null>(null);

  const { data: course, isLoading: courseLoading } = useQuery<Course>({
    queryKey: ["/api/courses", courseId],
    enabled: !!courseId,
  });

  const { data: posts, isLoading: postsLoading } = useQuery<DiscussionPostWithUser[]>({
    queryKey: ["/api/courses", courseId, "discussions"],
    enabled: !!courseId,
  });

  const form = useForm<PostFormValues>({
    resolver: zodResolver(postFormSchema),
    defaultValues: {
      title: "",
      content: "",
    },
  });

  const createPostMutation = useMutation({
    mutationFn: async (data: PostFormValues) => {
      return apiRequest("POST", `/api/courses/${courseId}/discussions`, data);
    },
    onSuccess: () => {
      toast({ title: "Post created successfully" });
      setDialogOpen(false);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/courses", courseId, "discussions"] });
    },
    onError: () => {
      toast({ title: "Failed to create post", variant: "destructive" });
    },
  });

  const replyMutation = useMutation({
    mutationFn: async ({ postId, content }: { postId: string; content: string }) => {
      return apiRequest("POST", `/api/discussions/${postId}/reply`, { content });
    },
    onSuccess: () => {
      toast({ title: "Reply posted" });
      queryClient.invalidateQueries({ queryKey: ["/api/courses", courseId, "discussions"] });
    },
    onError: () => {
      toast({ title: "Failed to post reply", variant: "destructive" });
    },
  });

  const likeMutation = useMutation({
    mutationFn: async (postId: string) => {
      return apiRequest("POST", `/api/discussions/${postId}/like`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", courseId, "discussions"] });
    },
  });

  const onSubmit = (data: PostFormValues) => {
    createPostMutation.mutate(data);
  };

  const filteredPosts = posts
    ?.filter(
      (post) =>
        !post.parentId &&
        (post.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          post.content.toLowerCase().includes(searchQuery.toLowerCase()))
    )
    .sort((a, b) => {
      if (sortBy === "popular") {
        return (b.likesCount || 0) - (a.likesCount || 0);
      }
      return new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime();
    });

  if (courseLoading || postsLoading) {
    return <LoadingPage />;
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 text-center">
          <h2 className="text-xl font-semibold mb-2">Course not found</h2>
          <Link href="/my-courses">
            <Button>Back to My Courses</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur h-16">
        <div className="flex items-center justify-between h-full px-4 gap-4">
          <div className="flex items-center gap-4">
            <Link href={`/learn/${courseId}`}>
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <Separator orientation="vertical" className="h-6" />
            <div>
              <p className="text-sm font-medium line-clamp-1">{course.title}</p>
              <p className="text-xs text-muted-foreground">Discussion Forum</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <UserAvatar user={user} size="md" />
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6 lg:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Course Discussion</h1>
            <p className="text-muted-foreground">
              Connect with fellow students and instructors
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2" data-testid="button-new-post">
                <Plus className="h-4 w-4" />
                New Discussion
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                  <DialogHeader>
                    <DialogTitle>Start a Discussion</DialogTitle>
                    <DialogDescription>
                      Share your question or thoughts with the community
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Title</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="What's your question or topic?"
                              {...field}
                              data-testid="input-post-title"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="content"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Content</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Share more details..."
                              className="min-h-[150px]"
                              {...field}
                              data-testid="textarea-post-content"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <DialogFooter>
                    <Button
                      type="submit"
                      disabled={createPostMutation.isPending}
                      data-testid="button-submit-post"
                    >
                      {createPostMutation.isPending ? (
                        <LoadingSpinner size="sm" />
                      ) : (
                        "Post Discussion"
                      )}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search discussions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-discussions"
              />
            </div>
            <div className="flex gap-1">
              <Button
                variant={sortBy === "recent" ? "default" : "ghost"}
                size="sm"
                onClick={() => setSortBy("recent")}
                className="gap-1"
                data-testid="button-sort-recent"
              >
                <Clock className="h-4 w-4" />
                Recent
              </Button>
              <Button
                variant={sortBy === "popular" ? "default" : "ghost"}
                size="sm"
                onClick={() => setSortBy("popular")}
                className="gap-1"
                data-testid="button-sort-popular"
              >
                <TrendingUp className="h-4 w-4" />
                Popular
              </Button>
            </div>
          </div>
        </Card>

        {filteredPosts && filteredPosts.length > 0 ? (
          <div className="space-y-4">
            {filteredPosts.map((post) => (
              <DiscussionPost
                key={post.id}
                post={post}
                onReply={(content) => replyMutation.mutate({ postId: post.id, content })}
                onLike={() => likeMutation.mutate(post.id)}
                isReplying={replyMutation.isPending}
              />
            ))}
          </div>
        ) : (
          <Card className="p-8">
            <EmptyState
              icon={MessageSquare}
              title={searchQuery ? "No discussions found" : "No discussions yet"}
              description={
                searchQuery
                  ? "Try a different search term"
                  : "Be the first to start a discussion in this course!"
              }
              actionLabel="Start Discussion"
              onAction={() => setDialogOpen(true)}
            />
          </Card>
        )}
      </main>
    </div>
  );
}
