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
      })
    )
    .describe(
      'Daftar tipe atau model produk yang direkomendasikan beserta harganya.'
    ),
  imageUrl: z
    .string()
    .url()
    .describe(
      "URL gambar produk dari Unsplash. Format: 'https://source.unsplash.com/600x400/?<kata-kunci>'"
    ),
  imageHint: z
    .string()
    .describe(
      "Petunjuk pencarian gambar (satu atau dua kata) untuk produk. Contoh: 'network switch'."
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

Berdasarkan informasi yang diberikan:
1.  Berikan ringkasan singkat yang mencakup informasi teknis dasar dan tren pasar terkini.
2.  Rekomendasikan beberapa tipe atau model spesifik dari produk tersebut. Untuk setiap tipe, berikan nama model dan perkiraan harga pasarannya dalam Rupiah (IDR).
3.  Berikan URL gambar produk yang relevan dari Unsplash untuk mewakili produk. Gunakan format: 'https://source.unsplash.com/600x400/?<kata kunci yang relevan>'. Gunakan kata kunci yang sangat spesifik dan relevan dari nama produk dan kategori. Contoh: untuk 'Cisco Catalyst 9300', gunakan kata kunci 'network switch'.
4.  Berikan petunjuk gambar (satu atau dua kata kunci) yang relevan untuk produk tersebut yang dapat digunakan untuk mencari gambar di Unsplash. Ini harus menjadi kata kunci yang sama yang digunakan di URL gambar.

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
