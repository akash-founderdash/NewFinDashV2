'use client';

import { Badge } from '@ui/components/badge';
import { Button } from '@ui/components/button';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/components/card';
import { Input } from '@ui/components/input';
import { Label } from '@ui/components/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@ui/components/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@ui/components/tabs';
import {
  Calculator,
  Calendar,
  CheckCircle,
  Clock,
  DollarSign,
  IndianRupee,
  Percent,
  Sparkles,
  Target,
  TrendingUp
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { convertTenureToMonths, formatCurrency, type EMIInputs, type EMIResult } from '../../../lib/emi-calculator';
import { DEFAULT_FORM_VALUES, LOAN_PRESETS, TENURE_UNITS } from '../constants';
import {
  calculateEnhancedEMI,
  calculatePartPaymentScenario,
  validateEMIInputs,
  type EnhancedEMIResult,
  type PartPaymentScenario
} from '../utils';

interface CompleteLoanCalculatorProps {
  isAuthenticated?: boolean;
  onCalculationComplete?: (result: EMIResult & { enhancedData: any }) => void;
}

export function CompleteLoanCalculator({ 
  isAuthenticated = false, 
  onCalculationComplete 
}: CompleteLoanCalculatorProps) {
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
  const [partPaymentAmount, setPartPaymentAmount] = useState<number>(50000);
  const [partPaymentMonth, setPartPaymentMonth] = useState<number>(12);
  const [partPaymentScenarios, setPartPaymentScenarios] = useState<{
    reduceEMI: PartPaymentScenario | null;
    reduceTenure: PartPaymentScenario | null;
  }>({
    reduceEMI: null,
    reduceTenure: null
  });
  
  const [activeAdvancedTab, setActiveAdvancedTab] = useState('partPayment');

  const handlePresetClick = (preset: typeof LOAN_PRESETS[keyof typeof LOAN_PRESETS]) => {
    const newInputs = {
      ...inputs,
      loanAmount: preset.amount,
      interestRate: preset.rate,
      tenureValue: preset.tenure,
      tenureUnit: preset.unit,
      loanTitle: preset.title
    };
    setInputs(newInputs);
    
    // Auto-calculate immediately
    setTimeout(() => {
      calculateEMI(newInputs);
    }, 100);
  };

  const calculateEMI = async (calculationInputs = inputs) => {
    try {
      setIsCalculating(true);
      setErrors({});
      
      const validation = validateEMIInputs(calculationInputs);
      if (!validation.isValid) {
        setErrors(validation.errors);
        return;
      }

      const tenureInMonths = convertTenureToMonths(calculationInputs.tenureValue, calculationInputs.tenureUnit);
      const finalInputs = {
        ...calculationInputs,
        tenureMonths: tenureInMonths
      };

      const startDate = new Date(calculationInputs.startDate);
      const enhancedResult = calculateEnhancedEMI(finalInputs, startDate);
      setResult(enhancedResult);

      // Auto-calculate part payment scenarios
      if (enhancedResult) {
        calculatePartPaymentScenarios(calculationInputs, enhancedResult);
      }

      if (onCalculationComplete) {
        onCalculationComplete({
          ...enhancedResult,
          enhancedData: enhancedResult
        });
      }
      
      toast.success('EMI calculation completed!');
    } catch (error) {
      console.error('EMI calculation error:', error);
      toast.error('Failed to calculate EMI. Please check your inputs.');
    } finally {
      setIsCalculating(false);
    }
  };

  const calculatePartPaymentScenarios = (calculationInputs: any, emiResult: EnhancedEMIResult) => {
    try {
      // Calculate both scenarios
      const reduceEMIScenario = calculatePartPaymentScenario(
        calculationInputs,
        emiResult,
        partPaymentAmount,
        partPaymentMonth,
        'reduce_emi'
      );
      
      const reduceTenureScenario = calculatePartPaymentScenario(
        calculationInputs,
        emiResult,
        partPaymentAmount,
        partPaymentMonth,
        'reduce_tenure'
      );
      
      setPartPaymentScenarios({
        reduceEMI: reduceEMIScenario,
        reduceTenure: reduceTenureScenario
      });
    } catch (error) {
      console.error('Part payment calculation error:', error);
    }
  };

  // Auto-calculate when inputs change
  useEffect(() => {
    const { loanAmount, interestRate, tenureValue } = inputs;
    if (loanAmount > 0 && interestRate > 0 && tenureValue > 0) {
      const timeoutId = setTimeout(() => {
        calculateEMI();
      }, 500);
      return () => clearTimeout(timeoutId);
    }
  }, [inputs.loanAmount, inputs.interestRate, inputs.tenureValue]);

  // Recalculate part payment when amount or month changes
  useEffect(() => {
    if (result && partPaymentAmount > 0) {
      calculatePartPaymentScenarios(inputs, result);
    }
  }, [partPaymentAmount, partPaymentMonth, result]);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const principalPercentage = result ? ((inputs.loanAmount / result.totalAmount) * 100).toFixed(1) : '0';
  const interestPercentage = result ? ((result.totalInterest / result.totalAmount) * 100).toFixed(1) : '0';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-50 p-4">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl shadow-lg">
              <span className="text-2xl">🧮</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800">
              Enhanced EMI Calculator
            </h1>
          </div>
          <p className="text-lg text-gray-600 font-medium max-w-2xl mx-auto">
            Advanced loan analysis with Indian loan context
          </p>
        </div>

        {/* Main Layout - Form and Results Side by Side */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* Left: Loan Details Form */}
          <Card className="bg-white rounded-2xl shadow-xl border border-gray-200">
            <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-t-2xl">
              <CardTitle className="flex items-center gap-2 text-white font-bold">
                <Calculator className="h-5 w-5" />
                Loan Details
              </CardTitle>
              <p className="text-white/90 font-medium">
                Calculate EMI with part payment scenarios, loan timeline, and detailed breakdown
              </p>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* Quick Presets */}
              <div className="space-y-4">
                <Label className="text-sm font-bold text-gray-800">
                  Quick Loan Presets
                </Label>
                <p className="text-sm text-gray-600 font-medium">
                  Choose from common Indian loan types
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {Object.entries(LOAN_PRESETS).map(([key, preset]) => (
                    <Button
                      key={key}
                      variant="outline"
                      size="sm"
                      className="justify-start gap-2 h-auto p-4 border-2 border-gray-200 hover:border-purple-300 hover:bg-purple-50 text-gray-700 hover:text-purple-700 transition-all duration-200 font-semibold"
                      onClick={() => handlePresetClick(preset)}
                    >
                      <span className="text-lg">{preset.icon}</span>
                      <div className="text-left">
                        <div className="font-bold text-sm">{preset.title}</div>
                        <div className="text-xs text-gray-500 font-medium">
                          ₹{(preset.amount / 100000).toFixed(0)}L @ {preset.rate}%
                        </div>
                      </div>
                    </Button>
                  ))}
                </div>
              </div>

              {/* Loan Amount */}
              <div className="space-y-2">
                <Label htmlFor="loanAmount" className="text-sm font-bold text-gray-800">
                  Loan Amount (₹)
                </Label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                  <Input
                    id="loanAmount"
                    type="number"
                    value={inputs.loanAmount || ''}
                    onChange={(e) => setInputs(prev => ({ ...prev, loanAmount: Number(e.target.value) }))}
                    placeholder="Enter loan amount"
                    className="pl-10 border-2 border-gray-200 focus:border-purple-500 focus:ring-purple-500 text-gray-800 font-semibold"
                  />
                </div>
                {errors.loanAmount && (
                  <p className="text-sm text-red-500 font-medium">{errors.loanAmount}</p>
                )}
              </div>

              {/* Interest Rate */}
              <div className="space-y-2">
                <Label htmlFor="interestRate" className="text-sm font-bold text-gray-800">
                  Interest Rate (% per annum)
                </Label>
                <div className="relative">
                  <Percent className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                  <Input
                    id="interestRate"
                    type="number"
                    step="0.01"
                    value={inputs.interestRate || ''}
                    onChange={(e) => setInputs(prev => ({ ...prev, interestRate: Number(e.target.value) }))}
                    placeholder="Enter interest rate"
                    className="pl-10 border-2 border-gray-200 focus:border-purple-500 focus:ring-purple-500 text-gray-800 font-semibold"
                  />
                </div>
                {errors.interestRate && (
                  <p className="text-sm text-red-500 font-medium">{errors.interestRate}</p>
                )}
              </div>

              {/* Loan Tenure */}
              <div className="space-y-2">
                <Label className="text-sm font-bold text-gray-800">
                  Loan Tenure
                </Label>
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    type="number"
                    value={inputs.tenureValue || ''}
                    onChange={(e) => setInputs(prev => ({ ...prev, tenureValue: Number(e.target.value) }))}
                    placeholder="Enter tenure"
                    className="border-2 border-gray-200 focus:border-purple-500 focus:ring-purple-500 text-gray-800 font-semibold"
                  />
                  <Select
                    value={inputs.tenureUnit}
                    onValueChange={(value: 'months' | 'years') => setInputs(prev => ({ ...prev, tenureUnit: value }))}
                  >
                    <SelectTrigger className="border-2 border-gray-200 focus:border-purple-500 focus:ring-purple-500 text-gray-800 font-semibold">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TENURE_UNITS.map(unit => (
                        <SelectItem key={unit.value} value={unit.value}>
                          {unit.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {errors.tenureValue && (
                  <p className="text-sm text-red-500 font-medium">{errors.tenureValue}</p>
                )}
              </div>

              {/* Calculate Button */}
              <Button 
                onClick={() => calculateEMI()}
                disabled={isCalculating}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
              >
                {isCalculating ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Calculating...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Calculate EMI
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Right: EMI Results */}
          <Card className="bg-white rounded-2xl shadow-xl border border-gray-200">
            <CardHeader className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-t-2xl">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-white font-bold">
                  <CheckCircle className="h-5 w-5" />
                  EMI Results
                </CardTitle>
                {inputs.loanTitle && (
                  <Badge className="bg-white/20 text-white border-white/30 font-medium">
                    {inputs.loanTitle}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-6">
              {result ? (
                <div className="space-y-6">
                  {/* Primary Results */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-4 border-2 border-emerald-200">
                      <div className="flex items-center gap-2 mb-2">
                        <IndianRupee className="h-4 w-4 text-emerald-600" />
                        <span className="text-sm font-bold text-gray-800">Monthly EMI</span>
                      </div>
                      <div className="text-2xl font-bold text-emerald-600">
                        {formatCurrency(result.monthlyEmi)}
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-4 border-2 border-orange-200">
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="h-4 w-4 text-orange-600" />
                        <span className="text-sm font-bold text-gray-800">Total Interest</span>
                      </div>
                      <div className="text-2xl font-bold text-orange-600">
                        {formatCurrency(result.totalInterest)}
                      </div>
                      <div className="text-xs text-gray-600 font-medium mt-1">
                        {interestPercentage}% of total
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-4 border-2 border-blue-200">
                      <div className="flex items-center gap-2 mb-2">
                        <DollarSign className="h-4 w-4 text-blue-600" />
                        <span className="text-sm font-bold text-gray-800">Total Amount</span>
                      </div>
                      <div className="text-2xl font-bold text-blue-600">
                        {formatCurrency(result.totalAmount)}
                      </div>
                    </div>
                  </div>

                  {/* Loan Timeline */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                      <Clock className="h-5 w-5 text-purple-600" />
                      Loan Timeline
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                        <div className="flex items-center gap-2 mb-2">
                          <Calendar className="h-4 w-4 text-gray-600" />
                          <span className="text-sm font-bold text-gray-800">Start Date</span>
                        </div>
                        <div className="text-lg font-bold text-gray-800">
                          {formatDate(result.startDate)}
                        </div>
                      </div>
                      
                      <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                        <div className="flex items-center gap-2 mb-2">
                          <Target className="h-4 w-4 text-gray-600" />
                          <span className="text-sm font-bold text-gray-800">End Date</span>
                        </div>
                        <div className="text-lg font-bold text-gray-800">
                          {formatDate(result.endDate)}
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border-2 border-purple-200">
                      <div className="flex items-center gap-2 mb-2">
                        <Clock className="h-4 w-4 text-purple-600" />
                        <span className="text-sm font-bold text-gray-800">Total Duration</span>
                      </div>
                      <div className="text-xl font-bold text-purple-600">
                        {result.totalEMIs} EMIs ({Math.ceil(result.totalEMIs / 12)} years)
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🧮</div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">Ready to Calculate</h3>
                  <p className="text-gray-600 text-lg">Fill in your loan details to see EMI results</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Advanced Features - Always visible when results are calculated */}
        {result && (
          <Card className="bg-white rounded-2xl shadow-xl border border-gray-200">
            <CardHeader className="bg-gradient-to-r from-indigo-500 to-purple-500 rounded-t-2xl">
              <CardTitle className="text-white font-bold text-xl">
                Advanced Loan Analysis
              </CardTitle>
              <p className="text-white/90">
                Explore part payments, yearly breakdown, and detailed loan statement
              </p>
            </CardHeader>
            <CardContent className="p-6">
              <Tabs value={activeAdvancedTab} onValueChange={setActiveAdvancedTab}>
                <TabsList className="flex flex-wrap w-full mb-6 bg-gray-100 rounded-lg">
                  <TabsTrigger value="partPayment" className="flex-1 min-w-[120px] py-2 font-semibold text-sm md:text-base">💰 Part Payment</TabsTrigger>
                  <TabsTrigger value="timeline" className="flex-1 min-w-[120px] py-2 font-semibold text-sm md:text-base">📊 Timeline</TabsTrigger>
                  <TabsTrigger value="statement" className="flex-1 min-w-[120px] py-2 font-semibold text-sm md:text-base">📋 Statement</TabsTrigger>
                </TabsList>

                <TabsContent value="partPayment" className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Part Payment Input */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-bold text-gray-800 mb-4">Part Payment Analysis</h3>
                      
                      <div className="space-y-4">
                        <div>
                          <Label className="text-sm font-bold text-gray-800">Part Payment Amount (₹)</Label>
                          <Input
                            type="number"
                            value={partPaymentAmount}
                            onChange={(e) => setPartPaymentAmount(Number(e.target.value))}
                            className="mt-1 border-2 border-gray-200 focus:border-purple-500"
                          />
                        </div>
                        
                        <div>
                          <Label className="text-sm font-bold text-gray-800">Payment Month</Label>
                          <Input
                            type="number"
                            value={partPaymentMonth}
                            onChange={(e) => setPartPaymentMonth(Number(e.target.value))}
                            className="mt-1 border-2 border-gray-200 focus:border-purple-500"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Part Payment Results */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-bold text-gray-800 mb-4">Impact Analysis</h3>
                      
                      {partPaymentScenarios.reduceEMI && partPaymentScenarios.reduceTenure && (
                        <div className="space-y-4">
                          {/* Reduce EMI Option */}
                          <div className="bg-blue-50 rounded-xl p-4 border-2 border-blue-200">
                            <h4 className="font-bold text-blue-800 mb-2">Option 1: Reduce EMI</h4>
                            <div className="space-y-2">
                              <div className="flex justify-between">
                                <span className="text-sm font-medium">New EMI:</span>
                                <span className="text-sm font-bold text-blue-600">
                                  {formatCurrency(partPaymentScenarios.reduceEMI.newEMI || 0)}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-sm font-medium">EMI Reduction:</span>
                                <span className="text-sm font-bold text-green-600">
                                  {formatCurrency(result.monthlyEmi - (partPaymentScenarios.reduceEMI.newEMI || 0))}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-sm font-medium">Interest Savings:</span>
                                <span className="text-sm font-bold text-green-600">
                                  {formatCurrency(partPaymentScenarios.reduceEMI.interestSavings || 0)}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Reduce Tenure Option */}
                          <div className="bg-green-50 rounded-xl p-4 border-2 border-green-200">
                            <h4 className="font-bold text-green-800 mb-2">Option 2: Reduce Tenure</h4>
                            <div className="space-y-2">
                              <div className="flex justify-between">
                                <span className="text-sm font-medium">New Tenure:</span>
                                <span className="text-sm font-bold text-green-600">
                                  {partPaymentScenarios.reduceTenure.newTenure || 0} months
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-sm font-medium">Time Saved:</span>
                                <span className="text-sm font-bold text-green-600">
                                  {result.totalEMIs - (partPaymentScenarios.reduceTenure.newTenure || 0)} months
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-sm font-medium">Interest Savings:</span>
                                <span className="text-sm font-bold text-green-600">
                                  {formatCurrency(partPaymentScenarios.reduceTenure.interestSavings || 0)}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Comparison */}
                          <div className="bg-purple-50 rounded-xl p-4 border-2 border-purple-200">
                            <h4 className="font-bold text-purple-800 mb-2">💡 Recommendation</h4>
                            <p className="text-sm text-gray-700">
                              {(partPaymentScenarios.reduceTenure.interestSavings || 0) > (partPaymentScenarios.reduceEMI.interestSavings || 0)
                                ? "Reducing tenure saves more interest and clears the loan faster!"
                                : "Reducing EMI provides immediate cash flow relief!"}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="timeline" className="space-y-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">Year-wise Breakdown</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse border border-gray-200">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="border border-gray-200 px-4 py-2 text-left font-bold">Year</th>
                          <th className="border border-gray-200 px-4 py-2 text-left font-bold">Principal</th>
                          <th className="border border-gray-200 px-4 py-2 text-left font-bold">Interest</th>
                          <th className="border border-gray-200 px-4 py-2 text-left font-bold">Balance</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.yearlyBreakdown.map((year) => (
                          <tr key={year.year} className="hover:bg-gray-50">
                            <td className="border border-gray-200 px-4 py-2 font-semibold">{year.year}</td>
                            <td className="border border-gray-200 px-4 py-2 text-green-600 font-medium">
                              {formatCurrency(year.principal)}
                            </td>
                            <td className="border border-gray-200 px-4 py-2 text-orange-600 font-medium">
                              {formatCurrency(year.interest)}
                            </td>
                            <td className="border border-gray-200 px-4 py-2 font-medium">
                              {formatCurrency(year.balance)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </TabsContent>

                <TabsContent value="statement" className="space-y-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">Monthly EMI Schedule</h3>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-gray-600 text-center">
                      Complete EMI schedule with {result.totalEMIs} monthly payments
                      <br />
                      <span className="text-sm">Use the advanced loan statement for detailed month-by-month breakdown</span>
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
