import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { VideoPlayer } from "@/components/VideoPlayer";
import { QuizComponent } from "@/components/QuizComponent";
import { LessonItem } from "@/components/LessonItem";
import { LoadingPage } from "@/components/LoadingSpinner";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Menu,
  X,
  FileText,
  Download,
  MessageSquare,
} from "lucide-react";
import type {
  Course,
  Module,
  Lesson,
  LessonProgress,
  Quiz,
  QuizQuestion,
  Resource,
} from "@shared/schema";

type CourseWithContent = Course & {
  modules: (Module & { lessons: (Lesson & { quizzes?: Quiz[] })[] })[];
};

type LessonWithResources = Lesson & { resources?: Resource[] };

export default function Learn() {
  const { courseId } = useParams<{ courseId: string }>();
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentLessonId, setCurrentLessonId] = useState<string | null>(null);

  const { data: course, isLoading: courseLoading } = useQuery<CourseWithContent>({
    queryKey: ["/api/courses", courseId, "content"],
  });

  const { data: progress } = useQuery<LessonProgress[]>({
    queryKey: ["/api/progress", courseId],
    enabled: !!courseId,
  });

  const { data: currentLesson } = useQuery<LessonWithResources>({
    queryKey: ["/api/lessons", currentLessonId],
    enabled: !!currentLessonId,
  });

  const { data: quiz } = useQuery<Quiz & { questions: QuizQuestion[] }>({
    queryKey: ["/api/lessons", currentLessonId, "quiz"],
    enabled: !!currentLessonId && currentLesson?.type === "quiz",
  });

  const completeLessonMutation = useMutation({
    mutationFn: async (lessonId: string) => {
      return apiRequest("POST", `/api/lessons/${lessonId}/complete`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/progress", courseId] });
      queryClient.invalidateQueries({ queryKey: ["/api/enrollments"] });
    },
  });

  const allLessons =
    course?.modules.flatMap((m) =>
      m.lessons.map((l) => ({ ...l, moduleTitle: m.title }))
    ) || [];

  const currentIndex = allLessons.findIndex((l) => l.id === currentLessonId);
  const previousLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson = currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;

  useEffect(() => {
    if (course && !currentLessonId && allLessons.length > 0) {
      const firstIncomplete = allLessons.find(
        (l) => !progress?.find((p) => p.lessonId === l.id)?.completed
      );
      setCurrentLessonId(firstIncomplete?.id || allLessons[0].id);
    }
  }, [course, currentLessonId, allLessons, progress]);

  const isLessonCompleted = (lessonId: string) => {
    return progress?.find((p) => p.lessonId === lessonId)?.completed || false;
  };

  const handleCompleteLesson = () => {
    if (currentLessonId && !isLessonCompleted(currentLessonId)) {
      completeLessonMutation.mutate(currentLessonId);
    }
  };

  const handleNavigateNext = () => {
    if (nextLesson) {
      handleCompleteLesson();
      setCurrentLessonId(nextLesson.id);
    }
  };

  const totalLessons = allLessons.length;
  const completedLessons = progress?.filter((p) => p.completed).length || 0;
  const progressPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  if (courseLoading) {
    return <LoadingPage />;
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 text-center">
          <h2 className="text-xl font-semibold mb-2">Course not found</h2>
          <p className="text-muted-foreground mb-4">
            This course may have been removed or you don't have access.
          </p>
          <Link href="/my-courses">
            <Button>Back to My Courses</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur h-16">
        <div className="flex items-center justify-between h-full px-4 gap-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden"
              data-testid="button-toggle-sidebar"
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
            <Link href="/">
              <Logo size="sm" />
            </Link>
            <Separator orientation="vertical" className="h-6 hidden sm:block" />
            <div className="hidden sm:block">
              <p className="text-sm font-medium line-clamp-1">{course.title}</p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>{progressPercent}% complete</span>
                <span>|</span>
                <span>{completedLessons}/{totalLessons} lessons</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-2">
              <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
            <Link href={`/course/${courseId}/discussion`}>
              <Button variant="ghost" size="icon" data-testid="button-discussion">
                <MessageSquare className="h-5 w-5" />
              </Button>
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside
          className={`${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          } fixed lg:relative lg:translate-x-0 z-40 w-80 h-[calc(100vh-4rem)] border-r bg-background transition-transform duration-300`}
        >
          <ScrollArea className="h-full">
            <div className="p-4">
              <h2 className="font-semibold mb-4">Course Content</h2>
              {course.modules.map((module, moduleIndex) => (
                <div key={module.id} className="mb-6">
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">
                    Module {moduleIndex + 1}: {module.title}
                  </h3>
                  <div className="space-y-1">
                    {module.lessons.map((lesson) => (
                      <LessonItem
                        key={lesson.id}
                        lesson={lesson}
                        isActive={lesson.id === currentLessonId}
                        isCompleted={isLessonCompleted(lesson.id)}
                        onClick={() => setCurrentLessonId(lesson.id)}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </aside>

        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <main className="flex-1 overflow-auto">
          <div className="max-w-4xl mx-auto p-6 lg:p-8">
            {currentLesson && (
              <>
                <div className="mb-6">
                  <Badge variant="outline" className="mb-2">
                    {currentLesson.type.charAt(0).toUpperCase() + currentLesson.type.slice(1)}
                  </Badge>
                  <h1 className="text-3xl font-bold mb-2">{currentLesson.title}</h1>
                  {currentLesson.description && (
                    <p className="text-muted-foreground">{currentLesson.description}</p>
                  )}
                </div>

                {currentLesson.type === "video" && currentLesson.videoUrl && (
                  <div className="mb-8">
                    <VideoPlayer
                      url={currentLesson.videoUrl}
                      onComplete={handleCompleteLesson}
                    />
                  </div>
                )}

                {currentLesson.type === "text" && currentLesson.content && (
                  <Card className="p-8 mb-8 prose dark:prose-invert max-w-none">
                    <div dangerouslySetInnerHTML={{ __html: currentLesson.content }} />
                  </Card>
                )}

                {currentLesson.type === "quiz" && quiz && (
                  <QuizComponent
                    quiz={quiz}
                    onComplete={() => {
                      handleCompleteLesson();
                    }}
                  />
                )}

                {currentLesson.resources && currentLesson.resources.length > 0 && (
                  <Card className="p-6 mb-8">
                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      Resources
                    </h3>
                    <div className="space-y-2">
                      {currentLesson.resources.map((resource) => (
                        <a
                          key={resource.id}
                          href={resource.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 p-3 rounded-lg hover-elevate"
                          data-testid={`link-resource-${resource.id}`}
                        >
                          <Download className="h-4 w-4 text-muted-foreground" />
                          <span>{resource.title}</span>
                          {resource.fileType && (
                            <Badge variant="secondary" className="ml-auto">
                              {resource.fileType}
                            </Badge>
                          )}
                        </a>
                      ))}
                    </div>
                  </Card>
                )}

                <div className="flex items-center justify-between gap-4 pt-6 border-t">
                  {previousLesson ? (
                    <Button
                      variant="outline"
                      onClick={() => setCurrentLessonId(previousLesson.id)}
                      className="gap-2"
                      data-testid="button-previous-lesson"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span className="hidden sm:inline">Previous</span>
                    </Button>
                  ) : (
                    <div />
                  )}

                  <Button
                    onClick={handleCompleteLesson}
                    disabled={isLessonCompleted(currentLessonId!) || completeLessonMutation.isPending}
                    className="gap-2"
                    data-testid="button-complete-lesson"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {isLessonCompleted(currentLessonId!) ? "Completed" : "Mark Complete"}
                  </Button>

                  {nextLesson ? (
                    <Button
                      onClick={handleNavigateNext}
                      className="gap-2"
                      data-testid="button-next-lesson"
                    >
                      <span className="hidden sm:inline">Next</span>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Link href={`/course/${courseId}`}>
                      <Button variant="outline" data-testid="button-finish-course">
                        Finish Course
                      </Button>
                    </Link>
                  )}
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
