import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { calculateEMI, type EMIInputs } from '../../../lib/emi-calculator';
import { supabase } from '../../../lib/supabase';

const EMICalculationSchema = z.object({
  loanAmount: z.number().min(1, 'Loan amount must be greater than 0'),
  interestRate: z.number().min(0.1, 'Interest rate must be greater than 0'),
  tenureMonths: z.number().min(1, 'Tenure must be at least 1 month'),
  loanTitle: z.string().optional(),
  saveCalculation: z.boolean().optional()
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input data
    const validationResult = EMICalculationSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Invalid input data', details: validationResult.error.flatten() },
        { status: 400 }
      );
    }
    
    const { loanAmount, interestRate, tenureMonths, loanTitle, saveCalculation } = validationResult.data;
    
    // Calculate EMI
    const inputs: EMIInputs = {
      loanAmount,
      interestRate,
      tenureMonths,
      loanTitle
    };
    
    const emiResult = calculateEMI(inputs);
    
    // Save to database if requested and user is authenticated
    if (saveCalculation) {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
          const { error } = await supabase
            .from('emi_calculations')
            .insert({
              user_id: user.id,
              loan_amount: loanAmount,
              interest_rate: interestRate,
              tenure_months: tenureMonths,
              loan_title: loanTitle,
              monthly_emi: emiResult.monthlyEmi,
              total_interest: emiResult.totalInterest,
              total_amount: emiResult.totalAmount
            });
          
          if (error) {
            console.error('Error saving EMI calculation:', error);
            // Don't fail the request, just log the error
          }
        }
      } catch (error) {
        console.error('Error saving EMI calculation:', error);
        // Don't fail the request, just log the error
      }
    }
    
    return NextResponse.json({
      success: true,
      data: emiResult
    });
    
  } catch (error) {
    console.error('EMI calculation error:', error);
    return NextResponse.json(
      { error: 'Failed to calculate EMI' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }
    
    const { data: calculations, error } = await supabase
      .from('emi_calculations')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching EMI calculations:', error);
      return NextResponse.json(
        { error: 'Failed to fetch calculations' },
        { status: 500 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: calculations
    });
    
  } catch (error) {
    console.error('Error fetching EMI calculations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch calculations' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }
    
    const { searchParams } = new URL(request.url);
    const calculationId = searchParams.get('id');
    
    if (!calculationId) {
      return NextResponse.json(
        { error: 'Calculation ID is required' },
        { status: 400 }
      );
    }
    
    const { error } = await supabase
      .from('emi_calculations')
      .delete()
      .eq('id', calculationId)
      .eq('user_id', user.id);
    
    if (error) {
      console.error('Error deleting EMI calculation:', error);
      return NextResponse.json(
        { error: 'Failed to delete calculation' },
        { status: 500 }
      );
    }
    
    return NextResponse.json({
      success: true,
      message: 'Calculation deleted successfully'
    });
    
  } catch (error) {
    console.error('Error deleting EMI calculation:', error);
    return NextResponse.json(
      { error: 'Failed to delete calculation' },
      { status: 500 }
    );
  }
}
