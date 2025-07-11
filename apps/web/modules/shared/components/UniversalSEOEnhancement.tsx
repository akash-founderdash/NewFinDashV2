'use client';

import { useEffect } from 'react';

interface UniversalSEOProps {
  tool: 'emi-calculator' | 'fire-calculator' | 'money-duration' | 'affordability' | 'budget-analyzer';
  calculationResult?: any;
  locale?: string;
}

export function UniversalSEOEnhancement({ tool, calculationResult, locale = 'en' }: UniversalSEOProps) {
  useEffect(() => {
    if (!calculationResult) return;

    // Generate tool-specific structured data
    const structuredData = generateStructuredData(tool, calculationResult);
    
    // Add structured data to page
    addStructuredDataToPage(structuredData, `${tool}-calculation-schema`);
    
    // Update meta description dynamically
    updateMetaDescription(tool, calculationResult);
    
    // Add tool-specific breadcrumbs
    addBreadcrumbSchema(tool, locale);
    
  }, [calculationResult, tool, locale]);

  return null;
}

function generateStructuredData(tool: string, result: any) {
  const baseSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    provider: {
      '@type': 'Organization',
      name: 'FinHatch',
      url: process.env.NEXT_PUBLIC_APP_URL,
    },
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    isAccessibleForFree: true,
  };

  switch (tool) {
    case 'emi-calculator':
      return {
        ...baseSchema,
        '@type': 'FinancialProduct',
        name: 'EMI Calculator Result',
        description: `Monthly EMI: ₹${result.monthlyEmi?.toLocaleString('en-IN')}`,
        additionalProperty: [
          {
            '@type': 'PropertyValue',
            name: 'Monthly EMI',
            value: result.monthlyEmi,
            unitCode: 'INR'
          },
          {
            '@type': 'PropertyValue',
            name: 'Total Interest',
            value: result.totalInterest,
            unitCode: 'INR'
          },
          {
            '@type': 'PropertyValue',
            name: 'Total Amount',
            value: result.totalAmount,
            unitCode: 'INR'
          }
        ]
      };

    case 'fire-calculator':
      return {
        ...baseSchema,
        '@type': 'FinancialProduct',
        name: 'FIRE Calculator Result',
        description: `Years to FIRE: ${result.yearsToFire}, Required Amount: ₹${result.requiredAmount?.toLocaleString('en-IN')}`,
        additionalProperty: [
          {
            '@type': 'PropertyValue',
            name: 'Years to FIRE',
            value: result.yearsToFire,
            unitText: 'years'
          },
          {
            '@type': 'PropertyValue',
            name: 'Required FIRE Amount',
            value: result.requiredAmount,
            unitCode: 'INR'
          },
          {
            '@type': 'PropertyValue',
            name: 'Monthly Savings Required',
            value: result.monthlySavingsRequired,
            unitCode: 'INR'
          }
        ]
      };

    case 'money-duration':
      return {
        ...baseSchema,
        '@type': 'FinancialProduct',
        name: 'Money Duration Calculator Result',
        description: `Your money will last: ${result.duration}`,
        additionalProperty: [
          {
            '@type': 'PropertyValue',
            name: 'Duration',
            value: result.duration,
            unitText: result.unit || 'months'
          },
          {
            '@type': 'PropertyValue',
            name: 'Monthly Deficit/Surplus',
            value: result.monthlyBalance,
            unitCode: 'INR'
          }
        ]
      };

    case 'affordability':
      return {
        ...baseSchema,
        '@type': 'FinancialProduct',
        name: 'Affordability Calculator Result',
        description: `Can afford: ${result.canAfford ? 'Yes' : 'No'}, Monthly savings after purchase: ₹${result.monthlySavingsAfter?.toLocaleString('en-IN')}`,
        additionalProperty: [
          {
            '@type': 'PropertyValue',
            name: 'Can Afford',
            value: result.canAfford
          },
          {
            '@type': 'PropertyValue',
            name: 'Monthly Savings After Purchase',
            value: result.monthlySavingsAfter,
            unitCode: 'INR'
          },
          {
            '@type': 'PropertyValue',
            name: 'Affordability Score',
            value: result.affordabilityScore
          }
        ]
      };

    case 'budget-analyzer':
      return {
        ...baseSchema,
        '@type': 'FinancialProduct',
        name: 'Budget Analyzer Result',
        description: `Total Income: ₹${result.totalIncome?.toLocaleString('en-IN')}, Total Expenses: ₹${result.totalExpenses?.toLocaleString('en-IN')}`,
        additionalProperty: [
          {
            '@type': 'PropertyValue',
            name: 'Total Income',
            value: result.totalIncome,
            unitCode: 'INR'
          },
          {
            '@type': 'PropertyValue',
            name: 'Total Expenses',
            value: result.totalExpenses,
            unitCode: 'INR'
          },
          {
            '@type': 'PropertyValue',
            name: 'Savings Rate',
            value: result.savingsRate,
            unitText: 'percentage'
          }
        ]
      };

    default:
      return baseSchema;
  }
}

