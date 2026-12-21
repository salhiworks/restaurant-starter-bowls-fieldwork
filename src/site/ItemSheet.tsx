// Choosing a dish. A built bowl opens beside its plan: each section fills as its choices are
// made, named in a legend (on a phone the plan stays small at the top of the sheet). Other
// dishes open on their photograph. A window on larger screens, a sheet from the bottom on
// phones (one <dialog>, styled by CSS). The engine's selection controller checks every rule
// and prices every choice; this only shows them.
import { useEffect, useRef, useState } from 'react';
import type { Menu as MenuData, MenuItem } from '@profitstudio/restaurant-engine';
import { useItemSelection } from '@profitstudio/restaurant-engine/react';
import { money, price } from '../lib/format';
import { itemImage, picture } from '../lib/images';
import { cart } from '../lib/store';
import { CloseButton } from './Cart';
import { WithNumerals } from './Num';
import { Plan, sectionColor, sectionInk } from './Plan';

export function ItemSheet({ item, built, menu: m, onClose }: { item: MenuItem; built: boolean; menu: MenuData; onClose(added: string | null): void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const sel = useItemSelection(item);
  const [attempt, setAttempt] = useState(0);
  // Once the choices scroll, a quiet band holds the close button so it never sits on an option.
  const [scrolled, setScrolled] = useState(false);
  const added = useRef(false);
  useEffect(() => { ref.current?.showModal(); }, []);
  // After a refused "Add", bring the first problem into view and give it focus.
  useEffect(() => {
    if (!attempt) return;
    const el = ref.current?.querySelector<HTMLElement>('.problem');
    el?.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    el?.focus({ preventScroll: true });
  }, [attempt]);
  const add = () => {
    const line = sel.selection.confirm();
    if (!line) { setAttempt((n) => n + 1); return; }
    cart.add(line);
    added.current = true;
    ref.current?.close();
  };
  const tried = attempt > 0;
  // The engine refuses a sized item without a size; say so beside the sizes.
  const sizeMissing = tried && item.variants.length > 0 && !sel.variantId && !!sel.problem;
  const planned = built && sel.groups.length > 0;
  const path = planned ? null : itemImage(item);
  const pic = path ? picture({ path }) : null;
  const total = sel.unitEstimate !== null ? sel.unitEstimate * sel.quantity : null;
  // The plan: one section per group, filled with the names of what is chosen in it.
  const sections = sel.groups.map((g) => ({
    label: g.group.name,
    picks: g.selected.map((id) => g.group.options.find((o) => o.id === id)?.name ?? '').filter(Boolean),
    rule: g.rule,
  }));
  const chosen = sections.flatMap((s) => s.picks);
  const kind = planned ? 'is-built' : pic ? 'has-photo' : 'no-photo';
  return (
    <dialog ref={ref} className={`drawer sheet ${kind}${scrolled ? ' is-scrolled' : ''}`} aria-labelledby="sheet-title"
      onClose={() => onClose(added.current ? item.name : null)}
      onClick={(e) => { if (e.target === e.currentTarget) ref.current?.close(); }}>
      <form className="panel" method="dialog" onSubmit={(e) => { e.preventDefault(); add(); }} noValidate>
        <span className="sheet-band" aria-hidden="true" />
        <CloseButton className="sheet-close" onClick={() => ref.current?.close()} />
        <div className="panel-scroll" onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 8)}>
          {planned && (
            <div className="sheet-plan">
              <Plan sections={sections} />
              {/* Wide: every section and what is in it. Narrow: one line under the small plan. */}
              <ol className="plan-legend" aria-label="Your bowl so far">
                {sections.map((s, i) => (
                  <li key={i} className={s.picks.length ? 'is-filled' : undefined} style={{ ['--c' as string]: sectionColor(i), ['--ci' as string]: sectionInk(i) }}>
                    <span className="legend-n" aria-hidden="true">{i + 1}</span>
                    <span className="legend-name">{s.label}</span>
                    <span className="legend-picks">{s.picks.length ? s.picks.join(', ') : <WithNumerals text={s.rule} />}</span>
                  </li>
                ))}
              </ol>
              <p className="plan-sum">{chosen.length ? chosen.join(' · ') : 'Your bowl fills in as you choose.'}</p>
            </div>
          )}
          {!planned && (
            <div className={pic ? 'sheet-photo' : 'sheet-photo sheet-photo--none'}>
              {pic && <img src={pic.src} srcSet={pic.srcSet} sizes="(min-width: 1100px) 560px, (min-width: 720px) 400px, 80vw" alt="" width={960} height={960} />}
            </div>
          )}
          <div className="sheet-body">
            <div>
              <h2 id="sheet-title" className="sheet-title">{item.name}</h2>
              {item.dietaryTags.length > 0 && <p className="marks">{item.dietaryTags.map((t) => <span key={t.code} className={`mark mark--${t.code}`}>{t.label}</span>)}</p>}
              {item.description && <p className="sheet-desc">{item.description}</p>}
              {item.allergenInfo === 'provided'
                ? (item.allergens.length > 0
                  ? <p className="sheet-allergens"><strong>Allergens:</strong> {item.allergens.map((a) => `${a.label}${a.level === 'may_contain' ? ' (may contain)' : ''}`).join(', ')}</p>
                  : <p className="sheet-allergens">No listed allergens.</p>)
                : <p className="sheet-allergens">Allergen information not provided — ask us before you order.</p>}
            </div>

            {item.variants.length > 0 && (
              <fieldset aria-invalid={sizeMissing ? true : undefined} aria-describedby={sizeMissing ? 'size-problem' : undefined}>
                <legend className="opt-head"><span className="opt-name">Size</span><span className="opt-rule">Choose one</span></legend>
                <div className="seg">
                  {item.variants.map((v) => (
                    <label key={v.id} className="seg-opt">
                      <input type="radio" name="variant" checked={sel.variantId === v.id} disabled={!v.available} onChange={() => sel.selection.chooseVariant(v.id)} />
                      <span className="seg-name"><WithNumerals text={v.name} /></span>
                      <span className={v.available ? 'seg-sub num' : 'seg-sub'}>{v.available ? price(v.price, m.currency) : 'Sold out'}</span>
                    </label>
                  ))}
                </div>
                {sizeMissing && <p id="size-problem" className="problem opt-problem" role="alert" tabIndex={-1}>{sel.problem}</p>}
              </fieldset>
            )}

            {sel.groups.map((g, i) => (
              <fieldset key={g.group.id} aria-describedby={g.problem ? g.ids.problem : undefined} aria-invalid={g.problem ? true : undefined}
                style={planned ? { ['--c' as string]: sectionColor(i), ['--ci' as string]: sectionInk(i) } : undefined} className={planned ? 'opt-sec' : undefined}>
                <legend id={g.ids.legend} className="opt-head">
                  {planned && <span className="opt-n" aria-hidden="true">{i + 1}</span>}
                  <span className="opt-name">{g.group.name}</span><span id={g.ids.rule} className="opt-rule">{g.rule}</span>
                </legend>
                {g.group.description && <p className="opt-desc">{g.group.description}</p>}
                <div className="chips">
                  {g.group.options.map((o) => (
                    <label key={o.id} className="chip">
                      <input type={g.control} name={`g-${g.group.id}`} checked={g.selected.includes(o.id)} disabled={!o.available} onChange={() => sel.selection.toggleOption(g.group.id, o.id)} />
                      <svg className="chip-tick" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      <span>{o.name}</span>
                      {!o.available ? <span className="chip-price">sold out</span> : o.priceDelta ? <span className="chip-price"><span className="sign">+</span>{price(o.priceDelta, m.currency)}</span> : null}
                    </label>
                  ))}
                </div>
                {g.problem && <p id={g.ids.problem} className="problem opt-problem" tabIndex={-1}>{g.problem}</p>}
              </fieldset>
            ))}

            {item.allowInstructions && (
              <div className="field">
                <label htmlFor="sheet-note">Note for the line <span className="field-opt">(optional)</span></label>
                <textarea id="sheet-note" maxLength={200} rows={2} value={sel.instructions} onChange={(e) => sel.selection.setInstructions(e.target.value)} placeholder="Sauce on the side, light on the rice…" />
              </div>
            )}
          </div>
        </div>
        {tried && sel.problem && !sizeMissing && !sel.groups.some((g) => g.problem) && <p className="problem sheet-problem" role="alert" tabIndex={-1}>{sel.problem}</p>}
        <div className="panel-foot">
          <div className="qty" role="group" aria-label="Quantity">
            <button type="button" className="icon-btn" aria-label="One fewer" disabled={sel.quantity <= 1} onClick={() => sel.selection.setQuantity(sel.quantity - 1)}>−</button>
            <output aria-live="polite">{sel.quantity}</output>
            <button type="button" className="icon-btn" aria-label="One more" disabled={sel.quantity >= item.maxQuantity} onClick={() => sel.selection.setQuantity(sel.quantity + 1)}>+</button>
          </div>
          <button type="submit" className="btn btn-primary sheet-add">
            <span>Add to order</span>
            {total !== null && <span className="num">{money(total, m.currency)}</span>}
          </button>
        </div>
      </form>
    </dialog>
  );
}
