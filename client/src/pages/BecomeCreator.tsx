import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Sparkles,
  Users,
  DollarSign,
  BarChart3,
  Palette,
  MessageSquare,
  Shield,
  Rocket,
} from "lucide-react";

const features = [
  {
    icon: Palette,
    title: "Course Builder",
    description: "Create beautiful courses with our intuitive drag-and-drop builder",
  },
  {
    icon: Users,
    title: "Student Management",
    description: "Track student progress and engage with your community",
  },
  {
    icon: DollarSign,
    title: "Earn Money",
    description: "Set your prices and earn 80% of each sale",
  },
  {
    icon: BarChart3,
    title: "Analytics",
    description: "Detailed insights into your course performance",
  },
  {
    icon: MessageSquare,
    title: "Discussion Forums",
    description: "Built-in community features for each course",
  },
  {
    icon: Shield,
    title: "Secure Payments",
    description: "We handle all payment processing securely",
  },
];

const steps = [
  {
    number: 1,
    title: "Create Your Course",
    description: "Use our builder to create engaging content with videos, text, and quizzes",
  },
  {
    number: 2,
    title: "Set Your Price",
    description: "Choose your pricing strategy - free, one-time, or subscription",
  },
  {
    number: 3,
    title: "Publish & Earn",
    description: "Launch your course and start earning from day one",
  },
];

export default function BecomeCreator() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [agreed, setAgreed] = useState(false);

  const upgradeMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/user/become-creator");
    },
    onSuccess: () => {
      toast({
        title: "Welcome to the creator program!",
        description: "You can now create and publish courses.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      navigate("/creator");
    },
    onError: () => {
      toast({ title: "Failed to upgrade account", variant: "destructive" });
    },
  });

  const isCreator = user?.role === "creator" || user?.role === "admin";

  if (isCreator) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="p-8 text-center max-w-md">
          <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center mx-auto mb-4">
            <Check className="h-8 w-8 text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-2xl font-bold mb-2">You're Already a Creator!</h2>
          <p className="text-muted-foreground mb-6">
            You have full access to the creator dashboard and can start creating courses.
          </p>
          <Link href="/creator">
            <Button className="gap-2" data-testid="button-go-to-dashboard">
              Go to Dashboard
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <Logo />
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main>
        <section className="py-16 lg:py-24">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Badge className="mb-4 gap-1">
              <Sparkles className="h-3 w-3" />
              Creator Program
            </Badge>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Share Your Knowledge,{" "}
              <span className="text-primary">Earn While You Teach</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Join thousands of creators who are turning their expertise into income.
              Create courses, build a community, and make a difference.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Button size="lg" className="gap-2" onClick={() => document.getElementById('cta')?.scrollIntoView({ behavior: 'smooth' })} data-testid="button-get-started">
                Get Started
                <ArrowRight className="h-5 w-5" />
              </Button>
              <Link href="/explore">
                <Button size="lg" variant="outline">
                  Browse Courses
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section className="py-16 bg-muted/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-center mb-12">
              Everything You Need to Succeed
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature) => (
                <Card key={feature.title} className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-center mb-12">
              How It Works
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {steps.map((step, index) => (
                <div key={step.number} className="text-center">
                  <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                    {step.number}
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                  {index < steps.length - 1 && (
                    <ArrowRight className="h-6 w-6 text-muted-foreground mx-auto mt-4 hidden md:block" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 bg-muted/50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <Card className="p-8 text-center">
              <h2 className="text-3xl font-bold mb-4">Creator Commission</h2>
              <div className="flex items-center justify-center gap-4 mb-6">
                <div className="text-center">
                  <p className="text-5xl font-bold text-primary">80%</p>
                  <p className="text-muted-foreground">You Keep</p>
                </div>
                <div className="text-4xl text-muted-foreground">/</div>
                <div className="text-center">
                  <p className="text-5xl font-bold text-muted-foreground">20%</p>
                  <p className="text-muted-foreground">Platform Fee</p>
                </div>
              </div>
              <p className="text-muted-foreground max-w-md mx-auto">
                Keep 80% of every sale. We only take 20% to cover payment processing,
                hosting, and platform maintenance.
              </p>
            </Card>
          </div>
        </section>

        <section id="cta" className="py-16">
          <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8">
            <Card className="p-8">
              <div className="text-center mb-8">
                <Rocket className="h-12 w-12 text-primary mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2">Ready to Start Creating?</h2>
                <p className="text-muted-foreground">
                  Upgrade your account to access creator tools
                </p>
              </div>

              <div className="space-y-4 mb-6">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
                  <Check className="h-5 w-5 text-green-500" />
                  <span>Unlimited course creation</span>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
                  <Check className="h-5 w-5 text-green-500" />
                  <span>Built-in video hosting</span>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
                  <Check className="h-5 w-5 text-green-500" />
                  <span>Student analytics dashboard</span>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
                  <Check className="h-5 w-5 text-green-500" />
                  <span>Community discussion forums</span>
                </div>
              </div>

              <div className="flex items-center gap-2 mb-6">
                <Checkbox
                  id="terms"
                  checked={agreed}
                  onCheckedChange={(checked) => setAgreed(checked as boolean)}
                  data-testid="checkbox-agree"
                />
                <label htmlFor="terms" className="text-sm text-muted-foreground">
                  I agree to the{" "}
                  <a href="#" className="text-primary hover:underline">
                    Creator Terms of Service
                  </a>{" "}
                  and{" "}
                  <a href="#" className="text-primary hover:underline">
                    Revenue Share Agreement
                  </a>
                </label>
              </div>

              <Button
                className="w-full gap-2"
                size="lg"
                disabled={!agreed || upgradeMutation.isPending}
                onClick={() => upgradeMutation.mutate()}
                data-testid="button-become-creator"
              >
                {upgradeMutation.isPending ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" />
                    Become a Creator
                  </>
                )}
              </Button>
            </Card>
          </div>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
          <p>Have questions? Contact us at support@nesion.com</p>
        </div>
      </footer>
    </div>
  );
}
