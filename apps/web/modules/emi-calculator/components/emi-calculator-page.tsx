'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { type EMIResult } from '../../../lib/emi-calculator';
import { useAuth } from '../../../lib/hooks/use-auth';
import { CompleteEMICalculator } from './complete-emi-calculator';
import { SEOEnhancement } from './seo-enhancement';

interface EMICalculatorPageProps {
  // Remove the prop since we'll rely on the auth hook
}

export function EMICalculatorPage(props: EMICalculatorPageProps = {}) {
  const t = useTranslations('emiCalculator');
  const [calculationResult, setCalculationResult] = useState<EMIResult | null>(null);
  
  // Use the same auth system as the rest of the app
  const { user, isAuthenticated, isLoading } = useAuth();

  const handleCalculationComplete = (result: EMIResult) => {
    setCalculationResult(result);
  };

  return (
    <>
      <SEOEnhancement calculationResult={calculationResult || undefined} />
      <CompleteEMICalculator 
        isAuthenticated={isAuthenticated}
        onCalculationComplete={handleCalculationComplete}
      />
    </>
  );
}
