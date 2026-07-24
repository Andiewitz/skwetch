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
import { useState } from "react";

function Onboarding({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(1);

  const stepContent = [
    {
      title: "Welcome to Skwetch",
      description:
        "A clean workspace to design, plan, and ship your projects — all in one place.",
      color: "#6c63ff",
    },
    {
      title: "Organize Your Work",
      description:
        "Track projects, manage tasks, and collaborate with your team effortlessly.",
      color: "#ff6f61",
    },
    {
      title: "Ship Faster",
      description:
        "Streamlined workflows help you move from idea to launch without the friction.",
      color: "#4fc3f7",
    },
    {
      title: "You're All Set",
      description:
        "Dive into your dashboard and start building something great today.",
      color: "#66bb6a",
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
      <DialogContent className="gap-0 border-border bg-card p-0 sm:max-w-[420px] sm:rounded-2xl">
        <div
          className="flex h-[200px] items-center justify-center rounded-t-2xl"
          style={{ backgroundColor: stepContent[step - 1].color + "22" }}
        >
          <div
            className="h-16 w-16 rounded-2xl"
            style={{ backgroundColor: stepContent[step - 1].color + "44" }}
          />
        </div>
        <div className="space-y-6 px-6 pb-6 pt-4">
          <DialogHeader>
            <DialogTitle className="font-[family-name:var(--font-jakarta)] text-lg text-foreground">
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
                    index + 1 === step ? "bg-foreground" : "bg-border"
                  )}
                />
              ))}
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="ghost"
                  className="text-muted-foreground"
                >
                  Skip
                </Button>
              </DialogClose>
              {step < totalSteps ? (
                <Button
                  className="group bg-foreground text-primary-foreground hover:bg-foreground/90"
                  type="button"
                  onClick={handleContinue}
                >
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
                  <Button
                    type="button"
                    className="bg-foreground text-primary-foreground hover:bg-foreground/90"
                  >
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

export function Component({ onComplete }: { onComplete: () => void }) {
  return <Onboarding onComplete={onComplete} />;
}
