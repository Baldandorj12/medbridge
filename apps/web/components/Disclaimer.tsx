/**
 * ⚠️ ЭНЭ БҮРЭЛДЭХҮҮНИЙГ ХЭЗЭЭ Ч ХАСАХГҮЙ.
 *
 * PRD §1.1: «Апп нь онош тавьдаггүй». Энэ байр суурь нь эрх зүйн болон
 * ёс зүйн үндэс. Дэлгэц бүрд харагдана.
 */
export function Disclaimer() {
  return (
    <footer className="border-t border-[#FCE4B6] bg-[#FFF7E8] px-4 py-3 text-center text-[13px] font-medium leading-6 text-[#8A6412]">
      <b className="font-extrabold">Энэ бол онош биш.</b> Яаралтай шинж илэрвэл 103 руу залгаж,
      ойрын эмнэлэгт хандана уу.
    </footer>
  );
}

/** Дэлгэц дотор байрлах богино хувилбар. */
export function InlineDisclaimer({ children }: { children?: React.ReactNode }) {
  return (
    <div className="rounded-[14px] border border-[#FCE4B6] bg-[#FFF7E8] p-3.5 text-[13px] leading-6 text-[#8A6412]">
      {children ?? (
        <>
          <b className="font-extrabold">Энэ бол онош биш.</b> Урьдчилсан чиглүүлэг бөгөөд эцсийн
          шийдвэрийг эмнэлэг дээрх биечилсэн үзлэгээр баталгаажуулна.
        </>
      )}
    </div>
  );
}
