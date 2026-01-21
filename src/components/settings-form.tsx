'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useSettings } from '@/components/providers';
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
import { useToast } from '@/hooks/use-toast';
import {
  Paintbrush,
  Building,
  Moon,
  Sun,
  Type,
  Text,
  Palette,
} from 'lucide-react';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';
import { useEffect } from 'react';
import Image from 'next/image';
import { Skeleton } from './ui/skeleton';

const formSchema = z.object({
  companyName: z.string().min(1, 'Nama perusahaan tidak boleh kosong.'),
});

type FormValues = z.infer<typeof formSchema>;

const colorThemes = [
  { name: 'default', bg: 'bg-primary' },
  { name: 'green', bg: 'bg-[hsl(142,76%,36%)]' },
  { name: 'orange', bg: 'bg-[hsl(25,95%,53%)]' },
  { name: 'green-dark', bg: 'bg-[hsl(150,50%,28%)]' },
  { name: 'teal', bg: 'bg-[hsl(170,65%,40%)]' },
  { name: 'red', bg: 'bg-[hsl(0,72%,51%)]' },
  { name: 'pink', bg: 'bg-[hsl(340,82%,52%)]' },
  { name: 'blue-dark', bg: 'bg-[hsl(215,60%,45%)]' },
];

const fontColorThemes = [
  { name: 'default', bg: 'bg-foreground' },
  { name: 'slate', bg: 'bg-[hsl(222,18%,35%)] dark:bg-[hsl(220,10%,75%)]' },
  { name: 'zinc', bg: 'bg-[hsl(240,5%,34%)] dark:bg-[hsl(240,4%,65%)]' },
];

