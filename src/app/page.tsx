import AppLayout from '@/components/app-layout';
import ProductSummaryForm from '@/components/product-summary-form';

export default function Home() {
  return (
    <AppLayout>
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight font-headline">
          Informasi Produk
        </h1>
        <p className="text-muted-foreground">
          Dapatkan informasi teknis dasar, harga pasar, dan tren pasar terkini
          untuk produk IT apa pun dengan cepat.
        </p>
      </div>
      <div className="mt-8">
        <ProductSummaryForm />
      </div>
    </AppLayout>
  );
}
