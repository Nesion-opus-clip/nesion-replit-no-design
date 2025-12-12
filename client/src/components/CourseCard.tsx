import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, Clock, BarChart3 } from "lucide-react";
import { Link } from "wouter";
import type { Course, User } from "@shared/schema";
import { UserAvatar } from "./UserAvatar";

interface CourseCardProps {
  course: Course & { creator?: User; enrollmentCount?: number };
  variant?: "catalog" | "enrolled" | "creator";
  progress?: number;
}

export function CourseCard({ course, variant = "catalog", progress }: CourseCardProps) {
  const formatPrice = (price: string | null) => {
    if (!price || parseFloat(price) === 0) return "Free";
    return `$${parseFloat(price).toFixed(2)}`;
  };

  const formatDuration = (minutes: number | null) => {
    if (!minutes) return "N/A";
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m`;
  };

  return (
    <Card className="overflow-hidden hover-elevate" data-testid={`card-course-${course.id}`}>
      <div className="aspect-video relative overflow-hidden bg-muted">
        {course.thumbnailUrl ? (
          <img
            src={course.thumbnailUrl}
            alt={course.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
            <span className="text-4xl font-bold text-primary/30">{course.title[0]}</span>
          </div>
        )}
        {course.status === "draft" && (
          <Badge variant="secondary" className="absolute top-3 right-3">
            Draft
          </Badge>
        )}
        {course.isFree && (
          <Badge className="absolute top-3 left-3 bg-green-500 text-white">
            Free
          </Badge>
        )}
      </div>
      <div className="p-6">
        <div className="flex items-center gap-2 mb-3">
          {course.category && (
            <Badge variant="outline" className="text-xs">
              {course.category}
            </Badge>
          )}
          {course.difficulty && (
            <Badge variant="outline" className="text-xs">
              {course.difficulty}
            </Badge>
          )}
        </div>
        <h3 className="text-xl font-semibold mb-2 line-clamp-2">{course.title}</h3>
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
          {course.shortDescription || course.description}
        </p>
        
        {variant === "enrolled" && progress !== undefined && (
          <div className="mb-4">
            <div className="flex items-center justify-between text-sm mb-1">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-medium">{progress}%</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
          {course.enrollmentCount !== undefined && (
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              <span>{course.enrollmentCount}</span>
            </div>
          )}
          {course.duration && (
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>{formatDuration(course.duration)}</span>
            </div>
          )}
          {course.difficulty && (
            <div className="flex items-center gap-1">
              <BarChart3 className="h-4 w-4" />
              <span>{course.difficulty}</span>
            </div>
          )}
        </div>

        {course.creator && (
          <div className="flex items-center gap-2 mb-4">
            <UserAvatar user={course.creator} size="sm" />
            <span className="text-sm text-muted-foreground">
              {course.creator.firstName} {course.creator.lastName}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between gap-4">
          {variant === "catalog" && (
            <>
              <span className="text-xl font-bold">{formatPrice(course.price)}</span>
              <Link href={`/course/${course.id}`}>
                <Button data-testid={`button-view-course-${course.id}`}>
                  View Course
                </Button>
              </Link>
            </>
          )}
          {variant === "enrolled" && (
            <Link href={`/learn/${course.id}`} className="w-full">
              <Button className="w-full" data-testid={`button-continue-${course.id}`}>
                {progress === 0 ? "Start Learning" : "Continue"}
              </Button>
            </Link>
          )}
          {variant === "creator" && (
            <Link href={`/creator/courses/${course.id}`} className="w-full">
              <Button variant="outline" className="w-full" data-testid={`button-edit-course-${course.id}`}>
                Manage Course
              </Button>
            </Link>
          )}
        </div>
      </div>
    </Card>
  );
}
