-- Seed data for Budget Analyzer
-- Insert default categories
INSERT INTO
    categories (name, type, icon, color)
VALUES
    -- Income categories
    ('Salary', 'income', 'Wallet', '#10B981'),
    ('Freelance', 'income', 'Briefcase', '#059669'),
    ('Business', 'income', 'Building2', '#047857'),
    ('Investments', 'income', 'TrendingUp', '#065F46'),
    ('Other Income', 'income', 'Plus', '#064E3B'),
    -- Expense categories
    (
        'Food & Dining',
        'expense',
        'UtensilsCrossed',
        '#EF4444'
    ),
    ('Transportation', 'expense', 'Car', '#DC2626'),
    ('Housing', 'expense', 'Home', '#B91C1C'),
    ('Utilities', 'expense', 'Zap', '#991B1B'),
    ('Healthcare', 'expense', 'Heart', '#7F1D1D'),
    ('Shopping', 'expense', 'ShoppingBag', '#F97316'),
    (
        'Entertainment',
        'expense',
        'Gamepad2',
        '#EA580C'
    ),
    ('Education', 'expense', 'BookOpen', '#C2410C'),
    ('Insurance', 'expense', 'Shield', '#9A3412'),
    ('Savings', 'expense', 'PiggyBank', '#7C2D12'),
    (
        'Debt Payments',
        'expense',
        'CreditCard',
        '#451A03'
    ),
    ('Other Expenses', 'expense', 'Minus', '#292524') ON CONFLICT (name) DO NOTHING;