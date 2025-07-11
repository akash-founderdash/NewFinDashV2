'use client';

import { Badge } from '@ui/components/badge';
import { Button } from '@ui/components/button';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/components/card';
import { Separator } from '@ui/components/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@ui/components/tabs';
import {
  ArrowLeft,
  Calculator,
  Calendar,
  Download,
  FileText,
  Home,
  Lightbulb,
  PiggyBank,
  TrendingDown,
  TrendingUp
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { convertTenureToMonths, type EMIInputs, type EMIResult } from '../../../lib/emi-calculator';
import { DEFAULT_FORM_VALUES } from '../constants';
import {
  calculateEnhancedEMI,
  calculatePartPaymentScenario,
  generateLoanStatement,
  getSmartTips,
  validateEMIInputs,
  type EnhancedEMIResult,
  type LoanStatementEntry,
  type PartPaymentScenario,
  type SmartTip
} from '../utils';
import { EnhancedEMIForm } from './enhanced-emi-form';
import { EnhancedEMIResults } from './enhanced-emi-results';
import { LoanStatementTable } from './loan-statement-table';
import { PartPaymentAnalyzer } from './part-payment-analyzer';

interface EnhancedEMICalculatorProps {
  isAuthenticated?: boolean;
  onCalculationComplete?: (result: EMIResult & { enhancedData: any }) => void;
}

export function EnhancedEMICalculator({ 
  isAuthenticated = false, 
  onCalculationComplete 
}: EnhancedEMICalculatorProps) {
  const t = useTranslations('emiCalculator');
  
  const [inputs, setInputs] = useState<EMIInputs & { 
    tenureUnit: 'months' | 'years', 
    tenureValue: number,
    startDate: string,
    monthlyIncome?: number
  }>({
    ...DEFAULT_FORM_VALUES,
    startDate: new Date().toISOString().split('T')[0],
    monthlyIncome: 0
  });
  
  const [result, setResult] = useState<EnhancedEMIResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState('basic');
  
  // Part payment state
  const [partPaymentAmount, setPartPaymentAmount] = useState<number>(0);
  const [partPaymentMonth, setPartPaymentMonth] = useState<number>(12);
  const [partPaymentOption, setPartPaymentOption] = useState<'reduce_emi' | 'reduce_tenure'>('reduce_emi');
  const [partPaymentResult, setPartPaymentResult] = useState<PartPaymentScenario | null>(null);
  const [outstandingAmount, setOutstandingAmount] = useState<number>(0);
  const [currentInterestRate, setCurrentInterestRate] = useState<number>(0);
  const [hasUserEditedOutstanding, setHasUserEditedOutstanding] = useState<boolean>(false);
  const [hasUserEditedRate, setHasUserEditedRate] = useState<boolean>(false);
  
  // Loan statement state
  const [loanStatement, setLoanStatement] = useState<LoanStatementEntry[]>([]);
  const [smartTips, setSmartTips] = useState<SmartTip[]>([]);

  const handleCalculate = async () => {
    try {
      setIsCalculating(true);
      setErrors({});
      
      const validation = validateEMIInputs(inputs);
      if (!validation.isValid) {
        setErrors(validation.errors);
        toast.error(t('notifications.calculationFailed'));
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

      // Generate loan statement
      const statement = generateLoanStatement(enhancedResult, startDate);
      setLoanStatement(statement);

      // Generate smart tips
      const tips = getSmartTips(inputs, enhancedResult);
      setSmartTips(tips);

      // Auto-populate part payment fields only if user hasn't manually edited them
      if (!hasUserEditedOutstanding) {
        setOutstandingAmount(enhancedResult.loanAmount);
      }
      if (!hasUserEditedRate) {
        setCurrentInterestRate(enhancedResult.interestRate);
      }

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

  const handlePartPaymentAnalysis = () => {
    if (!result || !partPaymentAmount) {
      toast.error('Please calculate EMI first and enter valid part payment details');
      return;
    }

    const useOutstanding = outstandingAmount > 0 ? outstandingAmount : result.loanAmount;
    const useRate = currentInterestRate > 0 ? currentInterestRate : result.interestRate;
    
    if (useOutstanding <= 0 || useRate <= 0) {
      toast.error('Please enter valid outstanding amount and interest rate');
      return;
    }

    if (partPaymentAmount >= useOutstanding) {
      toast.error('Part payment cannot be greater than or equal to outstanding amount');
      return;
    }
    
    // Create inputs for part payment calculation with outstanding amount
    const partPaymentInputs = {
      ...inputs,
      loanAmount: useOutstanding, // Use outstanding amount as base
      interestRate: useRate,
      tenureMonths: inputs.tenureMonths // Keep original tenure months for calculation reference
    };

    // Calculate part payment scenario
    const scenario = calculatePartPaymentScenario(
      partPaymentInputs,
      {...result, loanAmount: useOutstanding, interestRate: useRate},
      partPaymentAmount,
      1, // Start from month 1 since we're working with outstanding amount
      partPaymentOption
    );

    setPartPaymentResult(scenario);
    toast.success(t('notifications.partPaymentAnalyzed'));
  };

  const handleInputChange = (field: string, value: any) => {
    setInputs(prev => ({ ...prev, [field]: value }));
    // Clear result when inputs change to prevent showing stale data
    if (result) {
      setResult(null);
      setLoanStatement([]);
      setSmartTips([]);
      setPartPaymentResult(null);
      // Reset tracking flags when inputs change
      setHasUserEditedOutstanding(false);
      setHasUserEditedRate(false);
      setOutstandingAmount(0);
      setCurrentInterestRate(0);
    }
  };

  const getEstimatedEndDate = () => {
    if (!inputs.startDate || !inputs.tenureValue) return null;
    
    const startDate = new Date(inputs.startDate);
    const endDate = new Date(startDate);
    
    if (inputs.tenureUnit === 'years') {
      endDate.setFullYear(endDate.getFullYear() + inputs.tenureValue);
    } else {
      endDate.setMonth(endDate.getMonth() + inputs.tenureValue);
    }
    
    return endDate;
  };

  const downloadLoanStatement = () => {
    if (!loanStatement.length) return;
    
    const csvContent = [
      ['Month', 'Date', 'EMI', 'Principal', 'Interest', 'Balance'],
      ...loanStatement.map(entry => [
        entry.month,
        entry.date.toISOString().split('T')[0],
        entry.emi,
        entry.principal,
        entry.interest,
        entry.balance
      ])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `loan-statement-${inputs.loanTitle || 'loan'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-purple-900 dark:to-violet-900 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full mix-blend-multiply filter blur-xl opacity-20" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-blue-400 to-violet-400 rounded-full mix-blend-multiply filter blur-xl opacity-20" />
      </div>
      <div className="container mx-auto px-4 py-6 md:py-8 relative z-10">
        {/* Header */}
        <div className="mb-8 animate-slide-up">
          <Link
            href="/"
            className="inline-flex items-center text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-300 group"
          >
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium">Back to Tools</span>
          </Link>
        </div>
        <div className="max-w-7xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-8 md:mb-12 animate-slide-up animation-delay-200">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900 dark:to-pink-900 px-4 md:px-6 py-2 md:py-3 rounded-full mb-4 md:mb-6">
              <Calculator className="w-4 md:w-5 h-4 md:h-5 text-purple-600 dark:text-purple-400" />
              <span className="text-xs md:text-sm font-medium text-purple-700 dark:text-purple-300">
                Enhanced EMI Calculator
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-6xl font-extrabold mb-3 md:mb-4">
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                {t('enhanced.title')}
              </span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto px-4">
              {t('enhanced.subtitle')}
            </p>
          </div>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <div className="flex flex-col gap-4">
            <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 bg-white/50 dark:bg-white/10 backdrop-blur-xl p-2 rounded-2xl">
              <TabsTrigger value="basic" className="rounded-xl text-xs md:text-sm px-2 py-2 flex items-center gap-2 justify-center">
                <Home className="h-4 w-4" />
                <span className="hidden sm:inline">Details</span>
                <span className="sm:hidden">Details</span>
              </TabsTrigger>
              <TabsTrigger value="advanced" className="rounded-xl text-xs md:text-sm px-2 py-2 flex items-center gap-2 justify-center">
                <TrendingUp className="h-4 w-4" />
                <span className="hidden sm:inline">Advanced Analysis</span>
                <span className="sm:hidden">Advanced</span>
              </TabsTrigger>
              <TabsTrigger value="partPayment" className="rounded-xl text-xs md:text-sm px-2 py-2 flex items-center gap-2 justify-center">
                <PiggyBank className="h-4 w-4" />
                <span className="hidden sm:inline">Part Payment</span>
                <span className="sm:hidden">Part Payment</span>
              </TabsTrigger>
              <TabsTrigger value="statement" className="rounded-xl text-xs md:text-sm px-2 py-2 flex items-center gap-2 justify-center">
                <FileText className="h-4 w-4" />
                <span className="hidden sm:inline">Statement</span>
                <span className="sm:hidden">Statement</span>
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Basic Tab */}
          <TabsContent value="basic" className="space-y-8">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              {/* Enhanced Form */}
              <EnhancedEMIForm
                inputs={inputs}
                onInputChange={handleInputChange}
                onCalculate={handleCalculate}
                isCalculating={isCalculating}
                errors={errors}
                estimatedEndDate={getEstimatedEndDate()}
              />
              
              {/* Enhanced Results */}
              <EnhancedEMIResults
                result={result}
                loanAmount={inputs.loanAmount}
                smartTips={smartTips}
              />
            </div>
          </TabsContent>

          {/* Advanced Tab */}
          <TabsContent value="advanced" className="space-y-8">
            {result ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Timeline Card */}
                <Card className="bg-white dark:bg-gray-800 shadow-xl rounded-2xl border-0">
                  <CardHeader className="bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-t-2xl">
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      {t('timeline.title')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600 dark:text-gray-400">{t('timeline.startDate')}</span>
                        <Badge status="success" className="bg-green-50 text-green-700 border-green-200">
                          {result.startDate.toLocaleDateString()}
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600 dark:text-gray-400">{t('timeline.endDate')}</span>
                        <Badge status="info" className="bg-blue-50 text-blue-700 border-blue-200">
                          {result.endDate.toLocaleDateString()}
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600 dark:text-gray-400">{t('timeline.totalEmis')}</span>
                        <Badge status="warning" className="bg-purple-50 text-purple-700 border-purple-200">
                          {result.totalEMIs} EMIs
                        </Badge>
                      </div>
                      <Separator />
                      <div className="space-y-2">
                        <h4 className="font-semibold text-gray-800 dark:text-gray-200">
                          {t('timeline.yearlyBreakdown')}
                        </h4>
                        <div className="space-y-3 max-h-60 overflow-y-auto">
                          {result.yearlyBreakdown.map((year, index) => (
                            <div key={index} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                              <div className="flex justify-between items-center mb-2">
                                <span className="font-semibold text-gray-800 dark:text-gray-200">
                                  Year {year.year}
                                </span>
                                <Badge status="info" className="text-xs">
                                  {((year.principal / inputs.loanAmount) * 100).toFixed(1)}% paid
                                </Badge>
                              </div>
                              <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                  <span className="text-gray-600 dark:text-gray-400">Principal:</span>
                                  <div className="font-medium text-green-600">
                                    ₹{year.principal.toLocaleString()}
                                  </div>
                                </div>
                                <div>
                                  <span className="text-gray-600 dark:text-gray-400">Interest:</span>
                                  <div className="font-medium text-red-600">
                                    ₹{year.interest.toLocaleString()}
                                  </div>
                                </div>
                              </div>
                              <div className="mt-2 text-sm">
                                <span className="text-gray-600 dark:text-gray-400">Remaining:</span>
                                <div className="font-medium text-blue-600">
                                  ₹{year.balance.toLocaleString()}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Enhanced Smart Tips Card */}
                <Card className="bg-white dark:bg-gray-800 shadow-xl rounded-2xl border-0">
                  <CardHeader className="bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-t-2xl">
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="h-5 w-5" />
                      Smart Tips & Financial Insights
                      <Badge status="info" className="bg-white/20 text-white border-white/30 ml-auto">
                        {smartTips.length} Tips
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                      {smartTips.slice(0, 3).map((tip, index) => (
                        <div
                          key={index}
                          className={`relative rounded-lg p-4 ${
                            tip.type === 'urgent' ? 'bg-red-50 border-l-4 border-red-500 dark:bg-red-900/20' :
                            tip.type === 'warning' ? 'bg-orange-50 border-l-4 border-orange-500 dark:bg-orange-900/20' :
                            tip.type === 'success' ? 'bg-green-50 border-l-4 border-green-500 dark:bg-green-900/20' :
                            'bg-blue-50 border-l-4 border-blue-500 dark:bg-blue-900/20'
                          }`}
                          style={{ minWidth: 0 }}
                        >
                          <div className="flex flex-col gap-2 sm:flex-row sm:gap-3 items-start">
                            {/* Priority Badge */}
                            {tip.priority && (
                              <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                                tip.priority === 'high' ? 'bg-red-100 text-red-700 dark:bg-red-800/30 dark:text-red-300' :
                                tip.priority === 'medium' ? 'bg-orange-100 text-orange-700 dark:bg-orange-800/30 dark:text-orange-300' :
                                'bg-blue-100 text-blue-700 dark:bg-blue-800/30 dark:text-blue-300'
                              }`}>
                                {tip.priority.toUpperCase()}
                              </div>
                            )}
                            <div className={`p-2 rounded-full flex-shrink-0 ${
                              tip.type === 'urgent' ? 'bg-red-100 text-red-600 dark:bg-red-800/30 dark:text-red-400' :
                              tip.type === 'warning' ? 'bg-orange-100 text-orange-600 dark:bg-orange-800/30 dark:text-orange-400' :
                              tip.type === 'success' ? 'bg-green-100 text-green-600 dark:bg-green-800/30 dark:text-green-400' :
                              'bg-blue-100 text-blue-600 dark:bg-blue-800/30 dark:text-blue-400'
                            }`}>
                              {tip.type === 'urgent' ? <TrendingDown className="h-4 w-4" /> :
                               tip.type === 'warning' ? <TrendingDown className="h-4 w-4" /> :
                               tip.type === 'success' ? <TrendingUp className="h-4 w-4" /> :
                               <Lightbulb className="h-4 w-4" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h5 className={`font-semibold text-sm ${
                                tip.type === 'urgent' ? 'text-red-800 dark:text-red-200' :
                                tip.type === 'warning' ? 'text-orange-800 dark:text-orange-200' :
                                tip.type === 'success' ? 'text-green-800 dark:text-green-200' :
                                'text-blue-800 dark:text-blue-200'
                              }`}>
                                {tip.title}
                              </h5>
                              <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 break-words">
                                {tip.description}
                              </p>
                              {tip.action && (
                                <div className="mt-2 p-2 bg-white/50 dark:bg-gray-800/50 rounded text-xs break-words">
                                  <span className="font-medium">💡 Action:</span> {tip.action}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                      {smartTips.length > 3 && (
                        <div className="text-center pt-2">
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            View all {smartTips.length} insights in the Basic tab
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">📊</div>
                <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">
                  Calculate EMI First
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-lg">
                  Go to Basic tab and calculate your EMI to see advanced analysis
                </p>
              </div>
            )}
          </TabsContent>

          {/* Part Payment Tab */}
          <TabsContent value="partPayment" className="space-y-8">
            <PartPaymentAnalyzer
              result={result}
              partPaymentAmount={partPaymentAmount}
              partPaymentMonth={partPaymentMonth}
              partPaymentOption={partPaymentOption}
              partPaymentResult={partPaymentResult}
              onAmountChange={setPartPaymentAmount}
              onMonthChange={setPartPaymentMonth}
              onOptionChange={setPartPaymentOption}
              onAnalyze={handlePartPaymentAnalysis}
              outstandingAmount={outstandingAmount}
              currentInterestRate={currentInterestRate}
              onOutstandingAmountChange={(value) => {
                setOutstandingAmount(value);
                setHasUserEditedOutstanding(true);
              }}
              onCurrentInterestRateChange={(value) => {
                setCurrentInterestRate(value);
                setHasUserEditedRate(true);
              }}
            />
          </TabsContent>

          {/* Statement Tab */}
          <TabsContent value="statement" className="space-y-8">
            {loanStatement.length > 0 ? (
              <Card className="bg-white dark:bg-gray-800 shadow-xl rounded-2xl border-0">
                <CardHeader className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-t-2xl">
                  <div className="flex justify-between items-center">
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      {t('loanStatement.title')}
                    </CardTitle>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={downloadLoanStatement}
                      className="bg-white/20 hover:bg-white/30 text-white border-white/30"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      {t('loanStatement.download')}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <LoanStatementTable statement={loanStatement} />
                </CardContent>
              </Card>
            ) : (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">📄</div>
                <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">
                  No Loan Statement Available
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-lg">
                  Calculate your EMI first to generate a detailed loan statement
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
