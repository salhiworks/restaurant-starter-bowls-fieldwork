// The plan view: a bowl seen from directly above, cut into one section per option group of
// the dish, in the order the engine lists them (the order the line builds a bowl). It draws
// only what it is given: the engine's groups and the options the customer chose. It never
// shows or computes a price, and never decides what may be chosen (the engine's selection
// controller does). Tracking uses the same drawing with one section per step of the order.
// Always decoration (aria-hidden): every caller says the same thing in words beside it.
import type { MenuItem } from '@profitstudio/restaurant-engine';
import { createItemSelection } from '@profitstudio/restaurant-engine/storefront';
import { site } from '../content/site';

export type PlanSection = {
  /** The group's (or step's) name, as the engine gives it. */
  label: string;
  /** What the customer chose in it, in the engine's words: one slice each. Empty = not chosen yet. */
  picks: string[];
  /** Tracking: the step the order is at now. */
  current?: boolean;
};

const C = 100; // the centre of the 200 × 200 drawing
/** The ring's radius around a photograph whose bowl fills about 73 % of its width (rim radius about 73). */
export const RING = 84;
const rad = (deg: number) => (deg * Math.PI) / 180;
const at = (r: number, deg: number) => [C + r * Math.cos(rad(deg)), C + r * Math.sin(rad(deg))] as const;
const pt = (r: number, deg: number) => at(r, deg).map((n) => n.toFixed(2)).join(' ');
/** A slice from the centre, clockwise from a0 to a1 (degrees; 0 = three o'clock). */
function wedge(r: number, a0: number, a1: number) {
  if (a1 - a0 >= 359.99) return `M ${pt(r, -90)} A ${r} ${r} 0 1 1 ${pt(r, 89.99)} A ${r} ${r} 0 1 1 ${pt(r, -90)} Z`;
  return `M ${C} ${C} L ${pt(r, a0)} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${pt(r, a1)} Z`;
}
/** An arc of the ring, drawn as a stroke. */
function arc(r: number, a0: number, a1: number) {
  if (a1 - a0 >= 359.99) return `M ${pt(r, -90)} A ${r} ${r} 0 1 1 ${pt(r, 89.99)} A ${r} ${r} 0 1 1 ${pt(r, -90)}`;
  return `M ${pt(r, a0)} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${pt(r, a1)}`;
}

/** Where section i of n sits: from twelve o'clock, clockwise, in equal shares. */
export function sectionAngles(i: number, n: number) {
  const span = 360 / Math.max(1, n);
  const a0 = -90 + i * span;
  return { a0, a1: a0 + span, mid: a0 + span / 2 };
}

/** A section's colour: five, in build order, then they repeat (--s0 … --s4 in styles.css). */
export const sectionColor = (i: number) => `var(--s${i % 5})`;
/** The colour of a number set on a section's colour: dark on the light three, white on pine and radish. */
export const sectionInk = (i: number) => (i % 5 === 1 || i % 5 === 4 ? '#ffffff' : 'var(--on-light)');

/**
 * - `bowl`: the whole plan, each section filled with one slice per choice (the builder, the menu).
 * - `ring`: only the ring, drawn around a photograph of a bowl (the home page).
 * - `progress`: tracking; the sections up to the current step filled, the current one in citrus.
 */
export function Plan({ sections, variant = 'bowl', className = '' }: { sections: PlanSection[]; variant?: 'bowl' | 'ring' | 'progress'; className?: string }) {
  const n = sections.length;
  const gap = n > 1 ? (variant === 'ring' ? 5 : 2.4) : 0;
  if (variant === 'ring') {
    return (
      <svg className={`plan plan--ring ${className}`.trim()} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
        {sections.map((s, i) => {
          const { a0, a1, mid } = sectionAngles(i, n);
          const [x, y] = at(RING, mid);
          return (
            <g key={`${i}-${s.label}`}>
              <path className="plan-arc" d={arc(RING, a0 + gap, a1 - gap)} style={{ stroke: sectionColor(i) }} />
              <circle className="plan-dot" cx={x} cy={y} r={8} style={{ fill: sectionColor(i) }} />
              <text className="plan-num" x={x} y={y} dy="0.35em" textAnchor="middle" style={{ fill: sectionInk(i) }}>{i + 1}</text>
            </g>
          );
        })}
      </svg>
    );
  }
  return (
    <svg className={`plan plan--${variant} ${className}`.trim()} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <circle className="plan-rim" cx={C} cy={C} r={95} />
      <circle className="plan-well" cx={C} cy={C} r={84} />
      {sections.map((s, i) => {
        const { a0, a1, mid } = sectionAngles(i, n);
        const filled = s.picks.length > 0;
        const color = variant === 'progress' ? (s.current ? 'var(--citrus)' : 'var(--pine)') : sectionColor(i);
        const k = Math.max(1, s.picks.length);
        const sub = (a1 - a0) / k;
        const [x, y] = at(56, mid);
        return (
          <g key={`${i}-${s.label}`} className={`plan-sec${filled ? ' is-filled' : ''}${s.current ? ' is-current' : ''}`}>
            {filled
              ? s.picks.map((p, j) => (
                <path key={`${j}-${p}`} className="plan-slice" d={wedge(84, a0 + j * sub, a0 + (j + 1) * sub)} style={{ fill: color, fillOpacity: j % 2 ? 0.8 : 1 }} />
              ))
              : <path className="plan-empty" d={wedge(78, a0 + gap, a1 - gap)} />}
            {variant === 'bowl' && <circle className="plan-num-bg" cx={x} cy={y} r={10} />}
            {variant === 'bowl' && <text className="plan-num" x={x} y={y} dy="0.35em" textAnchor="middle">{i + 1}</text>}
          </g>
        );
      })}
      {n > 1 && sections.map((_, i) => <path key={`cut-${i}`} className="plan-cut" d={`M ${C} ${C} L ${pt(84, sectionAngles(i, n).a0)}`} />)}
      {variant === 'bowl' && <circle className="plan-hub" cx={C} cy={C} r={3.5} />}
    </svg>
  );
}

/** The engine's menu categories whose dishes are built section by section (src/content/site.ts). */
export const isBuilt = (categoryName: string) => (site.builderCategories as readonly string[]).includes(categoryName);

/** The dish the home page's plan names and "Build your bowl" opens: the first built dish with choices. */
export function planItem(categories: { name: string; items: MenuItem[] }[]): MenuItem | null {
  for (const c of categories) {
    if (!isBuilt(c.name)) continue;
    const it = c.items.find((i) => i.modifierGroups.length > 0);
    if (it) return it;
  }
  return null;
}

/** A dish's sections with the engine's rule for each ("Choose 1", "Choose up to 4") and nothing chosen. */
export function planSections(item: MenuItem): { label: string; rule: string }[] {
  return createItemSelection(item).getSnapshot().groups.map((g) => ({ label: g.group.name, rule: g.rule }));
}
