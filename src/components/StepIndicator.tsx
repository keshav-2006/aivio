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

export const StepIndicator = ({ steps }: StepIndicatorProps) => {
  return (
    <div className="w-full bg-gradient-to-r from-yellow-200 via-yellow-300 to-orange-200 backdrop-blur-sm shadow-lg border-b border-yellow-300/50 top-0 z-50">
      <div className="w-full max-w-full mx-auto px-3 sm:px-4 lg:px-6 py-3 sm:py-4 lg:py-6">
        <div className="w-full bg-gradient-to-r from-yellow-100 via-yellow-200 to-orange-100 rounded-xl p-3 sm:p-4 md:p-5 lg:p-6 shadow-md border border-yellow-300/50">
          {/* 
            - Default (>=768px): horizontal, spaced steps
            - <768px: horizontal scrollable row
            - <480px: vertical stacked list 
          */}
          <div className="flex flex-col gap-4 sm:gap-5 md:gap-6 max-[479px]:items-stretch">
            {/* Horizontal layout: scrollable under 1200px, no overflow */}
            <div className="flex flex-wrap lg:flex-nowrap lg:justify-between gap-3 sm:gap-4 lg:gap-5 overflow-x-auto xl:overflow-visible no-scrollbar max-[479px]:hidden">
              {steps.map((step, index) => (
                <div
                  key={step.id}
                  className="flex items-center flex-none lg:flex-1 min-w-[150px] sm:min-w-[170px] md:min-w-[180px] lg:min-w-0"
                >
                {/* Step Circle */}
                <div
                  className={cn(
                    "flex items-center justify-center rounded-full border-2 transition-all duration-300 transform hover:scale-105 relative",
                    "w-10 h-10 text-xs sm:w-11 sm:h-11 sm:text-sm md:w-12 md:h-12 md:text-base",
                    step.status === "completed" &&
                      "bg-gradient-to-tr from-orange-500 to-yellow-500 border-transparent shadow-lg shadow-orange-500/40",
                    step.status === "current" &&
                      "bg-gradient-to-tr from-orange-400 to-yellow-400 border-transparent shadow-lg shadow-yellow-500/50 ring-4 ring-yellow-200/50",
                    step.status === "upcoming" &&
                      "bg-gradient-to-tr from-yellow-50 to-yellow-200 border-yellow-300 text-yellow-500 shadow-sm"
                  )}
                >
                  {step.status === "completed" ? (
                    <Check className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-white drop-shadow-sm" />
                  ) : (
                    <span
                      className={cn(
                        "font-bold",
                        "text-xs sm:text-sm md:text-base",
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
                <div className="ml-3 sm:ml-4 flex-1">
                  <p
                    className={cn(
                      "font-semibold transition-colors duration-300",
                      "text-sm sm:text-base md:text-lg",
                      step.status === "current" && "text-yellow-900",
                      step.status === "completed" && "text-yellow-700",
                      step.status === "upcoming" && "text-yellow-600/70"
                    )}
                  >
                    {step.title}
                  </p>
                  <div
                    className={cn(
                      "font-medium mt-0.5 sm:mt-1 transition-colors duration-300",
                      "text-[0.65rem] sm:text-xs md:text-sm",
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
                  <div className="flex-1 mx-3 sm:mx-4 md:mx-6">
                    <div
                      className={cn(
                        "transition-all duration-500 rounded-full relative overflow-hidden",
                        "h-0.5 sm:h-0.5 md:h-1",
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

            {/* Stacked vertical steps for very small screens */}
            <div className="flex flex-col gap-3 max-[479px]:block md:hidden">
              <div className="flex flex-col gap-3">
                {steps.map((step) => (
                  <div
                    key={step.id}
                    className="flex items-center gap-3 rounded-lg bg-white/40 px-3 py-2 shadow-sm border border-yellow-200/60"
                  >
                    <div
                      className={cn(
                        "flex items-center justify-center rounded-full border-2 transition-all duration-300 relative",
                        "w-9 h-9 text-xs",
                        step.status === "completed" &&
                          "bg-gradient-to-tr from-orange-500 to-yellow-500 border-transparent shadow-md shadow-orange-500/40",
                        step.status === "current" &&
                          "bg-gradient-to-tr from-orange-400 to-yellow-400 border-transparent shadow-md shadow-yellow-500/50 ring-2 ring-yellow-200/60",
                        step.status === "upcoming" &&
                          "bg-gradient-to-tr from-yellow-50 to-yellow-200 border-yellow-300 text-yellow-500 shadow-xs"
                      )}
                    >
                      {step.status === "completed" ? (
                        <Check className="w-4 h-4 text-white drop-shadow-sm" />
                      ) : (
                        <span
                          className={cn(
                            "font-bold text-xs",
                            step.status === "current" && "text-yellow-900 drop-shadow-sm",
                            step.status === "upcoming" && "text-yellow-600"
                          )}
                        >
                          {step.id}
                        </span>
                      )}

                      {step.status === "current" && (
                        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-yellow-400 to-orange-300 animate-ping opacity-60" />
                      )}
                    </div>

                    <div className="flex-1">
                      <p
                        className={cn(
                          "font-semibold",
                          "text-sm",
                          step.status === "current" && "text-yellow-900",
                          step.status === "completed" && "text-yellow-700",
                          step.status === "upcoming" && "text-yellow-600/70"
                        )}
                      >
                        {step.title}
                      </p>
                      <p
                        className={cn(
                          "mt-0.5 text-[0.7rem] font-medium",
                          step.status === "current" && "text-yellow-700",
                          step.status === "completed" && "text-yellow-600/80",
                          step.status === "upcoming" && "text-yellow-500/70"
                        )}
                      >
                        {step.status === "current" && "In Progress"}
                        {step.status === "completed" && "Completed"}
                        {step.status === "upcoming" && "Upcoming"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
