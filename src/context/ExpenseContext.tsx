"use client";

import React, { createContext, useContext, useReducer, useEffect, useCallback, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { Expense, ExpenseFormData, ExpenseFilters, Category } from "@/types/expense";
import { loadExpenses, saveExpenses } from "@/lib/storage";
import { getTodayString } from "@/lib/utils";

type Action =
  | { type: "SET_EXPENSES"; payload: Expense[] }
  | { type: "ADD_EXPENSE"; payload: Expense }
  | { type: "UPDATE_EXPENSE"; payload: Expense }
  | { type: "DELETE_EXPENSE"; payload: string };

interface ExpenseState {
  expenses: Expense[];
}

function expenseReducer(state: ExpenseState, action: Action): ExpenseState {
  switch (action.type) {
    case "SET_EXPENSES":
      return { expenses: action.payload };
    case "ADD_EXPENSE":
      return { expenses: [action.payload, ...state.expenses] };
    case "UPDATE_EXPENSE":
      return {
        expenses: state.expenses.map((e) =>
          e.id === action.payload.id ? action.payload : e
        ),
      };
    case "DELETE_EXPENSE":
      return {
        expenses: state.expenses.filter((e) => e.id !== action.payload),
      };
    default:
      return state;
  }
}

interface ExpenseContextValue {
  expenses: Expense[];
  filters: ExpenseFilters;
  isLoaded: boolean;
  editingExpense: Expense | null;
  setFilters: (filters: ExpenseFilters) => void;
  addExpense: (data: ExpenseFormData) => void;
  updateExpense: (id: string, data: ExpenseFormData) => void;
  deleteExpense: (id: string) => void;
  setEditingExpense: (expense: Expense | null) => void;
  clearAllExpenses: () => void;
}

const ExpenseContext = createContext<ExpenseContextValue | undefined>(undefined);

const defaultFilters: ExpenseFilters = {
  search: "",
  category: "All",
  dateFrom: "",
  dateTo: "",
};

export function ExpenseProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(expenseReducer, { expenses: [] });
  const [filters, setFilters] = useState<ExpenseFilters>(defaultFilters);
  const [isLoaded, setIsLoaded] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  useEffect(() => {
    const stored = loadExpenses();
    dispatch({ type: "SET_EXPENSES", payload: stored });
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      saveExpenses(state.expenses);
    }
  }, [state.expenses, isLoaded]);

  const addExpense = useCallback((data: ExpenseFormData) => {
    const expense: Expense = {
      id: uuidv4(),
      amount: parseFloat(data.amount),
      category: data.category,
      description: data.description.trim(),
      date: data.date || getTodayString(),
      createdAt: new Date().toISOString(),
    };
    dispatch({ type: "ADD_EXPENSE", payload: expense });
  }, []);

  const updateExpense = useCallback((id: string, data: ExpenseFormData) => {
    const expense: Expense = {
      id,
      amount: parseFloat(data.amount),
      category: data.category,
      description: data.description.trim(),
      date: data.date || getTodayString(),
      createdAt: new Date().toISOString(),
    };
    dispatch({ type: "UPDATE_EXPENSE", payload: expense });
  }, []);

  const deleteExpense = useCallback((id: string) => {
    dispatch({ type: "DELETE_EXPENSE", payload: id });
  }, []);

  const clearAllExpenses = useCallback(() => {
    dispatch({ type: "SET_EXPENSES", payload: [] });
  }, []);

  return (
    <ExpenseContext.Provider
      value={{
        expenses: state.expenses,
        filters,
        isLoaded,
        editingExpense,
        setFilters,
        addExpense,
        updateExpense,
        deleteExpense,
        setEditingExpense,
        clearAllExpenses,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenses() {
  const context = useContext(ExpenseContext);
  if (!context) {
    throw new Error("useExpenses must be used within an ExpenseProvider");
  }
  return context;
}
