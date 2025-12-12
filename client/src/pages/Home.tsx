import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CourseCard } from "@/components/CourseCard";
import { StatCard } from "@/components/StatCard";
import { EmptyState } from "@/components/EmptyState";
import { LoadingPage } from "@/components/LoadingSpinner";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { UserAvatar } from "@/components/UserAvatar";
import {
  BookOpen,
  GraduationCap,
  Trophy,
  Clock,
  Plus,
  LogOut,
  Settings,
  LayoutDashboard,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Course, Enrollment } from "@shared/schema";

export default function Home() {
  const { user } = useAuth();

  const { data: enrollments, isLoading: enrollmentsLoading } = useQuery<
    (Enrollment & { course: Course })[]
  >({
    queryKey: ["/api/enrollments"],
  });

  const { data: featuredCourses, isLoading: coursesLoading } = useQuery<Course[]>({
    queryKey: ["/api/courses", { status: "published", limit: 6 }],
  });

  const isCreator = user?.role === "creator" || user?.role === "admin";

  if (enrollmentsLoading || coursesLoading) {
    return <LoadingPage />;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            <Logo />
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/">
                <a className="text-sm font-medium">Home</a>
              </Link>
              <Link href="/explore">
                <a className="text-sm font-medium text-muted-foreground hover:text-foreground">
                  Explore
                </a>
              </Link>
              <Link href="/my-courses">
                <a className="text-sm font-medium text-muted-foreground hover:text-foreground">
                  My Courses
                </a>
              </Link>
            </nav>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0">
                    <UserAvatar user={user} size="md" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="flex items-center justify-start gap-2 p-2">
                    <div className="flex flex-col space-y-1 leading-none">
                      <p className="font-medium">
                        {user?.firstName} {user?.lastName}
                      </p>
                      <p className="w-[200px] truncate text-sm text-muted-foreground">
                        {user?.email}
                      </p>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  {isCreator && (
                    <Link href="/creator">
                      <DropdownMenuItem>
                        <LayoutDashboard className="mr-2 h-4 w-4" />
                        Creator Dashboard
                      </DropdownMenuItem>
                    </Link>
                  )}
                  <Link href="/settings">
                    <DropdownMenuItem>
                      <Settings className="mr-2 h-4 w-4" />
                      Settings
                    </DropdownMenuItem>
                  </Link>
                  <DropdownMenuSeparator />
                  <a href="/api/logout">
                    <DropdownMenuItem>
                      <LogOut className="mr-2 h-4 w-4" />
                      Log out
                    </DropdownMenuItem>
                  </a>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            Welcome back, {user?.firstName || "Learner"}!
          </h1>
          <p className="text-muted-foreground">
            Continue your learning journey or explore new courses.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <StatCard
            icon={BookOpen}
            label="Enrolled Courses"
            value={enrollments?.length || 0}
          />
          <StatCard
            icon={GraduationCap}
            label="Completed"
            value={enrollments?.filter((e) => e.status === "completed").length || 0}
          />
          <StatCard
            icon={Trophy}
            label="Certificates"
            value={0}
          />
          <StatCard
            icon={Clock}
            label="Hours Learned"
            value="0"
          />
        </div>

        {isCreator && (
          <Card className="p-6 mb-12 bg-gradient-to-r from-primary/10 to-accent/10">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold mb-1">Creator Mode</h2>
                <p className="text-muted-foreground">
                  Create and manage your courses from the creator dashboard.
                </p>
              </div>
              <Link href="/creator">
                <Button className="gap-2" data-testid="button-creator-dashboard">
                  <LayoutDashboard className="h-4 w-4" />
                  Go to Dashboard
                </Button>
              </Link>
            </div>
          </Card>
        )}

        {enrollments && enrollments.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Continue Learning</h2>
              <Link href="/my-courses">
                <Button variant="ghost" className="gap-2">
                  View All
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {enrollments.slice(0, 3).map((enrollment) => (
                <CourseCard
                  key={enrollment.id}
                  course={enrollment.course}
                  variant="enrolled"
                  progress={enrollment.progress || 0}
                />
              ))}
            </div>
          </section>
        )}

        {(!enrollments || enrollments.length === 0) && (
          <Card className="p-8 mb-12">
            <EmptyState
              icon={BookOpen}
              title="No courses yet"
              description="Start your learning journey by exploring our course catalog."
              actionLabel="Explore Courses"
              onAction={() => (window.location.href = "/explore")}
            />
          </Card>
        )}

        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Featured Courses</h2>
            <Link href="/explore">
              <Button variant="ghost" className="gap-2">
                View All
              </Button>
            </Link>
          </div>
          {featuredCourses && featuredCourses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredCourses.map((course) => (
                <CourseCard key={course.id} course={course} variant="catalog" />
              ))}
            </div>
          ) : (
            <Card className="p-8">
              <EmptyState
                icon={BookOpen}
                title="No courses available"
                description="Check back soon for new courses!"
              />
            </Card>
          )}
        </section>

        {!isCreator && (
          <section className="mt-12">
            <Card className="p-8 text-center bg-gradient-to-r from-primary/10 to-accent/10">
              <h2 className="text-2xl font-bold mb-2">Become a Creator</h2>
              <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
                Share your knowledge with the world. Create courses, build a community, and earn money doing what you love.
              </p>
              <Link href="/become-creator">
                <Button size="lg" className="gap-2" data-testid="button-become-creator">
                  <Plus className="h-5 w-5" />
                  Start Creating
                </Button>
              </Link>
            </Card>
          </section>
        )}
      </main>
    </div>
  );
}
