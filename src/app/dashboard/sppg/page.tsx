'use client'

import * as React from 'react';
import { supabase } from '@/lib/supabase';
import { PageHeader, PageHeaderTitle, PageHeaderDescription } from '@/components/dashboard/page-header';
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

// Definisikan tipe untuk data SPPG agar lebih aman
interface SppgData {
  id: string;
  nama_sppg: string;
  tanggal_pembuatan: string;
  status: 'Aktif' | 'Tidak Aktif';
}

export default function ManajemenSppgPage() {
  const [sppgData, setSppgData] = React.useState<SppgData[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    async function fetchSppg() {
      try {
        setLoading(true);
        const { data, error } = await supabase.from('sppg').select('*');

        if (error) {
          throw error;
        }

        setSppgData(data || []);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchSppg();
  }, []);

  return (
    <div>
      <PageHeader>
        <PageHeaderTitle>Manajemen SPPG</PageHeaderTitle>
        <PageHeaderDescription>
          Lihat, tambah, dan kelola semua unit SPPG yang terdaftar dalam sistem.
        </PageHeaderDescription>
      </PageHeader>

      <div className="mt-8 rounded-lg border bg-white p-6 shadow-sm">
          {loading ? (
            <div className="flex justify-center items-center py-12">
                <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : error ? (
            <div className="text-center py-12 text-destructive">
              <p>Gagal memuat data: {error}</p>
            </div>
          ) : sppgData.length === 0 ? (
             <div className="text-center py-12 text-muted-foreground">
              <p>Belum ada data SPPG yang tersedia.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Nama SPPG</TableHead>
                  <TableHead>Tanggal Pembuatan</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sppgData.map((sppg) => (
                  <TableRow key={sppg.id}>
                    <TableCell className="font-mono text-xs">{sppg.id}</TableCell>
                    <TableCell className="font-medium">{sppg.nama_sppg}</TableCell>
                    <TableCell>{new Date(sppg.tanggal_pembuatan).toLocaleDateString()}</TableCell>
                    <TableCell>
                        <Badge variant={sppg.status === 'Aktif' ? 'default' : 'destructive'}>
                            {sppg.status}
                        </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
      </div>
    </div>
  );
}
