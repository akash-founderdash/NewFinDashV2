'use client';

import { Badge } from '@ui/components/badge';
import { Button } from '@ui/components/button';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/components/card';
import { Input } from '@ui/components/input';
import { Label } from '@ui/components/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@ui/components/select';
import {
  Calculator,
  Calendar,
  Clock,
  Home,
  IndianRupee,
  Info,
  Sparkles,
  TrendingUp
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { formatCurrency, type EMIInputs } from '../../../lib/emi-calculator';
import { LOAN_PRESETS, TENURE_UNITS } from '../constants';

interface EnhancedEMIFormProps {
  inputs: EMIInputs & { tenureUnit: 'months' | 'years', tenureValue: number, startDate: string, monthlyIncome?: number };
  onInputChange: (field: string, value: any) => void;
  onCalculate: () => void;
  isCalculating: boolean;
  errors: Record<string, string>;
  estimatedEndDate: Date | null;
}

export function EnhancedEMIForm({ 
  inputs, 
  onInputChange, 
  onCalculate, 
  isCalculating, 
  errors,
  estimatedEndDate
}: EnhancedEMIFormProps) {
  const t = useTranslations('emiCalculator');

  const handlePresetSelect = (preset: keyof typeof LOAN_PRESETS) => {
    const selectedPreset = LOAN_PRESETS[preset];
    onInputChange('loanAmount', selectedPreset.amount);
    onInputChange('interestRate', selectedPreset.rate);
    onInputChange('tenureValue', selectedPreset.tenure);
    onInputChange('tenureUnit', selectedPreset.unit);
    onInputChange('loanTitle', selectedPreset.title);
  };

  return (
    <div className="space-y-6">
      {/* Quick Loan Presets */}
      <Card className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl border-0 overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white p-4">
          <CardTitle className="text-lg font-bold">
            {t('presets.title')}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {Object.entries(LOAN_PRESETS).map(([key, preset]) => (
              <Button
                key={key}
                variant="outline"
                onClick={() => handlePresetSelect(key as keyof typeof LOAN_PRESETS)}
                className="h-auto p-3 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 border-2 border-gray-200 dark:border-gray-600 hover:border-cyan-300 dark:hover:border-cyan-400 rounded-xl transition-all duration-200"
              >
                <div className="text-center">
                  <div className="text-xl mb-1">{preset.icon}</div>
                  <div className="font-semibold text-gray-800 dark:text-gray-100 text-sm">{preset.title}</div>
                  <div className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                    {formatCurrency(preset.amount)}
                  </div>
                </div>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Main Form */}
      <Card className="bg-white dark:bg-gray-800 shadow-xl border-0 rounded-3xl overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6">
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <Home className="h-5 w-5" />
            {t('sections.loanDetails')}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          {/* Loan Amount */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
              {t('form.loanAmount.label')}
            </Label>
            <div className="relative">
              <IndianRupee className="absolute left-3 top-3 h-4 w-4 text-gray-400 dark:text-gray-500" />
              <Input
                type="number"
                value={inputs.loanAmount || ''}
                onChange={(e) => onInputChange('loanAmount', Number(e.target.value))}
                placeholder={t('form.loanAmount.placeholder')}
                className="pl-10 h-12 text-base border-2 border-gray-200 dark:border-gray-600 focus:border-indigo-400 dark:focus:border-indigo-400 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            {errors.loanAmount && (
              <p className="text-red-500 text-sm flex items-center gap-1">
                <Info className="h-3 w-3" />
                {errors.loanAmount}
              </p>
            )}
            
            {/* Loan Amount Display */}
            {inputs.loanAmount && inputs.loanAmount > 0 && (
              <div className="mt-2">
                <div className="text-sm text-indigo-600 dark:text-indigo-400 font-medium">
                  <span className="text-base font-bold text-indigo-800 dark:text-indigo-200">{formatCurrency(inputs.loanAmount)}</span>
                </div>
              </div>
            )}
          </div>

          {/* Monthly Income */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
              Monthly Income (Optional)
            </Label>
            <div className="relative">
              <IndianRupee className="absolute left-3 top-3 h-4 w-4 text-gray-400 dark:text-gray-500" />
              <Input
                type="number"
                value={inputs.monthlyIncome || ''}
                onChange={(e) => onInputChange('monthlyIncome', Number(e.target.value))}
                placeholder="Enter your monthly income for better insights"
                className="pl-10 h-12 text-base border-2 border-gray-200 dark:border-gray-600 focus:border-indigo-400 dark:focus:border-indigo-400 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
              <Info className="h-3 w-3" />
              This helps us provide personalized financial insights and EMI affordability analysis
            </p>
            
            {/* Monthly Income Display */}
            {inputs.monthlyIncome && inputs.monthlyIncome > 0 && (
              <div className="mt-2">
                <div className="text-sm text-blue-600 dark:text-blue-400 font-medium">
                  <span className="text-base font-bold text-blue-800 dark:text-blue-200">{formatCurrency(inputs.monthlyIncome)}</span>
                </div>
              </div>
            )}
          </div>

          {/* Interest Rate */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
              {t('form.interestRate.label')}
            </Label>
            <div className="relative">
              <TrendingUp className="absolute left-3 top-3 h-4 w-4 text-gray-400 dark:text-gray-500" />
              <Input
                type="number"
                step="0.01"
                value={inputs.interestRate || ''}
                onChange={(e) => onInputChange('interestRate', Number(e.target.value))}
                placeholder={t('form.interestRate.placeholder')}
                className="pl-10 h-12 text-base border-2 border-gray-200 dark:border-gray-600 focus:border-indigo-400 dark:focus:border-indigo-400 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            {errors.interestRate && (
              <p className="text-red-500 text-sm flex items-center gap-1">
                <Info className="h-3 w-3" />
                {errors.interestRate}
              </p>
            )}
          </div>

          {/* Tenure */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
              {t('form.tenure.label')}
            </Label>
            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <Clock className="absolute left-3 top-3 h-4 w-4 text-gray-400 dark:text-gray-500" />
                <Input
                  type="number"
                  value={inputs.tenureValue || ''}
                  onChange={(e) => onInputChange('tenureValue', Number(e.target.value))}
                  placeholder={t('form.tenure.placeholder')}
                  className="pl-10 h-12 text-base border-2 border-gray-200 dark:border-gray-600 focus:border-indigo-400 dark:focus:border-indigo-400 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
              </div>
              <Select 
                value={inputs.tenureUnit} 
                onValueChange={(value: 'months' | 'years') => onInputChange('tenureUnit', value)}
              >
                <SelectTrigger className="h-12 text-base border-2 border-gray-200 dark:border-gray-600 focus:border-indigo-400 dark:focus:border-indigo-400 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TENURE_UNITS.map((unit) => (
                    <SelectItem key={unit.value} value={unit.value}>
                      {t(`form.tenureUnit.${unit.value}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {errors.tenureValue && (
              <p className="text-red-500 text-sm flex items-center gap-1">
                <Info className="h-3 w-3" />
                {errors.tenureValue}
              </p>
            )}
          </div>

          {/* Loan Title */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
              {t('form.loanTitle.label')}
            </Label>
            <Input
              value={inputs.loanTitle}
              onChange={(e) => onInputChange('loanTitle', e.target.value)}
              placeholder={t('form.loanTitle.placeholder')}
              className="h-12 text-base border-2 border-gray-200 dark:border-gray-600 focus:border-indigo-400 dark:focus:border-indigo-400 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            />
          </div>

          {/* Start Date */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
              {t('timeline.startDate')}
            </Label>
            <div className="relative">
              <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-400 dark:text-gray-500" />
              <Input
                type="date"
                value={inputs.startDate}
                onChange={(e) => onInputChange('startDate', e.target.value)}
                className="pl-10 h-12 text-base border-2 border-gray-200 dark:border-gray-600 focus:border-indigo-400 dark:focus:border-indigo-400 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            {errors.startDate && (
              <p className="text-red-500 text-sm flex items-center gap-1">
                <Info className="h-3 w-3" />
                {errors.startDate}
              </p>
            )}
          </div>

          {/* Estimated End Date */}
          {estimatedEndDate && (
            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 p-4 rounded-xl">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-blue-700 dark:text-blue-300">
                  {t('timeline.endDate')}
                </span>
                <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                  {estimatedEndDate.toLocaleDateString()}
                </Badge>
              </div>
            </div>
          )}

          {/* Calculate Button */}
          <Button 
            onClick={onCalculate}
            disabled={isCalculating}
            className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl shadow-lg transition-all duration-200 hover:shadow-xl"
          >
            {isCalculating ? (
              <>
                <Sparkles className="mr-2 h-5 w-5 animate-spin" />
                {t('calculator.calculating')}
              </>
            ) : (
              <>
                <Calculator className="mr-2 h-5 w-5" />
                {t('calculator.calculate')}
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
