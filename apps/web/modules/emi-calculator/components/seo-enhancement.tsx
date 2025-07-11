'use client';

import { useTranslations } from 'next-intl';
import { useEffect } from 'react';

interface SEOEnhancementProps {
  calculationResult?: {
    monthlyEmi: number;
    totalInterest: number;
    totalAmount: number;
    principalAmount: number;
  };
}

export function SEOEnhancement({ calculationResult }: SEOEnhancementProps) {
  const t = useTranslations('emiCalculator');

  useEffect(() => {
    // Add structured data for calculator results
    if (calculationResult) {
      const structuredData = {
        '@context': 'https://schema.org',
        '@type': 'FinancialProduct',
        name: 'EMI Calculator Result',
        description: `Monthly EMI: ₹${calculationResult.monthlyEmi.toLocaleString('en-IN')}`,
        provider: {
          '@type': 'Organization',
          name: 'FinHatch',
        },
        offers: {
          '@type': 'Offer',
          price: calculationResult.monthlyEmi,
          priceCurrency: 'INR',
        },
        additionalProperty: [
          {
            '@type': 'PropertyValue',
            name: 'Total Interest',
            value: calculationResult.totalInterest,
          },
          {
            '@type': 'PropertyValue',
            name: 'Total Amount',
            value: calculationResult.totalAmount,
          },
          {
            '@type': 'PropertyValue',
            name: 'Principal Amount',
            value: calculationResult.principalAmount,
          },
        ],
      };

      // Add structured data to page
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.text = JSON.stringify(structuredData);
      script.id = 'emi-calculation-schema';
      
      // Remove existing schema if present
      const existingScript = document.getElementById('emi-calculation-schema');
      if (existingScript) {
        existingScript.remove();
      }
      
      document.head.appendChild(script);

      // Update meta description dynamically
      const metaDescription = document.querySelector('meta[name="description"]');
      if (metaDescription) {
        metaDescription.setAttribute('content', 
          `EMI Calculator Result: Monthly EMI ₹${calculationResult.monthlyEmi.toLocaleString('en-IN')}, Total Interest ₹${calculationResult.totalInterest.toLocaleString('en-IN')}, Total Amount ₹${calculationResult.totalAmount.toLocaleString('en-IN')}`
        );
      }
    }
  }, [calculationResult]);

  return null;
}
