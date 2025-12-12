import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PricingCard } from "@/components/PricingCard";
import {
  BookOpen,
  Users,
  BarChart3,
  Shield,
  Zap,
  Globe,
  Play,
  Star,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

export default function Landing() {
  const features = [
    {
      icon: BookOpen,
      title: "Course Builder",
      description:
        "Drag-and-drop interface to create stunning courses with video, text, quizzes, and more.",
    },
    {
      icon: Users,
      title: "Community",
      description:
        "Build engaged communities around your courses with discussions and direct messaging.",
    },
    {
      icon: BarChart3,
      title: "Analytics",
      description:
        "Track student progress, engagement, and revenue with detailed analytics dashboards.",
    },
    {
      icon: Shield,
      title: "Secure Payments",
      description:
        "Accept payments globally with built-in fraud protection and automatic payouts.",
    },
    {
      icon: Zap,
      title: "Fast & Reliable",
      description:
        "Lightning-fast content delivery with global CDN and 99.9% uptime guarantee.",
    },
    {
      icon: Globe,
      title: "Multi-Language",
      description:
        "Reach global audiences with support for multiple languages and currencies.",
    },
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Fitness Coach",
      content:
        "Nesion transformed my business. I went from 50 to 5,000 students in just 6 months!",
      rating: 5,
    },
    {
      name: "Michael Chen",
      role: "Software Developer",
      content:
        "The platform is incredibly intuitive. I had my first course up and running in a single afternoon.",
      rating: 5,
    },
    {
      name: "Emma Williams",
      role: "Language Teacher",
      content:
        "The community features are amazing. My students love the interactive discussions.",
      rating: 5,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            <Logo />
            <nav className="hidden md:flex items-center gap-6">
              <a href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                Features
              </a>
              <a href="#pricing" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                Pricing
              </a>
              <a href="#testimonials" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                Testimonials
              </a>
            </nav>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <a href="/api/login">
                <Button variant="ghost" data-testid="button-login">
                  Log In
                </Button>
              </a>
              <a href="/api/login">
                <Button data-testid="button-get-started">Get Started</Button>
              </a>
            </div>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden py-20 sm:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight mb-6">
              Create, Sell, and Scale Your{" "}
              <span className="text-primary">Online Courses</span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              The all-in-one platform for creators to build courses, grow communities, and monetize their expertise. No monthly fees - just a small commission on sales.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a href="/api/login">
                <Button size="lg" className="gap-2" data-testid="button-start-free">
                  Start for Free
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </a>
              <Button size="lg" variant="outline" className="gap-2">
                <Play className="h-5 w-5" />
                Watch Demo
              </Button>
            </div>
            <div className="flex items-center justify-center gap-6 mt-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <span>No credit card required</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <span>Free forever plan</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <span>Cancel anytime</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Everything You Need to Succeed
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Powerful tools to create, market, and sell your courses without the complexity.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <Card key={feature.title} className="p-6 hover-elevate">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Choose the plan that works best for you. All plans include unlimited courses and students.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <PricingCard
              title="Free"
              price="$0"
              period=""
              description="Perfect for getting started"
              commission="10%"
              features={[
                "Unlimited courses",
                "Unlimited students",
                "Video hosting",
                "Basic analytics",
                "Community features",
                "Email support",
              ]}
            />
            <PricingCard
              title="Pro"
              price="$79"
              description="For serious creators"
              commission="3%"
              isPopular
              features={[
                "Everything in Free",
                "Priority support",
                "Advanced analytics",
                "Custom branding",
                "Drip content",
                "Certificates",
                "Affiliate program",
              ]}
            />
            <PricingCard
              title="Enterprise"
              price="$199"
              description="For large organizations"
              commission="1%"
              features={[
                "Everything in Pro",
                "Dedicated account manager",
                "Custom integrations",
                "White-label options",
                "SLA guarantee",
                "Priority queue",
                "API access",
              ]}
            />
          </div>
        </div>
      </section>

      <section id="testimonials" className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Loved by Creators Worldwide
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Join thousands of creators who have transformed their passion into profit.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial) => (
              <Card key={testimonial.name} className="p-6">
                <div className="flex items-center gap-1 mb-4">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-foreground mb-4">"{testimonial.content}"</p>
                <div>
                  <p className="font-semibold">{testimonial.name}</p>
                  <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Ready to Start Teaching?
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Join thousands of creators who are building their businesses on Nesion.
          </p>
          <a href="/api/login">
            <Button size="lg" className="gap-2" data-testid="button-create-account">
              Create Your Free Account
              <ArrowRight className="h-5 w-5" />
            </Button>
          </a>
        </div>
      </section>

      <footer className="border-t py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <Logo size="sm" />
            <p className="text-sm text-muted-foreground">
              2024 Nesion. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground">
                Privacy
              </a>
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground">
                Terms
              </a>
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground">
                Contact
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
