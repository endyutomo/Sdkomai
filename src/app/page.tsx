import AppLayout from '@/components/app-layout';
import ProductSummaryForm from '@/components/product-summary-form';

export default function Home() {
  return (
    <AppLayout>
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight font-headline">
          Product Information
        </h1>
        <p className="text-muted-foreground">
          Quickly retrieve basic technical information, market prices, and
          current market trends for any IT product.
        </p>
      </div>
      <div className="mt-8">
        <ProductSummaryForm />
      </div>
    </AppLayout>
  );
}
