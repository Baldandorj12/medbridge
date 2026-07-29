import { LinkButton } from '../../../components/Button';
import { Card } from '../../../components/Card';

export default function DescribePage() {
  return (
    <div className="space-y-4 p-5">
      <h1 className="text-2xl font-black text-[#22323A]">Нэмэлт тайлбар</h1>
      <Card className="space-y-3">
        <textarea className="min-h-32 w-full rounded-sm border border-[#D2D8D6] p-3" placeholder="Хэзээнээс, юунаас хойш, юу нэмэгдүүлж/бууруулж байна вэ?" />
        <div className="grid grid-cols-2 gap-2">
          <button className="rounded-sm border border-[#D2D8D6] p-3 text-sm font-black">Дуу хоолой</button>
          <button className="rounded-sm border border-[#D2D8D6] p-3 text-sm font-black">Бичиг баримт</button>
        </div>
      </Card>
      <LinkButton href="/intake/questions">Асуултад хариулах</LinkButton>
    </div>
  );
}
