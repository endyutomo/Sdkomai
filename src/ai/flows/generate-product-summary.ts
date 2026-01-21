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
      'Ringkasan produk, termasuk informasi teknis dan tren pasar saat ini.'
    ),
  recommendedTypes: z
    .array(
      z.object({
        name: z
          .string()
          .describe('Nama/model tipe produk yang direkomendasikan.'),
        price: z.string().describe('Perkiraan harga pasar untuk tipe ini.'),
        technicalSpec: z
          .string()
          .describe('Ringkasan spesifikasi teknis untuk tipe ini.'),
      })
    )
    .describe(
      'Daftar tipe atau model produk yang direkomendasikan beserta harganya.'
    ),
  sources: z
    .array(z.string())
    .describe(
      'Daftar URL sumber yang digunakan untuk membuat ringkasan dan rekomendasi.'
    ),
});
export type GenerateProductSummaryOutput = z.infer<
  typeof GenerateProductSummaryOutputSchema
>;

export async function generateProductSummary(
  input: GenerateProductSummaryInput
): Promise<GenerateProductSummaryOutput> {
  const result = await generateProductSummaryFlow(input);
  return result;
}

const prompt = ai.definePrompt({
  name: 'generateProductSummaryPrompt',
  input: {schema: GenerateProductSummaryInputSchema},
  output: {schema: GenerateProductSummaryOutputSchema},
  prompt: `Anda adalah asisten penjualan ahli di bidang IT dan elektronik. Tugas Anda adalah memberikan informasi tentang produk IT dan elektronik.

Deskripsi: {{{description}}}
Nama Produk: {{productName}}
Kategori Produk: {{productCategory}}

PERIKSA apakah permintaan ini terkait dengan produk IT atau elektronik. Jika tidak, untuk bidang 'summary' jawab dengan "bukan ranah saya untuk menjawab ini" dan biarkan bidang 'recommendedTypes' dan 'sources' kosong.

Jika permintaan tersebut relevan, maka:
1.  Berikan ringkasan singkat yang mencakup informasi teknis dasar dan tren pasar terkini.
2.  Rekomendasikan beberapa tipe atau model spesifik dari produk tersebut. Untuk setiap tipe, berikan nama model, perkiraan harga pasarannya dalam Rupiah (IDR), dan ringkasan spesifikasi teknisnya.
3.  Sebutkan daftar URL sumber yang Anda gunakan untuk mendapatkan informasi teknis, harga, dan tren.

Fokus pada informasi yang relevan dengan percakapan penjualan. Pastikan harga yang diberikan dalam format mata uang Rupiah (contoh: "Rp 1.500.000").`,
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
