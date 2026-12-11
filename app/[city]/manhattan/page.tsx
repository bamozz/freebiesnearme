import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import BoroughPage, { boroughMetadata } from '@/app/components/BoroughPage';

// /new-york/manhattan only; the same path under any other city is a 404.
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ city: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return (await params).city === 'new-york' ? boroughMetadata('manhattan') : {};
}

export default async function Page({ params }: Props) {
  if ((await params).city !== 'new-york') notFound();
  return <BoroughPage borough="manhattan" />;
}
