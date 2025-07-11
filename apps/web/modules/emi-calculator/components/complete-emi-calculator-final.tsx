'use client';

import { Button } from '@ui/components/button';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/components/card';
import { Input } from '@ui/components/input';
import { Label } from '@ui/components/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@ui/components/select';
import { Separator } from '@ui/components/separator';
import {
    BarChart3,
    Calculator,
    Calendar,
    CheckCircle,
    Clock,
    Download,
    FileText,
    Gift,
    Home,
    IndianRupee,
    Printer,
    Sparkles,
    TrendingDown,
    TrendingUp
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { toast } from 'sonner';
import { convertTenureToMonths, formatCurrency, type EMIInputs, type EMIResult } from '../../../lib/emi-calculator';
import { DEFAULT_FORM_VALUES, LOAN_PRESETS, PART_PAYMENT_OPTIONS, TENURE_UNITS } from '../constants';
import {
    calculateEnhancedEMI,
    calculatePartPaymentScenario,
    validateEMIInputs,
    type EnhancedEMIResult,
    type PartPaymentScenario
} from '../utils';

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
  
  // Part payment states
  const [partPaymentAmount, setPartPaymentAmount] = useState<number>(100000);
  const [partPaymentMonth, setPartPaymentMonth] = useState<number>(12);
  const [partPaymentOption, setPartPaymentOption] = useState<'reduce_emi' | 'reduce_tenure'>('reduce_emi');
  const [partPaymentScenarios, setPartPaymentScenarios] = useState<PartPaymentScenario[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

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

  const handlePartPaymentAnalysis = async () => {
    if (!result) return;
    
    try {
      setIsAnalyzing(true);
      const scenario = calculatePartPaymentScenario(
        inputs,
        result,
        partPaymentAmount,
        partPaymentMonth,
        partPaymentOption
      );
      
      setPartPaymentScenarios(prev => {
        const filtered = prev.filter(s => 
          !(s.amount === scenario.amount && s.month === scenario.month && s.option === scenario.option)
        );
        return [...filtered, scenario];
      });
      
      toast.success(t('notifications.partPaymentAnalyzed'));
    } catch (error) {
      console.error('Part payment analysis error:', error);
      toast.error(t('notifications.partPaymentFailed'));
    } finally {
      setIsAnalyzing(false);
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

  const getPieChartData = () => {
    if (!result) return [];
    return [
      { name: t('results.principalAmount'), value: inputs.loanAmount, fill: '#8b5cf6' },
      { name: t('results.interestComponent'), value: result.totalInterestAmount, fill: '#ec4899' }
    ];
  };

  const getYearlyChartData = () => {
    if (!result) return [];
    return result.yearlyBreakdown.map(year => ({
      year: `Year ${year.year}`,
      principal: year.principal,
      interest: year.interest,
      balance: year.balance
    }));
  };

  const currentScenario = partPaymentScenarios.find(s => 
    s.amount === partPaymentAmount && 
    s.month === partPaymentMonth && 
    s.option === partPaymentOption
  );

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

        {/* Quick Loan Presets */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4 text-center">
            {t('presets.title')}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(LOAN_PRESETS).map(([key, preset]) => (
              <Button
                key={key}
                variant="outline"
                onClick={() => handlePresetSelect(key as keyof typeof LOAN_PRESETS)}
                className="h-auto p-4 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 hover:border-purple-300 dark:hover:border-purple-400 rounded-xl transition-all duration-200"
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">{preset.icon}</div>
                  <div className="font-semibold text-gray-800 dark:text-gray-100">{preset.title}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                    {formatCurrency(preset.amount)}
                  </div>
                </div>
              </Button>
            ))}
          </div>
        </div>

        {/* Main Layout - Always Side by Side */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-8">
          {/* Left: Enhanced Form */}
          <Card className="bg-white dark:bg-gray-800 shadow-2xl border-0 rounded-3xl overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6">
              <CardTitle className="text-2xl font-bold flex items-center gap-2">
                <Home className="h-6 w-6" />
                {t('sections.loanDetails')}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* Loan Amount */}
              <div className="space-y-2">
                <Label className="text-base font-semibold text-gray-700 dark:text-gray-300">
                  {t('form.loanAmount.label')}
                </Label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-3 h-5 w-5 text-gray-400 dark:text-gray-500" />
                  <Input
                    type="number"
                    value={inputs.loanAmount || ''}
                    onChange={(e) => setInputs(prev => ({ ...prev, loanAmount: Number(e.target.value) }))}
                    placeholder={t('form.loanAmount.placeholder')}
                    className="pl-12 h-12 text-lg border-2 border-gray-200 dark:border-gray-600 focus:border-purple-400 dark:focus:border-purple-400 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>
                {errors.loanAmount && (
                  <p className="text-red-500 text-sm">{errors.loanAmount}</p>
                )}
              </div>

              {/* Interest Rate */}
              <div className="space-y-2">
                <Label className="text-base font-semibold text-gray-700 dark:text-gray-300">
                  {t('form.interestRate.label')}
                </Label>
                <div className="relative">
                  <TrendingUp className="absolute left-3 top-3 h-5 w-5 text-gray-400 dark:text-gray-500" />
                  <Input
                    type="number"
                    step="0.01"
                    value={inputs.interestRate || ''}
                    onChange={(e) => setInputs(prev => ({ ...prev, interestRate: Number(e.target.value) }))}
                    placeholder={t('form.interestRate.placeholder')}
                    className="pl-12 h-12 text-lg border-2 border-gray-200 dark:border-gray-600 focus:border-purple-400 dark:focus:border-purple-400 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>
                {errors.interestRate && (
                  <p className="text-red-500 text-sm">{errors.interestRate}</p>
                )}
              </div>

              {/* Tenure */}
              <div className="space-y-2">
                <Label className="text-base font-semibold text-gray-700 dark:text-gray-300">
                  {t('form.tenure.label')}
                </Label>
                <div className="grid grid-cols-2 gap-4">
                  <div className="relative">
                    <Clock className="absolute left-3 top-3 h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <Input
                      type="number"
                      value={inputs.tenureValue || ''}
                      onChange={(e) => setInputs(prev => ({ ...prev, tenureValue: Number(e.target.value) }))}
                      placeholder={t('form.tenure.placeholder')}
                      className="pl-12 h-12 text-lg border-2 border-gray-200 dark:border-gray-600 focus:border-purple-400 dark:focus:border-purple-400 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    />
                  </div>
                  <Select 
                    value={inputs.tenureUnit} 
                    onValueChange={(value: 'months' | 'years') => setInputs(prev => ({ ...prev, tenureUnit: value }))}
                  >
                    <SelectTrigger className="h-12 text-lg border-2 border-gray-200 dark:border-gray-600 focus:border-purple-400 dark:focus:border-purple-400 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100">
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
                <Label className="text-base font-semibold text-gray-700 dark:text-gray-300">
                  {t('form.loanTitle.label')}
                </Label>
                <Input
                  value={inputs.loanTitle}
                  onChange={(e) => setInputs(prev => ({ ...prev, loanTitle: e.target.value }))}
                  placeholder={t('form.loanTitle.placeholder')}
                  className="h-12 text-lg border-2 border-gray-200 dark:border-gray-600 focus:border-purple-400 dark:focus:border-purple-400 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
              </div>

              {/* Start Date */}
              <div className="space-y-2">
                <Label className="text-base font-semibold text-gray-700 dark:text-gray-300">
                  {t('timeline.startDate')}
                </Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 h-5 w-5 text-gray-400 dark:text-gray-500" />
                  <Input
                    type="date"
                    value={inputs.startDate}
                    onChange={(e) => setInputs(prev => ({ ...prev, startDate: e.target.value }))}
                    className="pl-12 h-12 text-lg border-2 border-gray-200 dark:border-gray-600 focus:border-purple-400 dark:focus:border-purple-400 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>
              </div>

              {/* Calculate Button */}
              <Button 
                onClick={handleCalculate}
                disabled={isCalculating}
                className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-xl shadow-lg"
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
          
          {/* Right: Enhanced Results */}
          <Card className="bg-white dark:bg-gray-800 shadow-2xl border-0 rounded-3xl overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white p-6">
              <CardTitle className="text-2xl font-bold flex items-center gap-2">
                <BarChart3 className="h-6 w-6" />
                {result ? t('results.title') : 'Ready to Calculate'}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {result ? (
                <div className="space-y-6">
                  {/* Key Metrics */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl p-4 text-white">
                      <div className="text-sm font-medium opacity-90">
                        {t('results.monthlyEmi')}
                      </div>
                      <div className="text-2xl font-bold">
                        {formatCurrency(result.monthlyEmi)}
                      </div>
                    </div>
                    <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl p-4 text-white">
                      <div className="text-sm font-medium opacity-90">
                        {t('results.totalInterest')}
                      </div>
                      <div className="text-2xl font-bold">
                        {formatCurrency(result.totalInterestAmount)}
                      </div>
                    </div>
                    <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl p-4 text-white">
                      <div className="text-sm font-medium opacity-90">
                        {t('results.totalAmount')}
                      </div>
                      <div className="text-2xl font-bold">
                        {formatCurrency(result.totalPayableAmount)}
                      </div>
                    </div>
                    <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-xl p-4 text-white">
                      <div className="text-sm font-medium opacity-90">
                        {t('timeline.totalEmis')}
                      </div>
                      <div className="text-2xl font-bold">
                        {result.totalEMIs}
                      </div>
                    </div>
                  </div>

                  {/* Pie Chart */}
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                    <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-200">
                      {t('results.chart.title')}
                    </h3>
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={getPieChartData()}
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          dataKey="value"
                          label={({ name, value }) => `${name}: ${formatCurrency(value || 0)}`}
                        >
                          {getPieChartData().map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              ) : (
                <div className="text-center py-16">
                  <div className="text-6xl mb-4">🧮</div>
                  <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">
                    Ready to Calculate
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-lg">
                    Fill in your loan details to see EMI results
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Advanced Features - Always Visible When Results Available */}
        {result && (
          <div className="space-y-8">
            {/* Section Header */}
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-200 mb-2">
                {t('advanced.title')}
              </h2>
              <p className="text-gray-600 dark:text-gray-400 text-lg">
                Explore advanced features and comprehensive loan insights
              </p>
            </div>

            {/* Advanced Features Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Part Payment Analysis */}
              <Card className="bg-white dark:bg-gray-800 shadow-2xl border-0 rounded-3xl overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white p-6">
                  <CardTitle className="text-xl font-bold flex items-center gap-2">
                    <Gift className="h-6 w-6" />
                    {t('partPayment.title')}
                  </CardTitle>
                  <p className="text-white/90 mt-2">
                    {t('partPayment.description')}
                  </p>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  {/* Part Payment Controls */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                        {t('partPayment.amount')}
                      </Label>
                      <div className="relative">
                        <IndianRupee className="absolute left-3 top-3 h-4 w-4 text-gray-400 dark:text-gray-500" />
                        <Input
                          type="number"
                          value={partPaymentAmount || ''}
                          onChange={(e) => setPartPaymentAmount(Number(e.target.value))}
                          placeholder="100000"
                          className="pl-10 h-10 border-2 border-gray-200 dark:border-gray-600 focus:border-orange-400 dark:focus:border-orange-400 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                        {t('partPayment.month')}
                      </Label>
                      <div className="relative">
                        <Clock className="absolute left-3 top-3 h-4 w-4 text-gray-400 dark:text-gray-500" />
                        <Input
                          type="number"
                          min="1"
                          max={result.totalEMIs}
                          value={partPaymentMonth || ''}
                          onChange={(e) => setPartPaymentMonth(Number(e.target.value))}
                          placeholder="12"
                          className="pl-10 h-10 border-2 border-gray-200 dark:border-gray-600 focus:border-orange-400 dark:focus:border-orange-400 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                        {t('partPayment.option')}
                      </Label>
                      <Select value={partPaymentOption} onValueChange={(value: 'reduce_emi' | 'reduce_tenure') => setPartPaymentOption(value)}>
                        <SelectTrigger className="h-10 border-2 border-gray-200 dark:border-gray-600 focus:border-orange-400 dark:focus:border-orange-400 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {PART_PAYMENT_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {t(`partPayment.${option.value}`)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Analyze Button */}
                  <Button 
                    onClick={handlePartPaymentAnalysis}
                    disabled={isAnalyzing || !partPaymentAmount || !partPaymentMonth}
                    className="w-full h-12 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white rounded-xl font-semibold"
                  >
                    {isAnalyzing ? (
                      <>
                        <Sparkles className="mr-2 h-4 w-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Calculator className="mr-2 h-4 w-4" />
                        {t('partPayment.analyze')}
                      </>
                    )}
                  </Button>

                  {/* Results */}
                  {currentScenario && (
                    <div className="space-y-4">
                      <Separator className="bg-gray-200 dark:bg-gray-600" />
                      
                      <div className="flex items-center gap-2 mb-4">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        <span className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                          {t('advanced.beforeAfter')}
                        </span>
                      </div>

                      {/* Before vs After */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                          <h4 className="text-sm font-semibold text-red-700 dark:text-red-400 mb-3 flex items-center gap-2">
                            <span className="w-2 h-2 bg-red-500 rounded-full" />
                            Before Part Payment
                          </h4>
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600 dark:text-gray-400">Monthly EMI</span>
                              <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                                {formatCurrency(result.monthlyEmi)}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600 dark:text-gray-400">Tenure</span>
                              <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                                {result.totalEMIs} months
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                          <h4 className="text-sm font-semibold text-green-700 dark:text-green-400 mb-3 flex items-center gap-2">
                            <span className="w-2 h-2 bg-green-500 rounded-full" />
                            After Part Payment
                          </h4>
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600 dark:text-gray-400">
                                {partPaymentOption === 'reduce_emi' ? 'New EMI' : 'EMI'}
                              </span>
                              <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                                {formatCurrency(currentScenario.newEMI || result.monthlyEmi)}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600 dark:text-gray-400">
                                {partPaymentOption === 'reduce_tenure' ? 'New Tenure' : 'Tenure'}
                              </span>
                              <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                                {currentScenario.newTenure || result.totalEMIs} months
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Savings Highlights */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg p-4 text-white">
                          <div className="flex items-center gap-2 mb-2">
                            <TrendingDown className="h-4 w-4" />
                            <span className="text-sm font-medium">
                              {t('partPayment.interestSavings')}
                            </span>
                          </div>
                          <div className="text-2xl font-bold">
                            {formatCurrency(currentScenario.interestSavings || 0)}
                          </div>
                        </div>

                        <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg p-4 text-white">
                          <div className="flex items-center gap-2 mb-2">
                            <Gift className="h-4 w-4" />
                            <span className="text-sm font-medium">
                              {t('partPayment.totalSavings')}
                            </span>
                          </div>
                          <div className="text-2xl font-bold">
                            {formatCurrency(currentScenario.totalSavings || 0)}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Yearly Breakdown */}
              <Card className="bg-white dark:bg-gray-800 shadow-2xl border-0 rounded-3xl overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-blue-500 to-purple-500 text-white p-6">
                  <CardTitle className="text-xl font-bold flex items-center gap-2">
                    <BarChart3 className="h-6 w-6" />
                    {t('yearlyBreakdown.title')}
                  </CardTitle>
                  <p className="text-white/90 mt-2">
                    {t('yearlyBreakdown.description')}
                  </p>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {/* Yearly Chart */}
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={getYearlyChartData()}>
                          <XAxis dataKey="year" />
                          <YAxis tickFormatter={(value) => `₹${(value/100000).toFixed(0)}L`} />
                          <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                          <Bar dataKey="principal" fill="#8b5cf6" name="Principal" />
                          <Bar dataKey="interest" fill="#ec4899" name="Interest" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    {/* Yearly Table */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-gray-200 dark:border-gray-600">
                            <th className="text-left p-2 font-semibold text-gray-800 dark:text-gray-200">{t('yearlyBreakdown.year')}</th>
                            <th className="text-right p-2 font-semibold text-gray-800 dark:text-gray-200">{t('yearlyBreakdown.principalPaid')}</th>
                            <th className="text-right p-2 font-semibold text-gray-800 dark:text-gray-200">{t('yearlyBreakdown.interestPaid')}</th>
                            <th className="text-right p-2 font-semibold text-gray-800 dark:text-gray-200">{t('yearlyBreakdown.endBalance')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {result.yearlyBreakdown.map((year) => (
                            <tr key={year.year} className="border-b border-gray-100 dark:border-gray-700">
                              <td className="p-2 font-medium text-gray-800 dark:text-gray-200">Year {year.year}</td>
                              <td className="p-2 text-right text-gray-800 dark:text-gray-200">{formatCurrency(year.principal)}</td>
                              <td className="p-2 text-right text-gray-800 dark:text-gray-200">{formatCurrency(year.interest)}</td>
                              <td className="p-2 text-right text-gray-800 dark:text-gray-200">{formatCurrency(year.balance)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Loan Statement - Full Width */}
            <Card className="bg-white dark:bg-gray-800 shadow-2xl border-0 rounded-3xl overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white p-6">
                <CardTitle className="text-xl font-bold flex items-center gap-2">
                  <FileText className="h-6 w-6" />
                  {t('loanStatement.title')}
                </CardTitle>
                <p className="text-white/90 mt-2">
                  {t('loanStatement.description')}
                </p>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {/* Action Buttons */}
                  <div className="flex gap-4 mb-6">
                    <Button variant="outline" className="flex items-center gap-2 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                      <Download className="h-4 w-4" />
                      {t('loanStatement.download')}
                    </Button>
                    <Button variant="outline" className="flex items-center gap-2 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                      <Printer className="h-4 w-4" />
                      {t('loanStatement.print')}
                    </Button>
                  </div>

                  {/* Monthly EMI Statement Preview */}
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                    <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-200">Monthly EMI Statement (First 12 Months)</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-gray-200 dark:border-gray-600">
                            <th className="text-left p-2 font-semibold text-gray-800 dark:text-gray-200">{t('loanStatement.month')}</th>
                            <th className="text-right p-2 font-semibold text-gray-800 dark:text-gray-200">{t('loanStatement.emi')}</th>
                            <th className="text-right p-2 font-semibold text-gray-800 dark:text-gray-200">{t('loanStatement.principal')}</th>
                            <th className="text-right p-2 font-semibold text-gray-800 dark:text-gray-200">{t('loanStatement.interest')}</th>
                            <th className="text-right p-2 font-semibold text-gray-800 dark:text-gray-200">{t('loanStatement.balance')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {Array.from({ length: Math.min(12, result.totalEMIs) }, (_, i) => {
                            const month = i + 1;
                            const monthlyRate = inputs.interestRate / 100 / 12;
                            let balance = inputs.loanAmount;
                            
                            // Calculate balance for this month
                            for (let j = 0; j < i; j++) {
                              const interest = balance * monthlyRate;
                              const principal = result.monthlyEmi - interest;
                              balance -= principal;
                            }
                            
                            const interest = balance * monthlyRate;
                            const principal = result.monthlyEmi - interest;
                            const remainingBalance = balance - principal;
                            
                            return (
                              <tr key={month} className="border-b border-gray-100 dark:border-gray-700">
                                <td className="p-2 font-medium text-gray-800 dark:text-gray-200">{month}</td>
                                <td className="p-2 text-right text-gray-800 dark:text-gray-200">{formatCurrency(result.monthlyEmi)}</td>
                                <td className="p-2 text-right text-gray-800 dark:text-gray-200">{formatCurrency(principal)}</td>
                                <td className="p-2 text-right text-gray-800 dark:text-gray-200">{formatCurrency(interest)}</td>
                                <td className="p-2 text-right text-gray-800 dark:text-gray-200">{formatCurrency(Math.max(0, remainingBalance))}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
