import { BookOpen } from "lucide-react";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
}

export function Logo({ size = "md", showText = true }: LogoProps) {
  const sizes = {
    sm: "h-6 w-6",
    md: "h-8 w-8",
    lg: "h-10 w-10",
  };

  const textSizes = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl",
  };

  return (
    <div className="flex items-center gap-2">
      <div className="relative">
        <div className="bg-primary rounded-lg p-1.5">
          <BookOpen className={`${sizes[size]} text-primary-foreground`} />
        </div>
      </div>
      {showText && (
        <span className={`font-bold ${textSizes[size]} tracking-tight`}>
          Nesion
        </span>
      )}
    </div>
  );
}
