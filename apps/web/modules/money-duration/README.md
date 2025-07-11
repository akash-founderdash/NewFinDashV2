# Money Duration Calculator

## Overview

The "How Long Will My Money Last?" calculator is a financial tool that helps users determine how long their savings will last based on their monthly expenses and optional income. This feature is part of the passive income web application and follows the project's standards for i18n, UI patterns, and TypeScript compliance.

## Features

### Core Functionality
- **Money Duration Calculation**: Calculate how long savings will last based on monthly expenses
- **Optional Income Support**: Account for additional monthly income (pension, rental, etc.)
- **Multiple Scenarios**: Handle infinite duration, never-ending expenses, and finite durations
- **Real-time Validation**: Comprehensive input validation with user-friendly error messages

### User Experience
- **Guest Mode**: Calculate without account registration
- **Session Management**: Save, load, and manage calculation sessions (for logged-in users)
- **Responsive Design**: Mobile-first responsive interface
- **Internationalization**: Full support for English and German languages
- **Accessibility**: WCAG-compliant UI components

### Advanced Features
- **Financial Recommendations**: Personalized tips based on calculation results
- **Visual Progress Indicators**: Progress bars and status indicators
- **Export Functionality**: Export session data
- **What-If Analysis**: Built-in support for scenario planning

## Architecture

### File Structure
```
apps/web/modules/money-duration/
├── components/
│   ├── MoneyDurationCalculator.tsx          # Main calculator component
│   ├── MoneyDurationCalculatorForm.tsx      # Input form component
│   ├── MoneyDurationResults.tsx             # Results display component
│   └── MoneyDurationSessionManager.tsx      # Session management component
├── index.ts                                 # Module exports
└── README.md                                # This file

apps/web/lib/
├── types/money-duration.ts                  # TypeScript type definitions
├── constants/money-duration.ts              # Constants and configuration
└── utils/moneyDurationCalculations.ts       # Calculation logic

apps/web/app/[locale]/money-duration/
└── page.tsx                                 # Next.js page component

packages/i18n/translations/
├── en.json                                  # English translations
└── de.json                                  # German translations
```

### Components

#### MoneyDurationCalculator
The main container component that orchestrates the entire calculator experience with tabbed navigation.

**Props:**
- `initialData?: Partial<MoneyDurationInput>` - Pre-populated form data
- `isGuest?: boolean` - Whether user is in guest mode
- `sessions?: MoneyDurationSession[]` - Saved sessions for logged-in users
- `onSaveSession?: (name, input, result) => void` - Session save callback
- `onLoadSession?: (session) => void` - Session load callback
- `onDeleteSession?: (sessionId) => void` - Session delete callback
- `onExportSession?: (sessionId) => void` - Session export callback

#### MoneyDurationCalculatorForm
The input form component for collecting user data.

**Props:**
- `onCalculate: (data, result) => void` - Calculation callback
- `initialData?: Partial<MoneyDurationInput>` - Pre-populated form data
- `isLoading?: boolean` - Loading state
- `showGuestNotice?: boolean` - Whether to show guest mode notice

#### MoneyDurationResults
The results display component showing calculation outcomes and recommendations.

**Props:**
- `input: MoneyDurationInput` - Original input data
- `result: MoneyDurationResult` - Calculation results
- `onRecalculate: () => void` - Recalculation callback
- `onSaveSession?: (name) => void` - Session save callback
- `isGuest?: boolean` - Whether user is in guest mode

#### MoneyDurationSessionManager
The session management component for saving, loading, and managing calculation sessions.

**Props:**
- `sessions: MoneyDurationSession[]` - Array of saved sessions
- `onSaveSession: (name) => void` - Session save callback
- `onLoadSession: (session) => void` - Session load callback
- `onDeleteSession: (sessionId) => void` - Session delete callback
- `onExportSession: (sessionId) => void` - Session export callback
- `isLoading?: boolean` - Loading state

### Types

#### MoneyDurationInput
```typescript
interface MoneyDurationInput {
  currentSavings: number;
  monthlyExpenses: number;
  monthlyIncome?: number; // Optional
}
```

#### MoneyDurationResult
```typescript
interface MoneyDurationResult {
  totalMonths: number;
  totalYears: number;
  isInfinite: boolean;
  isNever: boolean;
  netMonthlyBurn: number;
  estimatedEndDate: Date | null;
  monthsFromIncome: number;
  monthsFromSavings: number;
  breakdownMessage: string;
}
```

#### MoneyDurationSession
```typescript
interface MoneyDurationSession {
  id: string;
  user_id?: string;
  name: string;
  current_savings: number;
  monthly_expenses: number;
  monthly_income?: number;
  total_months: number;
  total_years: number;
  is_infinite: boolean;
  is_never: boolean;
  net_monthly_burn: number;
  estimated_end_date: Date | null;
  created_at: Date;
  updated_at: Date;
}
```

