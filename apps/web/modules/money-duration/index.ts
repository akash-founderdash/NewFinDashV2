// Money Duration Calculator Module
// Main exports for the "How Long Will My Money Last?" calculator feature

export { MoneyDurationCalculator } from "./components/MoneyDurationCalculator";
export { MoneyDurationCalculatorForm } from "./components/MoneyDurationCalculatorForm";
export { MoneyDurationResults } from "./components/MoneyDurationResults";
export { MoneyDurationSessionManager } from "./components/MoneyDurationSessionManager";

// Types
export type {
    DurationStatus, GuestMoneyDurationCalculation, MoneyDurationFormData, MoneyDurationInput,
    MoneyDurationResult,
    MoneyDurationSession, MoneyDurationValidationResult
} from "../../lib/types/money-duration";

// Constants
export {
    CURRENCY_FORMAT, DEFAULT_MONEY_DURATION_VALUES, DURATION_STATUS, MONEY_DURATION_CONSTANTS,
    MONEY_DURATION_TIPS
} from "../../lib/constants/money-duration";

// Utilities
export {
    calculateMoneyDuration,
    validateMoneyDurationInput
} from "../../lib/utils/moneyDurationCalculations";

