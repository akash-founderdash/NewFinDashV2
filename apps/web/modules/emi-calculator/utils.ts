import { EMIInputs, EMIResult, calculateEMI } from '../../lib/emi-calculator';

export interface PartPaymentScenario {
  amount: number;
  month: number;
  option: 'reduce_emi' | 'reduce_tenure';
  newEMI?: number;
  newTenure?: number;
  currentRemainingTenure?: number; // Add this to track current remaining tenure
  totalSavings?: number;
  interestSavings?: number;
}

export interface EnhancedEMIResult extends EMIResult {
  loanAmount: number;
  interestRate: number;
  tenureMonths: number;
  startDate: Date;
  endDate: Date;
  totalEMIs: number;
  totalInterestAmount: number;
  totalPayableAmount: number;
  yearlyBreakdown: Array<{
    year: number;
    principal: number;
    interest: number;
    balance: number;
  }>;
  partPaymentScenarios?: PartPaymentScenario[];
}

export function calculateEnhancedEMI(inputs: EMIInputs, startDate: Date): EnhancedEMIResult {
  const basicResult = calculateEMI(inputs);
  
  // Calculate end date
  const endDate = new Date(startDate);
  endDate.setMonth(endDate.getMonth() + inputs.tenureMonths);
  
  // Calculate total interest
  const totalInterestAmount = (basicResult.monthlyEmi * inputs.tenureMonths) - inputs.loanAmount;
  
  // Generate yearly breakdown
  const yearlyBreakdown = [];
  let remainingBalance = inputs.loanAmount;
  const monthlyInterestRate = inputs.interestRate / 100 / 12;
  
  for (let year = 1; year <= Math.ceil(inputs.tenureMonths / 12); year++) {
    let yearPrincipal = 0;
    let yearInterest = 0;
    const startMonth = (year - 1) * 12 + 1;
    const endMonth = Math.min(year * 12, inputs.tenureMonths);
    
    for (let month = startMonth; month <= endMonth; month++) {
      const interestPayment = remainingBalance * monthlyInterestRate;
      const principalPayment = basicResult.monthlyEmi - interestPayment;
      
      yearInterest += interestPayment;
      yearPrincipal += principalPayment;
      remainingBalance -= principalPayment;
    }
    
    yearlyBreakdown.push({
      year,
      principal: yearPrincipal,
      interest: yearInterest,
      balance: Math.max(0, remainingBalance)
    });
  }
  
  return {
    ...basicResult,
    loanAmount: inputs.loanAmount,
    interestRate: inputs.interestRate,
    tenureMonths: inputs.tenureMonths,
    startDate,
    endDate,
    totalEMIs: inputs.tenureMonths,
    totalInterestAmount,
    totalPayableAmount: inputs.loanAmount + totalInterestAmount,
    yearlyBreakdown
  };
}

