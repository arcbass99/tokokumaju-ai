type BriefProgressProps = {
  steps: string[];
  currentStep: number;
  stepErrors?: boolean[];
  onStepSelect?: (index: number) => void;
};

export function BriefProgress({
  steps,
  currentStep,
  stepErrors = [],
  onStepSelect,
}: BriefProgressProps) {
  return (
    <nav
      aria-label="Progres Smart Brief"
      className="rounded-3xl border border-neutral-200 bg-white p-4 shadow-sm"
    >
      <ol className="flex flex-wrap gap-2">
        {steps.map((step, index) => {
          const isActive = index === currentStep;
          const isDone = index < currentStep;
          const hasError = Boolean(stepErrors[index]);

          return (
            <li key={step}>
              <button
                type="button"
                onClick={() => onStepSelect?.(index)}
                aria-current={isActive ? "step" : undefined}
                className={`min-h-11 rounded-full px-4 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                  isActive
                    ? "bg-neutral-950 text-white"
                    : hasError
                      ? "border border-red-300 bg-red-50 text-red-800 hover:bg-red-100"
                      : isDone
                        ? "bg-emerald-100 text-emerald-900 hover:bg-emerald-200"
                        : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                }`}
              >
                {index + 1}. {step}
                {hasError ? (
                  <span className="ml-1.5" aria-label="perlu dilengkapi">
                    •
                  </span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
