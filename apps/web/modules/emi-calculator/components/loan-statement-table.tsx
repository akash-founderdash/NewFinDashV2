'use client';

import { Badge } from '@ui/components/badge';
import { Input } from '@ui/components/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@ui/components/table';
import { Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { formatCurrency } from '../../../lib/emi-calculator';
import { type LoanStatementEntry } from '../utils';

interface LoanStatementTableProps {
  statement: LoanStatementEntry[];
}

export function LoanStatementTable({ statement }: LoanStatementTableProps) {
  const t = useTranslations('emiCalculator');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  const filteredStatement = statement.filter(entry =>
    entry.month.toString().includes(searchTerm) ||
    entry.date.toLocaleDateString().includes(searchTerm)
  );

  const totalPages = Math.ceil(filteredStatement.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredStatement.slice(startIndex, endIndex);

  const getProgressColor = (month: number, totalMonths: number) => {
    const progress = (month / totalMonths) * 100;
    if (progress <= 33) return 'bg-red-100 text-red-800';
    if (progress <= 66) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  };

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="p-4 border-b">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search by month or date..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto max-h-96">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-20">{t('loanStatement.month')}</TableHead>
              <TableHead className="w-32">Date</TableHead>
              <TableHead className="w-32 text-right">{t('loanStatement.emi')}</TableHead>
              <TableHead className="w-32 text-right">{t('loanStatement.principal')}</TableHead>
              <TableHead className="w-32 text-right">{t('loanStatement.interest')}</TableHead>
              <TableHead className="w-32 text-right">{t('loanStatement.balance')}</TableHead>
              <TableHead className="w-20 text-center">Progress</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentItems.map((entry, index) => (
              <TableRow key={index} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                <TableCell className="font-medium">
                  {entry.month}
                </TableCell>
                <TableCell>
                  {entry.date.toLocaleDateString()}
                </TableCell>
                <TableCell className="text-right font-medium">
                  {formatCurrency(entry.emi)}
                </TableCell>
                <TableCell className="text-right text-green-600">
                  {formatCurrency(entry.principal)}
                </TableCell>
                <TableCell className="text-right text-red-600">
                  {formatCurrency(entry.interest)}
                </TableCell>
                <TableCell className="text-right font-medium">
                  {formatCurrency(entry.balance)}
                </TableCell>
                <TableCell className="text-center">
                  <Badge 
                    className={getProgressColor(entry.month, statement.length)}
                  >
                    {((entry.month / statement.length) * 100).toFixed(0)}%
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center px-4 py-2 border-t">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Showing {startIndex + 1} to {Math.min(endIndex, filteredStatement.length)} of {filteredStatement.length} entries
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 text-sm bg-gray-200 dark:bg-gray-700 rounded disabled:opacity-50"
            >
              Previous
            </button>
            <span className="px-3 py-1 text-sm bg-indigo-100 dark:bg-indigo-900 rounded">
              {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 text-sm bg-gray-200 dark:bg-gray-700 rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-800 dark:text-gray-200">
            {statement.length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Total EMIs
          </div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">
            {formatCurrency(statement.reduce((sum, entry) => sum + entry.principal, 0))}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Total Principal
          </div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-red-600">
            {formatCurrency(statement.reduce((sum, entry) => sum + entry.interest, 0))}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Total Interest
          </div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-indigo-600">
            {formatCurrency(statement.reduce((sum, entry) => sum + entry.emi, 0))}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Total Paid
          </div>
        </div>
      </div>
    </div>
  );
}
