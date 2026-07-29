import { LinkButton } from '../components/Button';
import { Card } from '../components/Card';

export default function HomePage() {
  return (
    <div className="space-y-5 p-5">
      <section className="pt-8">
        <p className="text-sm font-black text-[#12A67F]">Монгол → Шанхай</p>
        <h1 className="mt-2 text-3xl font-black leading-tight text-[#22323A]">Эмнэлэг олох урсгалаа эхлүүлье</h1>
        <p className="mt-3 text-base leading-7 text-[#5E6E76]">
          Бүртгэлгүйгээр зовиураа оруулаад, тохирох тасаг болон эмнэлгийн саналаа эхлээд харна.
        </p>
      </section>
      <Card>
        <div className="grid gap-3">
          <LinkButton href="/intake/who">Зовиур оруулах</LinkButton>
          <LinkButton href="/plans" tone="ghost">Багцууд харах</LinkButton>
        </div>
      </Card>
    </div>
  );
}
