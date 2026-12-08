"use client";
// Her sayfada çalışır: günün ilk açılışında giriş puanını verir ve kazanılan ödülleri alt menünün hemen üstünde
// kısaca gösterir (üstte başlığın üstüne binmesin).
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { girisYap, odulDinle, usePuan, type Odul } from "@/lib/puan";
import { bildirimDinle, hatirlatPlanla, ilkIzin } from "@/lib/hatirlatici";
import { doneKeys, useProg } from "@/lib/store";
import { useOyunAcik } from "@/lib/oyun";
import { animSes } from "@/lib/ses";

export default function Gunluk() {
  const [liste, setListe] = useState<Odul[]>([]);
  // Ders, tekrar ve günün sorusu ekranında öğrenci dikkatini dağıtmasın: puan oradaki bitiş ekranında zaten görünür.
  const yol = usePathname() ?? "";
  const oyun = useOyunAcik();
  const sessiz = !oyun || /^\/(fizik|kimya|biyoloji|yapay-zeka)\/[^/]+\/?$/.test(yol) || yol.startsWith("/tekrar") || yol.startsWith("/unite") || yol.startsWith("/gunun-sorusu");

  const sessizRef = useRef(sessiz);
  sessizRef.current = sessiz;
  useEffect(() => {
    const kapat = odulDinle((o) => {
      setListe((l) => [...l.slice(-2), o]);
      if (!sessizRef.current) animSes("odul");
      setTimeout(() => setListe((l) => l.filter((x) => x.id !== o.id)), 2600);
    });
    girisYap();
    // Uygulama gece açık kalıp ertesi gün yeniden öne gelirse yeni günün girişi sayılsın.
    const gorunce = () => { if (document.visibilityState === "visible") { girisYap(); hatirlatPlanla(); } };
    document.addEventListener("visibilitychange", gorunce);
    return () => { kapat(); document.removeEventListener("visibilitychange", gorunce); };
  }, []);

  // Telefon hatırlatması: günün ilk etkinliğinde ve uygulama açılınca önümüzdeki günler yeniden kurulur;
  // ilk konu bitince bir kez bildirim izni istenir.
  const seriSon = usePuan().seriSon, prog = useProg();
  const bitenKonu = doneKeys(prog).filter((k) => /\//.test(prog[k])).length;
  useEffect(() => { bildirimDinle(); }, []);
  useEffect(() => { hatirlatPlanla(); }, [seriSon]);
  useEffect(() => { ilkIzin(bitenKonu); }, [bitenKonu]);

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--nav)+env(safe-area-inset-bottom,0px)+12px)] z-30 flex flex-col items-center gap-1.5 px-4">
      <AnimatePresence>
        {!sessiz && liste.map((o) => (
          <motion.div
            key={o.id}
            layout
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className="flex max-w-[480px] items-center gap-2.5 rounded-full border border-border bg-card py-1.5 pr-4 pl-1.5 text-[14px] font-semibold shadow-md"
          >
            {o.puan > 0 && <span className="rounded-full bg-foreground px-2.5 py-0.5 text-[13px] font-bold text-background tabular-nums">+{o.puan}</span>}
            <span className="truncate">{o.metin}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
