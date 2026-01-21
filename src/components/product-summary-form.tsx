'use client';

import { useState, useMemo, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Bot, Loader2, Search, History, Trash2 } from 'lucide-react';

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
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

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

type HistoryItem = {
    id: number;
    query: FormValues;
    result: GenerateProductSummaryOutput;
};

export default function ProductSummaryForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [summary, setSummary] =
    useState<GenerateProductSummaryOutput | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: '',
      productName: '',
      productCategory: 'jaringan',
    },
  });

  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem('product-summary-history');
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (e) {
      console.error('Gagal memuat riwayat dari localStorage', e);
    }
  }, []);

  async function onSubmit(values: FormValues) {
    setIsLoading(true);
    setSummary(null);
    try {
      const result = await generateProductSummary(values);
      setSummary(result);
      
      setHistory(prevHistory => {
        const newHistoryItem = { id: Date.now(), query: values, result };
        const filteredHistory = prevHistory.filter(item => item.query.description !== values.description && item.query.productName !== values.productName);
        const updatedHistory = [newHistoryItem, ...filteredHistory].slice(0, 10); // Keep last 10
        try {
          localStorage.setItem('product-summary-history', JSON.stringify(updatedHistory));
        } catch(e) {
            console.error('Gagal menyimpan riwayat ke localStorage', e);
        }
        return updatedHistory;
      });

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
        ?.map(
          t =>
            `- ${t.name}: ${t.price}\nSpesifikasi: ${t.technicalSpec}`
        )
        .join('\n\n') || 'Tidak ada.';
    const sources =
      summary.sources?.map(s => `- ${s}`).join('\n') || 'Tidak ada.';
    return `${summary.summary}\n\nRekomendasi Tipe, Harga, dan Spesifikasi:\n${recommendations}\n\nSumber:\n${sources}`;
  }, [summary]);

  const restoreFromHistory = (item: HistoryItem) => {
    form.reset(item.query);
    setSummary(item.result);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearHistory = () => {
    setHistory([]);
    try {
        localStorage.removeItem('product-summary-history');
        toast({
            title: 'Riwayat Dihapus',
            description: 'Riwayat pencarian produk telah berhasil dihapus.',
        });
    } catch (e) {
        console.error('Gagal menghapus riwayat dari localStorage', e);
        toast({
            variant: 'destructive',
            title: 'Gagal Menghapus Riwayat',
            description: 'Terjadi kesalahan saat menghapus riwayat.',
        });
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-8 items-start">
        <div className="xl:col-span-3 space-y-8">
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
                            <Accordion
                                type="single"
                                collapsible
                                className="w-full rounded-md border"
                            >
                                {summary.recommendedTypes.map((item, index) => (
                                <AccordionItem
                                    value={`item-${index}`}
                                    key={index}
                                    className="px-4"
                                >
                                    <AccordionTrigger>
                                    <div className="flex w-full items-center justify-between text-left">
                                        <span className="font-medium flex-1 pr-4">
                                        {item.name}
                                        </span>
                                        <span className="font-code text-primary whitespace-nowrap">
                                        {item.price}
                                        </span>
                                    </div>
                                    </AccordionTrigger>
                                    <AccordionContent>
                                    <div className="prose prose-sm dark:prose-invert whitespace-pre-wrap font-code text-muted-foreground pt-2">
                                        {item.technicalSpec}
                                    </div>
                                    </AccordionContent>
                                </AccordionItem>
                                ))}
                            </Accordion>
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
        <div className="xl:col-span-1">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                        <div className='flex items-center gap-2'>
                            <History />
                            <span>Riwayat</span>
                        </div>
                        {history.length > 0 && (
                            <Button variant="ghost" size="icon" onClick={clearHistory} aria-label="Bersihkan Riwayat">
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        )}
                    </CardTitle>
                    <CardDescription>Pencarian terakhir Anda akan muncul di sini.</CardDescription>
                </CardHeader>
                <CardContent>
                    {history.length > 0 ? (
                        <div className="space-y-2">
                            {history.map((item) => (
                                <Button
                                    key={item.id}
                                    variant="outline"
                                    className="w-full h-auto justify-start text-left"
                                    onClick={() => restoreFromHistory(item)}
                                >
                                    <div className="flex flex-col gap-1 py-1 truncate">
                                        <p className="font-semibold text-sm truncate">{item.query.productName}</p>
                                        <p className="text-xs text-muted-foreground truncate">{item.query.description}</p>
                                    </div>
                                </Button>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground">Tidak ada riwayat.</p>
                    )}
                </CardContent>
            </Card>
        </div>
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
