'use client';

import { Button } from '@ui/components/button';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/components/card';
import { Input } from '@ui/components/input';
import { Label } from '@ui/components/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@ui/components/select';
import {
  Calculator,
  DollarSign,
  IndianRupee,
  PiggyBank,
  TrendingDown,
  TrendingUp
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { formatCurrency } from '../../../lib/emi-calculator';
import { type EnhancedEMIResult, type PartPaymentScenario } from '../utils';

interface PartPaymentAnalyzerProps {
  result: EnhancedEMIResult | null;
  partPaymentAmount: number;
  partPaymentMonth: number;
  partPaymentOption: 'reduce_emi' | 'reduce_tenure';
  partPaymentResult: PartPaymentScenario | null;
  onAmountChange: (amount: number) => void;
  onMonthChange: (month: number) => void;
  onOptionChange: (option: 'reduce_emi' | 'reduce_tenure') => void;
  onAnalyze: () => void;
  // New props for enhanced part payment
  outstandingAmount?: number;
  currentInterestRate?: number;
  onOutstandingAmountChange?: (amount: number) => void;
  onCurrentInterestRateChange?: (rate: number) => void;
}

export function PartPaymentAnalyzer({
  result,
  partPaymentAmount,
  partPaymentMonth,
  partPaymentOption,
  partPaymentResult,
  onAmountChange,
  onMonthChange,
  onOptionChange,
  onAnalyze,
  outstandingAmount = 0,
  currentInterestRate = 0,
  onOutstandingAmountChange,
  onCurrentInterestRateChange
}: PartPaymentAnalyzerProps) {
  const t = useTranslations('emiCalculator');

  if (!result) {
    return (
      <div className="text-center py-16">
        <div className="text-6xl mb-4">🏦</div>
        <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">
          Calculate EMI First
        </h3>
        <p className="text-gray-600 dark:text-gray-400 text-lg">
          Please calculate your EMI first to analyze part payment scenarios
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Part Payment Input */}
      <Card className="bg-white dark:bg-gray-800 shadow-xl rounded-2xl border-0">
        <CardHeader className="bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-t-2xl">
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <PiggyBank className="h-5 w-5" />
            {t('partPayment.title')}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          {/* Auto-populate helper */}
          {(outstandingAmount === 0 || currentInterestRate === 0) && (
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
                    Use calculated loan details
                  </p>
                  <p className="text-xs text-blue-600 dark:text-blue-300">
                    Fill the fields with your original loan amount and interest rate
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (result) {
                      onOutstandingAmountChange?.(result.loanAmount);
                      onCurrentInterestRateChange?.(result.interestRate);
                    }
                  }}
                  className="bg-blue-100 dark:bg-blue-800 text-blue-700 dark:text-blue-200 border-blue-300 dark:border-blue-600 hover:bg-blue-200 dark:hover:bg-blue-700"
                >
                  Auto-fill
                </Button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Outstanding Amount */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                Outstanding Loan Amount (₹)
              </Label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  type="number"
                  value={outstandingAmount === 0 ? '' : outstandingAmount}
                  onChange={(e) => {
                    const value = e.target.value === '' ? 0 : Number(e.target.value);
                    onOutstandingAmountChange?.(value);
                  }}
                  placeholder="Enter outstanding amount"
                  className="pl-10 h-12 text-base border-2 border-gray-200 dark:border-gray-600 focus:border-green-400 rounded-xl"
                />
              </div>
              <p className="text-xs text-gray-500">Current remaining loan balance</p>
              
              {/* Outstanding Amount Display */}
              {outstandingAmount > 0 && (
                <div className="mt-2">
                  <div className="text-sm text-green-600 dark:text-green-400 font-medium">
                    <span className="text-base font-bold text-green-800 dark:text-green-200">{formatCurrency(outstandingAmount)}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Current Interest Rate */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                Current Interest Rate (% per annum)
              </Label>
              <div className="relative">
                <TrendingUp className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  type="number"
                  step="0.01"
                  value={currentInterestRate === 0 ? '' : currentInterestRate}
                  onChange={(e) => {
                    const value = e.target.value === '' ? 0 : Number(e.target.value);
                    onCurrentInterestRateChange?.(value);
                  }}
                  placeholder="Enter current rate"
                  className="pl-10 h-12 text-base border-2 border-gray-200 dark:border-gray-600 focus:border-green-400 rounded-xl"
                />
              </div>
              <p className="text-xs text-gray-500">Your loan's current interest rate</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Part Payment Amount */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                {t('partPayment.amount')}
              </Label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  type="number"
                  value={partPaymentAmount || ''}
                  onChange={(e) => onAmountChange(Number(e.target.value))}
                  placeholder="Enter prepayment amount"
                  className="pl-10 h-12 text-base border-2 border-gray-200 dark:border-gray-600 focus:border-green-400 rounded-xl"
                />
              </div>
              <p className="text-xs text-gray-500">Extra amount you want to pay</p>
              
              {/* Part Payment Amount Display */}
              {partPaymentAmount > 0 && (
                <div className="mt-2">
                  <div className="text-sm text-purple-600 dark:text-purple-400 font-medium">
                    <span className="text-base font-bold text-purple-800 dark:text-purple-200">{formatCurrency(partPaymentAmount)}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Payment Option */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                {t('partPayment.option')}
              </Label>
              <Select
                value={partPaymentOption}
                onValueChange={onOptionChange}
              >
                <SelectTrigger className="h-12 text-base border-2 border-gray-200 dark:border-gray-600 focus:border-green-400 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="reduce_emi">
                    <div className="flex flex-col">
                      <span className="font-medium">{t('partPayment.reduceEmi')}</span>
                      <span className="text-xs text-gray-500">Lower monthly payments</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="reduce_tenure">
                    <div className="flex flex-col">
                      <span className="font-medium">{t('partPayment.reduceTenure')}</span>
                      <span className="text-xs text-gray-500">Shorter loan duration</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-500">Choose how to use your prepayment</p>
            </div>
          </div>

          {/* Validation Message */}
          {(outstandingAmount <= 0 || currentInterestRate <= 0 || !partPaymentAmount) && (
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
              <p className="text-sm text-amber-800 dark:text-amber-200">
                <strong>Required:</strong> Please enter the outstanding loan amount, current interest rate, and part payment amount to proceed with the analysis.
              </p>
            </div>
          )}

          <Button
            onClick={onAnalyze}
            className="w-full h-12 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-semibold rounded-xl shadow-lg"
            disabled={!partPaymentAmount || (outstandingAmount <= 0 && !result?.loanAmount) || (currentInterestRate <= 0 && !result?.interestRate)}
          >
            <Calculator className="mr-2 h-4 w-4" />
            {t('partPayment.analyze')}
          </Button>
        </CardContent>
      </Card>

      {/* Part Payment Results */}
      {partPaymentResult && (
        <div className="space-y-8">
          {/* Only show After Part Payment results when working with outstanding amounts */}
          <Card className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl border-0">
            <CardHeader className="bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-t-2xl">
              <CardTitle className="text-lg font-bold">
                Part Payment Results
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">New Monthly EMI</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-800 dark:text-gray-200">
                    {formatCurrency(partPaymentResult.newEMI || 0)}
                  </span>
                  {partPaymentOption === 'reduce_emi' && (
                    <TrendingDown className="h-4 w-4 text-green-500" />
                  )}
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">New Tenure</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-800 dark:text-gray-200">
                    {partPaymentResult.newTenure || 0} months
                  </span>
                  {partPaymentOption === 'reduce_tenure' && (
                    <TrendingDown className="h-4 w-4 text-green-500" />
                  )}
                </div>
              </div>
              {partPaymentResult.currentRemainingTenure && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400">
                    {partPaymentOption === 'reduce_tenure' ? 'Tenure Reduction' : 'EMI Reduction'}
                  </span>
                  <span className="font-semibold text-green-600">
                    {partPaymentOption === 'reduce_tenure' 
                      ? `${partPaymentResult.currentRemainingTenure - (partPaymentResult.newTenure || 0)} months`
                      : formatCurrency((result.monthlyEmi - (partPaymentResult.newEMI || 0)))
                    }
                  </span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Interest Savings</span>
                <span className="font-semibold text-green-600">
                  {formatCurrency(partPaymentResult.interestSavings || 0)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Total Savings</span>
                <span className="font-semibold text-green-600">
                  {formatCurrency(partPaymentResult.totalSavings || 0)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Savings Summary */}
      {partPaymentResult && (
        <Card className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 shadow-lg rounded-2xl border-0">
          <CardContent className="p-6">
            <div className="text-center">
              <div className="inline-flex items-center gap-2 mb-4">
                <DollarSign className="h-8 w-8 text-green-600" />
                <h3 className="text-2xl font-bold text-green-800 dark:text-green-200">
                  Congratulations!
                </h3>
              </div>
              <p className="text-lg text-green-700 dark:text-green-300 mb-4">
                By making a part payment of {formatCurrency(partPaymentAmount)} in month {partPaymentMonth}, 
                you can save {formatCurrency(partPaymentResult.totalSavings || 0)} in total!
              </p>
              <div className="flex justify-center gap-8 text-center">
                <div>
                  <div className="text-2xl font-bold text-green-600">
                    {formatCurrency(partPaymentResult.interestSavings || 0)}
                  </div>
                  <div className="text-sm text-green-700 dark:text-green-300">
                    Interest Savings
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">
                    {partPaymentOption === 'reduce_tenure' 
                      ? `${(partPaymentResult.currentRemainingTenure || 0) - (partPaymentResult.newTenure || 0)} months`
                      : formatCurrency((result.monthlyEmi - (partPaymentResult.newEMI || 0)) * (result.totalEMIs - partPaymentMonth))
                    }
                  </div>
                  <div className="text-sm text-green-700 dark:text-green-300">
                    {partPaymentOption === 'reduce_tenure' ? 'Tenure Reduction' : 'EMI Reduction'}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
