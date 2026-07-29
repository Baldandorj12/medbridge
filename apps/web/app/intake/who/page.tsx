import { LinkButton } from '../../../components/Button';
import { Card } from '../../../components/Card';

export default function WhoPage() {
  return (
    <div className="space-y-4 p-5">
      <h1 className="text-2xl font-black text-[#22323A]">Хэний зовиурыг оруулах вэ?</h1>
      <Card className="grid gap-3">
        <LinkButton href="/intake/body-map">Өөрийн зовиур</LinkButton>
        <LinkButton href="/intake/body-map" tone="blue">Гэр бүлийн хүний зовиур</LinkButton>
      </Card>
    </div>
  );
}
