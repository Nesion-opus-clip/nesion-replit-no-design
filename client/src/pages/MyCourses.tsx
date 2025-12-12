import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CourseCard } from "@/components/CourseCard";
import { EmptyState } from "@/components/EmptyState";
import { LoadingPage } from "@/components/LoadingSpinner";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { UserAvatar } from "@/components/UserAvatar";
import { useAuth } from "@/hooks/useAuth";
import {
  BookOpen,
  GraduationCap,
  Search,
  LayoutDashboard,
  Settings,
  LogOut,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import type { Course, Enrollment } from "@shared/schema";

type EnrollmentWithCourse = Enrollment & { course: Course };

export default function MyCourses() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: enrollments, isLoading } = useQuery<EnrollmentWithCourse[]>({
    queryKey: ["/api/enrollments"],
  });

  const isCreator = user?.role === "creator" || user?.role === "admin";

  const activeEnrollments = enrollments?.filter((e) => e.status === "active") || [];
  const completedEnrollments = enrollments?.filter((e) => e.status === "completed") || [];

  const filterCourses = (courses: EnrollmentWithCourse[]) => {
    if (!searchQuery.trim()) return courses;
    return courses.filter((e) =>
      e.course.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  if (isLoading) {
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
                <a className="text-sm font-medium text-muted-foreground hover:text-foreground">
                  Home
                </a>
              </Link>
              <Link href="/explore">
                <a className="text-sm font-medium text-muted-foreground hover:text-foreground">
                  Explore
                </a>
              </Link>
              <Link href="/my-courses">
                <a className="text-sm font-medium">My Courses</a>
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
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">My Courses</h1>
            <p className="text-muted-foreground">
              Track your progress and continue learning
            </p>
          </div>
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search-courses"
            />
          </div>
        </div>

        <Tabs defaultValue="in-progress" className="space-y-6">
          <TabsList>
            <TabsTrigger value="in-progress" className="gap-2" data-testid="tab-in-progress">
              <BookOpen className="h-4 w-4" />
              In Progress ({activeEnrollments.length})
            </TabsTrigger>
            <TabsTrigger value="completed" className="gap-2" data-testid="tab-completed">
              <GraduationCap className="h-4 w-4" />
              Completed ({completedEnrollments.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="in-progress">
            {filterCourses(activeEnrollments).length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filterCourses(activeEnrollments).map((enrollment) => (
                  <CourseCard
                    key={enrollment.id}
                    course={enrollment.course}
                    variant="enrolled"
                    progress={enrollment.progress || 0}
                  />
                ))}
              </div>
            ) : (
              <Card className="p-8">
                <EmptyState
                  icon={BookOpen}
                  title={searchQuery ? "No courses found" : "No courses in progress"}
                  description={
                    searchQuery
                      ? "Try a different search term"
                      : "Start learning something new today!"
                  }
                  actionLabel="Explore Courses"
                  onAction={() => (window.location.href = "/explore")}
                />
              </Card>
            )}
          </TabsContent>

          <TabsContent value="completed">
            {filterCourses(completedEnrollments).length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filterCourses(completedEnrollments).map((enrollment) => (
                  <CourseCard
                    key={enrollment.id}
                    course={enrollment.course}
                    variant="enrolled"
                    progress={100}
                  />
                ))}
              </div>
            ) : (
              <Card className="p-8">
                <EmptyState
                  icon={GraduationCap}
                  title={searchQuery ? "No courses found" : "No completed courses yet"}
                  description={
                    searchQuery
                      ? "Try a different search term"
                      : "Keep learning and complete your first course!"
                  }
                />
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
