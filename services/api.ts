
import { WorkEntry, Expense, UserProfile } from '../types';

/**
 * API Service for Asika's WorkTrack
 * Now using real fetch calls to communicate with a backend.
 */

const BASE_URL = 'http://127.0.0.1:8000'; // Adjusted to match common API proxy paths

const getHeaders = () => ({
  'Content-Type': 'application/json',
  // 'Authorization': `Bearer ${localStorage.getItem('work_track_user') || ''}`
});
const user_id = 1;

const toSnakeCase = (obj: Record<string, any>) =>
  Object.fromEntries(
    Object.entries(obj).map(([key, value]) => [
      key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`),
      value,
    ])
  );

export const api = {
  // --- Work Entries ---
  getEntries: async (): Promise<WorkEntry[]> => {
    const response = await fetch(`${BASE_URL}/users/${user_id}/work-logs`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch entries');
    return response.json();
  },

  saveEntry: async (entry: Omit<WorkEntry, 'id'>): Promise<WorkEntry> => {
    entry['userId']=user_id;
    const response = await fetch(`${BASE_URL}/work-logs`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(toSnakeCase(entry)),
    });
    if (!response.ok) throw new Error('Failed to save entry');
    return response.json();
  },

  deleteEntry: async (id: string): Promise<void> => {
    const response = await fetch(`${BASE_URL}/entries/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Failed to delete entry');
  },

  // --- Expenses ---
  getExpenses: async (): Promise<Expense[]> => {
    const response = await fetch(`${BASE_URL}/users/${user_id}/expenses`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch expenses');
    const resp: any[] = await response.json(); // ✅ await here
    return resp.map((e) => ({
        ...e,
        amount: Number(e.amount), // convert string → number
    }));
  },

  addExpense: async (expense: Omit<Expense, 'id'>): Promise<Expense> => {
    expense['user_id']=user_id;
    console.log(expense);
    const response = await fetch(`${BASE_URL}/expenses`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(expense),
    });
    if (!response.ok) throw new Error('Failed to add expense');
    const data = await response.json(); // ✅ THIS is your expense
    data.amount = Number(data.amount); // ✅ convert Decimal string → number
    return data;                                                          
  },
  updateExpense: async (expense: Expense): Promise<Expense> => {
    const response = await fetch(`${BASE_URL}/expenses/${expense.id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(expense),
    });
  
    if (!response.ok) {
      throw new Error('Failed to update expense');
    }
  
    const data = await response.json();
    return {
      ...data,
      amount: Number(data.amount),
    };
  },

  deleteExpense: async (id: string): Promise<void> => {
    const response = await fetch(`${BASE_URL}/expenses/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Failed to delete expense');
  },

  // --- Profile & Monthly Rates ---
  getProfile: async (): Promise<UserProfile> => {
    const response = await fetch(`${BASE_URL}/monthly-logs`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch profile');
    return response.json();
  },

  updateMonthlyRate: async (monthKey: string, rate: number): Promise<void> => {
    const response = await fetch(`${BASE_URL}/profile/monthly-rate`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ monthKey, rate }),
    });
    if (!response.ok) throw new Error('Failed to update monthly rate');
  }
};
