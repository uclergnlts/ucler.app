/**
 * Seri denemesi Short'ları (S-39..S-47) için veriyle sahne kurma kiti.
 * Her çekim: Nano Banana arka plan + (isteğe bağlı) Çizgi + büyük yazı (Patla) / üstü çizili yanlış (Ustu) + ekstra parça.
 */
import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { clamp, INK } from '../../kit';
import { ap, Cizgi, CizgiProps, pop, useAt, useTt, Zerre } from '../ortak';
import { Carpi, Etiket } from '../parca';
import { Arka, Duz, Panel, Patla, Sahne, Ustu } from '../yb/ortak-yb';

export type Sc = {
  b: string;
  zoom?: [number, number];
  origin?: [number, number];
  odak?: [number, number];
  ekran?: [number, number];
  karart?: number;
  bulanik?: boolean;
  shake?: number | string; // saniye veya kelime
  cz?: Partial<CizgiProps> & { x: number; y: number };
  /** büyük yazı; at: saniye ya da kelime (yoksa 0.05). */
  p?: { t: string; at?: number | string; renk?: string; y?: number; size?: number };
  /** ikinci küçük etiket (Duz, ekran koordinatı). */
  e?: { t: string; at?: number | string; renk?: string; y?: number; size?: number };
  ustu?: { t: string; at?: number | string; w: number; y?: number };
  carpi?: number | string;
  panel?: boolean;
  zerre?: string;
  /** sahneye çizilen ek parça (t: çekim saniyesi). */
  X?: React.FC<{ t: number }>;
  /** ekran koordinatında ek parça. */
  XD?: React.FC<{ t: number }>;
  tint?: [string, number];
};

const zam = (v: number | string | undefined, d: number, at: (w: string) => number) => (v === undefined ? d : typeof v === 'number' ? v : at(v));

export const sahne = (s: Sc): React.FC => {
  const C: React.FC = () => {
    const t = useTt();
    const at = (w: string) => useAt(w);
    // useAt hook'larını sabit sırada çağır
    const pAt = zam(s.p?.at, 0.05, at);
    const eAt = zam(s.e?.at, 0.2, at);
    const uAt = zam(s.ustu?.at, 0.05, at);
    const cAt = zam(s.carpi, 0.12, at);
    const shAt = s.shake === undefined ? undefined : zam(s.shake, 0.05, at);
    return (
      <Sahne zoom={s.zoom ?? [1.08, 1.18]} origin={s.origin} odak={s.odak} ekran={s.ekran} shakeAt={shAt === undefined ? [] : [shAt]}>
        <Arka b={s.b} karart={s.karart} bulanik={s.bulanik} />
        {s.tint && <rect x={-200} y={-200} width={1480} height={2320} fill={s.tint[0]} opacity={interpolate(t, [0, 0.8], [0, s.tint[1]], clamp)} style={{ mixBlendMode: 'screen' }} />}
        {s.panel && <Panel x={110} y={560} w={860} h={900} />}
        {s.cz && <Cizgi {...(s.cz as CizgiProps)} />}
        {s.X && <s.X t={t} />}
        {s.zerre && <Zerre n={14} color={s.zerre} o={0.4} r={5} />}
        {s.XD && (
          <Duz>
            <s.XD t={t} />
          </Duz>
        )}
        {s.ustu && (
          <Ustu t={t} at={uAt} y={s.ustu.y ?? 660} w={s.ustu.w} size={110}>
            {s.ustu.t}
          </Ustu>
        )}
        {s.carpi !== undefined && (
          <Duz>
            <g transform={`translate(540 980) scale(${pop(t, cAt) * 0.8})`}>
              <Carpi x={0} y={0} />
            </g>
          </Duz>
        )}
        {s.p && (
          <Patla t={t} at={pAt} y={s.p.y ?? 650} size={s.p.size ?? 120} renk={s.p.renk}>
            {s.p.t}
          </Patla>
        )}
        {s.e && (
          <g opacity={ap(t, eAt)}>
            <Duz>
              <Etiket x={540} y={s.e.y ?? 800} size={s.e.size ?? 90} renk={s.e.renk}>
                {s.e.t}
              </Etiket>
            </Duz>
          </g>
        )}
      </Sahne>
    );
  };
  return C;
};

/** Yanıp sönen, sallanan küçük yardımcılar. */
export const useSall = (hz = 5, a = 1) => Math.sin(useCurrentFrame() / hz) * a;

/** Kalın yuvarlak köşeli kart (ekran koordinatı). */
export const Kart: React.FC<{ x: number; y: number; w: number; h: number; s?: number; fill?: string; children?: React.ReactNode }> = ({ x, y, w, h, s = 1, fill = '#FFF4DC', children }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={28} fill={fill} stroke={INK} strokeWidth={12} />
    {children}
  </g>
);

export const Yazi: React.FC<{ x?: number; y: number; size?: number; renk?: string; children: React.ReactNode; anchor?: 'middle' | 'start' | 'end' }> = ({ x = 0, y, size = 60, renk = INK, children, anchor = 'middle' }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily="Manrope Duz" fontWeight={800} fontSize={size} fill={renk}>
    {children}
  </text>
);
