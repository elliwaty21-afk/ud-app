"use client"

import { useCallback } from "react";
import useSWR, { mutate } from "swr";
import { createClient } from "@/lib/supabase/client";

export type TransactionType = "pendapatan" | "pengeluaran";

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string;
  note: string;
}

// Database row type (snake_case)
interface TransactionRow {
  id: string;
  amount: number;
  type: string;
  category: string;
  date: string;
  note: string;
  created_at: string;
  updated_at: string;
}

// Transform database row to frontend type
function transformRow(row: TransactionRow): Transaction {
  return {
    id: row.id,
    amount: Number(row.amount),
    type: row.type as TransactionType,
    category: row.category,
    date: row.date,
    note: row.note,
  };
}

// SWR fetcher
async function fetchTransactions(): Promise<Transaction[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("transactions")
    .select("*")
    .order("date", { ascending: false });

  if (error) {
    console.error("Error fetching transactions:", error);
    throw error;
  }

  return (data || []).map(transformRow);
}

const TRANSACTIONS_KEY = "transactions";

export function useTransactions() {
  const { data: transactions = [], error, isLoading } = useSWR<Transaction[]>(
    TRANSACTIONS_KEY,
    fetchTransactions,
    { revalidateOnFocus: false }
  );

  const isLoaded = !isLoading;

  const addTransaction = useCallback(async (data: Omit<Transaction, "id">) => {
    const supabase = createClient();
    
    const newRow = {
      id: Math.random().toString(36).substring(2, 9),
      amount: data.amount,
      type: data.type,
      category: data.category,
      date: data.date,
      note: data.note,
    };

    const { error } = await supabase.from("transactions").insert(newRow);

    if (error) {
      console.error("Error adding transaction:", error);
      throw error;
    }

    // Revalidate the cache
    mutate(TRANSACTIONS_KEY);
  }, []);

  const deleteTransaction = useCallback(async (id: string) => {
    const supabase = createClient();
    
    const { error } = await supabase.from("transactions").delete().eq("id", id);

    if (error) {
      console.error("Error deleting transaction:", error);
      throw error;
    }

    // Revalidate the cache
    mutate(TRANSACTIONS_KEY);
  }, []);

  const getStats = useCallback(() => {
    const totalRevenue = transactions
      .filter((t) => t.type === "pendapatan")
      .reduce((sum, t) => sum + t.amount, 0);
    const totalExpenses = transactions
      .filter((t) => t.type === "pengeluaran")
      .reduce((sum, t) => sum + t.amount, 0);
    const netProfit = totalRevenue - totalExpenses;

    return { totalRevenue, totalExpenses, netProfit };
  }, [transactions]);

  return { transactions, addTransaction, deleteTransaction, getStats, isLoaded, error };
}
