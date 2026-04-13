"use client";
import { useEffect, useState } from "react";

interface Props {
  steps: string[];
  completed?: boolean;
}

export function StepIndicator({ steps, completed = false }: Props) {
  const [currentStep, setCurrentStep] = useState(0);
  const [done, setDone] = useState(completed);

  useEffect(() => {
    if (completed) { setDone(true); return; }
    if (currentStep >= steps.length - 1) {
      const t = setTimeout(() => setDone(true), 600);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setCurrentStep((s) => s + 1), 800);
    return () => clearTimeout(t);
  }, [currentStep, steps.length, completed]);

  return (
    <div className="flex flex-col gap-1 py-2" data-testid="step-indicator">
      {steps.map((step, i) => (
        <div key={i} className="flex items-center gap-2 text-xs opacity-100">
          {done || i < currentStep ? (
            <span className="text-green-500">✓</span>
          ) : i === currentStep ? (
            <span className="inline-block h-3 w-3 animate-spin rounded-full border border-blue-400 border-t-transparent" />
          ) : (
            <span className="h-3 w-3 rounded-full border border-gray-300" />
          )}
          <span className="text-gray-500 italic">{step}</span>
        </div>
      ))}
    </div>
  );
}
