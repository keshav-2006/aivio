import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface Step {
  id: number;
  title: string;
  status: "completed" | "current" | "upcoming";
}

interface StepIndicatorProps {
  steps: Step[];
  currentStep: number;
}

export const StepIndicator = ({ steps, currentStep }: StepIndicatorProps) => {
  return (
  <div className="w-full bg-gradient-to-r from-yellow-200 via-yellow-300 to-orange-200 backdrop-blur-sm shadow-lg border-b border-yellow-300/50 top-0 z-50">
  <div className="w-full max-w-5xl mx-auto px-6 py-6">
  <div className="w-full bg-gradient-to-r from-yellow-100 via-yellow-200 to-orange-100 rounded-xl p-6 shadow-md border border-yellow-300/50">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center flex-1">
                {/* Step Circle */}
                <div
                  className={cn(
                    "flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all duration-300 transform hover:scale-105 relative",
                    step.status === "completed" &&
                      "bg-gradient-to-tr from-orange-500 to-yellow-500 border-transparent shadow-lg shadow-orange-500/40",
                    step.status === "current" &&
                      "bg-gradient-to-tr from-orange-400 to-yellow-400 border-transparent shadow-lg shadow-yellow-500/50 ring-4 ring-yellow-200/50",
                    step.status === "upcoming" &&
                      "bg-gradient-to-tr from-yellow-50 to-yellow-200 border-yellow-300 text-yellow-500 shadow-sm"
                  )}
                >
                  {step.status === "completed" ? (
                    <Check className="w-6 h-6 text-white drop-shadow-sm" />
                  ) : (
                    <span
                      className={cn(
                        "text-sm font-bold",
                        step.status === "current" && "text-yellow-900 drop-shadow-sm",
                        step.status === "upcoming" && "text-yellow-600"
                      )}
                    >
                      {step.id}
                    </span>
                  )}
                  
                  {/* Current step indicator pulse */}
                  {step.status === "current" && (
                    <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-yellow-400 to-orange-300 animate-ping opacity-75"></div>
                  )}
                </div>

                {/* Step Title */}
                <div className="ml-4 flex-1">
                  <p
                    className={cn(
                      "text-base font-semibold transition-colors duration-300",
                      step.status === "current" && "text-yellow-900",
                      step.status === "completed" && "text-yellow-700",
                      step.status === "upcoming" && "text-yellow-600/70"
                    )}
                  >
                    {step.title}
                  </p>
                  <div
                    className={cn(
                      "text-xs font-medium mt-1 transition-colors duration-300",
                      step.status === "current" && "text-yellow-700",
                      step.status === "completed" && "text-yellow-600/80",
                      step.status === "upcoming" && "text-yellow-500/60"
                    )}
                  >
                    {step.status === "current" && "In Progress"}
                    {step.status === "completed" && "Completed"}
                    {step.status === "upcoming" && "Upcoming"}
                  </div>
                </div>

                {/* Connector Line */}
                {index < steps.length - 1 && (
                  <div className="flex-1 mx-6">
                    <div
                      className={cn(
                        "h-1 transition-all duration-500 rounded-full relative overflow-hidden",
                        step.status === "completed"
                          ? "bg-gradient-to-r from-yellow-400 to-orange-300 shadow-sm"
                          : "bg-yellow-200"
                      )}
                    >
                      {step.status === "completed" && (
                        <div className="absolute inset-0 bg-gradient-to-r from-yellow-500 to-orange-400 animate-pulse"></div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
