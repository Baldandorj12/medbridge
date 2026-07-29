import { RequestDetailClient } from './RequestDetailClient';

export default async function RequestDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <div className="shell grid"><h1>Клиник дүр зураг</h1><RequestDetailClient id={id} /></div>;
}
