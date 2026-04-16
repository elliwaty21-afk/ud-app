"use client"

import { useState, useEffect, useCallback } from "react";
import useSWR, { mutate } from "swr";
import { createClient } from "@/lib/supabase/client";

export interface SppgData {
  id: string;
  nama: string;
  alamat: string;
  kepala: string;
  akuntan: string;
  ahliGizi: string;
  asistenLapangan: string;
  createdAt: string;
}

// Database row type (snake_case)
interface SppgRow {
  id: string;
  nama: string;
  alamat: string;
  kepala: string;
  akuntan: string;
  ahli_gizi: string;
  asisten_lapangan: string;
  created_at: string;
  updated_at: string;
}

// Transform database row to frontend type
function transformRow(row: SppgRow): SppgData {
  return {
    id: row.id,
    nama: row.nama,
    alamat: row.alamat,
    kepala: row.kepala,
    akuntan: row.akuntan,
    ahliGizi: row.ahli_gizi,
    asistenLapangan: row.asisten_lapangan,
    createdAt: row.created_at,
  };
}

// SWR fetcher
async function fetchSppgs(): Promise<SppgData[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("sppg")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching SPPGs:", error);
    throw error;
  }

  return (data || []).map(transformRow);
}

const SPPG_KEY = "sppgs";

export function useSppg() {
  const { data: sppgs = [], error, isLoading } = useSWR<SppgData[]>(SPPG_KEY, fetchSppgs, {
    revalidateOnFocus: false,
  });

  const isLoaded = !isLoading;

  const addSppg = useCallback(async (data: Omit<SppgData, "createdAt">) => {
    const supabase = createClient();
    
    const newRow = {
      id: data.id,
      nama: data.nama,
      alamat: data.alamat,
      kepala: data.kepala,
      akuntan: data.akuntan,
      ahli_gizi: data.ahliGizi,
      asisten_lapangan: data.asistenLapangan,
    };

    const { error } = await supabase.from("sppg").insert(newRow);

    if (error) {
      console.error("Error adding SPPG:", error);
      throw error;
    }

    // Revalidate the cache
    mutate(SPPG_KEY);
  }, []);

  const deleteSppg = useCallback(async (id: string) => {
    const supabase = createClient();
    
    const { error } = await supabase.from("sppg").delete().eq("id", id);

    if (error) {
      console.error("Error deleting SPPG:", error);
      throw error;
    }

    // Revalidate the cache
    mutate(SPPG_KEY);
  }, []);

  return { sppgs, addSppg, deleteSppg, isLoaded, error };
}
