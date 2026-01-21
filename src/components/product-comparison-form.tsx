'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Bot, GitCompareArrows, Loader2, Sparkles } from 'lucide-react';

import {
  compareProducts,
  CompareProductsOutput,
} from '@/ai/flows/compare-products-with-ai';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from './ui/skeleton';

const formSchema = z.object({
  product1: z
    .string()
    .min(10, { message: 'Please provide some details for Product 1.' }),
  product2: z
    .string()
    .min(10, { message: 'Please provide some details for Product 2.' }),
  marketData: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function ProductComparisonForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<CompareProductsOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      product1: '',
      product2: '',
      marketData: '',
    },
  });

  async function onSubmit(values: FormValues) {
    setIsLoading(true);
    setResult(null);
    try {
      const apiResult = await compareProducts(values);
      setResult(apiResult);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'An error occurred',
        description: 'Failed to generate product comparison. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardContent className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="product1"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product 1</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Name and key specs of the first product..."
                          {...field}
                          rows={6}
                          className="font-code"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="product2"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product 2</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Name and key specs of the second product..."
                          {...field}
                          rows={6}
                          className="font-code"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="marketData"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Market Data (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Optional market data to consider..."
                        {...field}
                        rows={3}
                        className="font-code"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading} size="lg">
                {isLoading ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <GitCompareArrows />
                )}
                <span>Compare Products</span>
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {isLoading && <LoadingState />}

      {result && !isLoading && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bot />
                <span>Comparison Summary</span>
              </CardTitle>
              <CardDescription>
                A detailed breakdown of pros, cons, and differences.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 text-sm font-code text-foreground/90">
                {result.comparisonSummary.split('\n').map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </CardContent>
          </Card>
          <Card className="lg:col-span-2 bg-secondary/50 border-primary/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-primary">
                <Sparkles />
                <span>Recommendation</span>
              </CardTitle>
              <CardDescription className="text-primary/80">
                AI-powered sales suggestion.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 text-sm font-body font-medium text-foreground">
                {result.recommendation.split('\n').map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot />
            <Skeleton className="h-6 w-48" />
          </CardTitle>
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-[90%]" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-[85%]" />
        </CardContent>
      </Card>
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-primary">
            <Sparkles />
            <Skeleton className="h-6 w-40" />
          </CardTitle>
          <Skeleton className="h-4 w-48" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-[95%]" />
        </CardContent>
      </Card>
    </div>
  );
}
