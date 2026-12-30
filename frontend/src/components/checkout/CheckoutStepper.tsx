import { Check, CreditCard } from 'lucide-react'

interface StepDefinition {
  label: string
  number: number
  isCardIcon?: boolean
}

interface CheckoutStepperProps {
  activeStep: 1 | 2 | 3
  steps?: readonly StepDefinition[]
}

const defaultSteps: readonly StepDefinition[] = [
  { number: 1, label: 'Shipping Address' },
  { number: 2, label: 'Payment Method' },
  { number: 3, label: 'Review & Pay' },
]

export function CheckoutStepper({
  activeStep,
  steps = defaultSteps,
}: CheckoutStepperProps) {
  return (
    <div
      aria-label="Checkout progress"
      className="mx-auto mb-6 max-w-2xl px-2 pt-1"
    >
      <div className="flex items-start justify-between">
        {steps.map((step, idx) => {
          const isCompleted = step.number < activeStep
          const isActive = step.number === activeStep
          const isLast = idx === steps.length - 1

          return (
            <div
              key={step.number}
              className={`relative flex flex-col items-center ${isLast ? '' : 'flex-1'}`}
            >
              {/* Connecting line */}
              {!isLast && (
                <div
                  aria-hidden="true"
                  className="absolute top-4 left-1/2 h-[3px] w-full bg-[#E5E7EB]"
                >
                  <div
                    className={`h-full transition-all duration-300 ${
                      isCompleted
                        ? 'w-full bg-[#FF6B1A]'
                        : isActive
                          ? 'w-1/2 bg-[#FF6B1A]'
                          : 'w-0'
                    }`}
                  />
                </div>
              )}

              {/* Step circle */}
              <span
                className={`relative z-10 inline-flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold transition-colors ${
                  isActive || isCompleted
                    ? 'bg-[#FF6B1A] text-white shadow-xs'
                    : 'bg-[#D1D5DB] text-white'
                }`}
              >
                {isCompleted ? (
                  <Check className="h-4 w-4" strokeWidth={2.75} />
                ) : isActive && step.isCardIcon ? (
                  <CreditCard className="h-4 w-4" />
                ) : (
                  step.number
                )}
              </span>

              <span
                className={`mt-1.5 text-center text-[11px] font-semibold sm:text-xs ${
                  isActive
                    ? 'text-[#1F242D]'
                    : isCompleted
                      ? 'text-[#374151]'
                      : 'text-[#6B7280]'
                }`}
              >
                {step.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
