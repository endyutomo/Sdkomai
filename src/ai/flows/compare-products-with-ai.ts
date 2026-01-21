// This file is machine-generated - edit with care!

'use server';

/**
 * @fileOverview An AI-powered product comparison tool for sales representatives.
 *
 * - compareProducts - A function that compares products based on technical specs and market data.
 * - CompareProductsInput - The input type for the compareProducts function.
 * - CompareProductsOutput - The return type for the compareProducts function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CompareProductsInputSchema = z.object({
  product1: z.string().describe('The name and key specifications of the first product.'),
  product2: z.string().describe('The name and key specifications of the second product.'),
  marketData: z.string().optional().describe('Optional market data to consider in the comparison.'),
});
export type CompareProductsInput = z.infer<typeof CompareProductsInputSchema>;

const CompareProductsOutputSchema = z.object({
  comparisonSummary: z.string().describe('A detailed comparison of the two products, including pros and cons of each.'),
  recommendation: z.string().describe('A recommendation based on the comparison, considering the market data if provided.'),
});
export type CompareProductsOutput = z.infer<typeof CompareProductsOutputSchema>;

export async function compareProducts(input: CompareProductsInput): Promise<CompareProductsOutput> {
  return compareProductsFlow(input);
}

const compareProductsPrompt = ai.definePrompt({
  name: 'compareProductsPrompt',
  input: {schema: CompareProductsInputSchema},
  output: {schema: CompareProductsOutputSchema},
  prompt: `You are an AI assistant helping sales representatives compare two products.

  Product 1: {{{product1}}}
  Product 2: {{{product2}}}

  {{#if marketData}}
  Market Data: {{{marketData}}}
  {{/if}}

  Provide a detailed comparison of the two products, including the pros and cons of each.  Based on this comparison, provide a recommendation.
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
