
export type ExpenseCategory = 'Travel' | 'Meals' | 'Equipment' | 'Software' | 'Other';

/**
 * JSON Structure for Expenses
 */
export interface Expense {
  id: string;
  date: string; // ISO format: YYYY-MM-DD
  category: ExpenseCategory;
  amount: number;
  description?: string;
}

/**
 * JSON Structure for Work Logs
 */
export interface WorkEntry {
  id: string;
  date: string; // ISO format: YYYY-MM-DD
  startTime: string; // 24h format: HH:mm
  endTime: string; // 24h format: HH:mm
  duration: number; // Decimal hours (e.g. 7.5)
  description?: string;
  amount:number;
}

/**
 * JSON Structure for User Settings
 * monthlyRates maps "YYYY-MM" to the hourly rate for that month
 */
export interface UserProfile {
  name: string;
  defaultHourlyRate: number;
  monthlyRates: Record<string, number>; 
}

export interface MonthlyStats {
  totalHours: number;
  totalEarnings: number;
  entryCount: number;
}
