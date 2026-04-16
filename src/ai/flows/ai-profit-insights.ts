'use server';
/**
 * @fileOverview A GenAI tool that analyzes financial data and provides business insights and strategic recommendations.
 *
 * - aiProfitInsights - A function that handles the AI profit insights generation process.
 * - AiProfitInsightsInput - The input type for the aiProfitInsights function.
 * - AiProfitInsightsOutput - The return type for the aiProfitInsights function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AiProfitInsightsInputSchema = z.object({
  periodDescription: z.string().describe('Deskripsi periode keuangan (misalnya, "kuartal terakhir", "tahun lalu").'),
  totalRevenue: z.number().describe('Total pendapatan untuk periode ini.'),
  totalExpenses: z.number().describe('Total pengeluaran untuk periode ini.'),
  additionalContext: z.string().optional().describe('Informasi atau catatan tambahan mengenai data keuangan.'),
});
export type AiProfitInsightsInput = z.infer<typeof AiProfitInsightsInputSchema>;

const AiProfitInsightsOutputSchema = z.object({
  summary: z.string().describe('Ringkasan profitabilitas bisnis Anda untuk periode yang diberikan.'),
  keyInsights: z.array(z.string()).describe('Poin-poin insight bisnis utama yang didapatkan dari analisis data keuangan.'),
  strategicRecommendations: z.array(z.string()).describe('Rekomendasi strategis untuk meningkatkan profitabilitas berdasarkan insight yang ditemukan.'),
});
export type AiProfitInsightsOutput = z.infer<typeof AiProfitInsightsOutputSchema>;

export async function aiProfitInsights(input: AiProfitInsightsInput): Promise<AiProfitInsightsOutput> {
  return aiProfitInsightsFlow(input);
}

const aiProfitInsightsPrompt = ai.definePrompt({
  name: 'aiProfitInsightsPrompt',
  input: { schema: AiProfitInsightsInputSchema },
  output: { schema: AiProfitInsightsOutputSchema },
  prompt: `Anda adalah seorang analis bisnis ahli yang berfokus pada profitabilitas. Tugas Anda adalah menganalisis data keuangan yang diberikan dan memberikan insight bisnis yang relevan serta rekomendasi strategis dalam Bahasa Indonesia.

Berikut adalah data keuangan yang perlu Anda analisis:

Periode: {{{periodDescription}}}
Total Pendapatan: Rp{{{totalRevenue}}}
Total Pengeluaran: Rp{{{totalExpenses}}}
{{#if additionalContext}}
Informasi Tambahan: {{{additionalContext}}}
{{/if}}

Berdasarkan data di atas, berikan:
1. Ringkasan profitabilitas.
2. Insight bisnis utama yang Anda temukan.
3. Rekomendasi strategis untuk meningkatkan profitabilitas.

Pastikan output Anda dalam format JSON yang sesuai dengan skema output yang telah ditentukan, dan semua teks dalam Bahasa Indonesia.`,
});

const aiProfitInsightsFlow = ai.defineFlow(
  {
    name: 'aiProfitInsightsFlow',
    inputSchema: AiProfitInsightsInputSchema,
    outputSchema: AiProfitInsightsOutputSchema,
  },
  async (input) => {
    const { output } = await aiProfitInsightsPrompt(input);
    return output!;
  }
);
