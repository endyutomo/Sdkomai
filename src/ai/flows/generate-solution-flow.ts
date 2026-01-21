'use server';

/**
 * @fileOverview Agen AI untuk memberikan solusi teknis.
 *
 * - generateSolution - Fungsi yang menghasilkan solusi teknis berdasarkan masalah yang diberikan.
 * - GenerateSolutionInput - Jenis masukan untuk fungsi generateSolution.
 * - GenerateSolutionOutput - Jenis keluaran untuk fungsi generateSolution.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSolutionInputSchema = z.object({
  problem: z.string().describe('Deskripsi masalah teknis yang dihadapi pelanggan.'),
});
export type GenerateSolutionInput = z.infer<
  typeof GenerateSolutionInputSchema
>;

const GenerateSolutionOutputSchema = z.object({
  solution: z
    .string()
    .describe(
      'Solusi teknis langkah-demi-langkah atau penjelasan untuk masalah yang diberikan.'
    ),
});
export type GenerateSolutionOutput = z.infer<
  typeof GenerateSolutionOutputSchema
>;

export async function generateSolution(
  input: GenerateSolutionInput
): Promise<GenerateSolutionOutput> {
  return generateSolutionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSolutionPrompt',
  input: {schema: GenerateSolutionInputSchema},
  output: {schema: GenerateSolutionOutputSchema},
  prompt: `Anda adalah seorang insinyur dukungan teknis yang sangat berpengalaman. Seorang pelanggan meminta bantuan untuk masalah berikut.

Masalah:
{{{problem}}}

Berikan solusi teknis yang jelas, ringkas, dan mudah diikuti. Jika memungkinkan, berikan beberapa opsi atau langkah-langkah pemecahan masalah. Format jawaban Anda dengan baik agar mudah dibaca.`,
});

const generateSolutionFlow = ai.defineFlow(
  {
    name: 'generateSolutionFlow',
    inputSchema: GenerateSolutionInputSchema,
    outputSchema: GenerateSolutionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
