import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import BoroughPage, { boroughMetadata } from '@/app/components/BoroughPage';

// /new-york/queens only (SEO brief P4.2); the same path under any other city is a 404.
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ city: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return (await params).city === 'new-york' ? boroughMetadata('queens') : {};
}

export default async function Page({ params }: Props) {
  if ((await params).city !== 'new-york') notFound();
  return <BoroughPage borough="queens" />;
}
