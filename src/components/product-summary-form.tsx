'use client';

import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Bot, Loader2, Search } from 'lucide-react';

import {
  generateProductSummary,
  GenerateProductSummaryOutput,
} from '@/ai/flows/generate-product-summary';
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
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from './ui/skeleton';
import { Textarea } from './ui/textarea';
import ProductChat from './product-chat';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const productCategories = [
  'jaringan',
  'pusat data',
  'drone',
  'keamanan',
  'dinding video',
  'videotron',
  'elektronik umum',
  'IT lainnya',
] as const;

const formSchema = z.object({
  description: z.string().min(1, { message: 'Harap berikan deskripsi.' }),
  productName: z
    .string()
    .min(2, { message: 'Nama produk harus minimal 2 karakter.' }),
  productCategory: z.enum(productCategories),
});

type FormValues = z.infer<typeof formSchema>;

export default function ProductSummaryForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [summary, setSummary] =
    useState<GenerateProductSummaryOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: '',
      productName: '',
      productCategory: 'jaringan',
    },
  });

  async function onSubmit(values: FormValues) {
    setIsLoading(true);
    setSummary(null);
    try {
      const result = await generateProductSummary(values);
      setSummary(result);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Terjadi kesalahan',
        description: 'Gagal membuat ringkasan produk. Silakan coba lagi.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  const summaryForChat = useMemo(() => {
    if (!summary) return '';
    const recommendations =
      summary.recommendedTypes
        ?.map(t => `- ${t.name}: ${t.price}`)
        .join('\n') || 'Tidak ada.';
    const sources =
      summary.sources?.map(s => `- ${s}`).join('\n') || 'Tidak ada.';
    return `${summary.summary}\n\nRekomendasi Tipe dan Harga:\n${recommendations}\n\nSumber:\n${sources}`;
  }, [summary]);

  return (
    <div className="space-y-8">
      <Card>
        <CardContent className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Deskripsi</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="contoh, Switch yang dapat ditumpuk dan berkinerja tinggi untuk jaringan kampus perusahaan."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div className="md:col-span-2">
                  <FormField
                    control={form.control}
                    name="productName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nama Produk</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="contoh, Cisco Catalyst 9300"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div>
                  <FormField
                    control={form.control}
                    name="productCategory"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Kategori Produk</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih kategori" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {productCategories.map(category => (
                              <SelectItem
                                key={category}
                                value={category}
                                className="capitalize"
                              >
                                {category}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <Search />
                )}
                <span>Hasilkan Ringkasan</span>
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {isLoading && <LoadingState />}

      {summary && !isLoading && (
        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bot />
                <span>Ringkasan yang Dihasilkan AI</span>
              </CardTitle>
              <CardDescription>
                Gambaran ringkas tentang detail teknis, rekomendasi tipe, harga
                pasar, dan tren.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 text-base font-body text-foreground">
                {summary.summary.split('\n').map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}

                {summary.recommendedTypes &&
                  summary.recommendedTypes.length > 0 && (
                    <div className="mt-6">
                      <h3 className="text-lg font-semibold mb-2 font-headline">
                        Rekomendasi Tipe & Harga
                      </h3>
                      <Card className="bg-muted/50">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Tipe/Model</TableHead>
                              <TableHead className="text-right">
                                Perkiraan Harga
                              </TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {summary.recommendedTypes.map((item, index) => (
                              <TableRow key={index}>
                                <TableCell className="font-medium">
                                  {item.name}
                                </TableCell>
                                <TableCell className="text-right font-code">
                                  {item.price}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </Card>
                    </div>
                  )}
                {summary.sources && summary.sources.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-lg font-semibold mb-2 font-headline">
                      Sumber
                    </h3>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      {summary.sources.map((source, index) => (
                        <li key={index}>
                          <a
                            href={source}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary underline hover:text-primary/80 break-all"
                          >
                            {source}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
          <ProductChat summary={summaryForChat} />
        </div>
      )}
    </div>
  );
}

function LoadingState() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot />
          <Skeleton className="h-6 w-56" />
        </CardTitle>
        <Skeleton className="h-4 w-full max-w-sm" />
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-[90%]" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-[80%]" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-[85%]" />
        </div>
      </CardContent>
    </Card>
  );
}
