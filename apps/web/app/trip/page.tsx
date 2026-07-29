import { LinkButton } from '../../components/Button';
import { Card } from '../../components/Card';

export default function TripPage() {
  return (
    <div className="space-y-4 p-5">
      <h1 className="text-2xl font-black text-[#22323A]">Аяллын төлөвлөлт</h1>
      <Card className="space-y-3">
        <p className="text-sm leading-6 text-[#5E6E76]">Care багц + Doctor Board “ирэх” дүгнэлттэй үед бүрэн нээгдэнэ.</p>
        <div className="grid gap-2">
          <LinkButton href="/trip/budget">Төсөв харах</LinkButton>
          <LinkButton href="/trip/visa" tone="ghost">Визийн checklist</LinkButton>
          <LinkButton href="/trip/mode" tone="blue">Аяллын горим</LinkButton>
        </div>
      </Card>
    </div>
  );
}
