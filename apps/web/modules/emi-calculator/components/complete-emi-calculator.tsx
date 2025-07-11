'use client';

import { Calculator } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { convertTenureToMonths, type EMIInputs, type EMIResult } from '../../../lib/emi-calculator';
import { DEFAULT_FORM_VALUES, LOAN_PRESETS } from '../constants';
import {
    calculateEnhancedEMI,
    validateEMIInputs,
    type EnhancedEMIResult
} from '../utils';
import { EMIForm } from './emi-form';
import { EMIResults } from './emi-results';

interface CompleteEMICalculatorProps {
  isAuthenticated?: boolean;
  onCalculationComplete?: (result: EMIResult & { enhancedData: any }) => void;
}

export function CompleteEMICalculator({ 
  isAuthenticated = false, 
  onCalculationComplete 
}: CompleteEMICalculatorProps) {
  const t = useTranslations('emiCalculator');
  
  const [inputs, setInputs] = useState<EMIInputs & { 
    tenureUnit: 'months' | 'years', 
    tenureValue: number,
    startDate: string 
  }>({
    ...DEFAULT_FORM_VALUES,
    startDate: new Date().toISOString().split('T')[0]
  });
  
  const [result, setResult] = useState<EnhancedEMIResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Auto-calculate when inputs change
  useEffect(() => {
    const { loanAmount, interestRate, tenureValue } = inputs;
    if (loanAmount > 0 && interestRate > 0 && tenureValue > 0) {
      const timeoutId = setTimeout(() => {
        handleCalculate();
      }, 1000);
      return () => clearTimeout(timeoutId);
    }
  }, [inputs.loanAmount, inputs.interestRate, inputs.tenureValue]);

  const handleCalculate = async () => {
    try {
      setIsCalculating(true);
      setErrors({});
      
      const validation = validateEMIInputs(inputs);
      if (!validation.isValid) {
        setErrors(validation.errors);
        return;
      }

      const tenureInMonths = convertTenureToMonths(inputs.tenureValue, inputs.tenureUnit);
      const calculationInputs = {
        ...inputs,
        tenureMonths: tenureInMonths
      };

      const startDate = new Date(inputs.startDate);
      const enhancedResult = calculateEnhancedEMI(calculationInputs, startDate);
      setResult(enhancedResult);

      if (onCalculationComplete) {
        onCalculationComplete({
          ...enhancedResult,
          enhancedData: enhancedResult
        });
      }
      
      toast.success(t('notifications.calculationComplete'));
    } catch (error) {
      console.error('EMI calculation error:', error);
      toast.error(t('notifications.calculationFailed'));
    } finally {
      setIsCalculating(false);
    }
  };

  const handlePresetSelect = (preset: keyof typeof LOAN_PRESETS) => {
    const selectedPreset = LOAN_PRESETS[preset];
    setInputs(prev => ({
      ...prev,
      loanAmount: selectedPreset.amount,
      interestRate: selectedPreset.rate,
      tenureValue: selectedPreset.tenure,
      tenureUnit: selectedPreset.unit,
      loanTitle: selectedPreset.title
    }));
  };

  const handleInputChange = (field: string, value: any) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-orange-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Enhanced Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-4 mb-6">
            <div className="p-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl shadow-2xl">
              <Calculator className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-300 dark:to-pink-300 bg-clip-text text-transparent">
                {t('enhanced.title')}
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-200 font-medium mt-2">
                {t('enhanced.subtitle')}
              </p>
            </div>
          </div>
        </div>

        {/* Main Layout - Always Side by Side */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-8">
          {/* Left: Enhanced Form */}
          <EMIForm
            inputs={inputs}
            onInputChange={handleInputChange}
            onCalculate={handleCalculate}
            onPresetSelect={handlePresetSelect}
            isCalculating={isCalculating}
            errors={errors}
          />
          
          {/* Right: Enhanced Results */}
          <EMIResults
            result={result}
            loanAmount={inputs.loanAmount}
          />
        </div>

        {/* Advanced Features Placeholder */}
        {result && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-200 mb-2">
                {t('advanced.title')}
              </h2>
              <p className="text-gray-600 dark:text-gray-400 text-lg">
                Advanced features coming soon - Part Payment Analysis, Yearly Breakdown, and Loan Statement
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
