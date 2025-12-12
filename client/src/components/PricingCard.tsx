import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";

interface PricingCardProps {
  title: string;
  price: string;
  period?: string;
  description: string;
  features: string[];
  commission: string;
  isPopular?: boolean;
  buttonLabel?: string;
  onSelect?: () => void;
}

export function PricingCard({
  title,
  price,
  period = "/month",
  description,
  features,
  commission,
  isPopular = false,
  buttonLabel = "Get Started",
  onSelect,
}: PricingCardProps) {
  return (
    <Card
      className={`p-8 relative ${
        isPopular ? "border-primary border-2" : ""
      }`}
    >
      {isPopular && (
        <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
          Most Popular
        </Badge>
      )}

      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold mb-2">{title}</h3>
        <p className="text-muted-foreground text-sm mb-4">{description}</p>
        <div className="flex items-baseline justify-center gap-1">
          <span className="text-4xl font-bold">{price}</span>
          {period && <span className="text-muted-foreground">{period}</span>}
        </div>
        <p className="text-sm text-muted-foreground mt-2">+ {commission} commission</p>
      </div>

      <ul className="space-y-3 mb-8">
        {features.map((feature, index) => (
          <li key={index} className="flex items-start gap-3">
            <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
            <span className="text-sm">{feature}</span>
          </li>
        ))}
      </ul>

      <Button
        onClick={onSelect}
        variant={isPopular ? "default" : "outline"}
        className="w-full"
        data-testid={`button-select-${title.toLowerCase().replace(/\s/g, "-")}`}
      >
        {buttonLabel}
      </Button>
    </Card>
  );
}
