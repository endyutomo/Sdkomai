'use server';

/**
 * @fileOverview Alur untuk mengobrol tentang ringkasan produk.
 *
 * - chatWithSummary - Fungsi yang menjawab pertanyaan tentang ringkasan produk.
 * - ChatWithSummaryInput - Jenis masukan untuk fungsi chatWithSummary.
 * - ChatWithSummaryOutput - Jenis keluaran untuk fungsi chatWithSummary.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ChatWithSummaryInputSchema = z.object({
  summary: z.string().describe('Ringkasan produk untuk diobrolkan.'),
  question: z.string().describe('Pertanyaan pengguna tentang ringkasan.'),
});
export type ChatWithSummaryInput = z.infer<typeof ChatWithSummaryInputSchema>;

const ChatWithSummaryOutputSchema = z.object({
  answer: z.string().describe('Jawaban AI untuk pertanyaan tersebut.'),
});
export type ChatWithSummaryOutput = z.infer<
  typeof ChatWithSummaryOutputSchema
>;

export async function chatWithSummary(
  input: ChatWithSummaryInput
): Promise<ChatWithSummaryOutput> {
  return chatWithSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'chatWithSummaryPrompt',
  input: {schema: ChatWithSummaryInputSchema},
  output: {schema: ChatWithSummaryOutputSchema},
  prompt: `Anda adalah asisten penjualan yang membantu. Fokus Anda adalah pada produk IT dan elektronik. Seorang pengguna memiliki ringkasan produk dan memiliki pertanyaan tentangnya.

Ringkasan:
{{{summary}}}

Pertanyaan:
{{{question}}}

Jawab pertanyaan pengguna secara ketat berdasarkan ringkasan yang diberikan. Jika pertanyaan tersebut menyimpang dari topik ringkasan produk atau di luar lingkup IT dan elektronik, jawab dengan "bukan ranah saya untuk menjawab ini".`,
});

const chatWithSummaryFlow = ai.defineFlow(
  {
    name: 'chatWithSummaryFlow',
    inputSchema: ChatWithSummaryInputSchema,
    outputSchema: ChatWithSummaryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
