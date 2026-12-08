"use client";
// Haftalık lig: pazartesi 00:00 - pazar 23:59 (Türkiye saati) arasında kazanılan puanlar.
// Liste sunucuda kurulur (supabase/migrations/20261021_haftalik_lig.sql, haftalik_lig fonksiyonu): yalnızca hesabı olan ve
// "Haftalık ligde görün" anahtarı açık öğrenciler; dönen yalnızca ad, puan, sıra. Günlük puan en çok 600 sayılır.
// Listede ayrıca hesabı olmayan örnek öğrenciler görünür (20261024_lig_ornek.sql); "ornek" ile işaretlidir, sıra numarası
// almaz, kişi sayısına ve madalyalara girmez (20261026_lig_ornek_etiket.sql). Kapatmak sunucuda tek satır.
import { cev, DIL } from "@/lib/dil";
import { sb, simdiEsitle } from "./bulut";

/** madalya: geçen haftanın ilk üçündeyse 1, 2 ya da 3. ornek: hesabı olmayan örnek öğrenci (sira null). */
export type LigSatir = { sira: number | null; ad: string; puan: number; ben?: boolean | null; madalya?: number | null; ornek?: boolean | null };
export type Lig = {
  bas: string;
  /** Haftanın bittiği an (gelecek pazartesi 00:00, Türkiye). */
  bitis: string;
  kisi: number;
  liste: LigSatir[];
  /** Giriş yapan öğrencinin satırı; ligde: listede görünüyor mu. */
  ben: (LigSatir & { sira: number; ligde: boolean }) | null;
};

/** Örnek öğrencilerin (20261024_lig_ornek.sql) İngilizce kopyadaki adları; gerçek öğrencilerin adlarına dokunulmaz. */
const ORNEK_EN: Record<string, string> = {
  "Elif K.": "Emma K.", Yusuf: "Noah", "Zeynep A.": "Sofia A.", "Mert D.": "Liam D.", Defne: "Mia",
  "Ahmet Y.": "Lucas Y.", "Ecrin S.": "Chloe S.", Emir: "Leo", "Nehir T.": "Hannah T.", "Kerem B.": "Ethan B.",
  "Ayşe": "Ava", "Berat Ç.": "Mateo C.", Ela: "Ella", "Ömer F.": "Oliver F.", "Duru M.": "Lena M.", Eymen: "Jonas",
  "Asel K.": "Amelia K.", Hiranur: "Isla", "Burak E.": "Daniel E.", "Melis Ö.": "Maya O.", Can: "Luca", "Sude G.": "Grace G.",
};

/** Ligi okur. Giriş yapılmışsa önce bekleyen puanı buluta yazar. Okunamazsa null. */
export async function ligOku(girisli: boolean): Promise<Lig | null> {
  if (girisli) await simdiEsitle().catch(() => false);
  const { data, error } = await sb().rpc("haftalik_lig");
  if (error || !data) return null;
  const lig = data as Lig;
  // Sunucu adı boş olanlara "Öğrenci 4821" gibi bir takma ad verir; İngilizcede "Student 4821" görünsün.
  const adCevir = <T extends LigSatir>(s: T): T => {
    if (DIL === "en" && s.ornek && ORNEK_EN[s.ad]) return { ...s, ad: ORNEK_EN[s.ad] };
    const m = /^Öğrenci (\d+)$/.exec(s.ad);
    return m ? { ...s, ad: cev("Öğrenci {0}", m[1]) } : s;
  };
  return { ...lig, liste: (lig.liste ?? []).map(adCevir), ben: lig.ben ? adCevir(lig.ben) : null };
}

/** "2 gün 5 saat", "3 saat 12 dk", "8 dk". */
export function kalanSure(bitis: string, simdi = Date.now()) {
  const dk = Math.max(0, Math.floor((Date.parse(bitis) - simdi) / 60_000));
  const g = Math.floor(dk / 1440), s = Math.floor((dk % 1440) / 60), d = dk % 60;
  return g ? cev("{0} gün {1} saat", g, s) : s ? cev("{0} saat {1} dk", s, d) : `${d} dk`;
}
