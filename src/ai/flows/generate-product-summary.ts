'use server';

/**
 * @fileOverview Agen AI untuk menghasilkan ringkasan produk.
 *
 * - generateProductSummary - Fungsi yang menghasilkan ringkasan informasi teknis produk, harga pasar, dan tren saat ini.
 * - GenerateProductSummaryInput - Jenis masukan untuk fungsi generateProductSummary.
 * - GenerateProductSummaryOutput - Jenis keluaran untuk fungsi generateProductSummary.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateProductSummaryInputSchema = z.object({
  productName: z.string().describe('Nama produk yang akan diringkas.'),
  productCategory: z
    .string()
    .describe(
      'Kategori produk (misalnya, jaringan, pusat data, drone, keamanan, dinding video, videotron).'
    ),
  description: z
    .string()
    .describe('Deskripsi produk yang diberikan oleh pengguna.'),
});
export type GenerateProductSummaryInput = z.infer<
  typeof GenerateProductSummaryInputSchema
>;

const GenerateProductSummaryOutputSchema = z.object({
  summary: z
    .string()
    .describe(
      'Ringkasan produk, termasuk informasi teknis, harga pasar, dan tren saat ini.'
    ),
});
export type GenerateProductSummaryOutput = z.infer<
  typeof GenerateProductSummaryOutputSchema
>;

export async function generateProductSummary(
  input: GenerateProductSummaryInput
): Promise<GenerateProductSummaryOutput> {
  return generateProductSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateProductSummaryPrompt',
  input: {schema: GenerateProductSummaryInputSchema},
  output: {schema: GenerateProductSummaryOutputSchema},
  prompt: `Anda adalah asisten penjualan ahli di bidang IT dan elektronik. Seorang pelanggan bertanya tentang suatu produk.

Deskripsi: {{{description}}}
Nama Produk: {{productName}}
Kategori Produk: {{productCategory}}

Berdasarkan informasi yang diberikan, berikan ringkasan singkat yang mencakup informasi teknis dasar, harga pasar saat ini, dan tren pasar terkini. Fokus pada informasi yang relevan dengan percakapan penjualan.`,
});

const generateProductSummaryFlow = ai.defineFlow(
  {
    name: 'generateProductSummaryFlow',
    inputSchema: GenerateProductSummaryInputSchema,
    outputSchema: GenerateProductSummaryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
