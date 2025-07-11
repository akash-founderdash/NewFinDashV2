/**
 * EMI Calculator Utility Functions
 * 
 * This module provides utility functions for calculating EMI (Equated Monthly Installment)
 * and related loan calculations.
 */

export interface EMICalculation {
  loanAmount: number;
  interestRate: number;
  tenureMonths: number;
  monthlyEmi: number;
  totalInterest: number;
  totalAmount: number;
}

export interface EMIInputs {
  loanAmount: number;
  interestRate: number;
  tenureMonths: number;
  loanTitle?: string;
}

export interface EMIResult {
  monthlyEmi: number;
  totalInterest: number;
  totalAmount: number;
  principalAmount: number;
  interestComponent: number;
  chartData: {
    principal: number;
    interest: number;
  };
}

/**
 * Calculate monthly EMI using the standard EMI formula
 * EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
 * Where:
 * P = Principal loan amount
 * r = Monthly interest rate (annual rate / 12 / 100)
 * n = Number of months
 */
export function calculateEMI(inputs: EMIInputs): EMIResult {
  const { loanAmount, interestRate, tenureMonths } = inputs;
  
  // Validate inputs
  if (loanAmount <= 0 || interestRate <= 0 || tenureMonths <= 0) {
    throw new Error('All inputs must be positive numbers');
  }
  
  // Convert annual interest rate to monthly rate
  const monthlyRate = interestRate / 12 / 100;
  
  // Calculate EMI using the standard formula
  const emiNumerator = loanAmount * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths);
  const emiDenominator = Math.pow(1 + monthlyRate, tenureMonths) - 1;
  
  const monthlyEmi = emiNumerator / emiDenominator;
  const totalAmount = monthlyEmi * tenureMonths;
  const totalInterest = totalAmount - loanAmount;
  
  return {
    monthlyEmi: Math.round(monthlyEmi),
    totalInterest: Math.round(totalInterest),
    totalAmount: Math.round(totalAmount),
    principalAmount: loanAmount,
    interestComponent: Math.round(totalInterest),
    chartData: {
      principal: loanAmount,
      interest: Math.round(totalInterest)
    }
  };
}

/**
 * Convert tenure from years to months
 */
export function convertTenureToMonths(tenure: number, unit: 'months' | 'years'): number {
  if (unit === 'years') {
    return tenure * 12;
  }
  return tenure;
}

/**
 * Format currency amount to Indian Rupees
 */
