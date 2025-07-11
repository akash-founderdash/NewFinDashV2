'use client';

import { Badge } from '@ui/components/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/components/card';
import { Progress } from '@ui/components/progress';
import {
  BarChart3,
  Clock,
  DollarSign,
  Lightbulb,
  PieChart as PieChartIcon,
  TrendingDown,
  TrendingUp
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatCurrency } from '../../../lib/emi-calculator';
import { type EnhancedEMIResult, type SmartTip } from '../utils';

interface EnhancedEMIResultsProps {
  result: EnhancedEMIResult | null;
  loanAmount: number;
  smartTips: SmartTip[];
}

export function EnhancedEMIResults({ result, loanAmount, smartTips }: EnhancedEMIResultsProps) {
  const t = useTranslations('emiCalculator');

  const getPieChartData = () => {
    if (!result) return [];
    return [
      { name: t('results.principalAmount'), value: loanAmount, fill: '#6366f1' },
      { name: t('results.interestComponent'), value: result.totalInterestAmount, fill: '#ec4899' }
    ];
  };

  const getYearlyChartData = () => {
    if (!result) return [];
    return result.yearlyBreakdown.map(year => ({
      year: `Y${year.year}`,
      principal: Math.round(year.principal),
      interest: Math.round(year.interest),
      balance: Math.round(year.balance)
    }));
  };

  const getInterestRatio = () => {
    if (!result || !loanAmount) return 0;
    return (result.totalInterestAmount / loanAmount) * 100;
  };

  return (
    <div className="space-y-6">
      {result ? (
        <>
          {/* Key Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg rounded-2xl border-0">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white/20 rounded-xl">
                    <DollarSign className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="text-sm font-medium opacity-90">
                      {t('results.monthlyEmi')}
                    </div>
                    <div className="text-2xl font-bold">
                      {formatCurrency(result.monthlyEmi)}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-lg rounded-2xl border-0">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white/20 rounded-xl">
                    <TrendingUp className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="text-sm font-medium opacity-90">
                      {t('results.totalInterest')}
                    </div>
                    <div className="text-2xl font-bold">
                      {formatCurrency(result.totalInterestAmount)}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-emerald-500 to-green-500 text-white shadow-lg rounded-2xl border-0">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white/20 rounded-xl">
                    <BarChart3 className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="text-sm font-medium opacity-90">
                      {t('results.totalAmount')}
                    </div>
                    <div className="text-2xl font-bold">
                      {formatCurrency(result.totalPayableAmount)}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg rounded-2xl border-0">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white/20 rounded-xl">
                    <Clock className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="text-sm font-medium opacity-90">
                      {t('timeline.totalEmis')}
                    </div>
                    <div className="text-2xl font-bold">
                      {result.totalEMIs}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Interest Analysis */}
          <Card className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl border-0">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                Interest Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400">Interest to Principal Ratio</span>
                  <Badge className={`${getInterestRatio() > 100 ? 'bg-red-100 text-red-700' : 
                    getInterestRatio() > 50 ? 'bg-orange-100 text-orange-700' : 
                    'bg-green-100 text-green-700'}`}>
                    {getInterestRatio().toFixed(1)}%
                  </Badge>
                </div>
                <Progress value={Math.min(getInterestRatio(), 100)} className="h-2" />
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  You'll pay {getInterestRatio().toFixed(1)}% of your principal amount as interest
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Enhanced Pie Chart */}
            <Card className="bg-white dark:bg-gray-800 shadow-xl rounded-2xl border-0">
              <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-t-2xl">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <PieChartIcon className="h-5 w-5" />
                  {t('results.chart.title')}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={getPieChartData()}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        innerRadius={60}
                        dataKey="value"
                        label={({ name, percent }) => `${((percent || 0) * 100).toFixed(0)}%`}
                        labelLine={false}
                      >
                        {getPieChartData().map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value, name) => [formatCurrency(Number(value)), name]}
                        contentStyle={{
                          backgroundColor: 'rgba(255, 255, 255, 0.95)',
                          border: 'none',
                          borderRadius: '12px',
                          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                        }}
                      />
                      <Legend 
                        verticalAlign="bottom"
                        height={50}
                        formatter={(value) => <span className="text-sm font-medium">{value}</span>}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 space-y-2">
                  {getPieChartData().map((entry, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: entry.fill }}
                        />
                        <span className="text-sm font-medium">{entry.name}</span>
                      </div>
                      <span className="text-sm font-semibold">{formatCurrency(entry.value)}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Enhanced Yearly Breakdown Chart */}
            <Card className="bg-white dark:bg-gray-800 shadow-xl rounded-2xl border-0">
              <CardHeader className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-t-2xl">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Yearly Payment Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={getYearlyChartData()}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" />
                      <XAxis 
                        dataKey="year" 
                        stroke="#6b7280"
                        fontSize={12}
                      />
                      <YAxis 
                        stroke="#6b7280"
                        fontSize={12}
                        tickFormatter={(value) => `₹${(value / 100000).toFixed(0)}L`}
                      />
                      <Tooltip 
                        formatter={(value, name, props) => {
                          // Use dataKey for accurate labeling
                          const label = props.dataKey === 'principal' ? 'Principal' : 'Interest';
                          return [formatCurrency(Number(value)), label];
                        }}
                        labelFormatter={(label) => `Year ${label.replace('Y', '')}`}
                        contentStyle={{
                          backgroundColor: 'rgba(255, 255, 255, 0.95)',
                          border: 'none',
                          borderRadius: '12px',
                          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                        }}
                      />
                      <Legend />
                      <Bar dataKey="principal" fill="#10b981" name="Principal" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="interest" fill="#ef4444" name="Interest" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Enhanced Smart Tips */}
          {smartTips.length > 0 && (
            <Card className="bg-white dark:bg-gray-800 shadow-xl rounded-2xl border-0">
              <CardHeader className="bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-t-2xl">
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5" />
                  Smart Tips & Financial Insights
                  <Badge status="info" className="bg-white/20 text-white border-white/30 ml-auto">
                    {smartTips.length} Insights
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-6">
                  {smartTips.map((tip, index) => (
                    <div key={index} className={`relative rounded-xl p-5 ${
                      tip.type === 'urgent' ? 'bg-red-50 border-l-4 border-red-500 dark:bg-red-900/20' :
                      tip.type === 'warning' ? 'bg-orange-50 border-l-4 border-orange-500 dark:bg-orange-900/20' :
                      tip.type === 'success' ? 'bg-green-50 border-l-4 border-green-500 dark:bg-green-900/20' :
                      'bg-blue-50 border-l-4 border-blue-500 dark:bg-blue-900/20'
                    }`}>
                      <div className="flex flex-col lg:flex-row items-start gap-4">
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
                        
                        {/* Icon */}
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
                        
                        {/* Content */}
                        <div className="flex-1 space-y-3">
                          <div>
                            <h5 className={`font-bold text-lg ${
                              tip.type === 'urgent' ? 'text-red-800 dark:text-red-200' :
                              tip.type === 'warning' ? 'text-orange-800 dark:text-orange-200' :
                              tip.type === 'success' ? 'text-green-800 dark:text-green-200' :
                              'text-blue-800 dark:text-blue-200'
                            }`}>
                              {tip.title}
                            </h5>
                            <p className="text-gray-700 dark:text-gray-300 mt-1">
                              {tip.description}
                            </p>
                          </div>
                          
                          {/* Action & Impact */}
                          {(tip.action || tip.impact) && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {tip.action && (
                                <div className="bg-white/50 dark:bg-gray-800/50 rounded-lg p-3">
                                  <div className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">
                                    💡 Recommended Action
                                  </div>
                                  <div className="text-sm font-medium text-gray-800 dark:text-gray-200">
                                    {tip.action}
                                  </div>
                                </div>
                              )}
                              
                              {tip.impact && (
                                <div className="bg-white/50 dark:bg-gray-800/50 rounded-lg p-3">
                                  <div className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">
                                    📈 Potential Impact
                                  </div>
                                  <div className="text-sm font-medium text-gray-800 dark:text-gray-200">
                                    {tip.impact}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Summary Footer */}
                <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between text-sm">
                    <div className="text-gray-600 dark:text-gray-400">
                      💡 These insights are based on your loan parameters and general financial best practices
                    </div>
                    <div className="flex gap-2">
                      {smartTips.filter(t => t.priority === 'high').length > 0 && (
                        <Badge status="error" className="bg-red-100 text-red-700 border-red-200">
                          {smartTips.filter(t => t.priority === 'high').length} High Priority
                        </Badge>
                      )}
                      {smartTips.filter(t => t.priority === 'medium').length > 0 && (
                        <Badge status="warning" className="bg-orange-100 text-orange-700 border-orange-200">
                          {smartTips.filter(t => t.priority === 'medium').length} Medium Priority
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      ) : (
        <Card className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl border-0">
          <CardContent className="text-center py-16">
            <div className="text-6xl mb-4">🧮</div>
            <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">
              Ready to Calculate
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              Fill in your loan details and click Calculate EMI to see results
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
