'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@ui/components/card';
import { BarChart3 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { formatCurrency } from '../../../lib/emi-calculator';
import { type EnhancedEMIResult } from '../utils';

interface EMIResultsProps {
  result: EnhancedEMIResult | null;
  loanAmount: number;
}

export function EMIResults({ result, loanAmount }: EMIResultsProps) {
  const t = useTranslations('emiCalculator');

  const getPieChartData = () => {
    if (!result) return [];
    return [
      { name: t('results.principalAmount'), value: loanAmount, fill: '#8b5cf6' },
      { name: t('results.interestComponent'), value: result.totalInterestAmount, fill: '#ec4899' }
    ];
  };

  return (
    <Card className="bg-white dark:bg-gray-800 shadow-2xl border-0 rounded-3xl overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white p-6">
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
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
  );
}
