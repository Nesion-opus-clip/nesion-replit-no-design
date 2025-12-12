import { Video, FileText, HelpCircle, File, Check, Lock, Play } from "lucide-react";
import type { Lesson } from "@shared/schema";

interface LessonItemProps {
  lesson: Lesson;
  isCompleted?: boolean;
  isLocked?: boolean;
  isActive?: boolean;
  onClick?: () => void;
}

export function LessonItem({ lesson, isCompleted, isLocked, isActive, onClick }: LessonItemProps) {
  const getIcon = () => {
    if (isLocked) return Lock;
    if (lesson.type === "video") return Video;
    if (lesson.type === "text") return FileText;
    if (lesson.type === "quiz") return HelpCircle;
    return File;
  };

  const Icon = getIcon();

  const formatDuration = (seconds: number | null) => {
    if (!seconds) return "";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <button
      onClick={onClick}
      disabled={isLocked}
      className={`w-full flex items-center gap-4 p-4 rounded-lg text-left transition-colors ${
        isActive
          ? "bg-primary/10 border-l-4 border-primary"
          : isLocked
          ? "opacity-50 cursor-not-allowed"
          : "hover-elevate"
      }`}
      data-testid={`lesson-item-${lesson.id}`}
    >
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
          isCompleted
            ? "bg-green-500 text-white"
            : isActive
            ? "bg-primary text-primary-foreground"
            : "bg-muted"
        }`}
      >
        {isCompleted ? (
          <Check className="h-4 w-4" />
        ) : isActive ? (
          <Play className="h-4 w-4" />
        ) : (
          <Icon className="h-4 w-4" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className={`font-medium truncate ${isActive ? "text-primary" : ""}`}>
          {lesson.title}
        </p>
        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
          <span className="capitalize">{lesson.type}</span>
          {lesson.duration && (
            <>
              <span className="text-muted-foreground/50">•</span>
              <span>{formatDuration(lesson.duration)}</span>
            </>
          )}
          {lesson.isFree && (
            <>
              <span className="text-muted-foreground/50">•</span>
              <span className="text-green-600 dark:text-green-400">Free Preview</span>
            </>
          )}
        </div>
      </div>
    </button>
  );
}
