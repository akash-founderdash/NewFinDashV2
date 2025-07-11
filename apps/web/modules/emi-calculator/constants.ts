export const LOAN_PRESETS = {
  home: {
    title: 'Home Loan',
    amount: 5000000,
    rate: 8.5,
    tenure: 20,
    unit: 'years' as const,
    icon: '🏠',
    color: 'from-blue-500 to-cyan-500'
  },
  car: {
    title: 'Car Loan',
    amount: 800000,
    rate: 9.5,
    tenure: 7,
    unit: 'years' as const,
    icon: '🚗',
    color: 'from-green-500 to-emerald-500'
  },
  personal: {
    title: 'Personal Loan',
    amount: 300000,
    rate: 12.5,
    tenure: 5,
    unit: 'years' as const,
    icon: '💳',
    color: 'from-purple-500 to-violet-500'
  },
  business: {
    title: 'Business Loan',
    amount: 1500000,
    rate: 10.5,
    tenure: 10,
    unit: 'years' as const,
    icon: '💼',
    color: 'from-orange-500 to-red-500'
  }
} as const;

export const EMI_CALCULATOR_COLORS = {
  primary: 'bg-gradient-to-br from-purple-400 via-pink-400 to-rose-400',
  secondary: 'bg-gradient-to-br from-cyan-400 via-blue-400 to-indigo-400',
  accent: 'bg-gradient-to-br from-emerald-400 via-green-400 to-teal-400',
  background: 'bg-gradient-to-br from-slate-50 to-gray-50',
  glass: 'bg-white/20 backdrop-blur-md border-white/30'
} as const;

export const PART_PAYMENT_OPTIONS = [
  { value: 'reduce_emi', label: 'Reduce EMI' },
  { value: 'reduce_tenure', label: 'Reduce Tenure' }
] as const;

export const TENURE_UNITS = [
  { value: 'months', label: 'Months' },
  { value: 'years', label: 'Years' }
] as const;

export const DEFAULT_FORM_VALUES = {
  loanAmount: 0,
  interestRate: 0,
  tenureMonths: 0,
  tenureUnit: 'years' as const,
  tenureValue: 0,
  loanTitle: '',
  startDate: ''
} as const;

export const VALIDATION_RULES = {
  loanAmount: {
    min: 1,
    max: 100000000,
    required: true
  },
  interestRate: {
    min: 0.01,
    max: 50,
    required: true
  },
  tenureValue: {
    min: 1,
    max: 50,
    required: true
  }
} as const;
