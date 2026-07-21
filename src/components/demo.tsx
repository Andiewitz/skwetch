"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";

function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onComplete, 2000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-white">
      <h1 className="mb-8 font-[family-name:var(--font-jakarta)] text-2xl font-bold tracking-tight text-foreground">
        Skwetch
      </h1>
      <div className="flex space-x-2">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={cn(
              "h-2 w-2 rounded-full bg-foreground animate-wave",
              i === 0 && "animate-wave-delay-0",
              i === 1 && "animate-wave-delay-1",
              i === 2 && "animate-wave-delay-2",
            )}
          />
        ))}
      </div>
    </div>
  );
}

function Onboarding({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(1);

  const stepContent = [
    {
      title: "Welcome to Skwetch",
      description:
        "A clean workspace to design, plan, and ship your projects — all in one place.",
      image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=382&h=216&fit=crop",
    },
    {
      title: "Organize Your Work",
      description:
        "Track projects, manage tasks, and collaborate with your team effortlessly.",
      image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=382&h=216&fit=crop",
    },
    {
      title: "Ship Faster",
      description:
        "Streamlined workflows help you move from idea to launch without the friction.",
      image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=382&h=216&fit=crop",
    },
    {
      title: "You're All Set",
      description:
        "Dive into your dashboard and start building something great today.",
      image: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=382&h=216&fit=crop",
    },
  ];

  const totalSteps = stepContent.length;

  const handleContinue = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    }
  };

  return (
    <Dialog
      defaultOpen
      onOpenChange={(open) => {
        if (!open) onComplete();
      }}
    >
      <DialogContent className="gap-0 border-border p-0 sm:max-w-[420px] sm:rounded-2xl [&>button:last-child]:text-white">
        <div className="p-2">
          <img
            className="w-full rounded-xl object-cover"
            src={stepContent[step - 1].image}
            width={382}
            height={216}
            alt="illustration"
          />
        </div>
        <div className="space-y-6 px-6 pb-6 pt-2">
          <DialogHeader>
            <DialogTitle className="font-[family-name:var(--font-jakarta)] text-lg">
              {stepContent[step - 1].title}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              {stepContent[step - 1].description}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex justify-center space-x-1.5 max-sm:order-1">
              {[...Array(totalSteps)].map((_, index) => (
                <div
                  key={index}
                  className={cn(
                    "h-1.5 w-1.5 rounded-full transition-colors",
                    index + 1 === step ? "bg-foreground" : "bg-border",
                  )}
                />
              ))}
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="ghost" className="text-muted-foreground">
                  Skip
                </Button>
              </DialogClose>
              {step < totalSteps ? (
                <Button className="group bg-foreground text-primary-foreground hover:bg-foreground/90" type="button" onClick={handleContinue}>
                  Continue
                  <ArrowRight
                    className="-me-1 ms-2 opacity-60 transition-transform group-hover:translate-x-0.5"
                    size={16}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </Button>
              ) : (
                <DialogClose asChild>
                  <Button type="button" className="bg-foreground text-primary-foreground hover:bg-foreground/90">
                    Get Started
                  </Button>
                </DialogClose>
              )}
            </DialogFooter>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function Component() {
  const [loading, setLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(true);

  if (loading) {
    return <LoadingScreen onComplete={() => setLoading(false)} />;
  }

  if (showOnboarding) {
    return <Onboarding onComplete={() => setShowOnboarding(false)} />;
  }

  return null;
}