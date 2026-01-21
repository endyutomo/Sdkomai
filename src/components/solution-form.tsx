'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Bot, Loader2, Wrench, History, Trash2 } from 'lucide-react';
import {
  collection,
  query,
  orderBy,
  limit,
  serverTimestamp,
  writeBatch,
  getDocs,
} from 'firebase/firestore';

import {
  generateSolution,
  GenerateSolutionOutput,
} from '@/ai/flows/generate-solution-flow';
import {
  useFirebase,
  useCollection,
  addDocumentNonBlocking,
  useMemoFirebase,
} from '@/firebase';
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
  problem: z
    .string()
    .min(10, { message: 'Harap jelaskan masalahnya secara detail.' }),
});

type FormValues = z.infer<typeof formSchema>;

type HistoryItem = {
  id: string;
  query: FormValues;
  result: GenerateSolutionOutput;
  createdAt: any;
};

export default function SolutionForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<GenerateSolutionOutput | null>(null);
  const { toast } = useToast();
  const { firestore, user } = useFirebase();

  const historyCollectionRef = useMemoFirebase(
    () =>
      firestore && user
        ? query(
            collection(firestore, 'users', user.uid, 'solutionSearches'),
            orderBy('createdAt', 'desc'),
            limit(10)
          )
        : null,
    [firestore, user]
  );

  const {
    data: history,
    isLoading: isHistoryLoading,
    error: historyError,
  } = useCollection<HistoryItem>(historyCollectionRef);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      problem: '',
    },
  });

  async function onSubmit(values: FormValues) {
    setIsLoading(true);
    setResult(null);
    try {
      const apiResult = await generateSolution(values);
      setResult(apiResult);

      if (firestore && user) {
        const historyCollection = collection(
          firestore,
          'users',
          user.uid,
          'solutionSearches'
        );
        addDocumentNonBlocking(historyCollection, {
          query: values,
          result: apiResult,
          createdAt: serverTimestamp(),
        });
      }
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Terjadi kesalahan',
        description: 'Gagal menghasilkan solusi. Silakan coba lagi.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  const restoreFromHistory = (item: HistoryItem) => {
    form.reset(item.query);
    setResult(item.result);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearHistory = async () => {
    if (!firestore || !user || !history) return;
    try {
      const historyCollection = collection(
        firestore,
        'users',
        user.uid,
        'solutionSearches'
      );
      const snapshot = await getDocs(historyCollection);
      const batch = writeBatch(firestore);
      snapshot.docs.forEach(doc => {
        batch.delete(doc.ref);
      });
      await batch.commit();

      toast({
        title: 'Riwayat Dihapus',
        description: 'Riwayat pencarian solusi telah berhasil dihapus.',
      });
    } catch (e) {
      console.error('Gagal menghapus riwayat dari Firestore', e);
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
                  name="problem"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Masalah Pelanggan</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Jelaskan masalah teknis yang dihadapi pelanggan secara rinci..."
                          {...field}
                          rows={8}
                          className="font-code"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isLoading} size="lg">
                  {isLoading ? <Loader2 className="animate-spin" /> : <Wrench />}
                  <span>Hasilkan Solusi</span>
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {isLoading && <LoadingState />}

        {result && !isLoading && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bot />
                <span>Solusi yang Dihasilkan AI</span>
              </CardTitle>
              <CardDescription>
                Langkah-langkah dan penjelasan untuk menyelesaikan masalah.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 text-sm font-code text-foreground/90 whitespace-pre-wrap">
                {result.solution}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
      <div className="xl:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History />
                <span>Riwayat</span>
              </div>
              {history && history.length > 0 && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={clearHistory}
                  aria-label="Bersihkan Riwayat"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </CardTitle>
            <CardDescription>
              Pencarian terakhir Anda akan muncul di sini.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isHistoryLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : history && history.length > 0 ? (
              <div className="space-y-2">
                {history.map(item => (
                  <Button
                    key={item.id}
                    variant="outline"
                    className="w-full h-auto justify-start text-left"
                    onClick={() => restoreFromHistory(item)}
                  >
                    <div className="flex flex-col gap-1 py-1 truncate">
                      <p className="font-semibold text-sm truncate">
                        {item.query.problem}
                      </p>
                    </div>
                  </Button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                {historyError
                  ? 'Gagal memuat riwayat.'
                  : 'Tidak ada riwayat.'}
              </p>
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
      <CardContent className="space-y-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-[90%]" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-[85%]" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-[80%]" />
      </CardContent>
    </Card>
  );
}
