import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Home from "@/pages/Home";
import Explore from "@/pages/Explore";
import CoursePreview from "@/pages/CoursePreview";
import Learn from "@/pages/Learn";
import MyCourses from "@/pages/MyCourses";
import CreatorDashboard from "@/pages/CreatorDashboard";
import CreatorCourseList from "@/pages/CreatorCourseList";
import CourseBuilder from "@/pages/CourseBuilder";
import LessonEditor from "@/pages/LessonEditor";
import CourseDiscussion from "@/pages/CourseDiscussion";
import Settings from "@/pages/Settings";
import BecomeCreator from "@/pages/BecomeCreator";

function AuthenticatedHome() {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  return user ? <Home /> : <Landing />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={AuthenticatedHome} />
      <Route path="/explore" component={Explore} />
      <Route path="/course/:courseId" component={CoursePreview} />
      <Route path="/course/:courseId/discussion" component={CourseDiscussion} />
      <Route path="/learn/:courseId" component={Learn} />
      <Route path="/my-courses" component={MyCourses} />
      <Route path="/creator" component={CreatorDashboard} />
      <Route path="/creator/courses" component={CreatorCourseList} />
      <Route path="/creator/courses/new" component={CourseBuilder} />
      <Route path="/creator/courses/:courseId" component={CourseBuilder} />
      <Route path="/creator/courses/:courseId/lessons/:lessonId" component={LessonEditor} />
      <Route path="/settings" component={Settings} />
      <Route path="/become-creator" component={BecomeCreator} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