export function calculatePartPaymentScenario(
  inputs: EMIInputs,
  result: EnhancedEMIResult,
  amount: number,
  month: number,
  option: 'reduce_emi' | 'reduce_tenure'
): PartPaymentScenario {
  if (!result || !amount || !month || amount <= 0) {
    return { amount, month, option, currentRemainingTenure: 0 };
  }

  // Use the current outstanding amount as the base for calculation
  const outstandingAmount = inputs.loanAmount; // This should be the current outstanding amount
  const monthlyRate = inputs.interestRate / 100 / 12;
  const currentEMI = result.monthlyEmi;
  
  // Calculate the current remaining tenure based on outstanding amount and current EMI
  let currentRemainingTenure = 0;
  if (monthlyRate > 0 && currentEMI > outstandingAmount * monthlyRate) {
    // Use the proper formula: n = log(1 + (P*r)/(EMI-P*r)) / log(1+r)
    const numerator = Math.log(1 + (outstandingAmount * monthlyRate) / (currentEMI - outstandingAmount * monthlyRate));
    const denominator = Math.log(1 + monthlyRate);
    currentRemainingTenure = Math.ceil(numerator / denominator);
  } else {
    // Fallback for edge cases
    currentRemainingTenure = Math.ceil(outstandingAmount / currentEMI);
  }
  
  // Apply part payment to outstanding amount
  const balanceAfterPartPayment = Math.max(0, outstandingAmount - amount);
  
  if (balanceAfterPartPayment <= 0) {
    // Loan is fully paid off with this part payment
    return {
      amount,
      month,
      option,
      newEMI: 0,
      newTenure: 0,
      currentRemainingTenure,
      totalSavings: outstandingAmount - amount, // All remaining payments saved
      interestSavings: outstandingAmount - amount
    };
  }
  
  let newEMI = currentEMI;
  let newTenure = currentRemainingTenure;
  
  if (option === 'reduce_emi') {
    // Keep same tenure, reduce EMI
    newTenure = currentRemainingTenure;
    if (monthlyRate > 0 && newTenure > 0) {
      // Calculate new EMI using: EMI = P * r * (1+r)^n / ((1+r)^n - 1)
      const P = balanceAfterPartPayment;
      const r = monthlyRate;
      const n = newTenure;
      
      const factor = Math.pow(1 + r, n);
      newEMI = (P * r * factor) / (factor - 1);
    } else {
      newEMI = balanceAfterPartPayment / Math.max(1, newTenure);
    }
  } else {
    // Keep same EMI, reduce tenure  
    newEMI = currentEMI;
    if (monthlyRate > 0 && currentEMI > balanceAfterPartPayment * monthlyRate) {
      // Calculate new tenure using: n = log(1 + (P*r)/(EMI-P*r)) / log(1+r)
      const P = balanceAfterPartPayment;
      const r = monthlyRate;
      const EMI = currentEMI;
      
      const numerator = Math.log(1 + (P * r) / (EMI - P * r));
      const denominator = Math.log(1 + r);
      newTenure = Math.ceil(numerator / denominator);
    } else {
      newTenure = Math.ceil(balanceAfterPartPayment / currentEMI);
    }
  }
  
  // Calculate savings accurately
  const originalTotalPayment = currentEMI * currentRemainingTenure;
  const newTotalPayment = newEMI * newTenure;
  const totalSavings = Math.max(0, originalTotalPayment - (newTotalPayment + amount));
  
  // Calculate interest savings (total savings minus principal saved)
  const originalInterestPayment = originalTotalPayment - outstandingAmount;
  const newInterestPayment = newTotalPayment - balanceAfterPartPayment;
  const interestSavings = Math.max(0, originalInterestPayment - newInterestPayment);
  
  return {
    amount,
    month,
    option,
    newEMI: Math.round(newEMI),
    newTenure: Math.max(0, newTenure),
    currentRemainingTenure, // Include the current remaining tenure
    totalSavings: Math.round(totalSavings),
    interestSavings: Math.round(interestSavings)
  };
}

export interface LoanStatementEntry {
  month: number;
  date: Date;
  emi: number;
  principal: number;
  interest: number;
  balance: number;
  totalPaid: number;
}

export interface SmartTip {
  type: 'info' | 'warning' | 'success' | 'urgent';
  title: string;
  description: string;
  action?: string;
  impact?: string;
  priority?: 'high' | 'medium' | 'low';
}

export function generateLoanStatement(
  result: EnhancedEMIResult,
  startDate: Date
): LoanStatementEntry[] {
  const statement: LoanStatementEntry[] = [];
  const monthlyRate = result.interestRate / 100 / 12;
  let remainingBalance = result.loanAmount;
  let totalPaid = 0;
  
  for (let month = 1; month <= result.totalEMIs; month++) {
    const currentDate = new Date(startDate);
    currentDate.setMonth(currentDate.getMonth() + month - 1);
    
    const interestPayment = remainingBalance * monthlyRate;
    const principalPayment = result.monthlyEmi - interestPayment;
    
    remainingBalance = Math.max(0, remainingBalance - principalPayment);
    totalPaid += result.monthlyEmi;
    
    statement.push({
      month,
      date: currentDate,
      emi: result.monthlyEmi,
      principal: principalPayment,
      interest: interestPayment,
      balance: remainingBalance,
      totalPaid
    });
  }
  
  return statement;
}

