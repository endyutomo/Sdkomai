import AppLayout from '@/components/app-layout';
import SettingsForm from '@/components/settings-form';

export default function PengaturanPage() {
  return (
    <AppLayout>
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight font-headline">
          Pengaturan
        </h1>
        <p className="text-muted-foreground">
          Atur tampilan aplikasi, nama perusahaan, dan logo.
        </p>
      </div>
      <div className="mt-8">
        <SettingsForm />
      </div>
    </AppLayout>
  );
}
