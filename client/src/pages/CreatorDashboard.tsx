import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/StatCard";
import { CourseCard } from "@/components/CourseCard";
import { EmptyState } from "@/components/EmptyState";
import { LoadingPage } from "@/components/LoadingSpinner";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { UserAvatar } from "@/components/UserAvatar";
import { useAuth } from "@/hooks/useAuth";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  DollarSign,
  TrendingUp,
  Plus,
  Settings,
  LogOut,
  Home,
  BarChart3,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Course } from "@shared/schema";

const sidebarItems = [
  { title: "Dashboard", url: "/creator", icon: LayoutDashboard },
  { title: "Courses", url: "/creator/courses", icon: BookOpen },
  { title: "Analytics", url: "/creator/analytics", icon: BarChart3 },
  { title: "Settings", url: "/settings", icon: Settings },
];

interface CreatorStats {
  totalCourses: number;
  totalStudents: number;
  totalRevenue: number;
  monthlyRevenue: number;
}

export default function CreatorDashboard() {
  const { user } = useAuth();
  const [location] = useLocation();

  const { data: courses, isLoading: coursesLoading } = useQuery<Course[]>({
    queryKey: ["/api/creator/courses"],
  });

  const { data: stats, isLoading: statsLoading } = useQuery<CreatorStats>({
    queryKey: ["/api/creator/stats"],
  });

  const style = {
    "--sidebar-width": "280px",
    "--sidebar-width-icon": "4rem",
  };

  if (coursesLoading || statsLoading) {
    return <LoadingPage />;
  }

  const recentCourses = courses?.slice(0, 4) || [];

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <Sidebar>
          <SidebarHeader className="p-4">
            <Link href="/">
              <Logo />
            </Link>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Creator Studio</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {sidebarItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={location === item.url}
                      >
                        <Link href={item.url}>
                          <item.icon className="h-4 w-4" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="p-4">
            <Link href="/">
              <Button variant="outline" className="w-full gap-2">
                <Home className="h-4 w-4" />
                Back to App
              </Button>
            </Link>
          </SidebarFooter>
        </Sidebar>

        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between gap-4 p-4 border-b">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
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
          </header>

          <main className="flex-1 overflow-auto p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                  <h1 className="text-3xl font-bold mb-1">Creator Dashboard</h1>
                  <p className="text-muted-foreground">
                    Welcome back, {user?.firstName}! Here's your overview.
                  </p>
                </div>
                <Link href="/creator/courses/new">
                  <Button className="gap-2" data-testid="button-new-course">
                    <Plus className="h-4 w-4" />
                    New Course
                  </Button>
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                <StatCard
                  icon={BookOpen}
                  label="Total Courses"
                  value={stats?.totalCourses || 0}
                />
                <StatCard
                  icon={Users}
                  label="Total Students"
                  value={stats?.totalStudents || 0}
                />
                <StatCard
                  icon={DollarSign}
                  label="Total Revenue"
                  value={`$${(stats?.totalRevenue || 0).toFixed(2)}`}
                />
                <StatCard
                  icon={TrendingUp}
                  label="This Month"
                  value={`$${(stats?.monthlyRevenue || 0).toFixed(2)}`}
                  trend={stats?.monthlyRevenue && stats.monthlyRevenue > 0 ? "+12%" : undefined}
                />
              </div>

              <section>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold">Your Courses</h2>
                  <Link href="/creator/courses">
                    <Button variant="ghost">View All</Button>
                  </Link>
                </div>
                {recentCourses.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {recentCourses.map((course) => (
                      <CourseCard key={course.id} course={course} variant="creator" />
                    ))}
                  </div>
                ) : (
                  <Card className="p-8">
                    <EmptyState
                      icon={BookOpen}
                      title="No courses yet"
                      description="Create your first course and start teaching!"
                      actionLabel="Create Course"
                      onAction={() => (window.location.href = "/creator/courses/new")}
                    />
                  </Card>
                )}
              </section>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
