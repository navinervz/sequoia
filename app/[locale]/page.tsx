import Home from '@/components/Home';
import { getDict } from '@/lib/dict';

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <Home t={getDict(locale)} />;
}