export default function SettingsForm() {
  const { settings, saveSettings, isLoaded } = useSettings();
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      companyName: settings.companyName,
    },
  });

  useEffect(() => {
    if (isLoaded) {
      form.reset({ companyName: settings.companyName });
    }
  }, [isLoaded, settings.companyName, form]);

  function onSubmit(values: FormValues) {
    saveSettings({ companyName: values.companyName });
    toast({
      title: 'Pengaturan disimpan',
      description: 'Nama perusahaan telah diperbarui.',
    });
  }

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) {
        // 1MB limit
        toast({
          variant: 'destructive',
          title: 'File terlalu besar',
          description: 'Ukuran logo tidak boleh lebih dari 1MB.',
        });
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        saveSettings({ logo: result });
        toast({
          title: 'Logo diperbarui',
          description: 'Logo perusahaan telah berhasil diunggah.',
        });
      };
      reader.readAsDataURL(file);
    }
  };

  if (!isLoaded) {
    return (
      <div className="space-y-8">
        <Card>
          <CardHeader>
            <Skeleton className="h-7 w-32" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent className="space-y-6">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-10 w-48" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-7 w-32" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent className="space-y-6">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-24" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Paintbrush /> Tampilan
          </CardTitle>
          <CardDescription>
            Sesuaikan tampilan dan nuansa aplikasi.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>Mode</Label>
            <RadioGroup
              value={settings.themeMode}
              onValueChange={(value) =>
                saveSettings({ themeMode: value as 'light' | 'dark' })
              }
              className="flex gap-4"
            >
              <Label
                htmlFor="light-mode"
                className="flex cursor-pointer items-center gap-2 rounded-md border p-3 has-[input:checked]:border-primary"
              >
                <RadioGroupItem value="light" id="light-mode" /> <Sun />{' '}
                Terang
              </Label>
              <Label
                htmlFor="dark-mode"
                className="flex cursor-pointer items-center gap-2 rounded-md border p-3 has-[input:checked]:border-primary"
              >
                <RadioGroupItem value="dark" id="dark-mode" /> <Moon /> Gelap
              </Label>
            </RadioGroup>
          </div>
          <div className="space-y-2">
            <Label>Warna Aksen</Label>
            <RadioGroup
              value={settings.colorTheme}
              onValueChange={(value) =>
                saveSettings({
                  colorTheme: value as any,
                })
              }
              className="flex flex-wrap gap-4"
            >
              {colorThemes.map((theme) => (
                <Label
                  key={theme.name}
                  htmlFor={`color-${theme.name}`}
                  className="relative cursor-pointer"
                >
                  <RadioGroupItem
                    value={theme.name}
                    id={`color-${theme.name}`}
                    className="sr-only"
                  />
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-full border-2',
                      settings.colorTheme === theme.name
                        ? 'border-ring'
                        : 'border-transparent'
                    )}
                  >
                    <div
                      className={cn('h-8 w-8 rounded-full', theme.bg)}
                    />
                  </div>
                </Label>
              ))}
            </RadioGroup>
          </div>
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Type /> Jenis Huruf
            </Label>
            <RadioGroup
              value={settings.fontFamily}
              onValueChange={(value) =>
                saveSettings({ fontFamily: value as any })
              }
              className="flex gap-4"
            >
              <Label
                htmlFor="font-inter"
                className="flex cursor-pointer items-center gap-2 rounded-md border p-3 has-[input:checked]:border-primary"
              >
                <RadioGroupItem value="inter" id="font-inter" /> Inter
              </Label>
              <Label
                htmlFor="font-source-code-pro"
                className="font-code flex cursor-pointer items-center gap-2 rounded-md border p-3 has-[input:checked]:border-primary"
              >
                <RadioGroupItem
                  value="sourceCodePro"
                  id="font-source-code-pro"
                />{' '}
                Source Code Pro
              </Label>
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Text /> Ukuran Huruf
            </Label>
            <RadioGroup
              value={settings.fontSize}
              onValueChange={(value) =>
                saveSettings({ fontSize: value as any })
              }
              className="flex gap-4"
            >
              <Label
                htmlFor="font-size-sm"
                className="flex cursor-pointer items-center gap-2 rounded-md border p-3 has-[input:checked]:border-primary text-sm"
              >
                <RadioGroupItem value="sm" id="font-size-sm" /> Kecil
              </Label>
              <Label
                htmlFor="font-size-md"
                className="flex cursor-pointer items-center gap-2 rounded-md border p-3 has-[input:checked]:border-primary text-base"
              >
                <RadioGroupItem value="md" id="font-size-md" /> Normal
              </Label>
              <Label
                htmlFor="font-size-lg"
                className="flex cursor-pointer items-center gap-2 rounded-md border p-3 has-[input:checked]:border-primary text-lg"
              >
                <RadioGroupItem value="lg" id="font-size-lg" /> Besar
              </Label>
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Palette /> Warna Huruf
            </Label>
            <RadioGroup
              value={settings.fontColor}
              onValueChange={(value) =>
                saveSettings({
                  fontColor: value as any,
                })
              }
              className="flex flex-wrap gap-4"
            >
              {fontColorThemes.map((theme) => (
                <Label
                  key={theme.name}
                  htmlFor={`font-color-${theme.name}`}
                  className="relative cursor-pointer"
                >
                  <RadioGroupItem
                    value={theme.name}
                    id={`font-color-${theme.name}`}
                    className="sr-only"
                  />
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-full border-2',
                      settings.fontColor === theme.name
                        ? 'border-ring'
                        : 'border-transparent'
                    )}
                  >
                    <div className={cn('h-8 w-8 rounded-full', theme.bg)} />
                  </div>
                </Label>
              ))}
            </RadioGroup>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building /> Perusahaan
          </CardTitle>
          <CardDescription>
            Kelola informasi dan branding perusahaan Anda.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="companyName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nama Perusahaan</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Masukkan nama perusahaan Anda"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit">Simpan Nama</Button>
            </form>
          </Form>

          <div className="space-y-2">
            <Label htmlFor="logo-upload">Logo Perusahaan</Label>
            <div className="flex items-center gap-4">
              {settings.logo && (
                <Image
                  src={settings.logo}
                  alt="Logo"
                  width={40}
                  height={40}
                  className="rounded-md object-contain"
                />
              )}
              <div className="grid w-full max-w-sm items-center gap-1.5">
                <Input
                  id="logo-upload"
                  type="file"
                  accept="image/png, image/jpeg, image/svg+xml"
                  onChange={handleLogoUpload}
                  className="cursor-pointer file:cursor-pointer"
                />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Disarankan: .png, .jpg, or .svg dibawah 1MB.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
