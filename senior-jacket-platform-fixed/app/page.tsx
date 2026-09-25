import Link from "next/link";
import { ArrowLeft, Palette, Ruler, Sparkles, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[var(--color-paper)] overflow-x-hidden">
      {/* الشريط العلوي */}
      <header className="flex items-center justify-between px-6 md:px-12 py-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-[var(--color-forest)] patch-stitch flex items-center justify-center">
            <span className="font-display font-black text-[var(--color-gold)] text-lg">SJ</span>
          </div>
          <span className="font-display font-bold text-lg text-[var(--color-forest)] hidden sm:block">
            جاكيت التوجيهي
          </span>
        </div>
        <Link href="/admin/login" className="text-sm text-black/50 hover:text-[var(--color-forest)] transition-colors">
          دخول الإدارة
        </Link>
      </header>

      {/* Hero: شارة الدفعة كعنصر مميز */}
      <section className="px-6 md:px-12 pt-8 md:pt-16 pb-20 grid md:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
        <div className="animate-fade-up">
          <span className="inline-block text-sm font-bold tracking-wide text-[var(--color-burgundy)] mb-4">
            دفعة التوجيهي ٢٠٢٦
          </span>
          <h1 className="font-display font-black text-4xl md:text-6xl leading-[1.15] text-[var(--color-forest-deep)] mb-6">
            جاكيتك، بتصميمك،
            <br />
            <span className="text-[var(--color-burgundy)]">بلمستك الخاصة</span>
          </h1>
          <p className="text-lg text-black/60 leading-relaxed mb-8 max-w-md">
            اختر الألوان، أضف اسمك ولقبك ورقمك، وشاهد جاكيتك يتشكّل أمامك لحظة بلحظة — قبل ما توصل إلى باب المصنع.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link href="/order/new">
              <Button size="lg" className="group">
                ابدأ تصميم جاكيتك
                <ArrowLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
              </Button>
            </Link>
          </div>
        </div>

        {/* الشارة/الرقعة المميزة - hero signature */}
        <div className="relative flex items-center justify-center animate-fade-up" style={{ animationDelay: "0.1s" }}>
          <div className="relative w-72 h-72 md:w-96 md:h-96 rounded-full bg-[var(--color-forest)] flex items-center justify-center patch-stitch shadow-2xl">
            <div className="absolute inset-4 rounded-full border border-[var(--color-gold)]/30" />
            <div className="text-center">
              <div className="font-display font-black text-6xl md:text-7xl text-[var(--color-gold)] leading-none">
                ٢٦
              </div>
              <div className="text-white/70 text-sm mt-2 tracking-widest">SENIOR CLASS</div>
              <div className="mt-4 w-16 h-0.5 bg-[var(--color-burgundy)] mx-auto" />
            </div>
          </div>
          <div className="absolute -bottom-4 -right-4 w-24 h-24 rounded-full bg-[var(--color-burgundy)] hidden md:block" />
        </div>
      </section>

      {/* المزايا */}
      <section className="px-6 md:px-12 py-16 bg-white/60 border-y border-black/5">
        <div className="max-w-6xl mx-auto grid sm:grid-cols-3 gap-6">
          {[
            { icon: Palette, title: "تخصيص كامل", desc: "لون وقماش مستقل لكل جزء من الجاكيت — الجسم، الأكمام، الياقة والأزرار." },
            { icon: Sparkles, title: "معاينة فورية", desc: "شاهد كل تعديل يظهر مباشرة على الجاكيت من كل الزوايا قبل الإرسال." },
            { icon: ShieldCheck, title: "طلب موثّق", desc: "رقم طلب فريد لكل طالب، وتأكيد استلام فوري بعد الإرسال." },
          ].map((f, i) => (
            <div key={i} className="patch-card bg-[var(--color-paper)] p-6">
              <f.icon className="w-8 h-8 text-[var(--color-burgundy)] mb-4" />
              <h3 className="font-display font-bold text-lg mb-2">{f.title}</h3>
              <p className="text-black/60 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* خطوات الطلب */}
      <section className="px-6 md:px-12 py-20 max-w-4xl mx-auto">
        <h2 className="font-display font-bold text-2xl md:text-3xl text-center mb-12">كيف تطلب جاكيتك؟</h2>
        <ol className="space-y-6">
          {[
            { title: "أدخل بياناتك", desc: "الاسم الثلاثي، الصف، الشعبة، ورقم الهاتف." },
            { title: "صمّم جاكيتك", desc: "اختر الألوان والأقمشة والمقاس، وأضف اسمك أو شعارك الخاص." },
            { title: "أرسل الطلب", desc: "استلم رقم طلبك الفريد فورًا، وسننسّق البقية." },
          ].map((s, i) => (
            <li key={i} className="flex gap-5 items-start">
              <span className="font-data font-bold text-[var(--color-gold)] bg-[var(--color-forest)] rounded-full w-10 h-10 flex items-center justify-center flex-shrink-0">
                {i + 1}
              </span>
              <div>
                <h4 className="font-bold text-lg">{s.title}</h4>
                <p className="text-black/60">{s.desc}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="text-center mt-12">
          <Link href="/order/new">
            <Button size="lg" variant="secondary">
              <Ruler className="w-5 h-5" />
              هيّا نبدأ
            </Button>
          </Link>
        </div>
      </section>

      <footer className="text-center py-8 text-sm text-black/40 border-t border-black/5">
        منصة طلبات جاكيت التوجيهي — مدرستنا ٢٠٢٦
      </footer>
    </main>
  );
}
