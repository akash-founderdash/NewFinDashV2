'use client';

import { Button } from '@ui/components/button';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/components/card';
import { Input } from '@ui/components/input';
import { Label } from '@ui/components/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@ui/components/select';
import { Calculator, Calendar, Clock, Home, IndianRupee, Sparkles, TrendingUp } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { formatCurrency, type EMIInputs } from '../../../lib/emi-calculator';
import { LOAN_PRESETS, TENURE_UNITS } from '../constants';

interface EMIFormProps {
  inputs: EMIInputs & { tenureUnit: 'months' | 'years', tenureValue: number, startDate: string };
  onInputChange: (field: string, value: any) => void;
  onCalculate: () => void;
  onPresetSelect: (preset: keyof typeof LOAN_PRESETS) => void;
  isCalculating: boolean;
  errors: Record<string, string>;
}

export function EMIForm({ 
  inputs, 
  onInputChange, 
  onCalculate, 
  onPresetSelect, 
  isCalculating, 
  errors 
}: EMIFormProps) {
  const t = useTranslations('emiCalculator');

  return (
    <div className="space-y-6">
      {/* Quick Loan Presets */}
      <div>
        <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-4">
          {t('presets.title')}
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Object.entries(LOAN_PRESETS).map(([key, preset]) => (
            <Button
              key={key}
              variant="outline"
              onClick={() => onPresetSelect(key as keyof typeof LOAN_PRESETS)}
              className="h-auto p-3 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 hover:border-purple-300 dark:hover:border-purple-400 rounded-xl transition-all duration-200"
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
      </div>

      {/* Main Form */}
      <Card className="bg-white dark:bg-gray-800 shadow-2xl border-0 rounded-3xl overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6">
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <Home className="h-5 w-5" />
            {t('sections.loanDetails')}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-5">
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
                className="pl-10 h-10 text-base border-2 border-gray-200 dark:border-gray-600 focus:border-purple-400 dark:focus:border-purple-400 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            {errors.loanAmount && (
              <p className="text-red-500 text-sm">{errors.loanAmount}</p>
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
                className="pl-10 h-10 text-base border-2 border-gray-200 dark:border-gray-600 focus:border-purple-400 dark:focus:border-purple-400 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            {errors.interestRate && (
              <p className="text-red-500 text-sm">{errors.interestRate}</p>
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
                  className="pl-10 h-10 text-base border-2 border-gray-200 dark:border-gray-600 focus:border-purple-400 dark:focus:border-purple-400 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
              </div>
              <Select 
                value={inputs.tenureUnit} 
                onValueChange={(value: 'months' | 'years') => onInputChange('tenureUnit', value)}
              >
                <SelectTrigger className="h-10 text-base border-2 border-gray-200 dark:border-gray-600 focus:border-purple-400 dark:focus:border-purple-400 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100">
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
              <p className="text-red-500 text-sm">{errors.tenureValue}</p>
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
              className="h-10 text-base border-2 border-gray-200 dark:border-gray-600 focus:border-purple-400 dark:focus:border-purple-400 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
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
                className="pl-10 h-10 text-base border-2 border-gray-200 dark:border-gray-600 focus:border-purple-400 dark:focus:border-purple-400 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
          </div>

          {/* Calculate Button */}
          <Button 
            onClick={onCalculate}
            disabled={isCalculating}
            className="w-full h-12 text-base font-semibold bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-xl shadow-lg"
          >
            {isCalculating ? (
              <>
                <Sparkles className="mr-2 h-4 w-4 animate-spin" />
                {t('calculator.calculating')}
              </>
            ) : (
              <>
                <Calculator className="mr-2 h-4 w-4" />
                {t('calculator.calculate')}
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
