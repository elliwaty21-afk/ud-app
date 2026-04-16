"use client"

import { useCallback } from "react";
import useSWR, { mutate } from "swr";
import { createClient } from "@/lib/supabase/client";

export interface SubmissionItem {
  id: string;
  nama: string;
  spesifikasi: string;
  quantity: number;
  satuan: string;
  hargaHet: number;
  hargaSuplier: number;
}

export interface Submission {
  id: string;
  sppg: string;
  date: string;
  marginTarget: number;
  items: SubmissionItem[];
  status: "Periksa" | "Siap pencairan" | "Dicairkan";
  createdAt: string;
}

// Database row types (snake_case)
interface SubmissionRow {
  id: string;
  sppg: string;
  date: string;
  margin_target: number;
  status: string;
  created_at: string;
  updated_at: string;
}

interface SubmissionItemRow {
  id: string;
  submission_id: string;
  nama: string;
  spesifikasi: string;
  quantity: number;
  satuan: string;
  harga_het: number;
  harga_suplier: number;
  created_at: string;
}

// Transform database row to frontend type
function transformSubmission(row: SubmissionRow, items: SubmissionItemRow[]): Submission {
  return {
    id: row.id,
    sppg: row.sppg,
    date: row.date,
    marginTarget: Number(row.margin_target),
    status: row.status as "Periksa" | "Siap pencairan" | "Dicairkan",
    createdAt: row.created_at,
    items: items.map((item) => ({
      id: item.id,
      nama: item.nama,
      spesifikasi: item.spesifikasi,
      quantity: item.quantity,
      satuan: item.satuan,
      hargaHet: Number(item.harga_het),
      hargaSuplier: Number(item.harga_suplier),
    })),
  };
}

// SWR fetcher
async function fetchSubmissions(): Promise<Submission[]> {
  const supabase = createClient();
  
  // Fetch submissions
  const { data: submissions, error: subError } = await supabase
    .from("submissions")
    .select("*")
    .order("created_at", { ascending: false });

  if (subError) {
    console.error("Error fetching submissions:", subError);
    throw subError;
  }

  if (!submissions || submissions.length === 0) {
    return [];
  }

  // Fetch all items for these submissions
  const submissionIds = submissions.map((s) => s.id);
  const { data: items, error: itemsError } = await supabase
    .from("submission_items")
    .select("*")
    .in("submission_id", submissionIds);

  if (itemsError) {
    console.error("Error fetching submission items:", itemsError);
    throw itemsError;
  }

  // Group items by submission_id
  const itemsBySubmission: Record<string, SubmissionItemRow[]> = {};
  (items || []).forEach((item) => {
    if (!itemsBySubmission[item.submission_id]) {
      itemsBySubmission[item.submission_id] = [];
    }
    itemsBySubmission[item.submission_id].push(item);
  });

  // Transform and return
  return submissions.map((sub) =>
    transformSubmission(sub, itemsBySubmission[sub.id] || [])
  );
}

const SUBMISSIONS_KEY = "submissions";

export function useSubmissions() {
  const { data: submissions = [], error, isLoading } = useSWR<Submission[]>(
    SUBMISSIONS_KEY,
    fetchSubmissions,
    { revalidateOnFocus: false }
  );

  const isLoaded = !isLoading;

  const addSubmission = useCallback(async (data: Omit<Submission, "id" | "createdAt">) => {
    const supabase = createClient();
    
    const submissionId = "REQ-" + Math.random().toString(36).substring(2, 7).toUpperCase();

    // Insert submission
    const { error: subError } = await supabase.from("submissions").insert({
      id: submissionId,
      sppg: data.sppg,
      date: data.date,
      margin_target: data.marginTarget,
      status: data.status,
    });

    if (subError) {
      console.error("Error adding submission:", subError);
      throw subError;
    }

    // Insert items
    if (data.items && data.items.length > 0) {
      const itemRows = data.items.map((item) => ({
        id: item.id || Math.random().toString(36).substring(2, 9),
        submission_id: submissionId,
        nama: item.nama,
        spesifikasi: item.spesifikasi,
        quantity: item.quantity,
        satuan: item.satuan,
        harga_het: item.hargaHet,
        harga_suplier: item.hargaSuplier,
      }));

      const { error: itemsError } = await supabase.from("submission_items").insert(itemRows);

      if (itemsError) {
        console.error("Error adding submission items:", itemsError);
        throw itemsError;
      }
    }

    // Revalidate the cache
    mutate(SUBMISSIONS_KEY);
  }, []);

  const deleteSubmission = useCallback(async (id: string) => {
    const supabase = createClient();
    
    // Items will be deleted automatically due to ON DELETE CASCADE
    const { error } = await supabase.from("submissions").delete().eq("id", id);

    if (error) {
      console.error("Error deleting submission:", error);
      throw error;
    }

    // Revalidate the cache
    mutate(SUBMISSIONS_KEY);
  }, []);

  const updateSubmissionStatus = useCallback(async (id: string, status: "Periksa" | "Siap pencairan" | "Dicairkan") => {
    const supabase = createClient();
    
    const { error } = await supabase
      .from("submissions")
      .update({ status })
      .eq("id", id);

    if (error) {
      console.error("Error updating submission status:", error);
      throw error;
    }

    // Revalidate the cache
    mutate(SUBMISSIONS_KEY);
  }, []);

  const approveSubmission = useCallback(async (id: string) => {
    const supabase = createClient();
    
    const { error } = await supabase
      .from("submissions")
      .update({ status: "Siap pencairan" })
      .eq("id", id);

    if (error) {
      console.error("Error approving submission:", error);
      throw error;
    }

    // Revalidate the cache
    mutate(SUBMISSIONS_KEY);
  }, []);

  const getStats = useCallback(() => {
    const total = submissions.length;
    const ready = submissions.filter((s) => s.status === "Siap pencairan").length;
    const review = submissions.filter((s) => s.status === "Periksa").length;
    const success = submissions.filter((s) => s.status === "Dicairkan").length;
    return { total, ready, review, success };
  }, [submissions]);

  return { 
    submissions, 
    addSubmission, 
    deleteSubmission, 
    updateSubmissionStatus,
    approveSubmission, // Export the new function
    getStats, 
    isLoaded, 
    error 
  };
}
