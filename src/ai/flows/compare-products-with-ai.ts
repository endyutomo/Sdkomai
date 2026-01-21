// This file is machine-generated - edit with care!

'use server';

/**
 * @fileOverview Alat perbandingan produk yang didukung AI untuk perwakilan penjualan.
 *
 * - compareProducts - Fungsi yang membandingkan produk berdasarkan spesifikasi teknis dan data pasar.
 * - CompareProductsInput - Jenis masukan untuk fungsi compareProducts.
 * - CompareProductsOutput - Jenis keluaran untuk fungsi compareProducts.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CompareProductsInputSchema = z.object({
  product1: z.string().describe('Nama dan spesifikasi utama produk pertama.'),
  product2: z.string().describe('Nama dan spesifikasi utama produk kedua.'),
  marketData: z.string().optional().describe('Data pasar opsional untuk dipertimbangkan dalam perbandingan.'),
});
export type CompareProductsInput = z.infer<typeof CompareProductsInputSchema>;

const CompareProductsOutputSchema = z.object({
  comparisonSummary: z.string().describe('Perbandingan mendetail dari kedua produk, termasuk kelebihan dan kekurangan masing-masing.'),
  recommendation: z.string().describe('Rekomendasi berdasarkan perbandingan, dengan mempertimbangkan data pasar jika disediakan.'),
});
export type CompareProductsOutput = z.infer<typeof CompareProductsOutputSchema>;

export async function compareProducts(input: CompareProductsInput): Promise<CompareProductsOutput> {
  return compareProductsFlow(input);
}

const compareProductsPrompt = ai.definePrompt({
  name: 'compareProductsPrompt',
  input: {schema: CompareProductsInputSchema},
  output: {schema: CompareProductsOutputSchema},
  prompt: `Anda adalah asisten AI yang membantu perwakilan penjualan membandingkan produk IT dan elektronik.

  Produk 1: {{{product1}}}
  Produk 2: {{{product2}}}

  {{#if marketData}}
  Data Pasar: {{{marketData}}}
  {{/if}}

  PERIKSA apakah kedua produk tersebut adalah produk IT atau elektronik. Jika salah satu atau keduanya bukan, jawab dengan "bukan ranah saya untuk menjawab ini" di bidang 'comparisonSummary' dan 'recommendation'.

  Jika relevan, berikan perbandingan mendetail dari kedua produk, termasuk kelebihan dan kekurangan masing-masing. Berdasarkan perbandingan ini, berikan rekomendasi.
`,
});

const compareProductsFlow = ai.defineFlow(
  {
    name: 'compareProductsFlow',
    inputSchema: CompareProductsInputSchema,
    outputSchema: CompareProductsOutputSchema,
  },
  async input => {
    const {output} = await compareProductsPrompt(input);
    return output!;
  }
);
