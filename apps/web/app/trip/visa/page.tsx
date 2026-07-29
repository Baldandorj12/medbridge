export default function VisaPage() {
  return <div className="space-y-3 p-5"><h1 className="text-2xl font-black">Визийн checklist</h1>{['Паспорт', 'Цагийн баталгаа', 'Эмнэлгийн бичиг', 'Буудлын мэдээлэл'].map((item) => <label key={item} className="block rounded-sm border p-3"><input type="checkbox" className="mr-2" />{item}</label>)}</div>;
}
