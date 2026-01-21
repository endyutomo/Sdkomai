import AppLayout from '@/components/app-layout';
import ProductComparisonForm from '@/components/product-comparison-form';

export default function ProductComparisonPage() {
  return (
    <AppLayout>
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight font-headline">
          Perbandingan Produk
        </h1>
        <p className="text-muted-foreground">
          Bandingkan dua produk secara berdampingan dengan analisis spesifikasi
          dan posisi pasar mereka yang didukung AI.
        </p>
      </div>
      <div className="mt-8">
        <ProductComparisonForm />
      </div>
    </AppLayout>
  );
}