export function getSmartTips(
  inputs: EMIInputs & { tenureUnit: 'months' | 'years', tenureValue: number, monthlyIncome?: number },
  result: EnhancedEMIResult
): SmartTip[] {
  const tips: SmartTip[] = [];
  
  // Calculate key metrics for analysis
  const totalInterestAmount = result.totalInterestAmount;
  const interestPercentage = (totalInterestAmount / result.loanAmount) * 100;
  const tenureInYears = inputs.tenureUnit === 'years' ? inputs.tenureValue : inputs.tenureValue / 12;
  const monthlyEMI = result.monthlyEmi;
  
  // 1. EMI Affordability Analysis (use actual income if provided, otherwise estimate)
  const userMonthlyIncome = inputs.monthlyIncome && inputs.monthlyIncome > 0 ? inputs.monthlyIncome : 150000; // Default estimate
  const emiPercentage = (monthlyEMI / userMonthlyIncome) * 100;
  
  if (emiPercentage > 40) {
    tips.push({
      type: 'urgent',
      title: 'EMI May Strain Your Budget',
      description: inputs.monthlyIncome && inputs.monthlyIncome > 0 
        ? `Your EMI is ${emiPercentage.toFixed(0)}% of your monthly income (₹${userMonthlyIncome.toLocaleString()}). This might impact your financial flexibility.`
        : `Your EMI is ${emiPercentage.toFixed(0)}% of estimated income. This might impact your financial flexibility. Add your actual income for better insights.`,
      action: 'Consider extending tenure or reducing loan amount',
      impact: `Reducing EMI by ₹${(monthlyEMI * 0.2).toLocaleString()} could improve cash flow`,
      priority: 'high'
    });
  } else if (emiPercentage > 25) {
    tips.push({
      type: 'warning',
      title: 'Moderate EMI Burden',
      description: inputs.monthlyIncome && inputs.monthlyIncome > 0
        ? `Your EMI is ${emiPercentage.toFixed(0)}% of your monthly income. Still manageable but monitor closely.`
        : `EMI is ${emiPercentage.toFixed(0)}% of estimated income. Add your actual income for personalized insights.`,
      action: 'Ensure emergency fund of 6-12 months EMI',
      priority: 'medium'
    });
  } else {
    tips.push({
      type: 'success',
      title: 'Comfortable EMI Range',
      description: inputs.monthlyIncome && inputs.monthlyIncome > 0
        ? `Your EMI is ${emiPercentage.toFixed(0)}% of your monthly income. This leaves room for other financial goals.`
        : `EMI appears manageable. Add your actual income to see personalized affordability analysis.`,
      action: 'Consider investing surplus in SIP or other instruments',
      priority: 'low'
    });
  }

  // 2. Interest Rate Analysis with Market Context
  if (inputs.interestRate > 13) {
    tips.push({
      type: 'urgent',
      title: 'Very High Interest Rate',
      description: `At ${inputs.interestRate}%, your rate is significantly above market average (8-12%).`,
      action: 'Shop for better rates immediately or consider balance transfer',
      impact: `Reducing rate by 2% could save ₹${((totalInterestAmount * 0.15)).toLocaleString()} over loan term`,
      priority: 'high'
    });
  } else if (inputs.interestRate > 11) {
    tips.push({
      type: 'warning',
      title: 'Above Average Interest Rate',
      description: `At ${inputs.interestRate}%, you're paying above current market rates.`,
      action: 'Negotiate with lender or explore refinancing options',
      impact: `1% reduction could save ₹${(totalInterestAmount * 0.08).toLocaleString()}`,
      priority: 'medium'
    });
  } else if (inputs.interestRate < 8.5) {
    tips.push({
      type: 'success',
      title: 'Excellent Interest Rate',
      description: `${inputs.interestRate}% is below market average. You've secured a great deal!`,
      action: 'Focus on building wealth through investments',
      priority: 'low'
    });
  }

  // 3. Total Interest Impact Analysis
  if (interestPercentage > 120) {
    tips.push({
      type: 'urgent',
      title: 'Interest Exceeds Principal',
      description: `You'll pay ${interestPercentage.toFixed(0)}% of loan amount as interest (₹${totalInterestAmount.toLocaleString()}).`,
      action: 'Aggressive prepayment strategy recommended',
      impact: `Annual prepayment of ₹${(result.loanAmount * 0.1).toLocaleString()} can reduce total interest by 25-30%`,
      priority: 'high'
    });
  } else if (interestPercentage > 80) {
    tips.push({
      type: 'warning',
      title: 'Significant Interest Component',
      description: `Total interest will be ${interestPercentage.toFixed(0)}% of loan amount (₹${totalInterestAmount.toLocaleString()}).`,
      action: 'Consider annual prepayments of 5-10% of outstanding',
      impact: `Can reduce tenure by 3-5 years and save lakhs in interest`,
      priority: 'medium'
    });
  }

  // 4. Tenure Optimization Analysis
  if (tenureInYears > 25) {
    tips.push({
      type: 'warning',
      title: 'Very Long Loan Tenure',
      description: `${tenureInYears} years is quite long. You'll be paying EMIs well into retirement age.`,
      action: 'Consider reducing tenure if financially viable',
      impact: `Reducing by 5 years could save ₹${(totalInterestAmount * 0.2).toLocaleString()} in interest`,
      priority: 'medium'
    });
  } else if (tenureInYears > 20) {
    tips.push({
      type: 'info',
      title: 'Long Tenure Impact',
      description: `${tenureInYears} years means you'll pay interest for a long period.`,
      action: 'Plan for prepayments when you receive bonuses or increments',
      impact: 'Even small prepayments can significantly reduce total interest',
      priority: 'low'
    });
  } else if (tenureInYears < 10) {
    tips.push({
      type: 'success',
      title: 'Smart Tenure Choice',
      description: `${tenureInYears} years tenure will help you save significantly on total interest.`,
      action: 'Ensure adequate emergency fund due to higher EMI',
      priority: 'low'
    });
  }

  // 5. Strategic Prepayment Recommendations
  const monthlyPrepayment = monthlyEMI * 0.2; // 20% additional payment
  const annualPrepayment = result.loanAmount * 0.1; // 10% of loan amount annually
  
  tips.push({
    type: 'info',
    title: 'Prepayment Strategy',
    description: `Strategic prepayments can dramatically reduce your interest burden.`,
    action: `Try paying an extra ₹${monthlyPrepayment.toLocaleString()} monthly or ₹${annualPrepayment.toLocaleString()} annually`,
    impact: 'Could reduce tenure by 5-7 years and save 30-40% on total interest',
    priority: 'medium'
  });

  // 6. Tax Benefits Analysis (for home loans)
  if (result.loanAmount >= 500000) {
    tips.push({
      type: 'info',
      title: 'Tax Benefits Available',
      description: 'For home loans, you can claim tax deductions under Section 80C and 24(b).',
      action: 'Principal: ₹1.5L under 80C, Interest: ₹2L under 24(b) annually',
      impact: `Potential tax savings of ₹${Math.min(45000, (result.loanAmount * 0.05)).toLocaleString()} per year`,
      priority: 'low'
    });
  }

  // 7. Inflation Impact Analysis
  const currentYear = new Date().getFullYear();
  const endYear = currentYear + tenureInYears;
  tips.push({
    type: 'info',
    title: 'Inflation Advantage',
    description: `Your EMI remains fixed while your income typically grows with inflation.`,
    action: 'EMI burden will reduce over time due to salary increments',
    impact: `By ${endYear.toFixed(0)}, this EMI might feel like 50-60% of current burden`,
    priority: 'low'
  });

  // 8. Investment vs Prepayment Analysis
  if (inputs.interestRate < 12) {
    tips.push({
      type: 'info',
      title: 'Investment Opportunity',
      description: `With ${inputs.interestRate}% loan rate, equity investments might offer better returns.`,
      action: 'Consider SIP in equity funds alongside moderate prepayments',
      impact: 'Balanced approach: 70% investment, 30% prepayment could be optimal',
      priority: 'low'
    });
  }

  // Sort tips by priority
  const priorityOrder = { high: 3, medium: 2, low: 1 };
  return tips.sort((a, b) => 
    (priorityOrder[b.priority || 'low'] - priorityOrder[a.priority || 'low']) ||
    tips.indexOf(a) - tips.indexOf(b)
  );
}

export function validateEMIInputs(inputs: any): { isValid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  
  if (!inputs.loanAmount || inputs.loanAmount <= 0) {
    errors.loanAmount = 'Please enter a valid loan amount';
  }
  
  if (!inputs.interestRate || inputs.interestRate <= 0) {
    errors.interestRate = 'Please enter a valid interest rate';
  }
  
  if (!inputs.tenureValue || inputs.tenureValue <= 0) {
    errors.tenureValue = 'Please enter a valid tenure';
  }
  
  if (!inputs.startDate) {
    errors.startDate = 'Please select a start date';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}
