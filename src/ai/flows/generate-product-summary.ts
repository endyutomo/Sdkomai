'use server';

/**
 * @fileOverview An AI agent for generating product summaries.
 *
 * - generateProductSummary - A function that generates a summary of a product's technical information, market price, and current trends.
 * - GenerateProductSummaryInput - The input type for the generateProductSummary function.
 * - GenerateProductSummaryOutput - The return type for the generateProductSummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateProductSummaryInputSchema = z.object({
  productName: z.string().describe('The name of the product to summarize.'),
  productCategory: z
    .string()
    .describe(
      'The category of the product (e.g., networking, data center, drone, security, video wall, videotron).' // Corrected typo here
    ),
  description: z
    .string()
    .describe('A user-provided description of the product.'),
});
export type GenerateProductSummaryInput = z.infer<
  typeof GenerateProductSummaryInputSchema
>;

const GenerateProductSummaryOutputSchema = z.object({
  summary: z
    .string()
    .describe(
      'A summary of the product, including technical information, market price, and current trends.'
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
  prompt: `You are a sales assistant expert in IT and electronics. A customer is asking about a product.

Description: {{{description}}}
Product Name: {{productName}}
Product Category: {{productCategory}}

Based on the information provided, provide a concise summary that includes basic technical information, the current market price, and recent market trends. Focus on information relevant to a sales conversation.`,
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
