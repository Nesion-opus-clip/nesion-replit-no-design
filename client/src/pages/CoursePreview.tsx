import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { UserAvatar } from "@/components/UserAvatar";
import { LessonItem } from "@/components/LessonItem";
import { LoadingPage } from "@/components/LoadingSpinner";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Users,
  Clock,
  BarChart3,
  CheckCircle2,
  Play,
  FileText,
  HelpCircle,
  ArrowLeft,
  Share2,
  Heart,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { Course, User, Module, Lesson, Enrollment } from "@shared/schema";

type CourseWithDetails = Course & {
  creator: User;
  modules: (Module & { lessons: Lesson[] })[];
  enrollmentCount: number;
};

export default function CoursePreview() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();

  const { data: course, isLoading } = useQuery<CourseWithDetails>({
    queryKey: ["/api/courses", id],
  });

  const { data: enrollment } = useQuery<Enrollment>({
    queryKey: ["/api/enrollments/course", id],
    enabled: isAuthenticated,
  });

  const enrollMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/enrollments", { courseId: id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/enrollments"] });
      toast({
        title: "Enrolled successfully!",
        description: "You can now access all course content.",
      });
      setLocation(`/learn/${id}`);
    },
    onError: (error) => {
      toast({
        title: "Enrollment failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleEnroll = () => {
    if (!isAuthenticated) {
      window.location.href = "/api/login";
      return;
    }
    enrollMutation.mutate();
  };

  if (isLoading) {
    return <LoadingPage />;
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center">
          <h2 className="text-xl font-semibold mb-2">Course not found</h2>
          <p className="text-muted-foreground mb-4">
            The course you're looking for doesn't exist or has been removed.
          </p>
          <Link href="/explore">
            <Button>Explore Courses</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const totalLessons = course.modules.reduce(
    (acc, m) => acc + m.lessons.length,
    0
  );
  const totalDuration = course.modules.reduce(
    (acc, m) => acc + m.lessons.reduce((a, l) => a + (l.duration || 0), 0),
    0
  );

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const formatPrice = (price: string | null) => {
    if (!price || parseFloat(price) === 0) return "Free";
    return `$${parseFloat(price).toFixed(2)}`;
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            <div className="flex items-center gap-4">
              <Link href="/explore">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/">
                <Logo />
              </Link>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              {user ? (
                <UserAvatar user={user} size="md" />
              ) : (
                <a href="/api/login">
                  <Button>Log In</Button>
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="bg-gradient-to-b from-muted/50 to-background py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-2 mb-4 flex-wrap">
                {course.category && (
                  <Badge variant="outline">{course.category}</Badge>
                )}
                {course.difficulty && (
                  <Badge variant="outline">{course.difficulty}</Badge>
                )}
              </div>
              <h1 className="text-3xl lg:text-4xl font-bold mb-4">
                {course.title}
              </h1>
              <p className="text-lg text-muted-foreground mb-6">
                {course.shortDescription || course.description}
              </p>

              <div className="flex items-center gap-6 text-sm text-muted-foreground mb-6 flex-wrap">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  <span>{course.enrollmentCount || 0} students</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  <span>{formatDuration(totalDuration)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  <span>{totalLessons} lessons</span>
                </div>
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  <span>{course.difficulty || "All levels"}</span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <UserAvatar user={course.creator} size="lg" />
                <div>
                  <p className="font-semibold">
                    {course.creator.firstName} {course.creator.lastName}
                  </p>
                  <p className="text-sm text-muted-foreground">Instructor</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-1">
              <Card className="p-6 sticky top-24">
                {course.thumbnailUrl ? (
                  <img
                    src={course.thumbnailUrl}
                    alt={course.title}
                    className="aspect-video w-full rounded-lg mb-6 object-cover"
                  />
                ) : (
                  <div className="aspect-video w-full rounded-lg mb-6 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                    <Play className="h-12 w-12 text-primary/50" />
                  </div>
                )}

                <div className="text-center mb-6">
                  <p className="text-3xl font-bold mb-2">
                    {formatPrice(course.price)}
                  </p>
                  {course.price && parseFloat(course.price) > 0 && (
                    <p className="text-sm text-muted-foreground">
                      One-time payment
                    </p>
                  )}
                </div>

                {enrollment ? (
                  <Link href={`/learn/${course.id}`}>
                    <Button className="w-full" size="lg" data-testid="button-go-to-course">
                      <Play className="h-5 w-5 mr-2" />
                      Go to Course
                    </Button>
                  </Link>
                ) : (
                  <Button
                    className="w-full"
                    size="lg"
                    onClick={handleEnroll}
                    disabled={enrollMutation.isPending}
                    data-testid="button-enroll"
                  >
                    {enrollMutation.isPending ? "Enrolling..." : "Enroll Now"}
                  </Button>
                )}

                <div className="flex items-center gap-2 mt-4">
                  <Button variant="outline" className="flex-1" size="sm">
                    <Heart className="h-4 w-4 mr-2" />
                    Save
                  </Button>
                  <Button variant="outline" className="flex-1" size="sm">
                    <Share2 className="h-4 w-4 mr-2" />
                    Share
                  </Button>
                </div>

                <Separator className="my-6" />

                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>Full lifetime access</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>Access on mobile and desktop</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>Certificate of completion</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {course.description && (
              <section className="mb-12">
                <h2 className="text-2xl font-bold mb-4">About This Course</h2>
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <p className="whitespace-pre-wrap">{course.description}</p>
                </div>
              </section>
            )}

            <section>
              <h2 className="text-2xl font-bold mb-4">Course Content</h2>
              <p className="text-muted-foreground mb-6">
                {course.modules.length} modules • {totalLessons} lessons •{" "}
                {formatDuration(totalDuration)} total
              </p>

              <Accordion type="multiple" className="space-y-4">
                {course.modules.map((module, moduleIndex) => (
                  <AccordionItem
                    key={module.id}
                    value={module.id}
                    className="border rounded-lg px-4"
                  >
                    <AccordionTrigger className="hover:no-underline">
                      <div className="flex items-center gap-4 text-left">
                        <span className="text-sm font-medium text-muted-foreground">
                          {moduleIndex + 1}
                        </span>
                        <div>
                          <p className="font-semibold">{module.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {module.lessons.length} lessons
                          </p>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-2 pt-2">
                        {module.lessons.map((lesson) => (
                          <LessonItem
                            key={lesson.id}
                            lesson={lesson}
                            isLocked={!enrollment && !lesson.isFree}
                          />
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </section>
          </div>

          <div className="lg:col-span-1">
            <Card className="p-6">
              <h3 className="font-semibold mb-4">What you'll learn</h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <span className="text-sm">
                    Master the core concepts and fundamentals
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <span className="text-sm">
                    Build real-world projects from scratch
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <span className="text-sm">
                    Learn industry best practices
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <span className="text-sm">
                    Get personalized feedback and support
                  </span>
                </li>
              </ul>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
