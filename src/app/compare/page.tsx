import AppLayout from '@/components/app-layout';
import ProductComparisonForm from '@/components/product-comparison-form';

export default function ProductComparisonPage() {
  return (
    <AppLayout>
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight font-headline">
          Product Comparison
        </h1>
        <p className="text-muted-foreground">
          Compare two products side-by-side with an AI-powered analysis of
          their specifications and market position.
        </p>
      </div>
      <div className="mt-8">
        <ProductComparisonForm />
      </div>
    </AppLayout>
  );
}