function addStructuredDataToPage(structuredData: any, scriptId: string) {
  // Remove existing schema if present
  const existingScript = document.getElementById(scriptId);
  if (existingScript) {
    existingScript.remove();
  }

  // Add new structured data
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.text = JSON.stringify(structuredData);
  script.id = scriptId;
  document.head.appendChild(script);
}

function updateMetaDescription(tool: string, result: any) {
  const metaDescription = document.querySelector('meta[name="description"]');
  if (!metaDescription) return;

  let description = '';
  
  switch (tool) {
    case 'emi-calculator':
      description = `EMI Calculator Result: Monthly EMI ₹${result.monthlyEmi?.toLocaleString('en-IN')}, Total Interest ₹${result.totalInterest?.toLocaleString('en-IN')}, Total Amount ₹${result.totalAmount?.toLocaleString('en-IN')}`;
      break;
    case 'fire-calculator':
      description = `FIRE Calculator Result: ${result.yearsToFire} years to FIRE, Required Amount ₹${result.requiredAmount?.toLocaleString('en-IN')}, Monthly Savings ₹${result.monthlySavingsRequired?.toLocaleString('en-IN')}`;
      break;
    case 'money-duration':
      description = `Money Duration Result: Your money will last ${result.duration} ${result.unit || 'months'}, Monthly balance ₹${result.monthlyBalance?.toLocaleString('en-IN')}`;
      break;
    case 'affordability':
      description = `Affordability Result: ${result.canAfford ? 'You can afford this purchase' : 'This purchase may strain your budget'}, Savings after purchase ₹${result.monthlySavingsAfter?.toLocaleString('en-IN')}`;
      break;
    case 'budget-analyzer':
      description = `Budget Analysis: Income ₹${result.totalIncome?.toLocaleString('en-IN')}, Expenses ₹${result.totalExpenses?.toLocaleString('en-IN')}, Savings Rate ${result.savingsRate}%`;
      break;
  }

  metaDescription.setAttribute('content', description);
}

function addBreadcrumbSchema(tool: string, locale: string) {
  const toolNames = {
    'emi-calculator': 'EMI Calculator',
    'fire-calculator': 'FIRE Calculator',
    'money-duration': 'Money Duration Calculator',
    'affordability': 'Affordability Calculator',
    'budget-analyzer': 'Budget Analyzer'
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${process.env.NEXT_PUBLIC_APP_URL}/${locale}`
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'FinHatch',
        item: `${process.env.NEXT_PUBLIC_APP_URL}/${locale}`
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: toolNames[tool as keyof typeof toolNames],
        item: `${process.env.NEXT_PUBLIC_APP_URL}/${locale}/${tool}`
      }
    ]
  };

  addStructuredDataToPage(breadcrumbSchema, `${tool}-breadcrumb-schema`);
}