### Calculation Logic

The calculator supports three main scenarios:

1. **Infinite Duration**: Monthly income exceeds monthly expenses
2. **Never-ending Expenses**: Monthly expenses exceed income and savings
3. **Finite Duration**: Normal calculation based on savings and net monthly burn

#### Formula
```
netMonthlyBurn = monthlyExpenses - (monthlyIncome || 0)
totalMonths = currentSavings / netMonthlyBurn
totalYears = totalMonths / 12
```

### Validation

Input validation includes:
- **Required Fields**: Current savings and monthly expenses
- **Positive Numbers**: All amounts must be positive (income can be 0)
- **Reasonable Limits**: Maximum amounts to prevent overflow
- **Real-time Validation**: Errors shown as user types

### Internationalization

The feature supports full i18n with:
- **Translation Keys**: All user-facing text uses translation keys
- **Currency Formatting**: Proper INR formatting for Indian users
- **Date Formatting**: Localized date display
- **Number Formatting**: Localized number formatting

#### Key Translation Namespaces
- `moneyDuration.page.*` - Page-level content
- `moneyDuration.calculator.*` - Calculator interface
- `moneyDuration.form.*` - Form labels and validation
- `moneyDuration.results.*` - Results display
- `moneyDuration.sessions.*` - Session management
- `moneyDuration.guestMode.*` - Guest mode notices

## Usage

### Basic Usage
```tsx
import { MoneyDurationCalculator } from "@/modules/money-duration";

function Page() {
  return (
    <MoneyDurationCalculator
      isGuest={true}
      sessions={[]}
    />
  );
}
```

### With Session Management
```tsx
import { MoneyDurationCalculator } from "@/modules/money-duration";

function Page() {
  const handleSaveSession = async (name, input, result) => {
    // Save session to database
  };

  const handleLoadSession = (session) => {
    // Load session data
  };

  return (
    <MoneyDurationCalculator
      isGuest={false}
      sessions={userSessions}
      onSaveSession={handleSaveSession}
      onLoadSession={handleLoadSession}
      onDeleteSession={handleDeleteSession}
      onExportSession={handleExportSession}
    />
  );
}
```

### Individual Components
```tsx
import { 
  MoneyDurationCalculatorForm,
  MoneyDurationResults 
} from "@/modules/money-duration";

function CustomCalculator() {
  const [input, setInput] = useState(null);
  const [result, setResult] = useState(null);

  const handleCalculate = (inputData, resultData) => {
    setInput(inputData);
    setResult(resultData);
  };

  return (
    <div>
      <MoneyDurationCalculatorForm onCalculate={handleCalculate} />
      {result && (
        <MoneyDurationResults 
          input={input} 
          result={result} 
          onRecalculate={() => setResult(null)} 
        />
      )}
    </div>
  );
}
```

## Development

### Adding New Features

1. **Update Types**: Add new types to `lib/types/money-duration.ts`
2. **Update Constants**: Add new constants to `lib/constants/money-duration.ts`
3. **Update Calculations**: Modify calculation logic in `lib/utils/moneyDurationCalculations.ts`
4. **Update Components**: Modify or add new components
5. **Update Translations**: Add new translation keys to both language files
6. **Update Tests**: Add or update tests for new functionality

### Testing

Run the following tests to ensure everything works:

```bash
# Type checking
npm run type-check

# Linting
npm run lint

# Build test
npm run build

# Run specific component tests
npm run test -- money-duration
```

### Code Standards

The feature follows these project standards:
- **100% TypeScript**: No `any` types allowed
- **Comprehensive Error Handling**: All edge cases handled
- **Modular Components**: Components under 300 lines
- **Consistent Naming**: Following project conventions
- **Performance Optimized**: Efficient calculations and rendering
- **Accessibility**: WCAG compliant components

### Deployment

The feature is automatically deployed with the Next.js application. The page is accessible at:
- `/en/money-duration` - English version
- `/de/money-duration` - German version

## Future Enhancements

Planned improvements include:
- **Advanced Scenarios**: More complex what-if analysis
- **Chart Visualizations**: Graphical representation of results
- **Export Formats**: PDF and CSV export options
- **Inflation Adjustment**: Account for inflation in calculations
- **Investment Returns**: Factor in potential investment returns
- **Recurring Income**: Support for variable monthly income
- **Emergency Fund Integration**: Connection with emergency fund calculations

## Support

For questions or issues:
1. Check the project documentation
2. Review existing GitHub issues
3. Create a new issue with detailed description
4. Follow the project's contribution guidelines

---

*This feature was built following the AI-MASTER-PROMPT.md requirements and project standards.*