export function formatCurrency(amount: number, showSymbol: boolean = true): string {
  const formatter = new Intl.NumberFormat('en-IN', {
    style: showSymbol ? 'currency' : 'decimal',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  
  return formatter.format(amount);
}

/**
 * Format percentage with proper decimal places
 */
export function formatPercentage(value: number, decimals: number = 2): string {
  return `${value.toFixed(decimals)}%`;
}

/**
 * Calculate loan affordability based on income
 */
export function calculateAffordability(monthlyIncome: number, monthlyEmi: number): {
  affordabilityRatio: number;
  isAffordable: boolean;
  recommendation: string;
} {
  const ratio = (monthlyEmi / monthlyIncome) * 100;
  
  let recommendation: string;
  let isAffordable: boolean;
  
  if (ratio <= 30) {
    recommendation = 'Excellent! This EMI is well within your budget.';
    isAffordable = true;
  } else if (ratio <= 40) {
    recommendation = 'Good! This EMI is manageable for your income.';
    isAffordable = true;
  } else if (ratio <= 50) {
    recommendation = 'Caution! This EMI is stretching your budget.';
    isAffordable = false;
  } else {
    recommendation = 'Warning! This EMI is too high for your income.';
    isAffordable = false;
  }
  
  return {
    affordabilityRatio: Math.round(ratio * 100) / 100,
    isAffordable,
    recommendation
  };
}

/**
 * Calculate prepayment benefits
 */
export function calculatePrepaymentBenefit(
  originalInputs: EMIInputs,
  prepaymentAmount: number,
  prepaymentMonth: number
): {
  originalTotalInterest: number;
  newTotalInterest: number;
  interestSaved: number;
  tenureReduction: number;
} {
  const originalResult = calculateEMI(originalInputs);
  
  // Calculate remaining principal after prepayment
  const monthlyRate = originalInputs.interestRate / 12 / 100;
  let remainingPrincipal = originalInputs.loanAmount;
  
  // Calculate principal paid till prepayment month
  for (let month = 1; month <= prepaymentMonth; month++) {
    const interestPortion = remainingPrincipal * monthlyRate;
    const principalPortion = originalResult.monthlyEmi - interestPortion;
    remainingPrincipal -= principalPortion;
  }
  
  // Apply prepayment
  remainingPrincipal -= prepaymentAmount;
  
  if (remainingPrincipal <= 0) {
    return {
      originalTotalInterest: originalResult.totalInterest,
      newTotalInterest: 0,
      interestSaved: originalResult.totalInterest,
      tenureReduction: originalInputs.tenureMonths - prepaymentMonth
    };
  }
  
  // Calculate new tenure with same EMI
  const newTenure = Math.log(1 + (remainingPrincipal * monthlyRate) / originalResult.monthlyEmi) / Math.log(1 + monthlyRate);
  const newTenureMonths = Math.ceil(newTenure);
  
  // Calculate new total interest
  const newTotalAmount = (originalResult.monthlyEmi * (prepaymentMonth + newTenureMonths)) + prepaymentAmount;
  const newTotalInterest = newTotalAmount - originalInputs.loanAmount;
  
  return {
    originalTotalInterest: originalResult.totalInterest,
    newTotalInterest: Math.round(newTotalInterest),
    interestSaved: Math.round(originalResult.totalInterest - newTotalInterest),
    tenureReduction: originalInputs.tenureMonths - (prepaymentMonth + newTenureMonths)
  };
}

/**
 * Validate EMI inputs
 */
export function validateEMIInputs(inputs: Partial<EMIInputs>): {
  isValid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  
  if (!inputs.loanAmount || inputs.loanAmount <= 0) {
    errors.loanAmount = 'Loan amount must be greater than 0';
  }
  
  if (!inputs.interestRate || inputs.interestRate <= 0) {
    errors.interestRate = 'Interest rate must be greater than 0';
  }
  
  if (!inputs.tenureMonths || inputs.tenureMonths <= 0) {
    errors.tenureMonths = 'Tenure must be greater than 0';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

/**
 * Generate amortization schedule
 */
export function generateAmortizationSchedule(inputs: EMIInputs): {
  month: number;
  emiAmount: number;
  principalPaid: number;
  interestPaid: number;
  remainingBalance: number;
}[] {
  const { loanAmount, interestRate, tenureMonths } = inputs;
  const monthlyRate = interestRate / 12 / 100;
  const result = calculateEMI(inputs);
  
  const schedule = [];
  let remainingBalance = loanAmount;
  
  for (let month = 1; month <= tenureMonths; month++) {
    const interestPaid = remainingBalance * monthlyRate;
    const principalPaid = result.monthlyEmi - interestPaid;
    remainingBalance -= principalPaid;
    
    schedule.push({
      month,
      emiAmount: result.monthlyEmi,
      principalPaid: Math.round(principalPaid),
      interestPaid: Math.round(interestPaid),
      remainingBalance: Math.round(Math.max(0, remainingBalance))
    });
  }
  
  return schedule;
}

/**
 * Calculate different loan scenarios for comparison
 */
export function compareScenarios(baseInputs: EMIInputs, scenarios: Partial<EMIInputs>[]): {
  base: EMIResult;
  scenarios: (EMIResult & { scenario: Partial<EMIInputs> })[];
} {
  const baseResult = calculateEMI(baseInputs);
  
  const scenarioResults = scenarios.map(scenario => {
    const fullInputs = { ...baseInputs, ...scenario };
    const result = calculateEMI(fullInputs);
    return { ...result, scenario };
  });
  
  return {
    base: baseResult,
    scenarios: scenarioResults
  };
}
