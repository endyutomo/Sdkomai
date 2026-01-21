import AppLayout from '@/components/app-layout';
import SolutionForm from '@/components/solution-form';

export default function SolusiPage() {
  return (
    <AppLayout>
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight font-headline">
          Solusi Teknis
        </h1>
        <p className="text-muted-foreground">
          Dapatkan solusi teknis untuk masalah pelanggan Anda dengan bantuan AI.
        </p>
      </div>
      <div className="mt-8">
        <SolutionForm />
      </div>
    </AppLayout>
  );
}
