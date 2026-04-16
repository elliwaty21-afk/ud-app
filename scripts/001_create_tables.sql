-- =============================================
-- ANALISA UD - Database Schema for Supabase
-- One-time execution script
-- STATUS: ALREADY EXECUTED - DO NOT RUN AGAIN
-- =============================================

-- 1. SPPG Table (Satuan Pelayanan Pemenuhan Gizi)
-- =============================================
CREATE TABLE IF NOT EXISTS public.sppg (
  id TEXT PRIMARY KEY,
  nama TEXT NOT NULL,
  alamat TEXT NOT NULL DEFAULT '',
  kepala TEXT NOT NULL,
  akuntan TEXT NOT NULL,
  ahli_gizi TEXT NOT NULL,
  asisten_lapangan TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS on sppg table
ALTER TABLE public.sppg ENABLE ROW LEVEL SECURITY;

-- Public access policies for sppg (no auth required for this app)
CREATE POLICY "Allow public read access on sppg" 
  ON public.sppg FOR SELECT 
  USING (true);

CREATE POLICY "Allow public insert access on sppg" 
  ON public.sppg FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Allow public update access on sppg" 
  ON public.sppg FOR UPDATE 
  USING (true);

CREATE POLICY "Allow public delete access on sppg" 
  ON public.sppg FOR DELETE 
  USING (true);

-- 2. Submissions Table (Pengajuan/Laporan)
-- =============================================
CREATE TABLE IF NOT EXISTS public.submissions (
  id TEXT PRIMARY KEY,
  sppg TEXT NOT NULL,
  date DATE NOT NULL,
  margin_target NUMERIC(10, 2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('Periksa', 'Siap pencairan')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS on submissions table
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;

-- Public access policies for submissions
CREATE POLICY "Allow public read access on submissions" 
  ON public.submissions FOR SELECT 
  USING (true);

CREATE POLICY "Allow public insert access on submissions" 
  ON public.submissions FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Allow public update access on submissions" 
  ON public.submissions FOR UPDATE 
  USING (true);

CREATE POLICY "Allow public delete access on submissions" 
  ON public.submissions FOR DELETE 
  USING (true);

-- 3. Submission Items Table (Detail Item Bahan)
-- =============================================
CREATE TABLE IF NOT EXISTS public.submission_items (
  id TEXT PRIMARY KEY,
  submission_id TEXT NOT NULL REFERENCES public.submissions(id) ON DELETE CASCADE,
  nama TEXT NOT NULL,
  spesifikasi TEXT NOT NULL DEFAULT '',
  quantity INTEGER NOT NULL DEFAULT 0,
  satuan TEXT NOT NULL DEFAULT '',
  harga_het NUMERIC(15, 2) NOT NULL DEFAULT 0,
  harga_suplier NUMERIC(15, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS on submission_items table
ALTER TABLE public.submission_items ENABLE ROW LEVEL SECURITY;

-- Public access policies for submission_items
CREATE POLICY "Allow public read access on submission_items" 
  ON public.submission_items FOR SELECT 
  USING (true);

CREATE POLICY "Allow public insert access on submission_items" 
  ON public.submission_items FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Allow public update access on submission_items" 
  ON public.submission_items FOR UPDATE 
  USING (true);

CREATE POLICY "Allow public delete access on submission_items" 
  ON public.submission_items FOR DELETE 
  USING (true);

-- 4. Transactions Table (Transaksi Keuangan)
-- =============================================
CREATE TABLE IF NOT EXISTS public.transactions (
  id TEXT PRIMARY KEY,
  amount NUMERIC(15, 2) NOT NULL DEFAULT 0,
  type TEXT NOT NULL CHECK (type IN ('pendapatan', 'pengeluaran')),
  category TEXT NOT NULL DEFAULT '',
  date DATE NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS on transactions table
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Public access policies for transactions
CREATE POLICY "Allow public read access on transactions" 
  ON public.transactions FOR SELECT 
  USING (true);

CREATE POLICY "Allow public insert access on transactions" 
  ON public.transactions FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Allow public update access on transactions" 
  ON public.transactions FOR UPDATE 
  USING (true);

CREATE POLICY "Allow public delete access on transactions" 
  ON public.transactions FOR DELETE 
  USING (true);

-- 5. Create indexes for better query performance
-- =============================================
CREATE INDEX IF NOT EXISTS idx_sppg_nama ON public.sppg(nama);
CREATE INDEX IF NOT EXISTS idx_sppg_created_at ON public.sppg(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_submissions_sppg ON public.submissions(sppg);
CREATE INDEX IF NOT EXISTS idx_submissions_status ON public.submissions(status);
CREATE INDEX IF NOT EXISTS idx_submissions_date ON public.submissions(date DESC);
CREATE INDEX IF NOT EXISTS idx_submissions_created_at ON public.submissions(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_submission_items_submission_id ON public.submission_items(submission_id);

CREATE INDEX IF NOT EXISTS idx_transactions_type ON public.transactions(type);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON public.transactions(date DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON public.transactions(created_at DESC);

-- 6. Create updated_at trigger function
-- =============================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to tables
DROP TRIGGER IF EXISTS set_updated_at_sppg ON public.sppg;
CREATE TRIGGER set_updated_at_sppg
  BEFORE UPDATE ON public.sppg
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_submissions ON public.submissions;
CREATE TRIGGER set_updated_at_submissions
  BEFORE UPDATE ON public.submissions
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_transactions ON public.transactions;
CREATE TRIGGER set_updated_at_transactions
  BEFORE UPDATE ON public.transactions
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- =============================================
-- END OF MIGRATION SCRIPT
-- =============================================
