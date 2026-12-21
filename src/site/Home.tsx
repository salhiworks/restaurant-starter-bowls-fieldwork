// The home page is the order page: a bowl from above with its plan drawn around it, then the
// menu (the build-your-own bowl as a plan, the field bowls, the rest), then the line and the
// room. Every name, price, size, section, rule, allergen and "sold out" comes from the engine.
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { Menu as MenuData, MenuCategory, MenuItem } from '@profitstudio/restaurant-engine';
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { site } from '../content/site';
import { useContent } from '../lib/content';
import { phone, price } from '../lib/format';
import { itemImage, picture } from '../lib/images';
import { Link } from '../lib/router';
import { menu } from '../lib/store';
import { CartPanel } from './Cart';
import { ItemSheet } from './ItemSheet';
import { WithNumerals } from './Num';
import { isBuilt, Plan, planItem, planSections, RING, sectionAngles, sectionColor, sectionInk } from './Plan';
import { StatusLine } from './StatusLine';
import { goTo, MenuLink, useUi } from './ui';

/** How wide the hero bowl is drawn; index.html's preload repeats it. */
export const HERO_SIZES = '(min-width: 560px) 460px, 80vw';
const isCards = (c: MenuCategory) => (site.cardCategories as readonly string[]).includes(c.name);

/** True from 1200 px: the order sits beside the menu instead of in a drawer. */
const WIDE = '(min-width: 1200px)';
const subscribeWide = (on: () => void) => { const q = matchMedia(WIDE); q.addEventListener('change', on); return () => q.removeEventListener('change', on); };
export const useWide = () => useSyncExternalStore(subscribeWide, () => matchMedia(WIDE).matches, () => false);

type Open = { item: MenuItem; built: boolean };

export function Home() {
  const { menu: m, ordering, status, error } = useReadable(menu);
  const c = useContent();
  const ui = useUi();
  const wide = useWide();
  const [open, setOpen] = useState<Open | null>(null);
  const ready = !!(m && ordering);
  const builder = useMemo(() => (m ? planItem(m.categories) : null), [m]);

  // Arriving from another page's "Menu" link (/#menu): scroll once the menu is there.
  // From a "Build your bowl" link (/#build): open the builder, once, at the top of the page.
  useEffect(() => {
    if (ready && location.hash === '#menu') requestAnimationFrame(() => goTo('menu', 'menu-h'));
    if (ready && location.hash === '#build') {
      history.replaceState(null, '', '/');
      window.scrollTo({ top: 0 });
      if (builder?.available) setOpen({ item: builder, built: true });
    }
  }, [ready, builder]);

  return (
    <>
      <Hero builder={builder} onBuild={() => builder && setOpen({ item: builder, built: true })} />

      {c.on('notice.show') && c.text('notice.text') && (
        <aside className="notice" aria-label={c.text('notice.label') || 'News'}>
          <div className="wrap notice-row">
            {c.text('notice.label') && <span className="notice-tag">{c.text('notice.label')}</span>}
            <p><WithNumerals text={c.text('notice.text')} /></p>
          </div>
        </aside>
      )}

      <section id="menu" className="menu" aria-labelledby="menu-h">
        <div className="wrap menu-top">
          <h2 id="menu-h" className="h2" tabIndex={-1}>The menu</h2>
          <p className="menu-hint">Build a bowl section by section, or start from one of ours and change what you like.</p>
        </div>
        {status === 'loading' && !m && <p role="status" className="wrap menu-state">Loading the menu…</p>}
        {!ready && status !== 'loading' && (
          <div role="alert" className="wrap menu-state">
            <p className="problem">The menu could not be loaded{error ? ` (${error.code})` : ''}.</p>
            <button type="button" className="btn" onClick={() => void menu.load()}>Try again</button>
          </div>
        )}
        {m && ordering && (
          <>
            <Tabs categories={m.categories} />
            <div className={`wrap menu-layout${wide ? ' has-col' : ''}`}>
              <div className="menu-main">
                {m.categories.map((cat) => <Category key={cat.id} cat={cat} menu={m} onChoose={(item, built) => setOpen({ item, built })} />)}
              </div>
              {wide && (
                <aside className="order-col" aria-labelledby="col-title">
                  <CartPanel variant="column" />
                </aside>
              )}
            </div>
          </>
        )}
      </section>

      <LineBand />
      <VisitStrip />
      {open && m && <ItemSheet item={open.item} built={open.built} menu={m} onClose={(name) => { setOpen(null); if (name) ui.notifyAdded(name); }} />}
    </>
  );
}

/**
 * Where each section's name sits around the ring: beside its dot, outside the picture.
 * Positions in % of the square that holds the picture and the ring.
 */
function labelPlace(i: number, n: number) {
  const { mid } = sectionAngles(i, n);
  const cos = Math.cos((mid * Math.PI) / 180);
  const sin = Math.sin((mid * Math.PI) / 180);
  const side = cos > 0.3 ? 'right' : cos < -0.3 ? 'left' : sin > 0 ? 'below' : 'above';
  const r = (RING / 2) + 5; // just outside the ring and its dots, in % of the square
  return { x: 50 + cos * r, y: 50 + sin * r, side };
}

function Hero({ builder, onBuild }: { builder: MenuItem | null; onBuild(): void }) {
  const c = useContent();
  const { ordering } = useReadable(menu);
  const bowl = c.image('top.bowl');
  const pic = picture(bowl);
  const sections = builder && c.on('top.plan') ? planSections(builder) : [];
  return (
    <section className={`hero${sections.length ? ' has-plan' : ''}`} aria-labelledby="hero-h">
      <div className="hero-copy">
        {ordering && <StatusLine status={ordering} />}
        <h1 id="hero-h" className="display"><WithNumerals text={c.text('top.headline')} /></h1>
        {c.text('top.intro') && <p className="hero-intro">{c.text('top.intro')}</p>}
        <div className="hero-actions">
          {builder && builder.available
            ? <button type="button" className="btn btn-primary btn-lg" onClick={onBuild} aria-haspopup="dialog">Build your bowl</button>
            : <MenuLink className="btn btn-primary btn-lg">See the menu</MenuLink>}
          {builder && builder.available ? <MenuLink className="text-link">See the menu</MenuLink> : <Link to="/the-line" className="text-link">How the line works</Link>}
        </div>
      </div>
      <div className="hero-field">
        <div className="hero-plan">
          {bowl && pic && (
            <figure className="hero-bowl">
              <picture>
                {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes={HERO_SIZES} />}
                <img src={pic.src} srcSet={pic.srcSet} sizes={HERO_SIZES} alt={bowl.alt} width={bowl.w} height={bowl.h} fetchPriority="high" />
              </picture>
            </figure>
          )}
          {sections.length > 0 && <Plan variant="ring" className="hero-ring" sections={sections.map((s) => ({ label: s.label, picks: [] }))} />}
          {sections.length > 0 && (
            // The sections of the build-your-own bowl, in the order the line builds it, with the
            // engine's rule for each. A real list; on a wide screen each name sits by its arc.
            <ol className="plan-labels" aria-label={`${builder!.name}: the sections, in order`}>
              {sections.map((s, i) => {
                const p = labelPlace(i, sections.length);
                return (
                  <li key={i} className={`plan-label is-${p.side}`} style={{ ['--x' as string]: `${p.x}%`, ['--y' as string]: `${p.y}%`, ['--c' as string]: sectionColor(i), ['--ci' as string]: sectionInk(i) }}>
                    <span className="plan-label-n" aria-hidden="true">{i + 1}</span>
                    <span className="plan-label-text"><span className="plan-label-name">{s.label}</span> <span className="plan-label-rule"><WithNumerals text={s.rule} /></span></span>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}

/** The sticky row of menu sections. It follows the reader down the page. */
function Tabs({ categories }: { categories: MenuCategory[] }) {
  const [active, setActive] = useState(categories[0]?.id ?? '');
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = (document.querySelector('.tabs')?.getBoundingClientRect().bottom ?? 0) + 48;
      let current = categories[0]?.id ?? '';
      for (const cat of categories) {
        const el = document.getElementById(`cat-${cat.id}`);
        if (el && el.getBoundingClientRect().top <= line) current = cat.id;
      }
      setActive(current);
    };
    const on = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(frame); };
  }, [categories]);
  // Keep the current section's name in view on a phone, where the row scrolls sideways.
  useEffect(() => {
    const r = row.current;
    const link = r?.querySelector<HTMLElement>(`[data-cat="${active}"]`);
    if (!r || !link) return;
    const left = link.offsetLeft - r.offsetLeft;
    if (left < r.scrollLeft || left + link.offsetWidth > r.scrollLeft + r.clientWidth) r.scrollTo({ left: Math.max(0, left - 24), behavior: 'smooth' });
  }, [active]);
  return (
    <nav className="tabs" aria-label="Menu sections">
      <div className="wrap tabs-row" ref={row}>
        {categories.map((cat) => (
          <a key={cat.id} href={`#cat-${cat.id}`} data-cat={cat.id} aria-current={active === cat.id ? 'true' : undefined}
            onClick={(e) => { e.preventDefault(); goTo(`cat-${cat.id}`, `h-${cat.id}`); }}>
            {cat.name}
          </a>
        ))}
      </div>
    </nav>
  );
}

const DAYS = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
function servedWhen(c: MenuCategory): string | null {
  if (!c.windows.length) return null;
  const days = [...new Set(c.windows.map((w) => w.weekday))];
  return `Served ${days.length === 7 ? 'daily' : days.map((d) => DAYS[d]).join(', ')}`;
}

function Category({ cat, menu: m, onChoose }: { cat: MenuCategory; menu: MenuData; onChoose(i: MenuItem, built: boolean): void }) {
  const built = isBuilt(cat.name);
  const plans = built ? cat.items.filter((i) => i.modifierGroups.length > 0) : [];
  const rest = cat.items.filter((i) => !plans.includes(i));
  const cards = isCards(cat) ? rest : [];
  const rows = rest.filter((i) => !cards.includes(i));
  return (
    <section id={`cat-${cat.id}`} className={`cat${built ? ' cat--built' : ''}`} aria-labelledby={`h-${cat.id}`}>
      <header className="cat-head">
        <h3 id={`h-${cat.id}`} className="cat-name" tabIndex={-1}>{cat.name}</h3>
        {cat.description && <p className="cat-desc"><WithNumerals text={cat.description} /></p>}
        {servedWhen(cat) && <p className="cat-when">{servedWhen(cat)}</p>}
      </header>
      {plans.length > 0 && (
        <ul className="plans">
          {plans.map((i, n) => (n === 0
            ? <PlanCard key={i.id} item={i} menu={m} onChoose={() => onChoose(i, true)} />
            : <PlanRow key={i.id} item={i} menu={m} onChoose={() => onChoose(i, true)} />))}
        </ul>
      )}
      {cards.length > 0 && <ul className="cards">{cards.map((i) => <Card key={i.id} item={i} menu={m} onChoose={() => onChoose(i, built)} />)}</ul>}
      {rows.length > 0 && <ul className="item-rows">{rows.map((i) => <Row key={i.id} item={i} menu={m} onChoose={() => onChoose(i, built)} />)}</ul>}
    </section>
  );
}

function Prices({ item, menu: m }: { item: MenuItem; menu: MenuData }) {
  if (item.price !== null) return <p className="prices"><span className="pr"><span className="pr-price">{price(item.price, m.currency)}</span></span></p>;
  return (
    <p className="prices">
      {item.variants.map((v) => (
        <span key={v.id} className={v.available ? 'pr' : 'pr is-gone'}>
          <span className="pr-size">{v.name}</span>
          <span className="pr-price">{price(v.price, m.currency)}</span>
          {!v.available && <span className="pr-note">sold out</span>}
        </span>
      ))}
    </p>
  );
}

function Marks({ item }: { item: MenuItem }) {
  const tags = item.dietaryTags.slice(0, 3);
  if (!tags.length) return null;
  return <p className="marks">{tags.map((t) => <span key={t.code} className={`mark mark--${t.code}`}>{t.label}</span>)}</p>;
}

function Pick({ item, onChoose, hint }: { item: MenuItem; onChoose(): void; hint: string }) {
  return (
    <button type="button" className="pick" disabled={!item.available} onClick={onChoose} aria-haspopup="dialog">
      {item.name}<span className="sr-only">{item.available ? `, ${hint}` : ', sold out'}</span>
    </button>
  );
}

/** A dish's picture, cut to a circle: the bowl in its disc of green. */
function Round({ item, sizes, className }: { item: MenuItem; sizes: string; className: string }) {
  const path = itemImage(item);
  const pic = path ? picture({ path }) : null;
  return (
    <div className={className}>
      {pic && (
        <picture>
          {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes={sizes} />}
          <img src={pic.src} srcSet={pic.srcSet} sizes={sizes} alt="" loading="lazy" decoding="async" width={960} height={960} />
        </picture>
      )}
    </div>
  );
}

function Add({ item, label = 'Add' }: { item: MenuItem; label?: string }) {
  return item.available ? <span className="add" aria-hidden="true"><span className="add-plus" />{label}</span> : <span className="sold">Sold out</span>;
}

/** The build-your-own bowl: its empty plan, then every section with its choices, as the line lays them out. */
function PlanCard({ item, menu: m, onChoose }: { item: MenuItem; menu: MenuData; onChoose(): void }) {
  const sections = planSections(item);
  return (
    <li className={item.available ? 'plan-card' : 'plan-card is-out'}>
      <div className="plan-card-art">
        <Plan sections={sections.map((s) => ({ label: s.label, picks: [] }))} />
      </div>
      <div className="plan-card-body">
        <div className="plan-card-top">
          <h4 className="plan-card-name"><Pick item={item} onChoose={onChoose} hint="build it section by section" /></h4>
          <Marks item={item} />
          {item.description && <p className="plan-card-desc">{item.description}</p>}
          <Prices item={item} menu={m} />
        </div>
        <ol className="plan-cols" aria-label="The sections and what goes in them">
          {item.modifierGroups.map((g, i) => (
            <li key={g.id} className="plan-col" style={{ ['--c' as string]: sectionColor(i), ['--ci' as string]: sectionInk(i) }}>
              <p className="plan-col-head"><span className="plan-col-n" aria-hidden="true">{i + 1}</span>{g.name} <span className="plan-col-rule">{sections[i]?.rule}</span></p>
              <p className="plan-col-opts">{g.options.filter((o) => o.available).map((o) => o.name).join(' · ')}</p>
            </li>
          ))}
        </ol>
        <Add item={item} label="Build your bowl" />
      </div>
    </li>
  );
}

/** A smaller built dish (the little bowl): a small plan beside its name. */
function PlanRow({ item, menu: m, onChoose }: { item: MenuItem; menu: MenuData; onChoose(): void }) {
  const sections = planSections(item);
  return (
    <li className={item.available ? 'plan-row' : 'plan-row is-out'}>
      <div className="plan-row-art"><Plan sections={sections.map((s) => ({ label: s.label, picks: [] }))} /></div>
      <div className="plan-row-body">
        <h4 className="plan-row-name"><Pick item={item} onChoose={onChoose} hint="build it section by section" /></h4>
        <Marks item={item} />
        {item.description && <p className="plan-row-desc">{item.description}</p>}
        <p className="plan-row-secs">{sections.map((s) => s.label).join(' · ')}</p>
      </div>
      <div className="plan-row-side">
        <Prices item={item} menu={m} />
        <Add item={item} />
      </div>
    </li>
  );
}

function Card({ item, menu: m, onChoose }: { item: MenuItem; menu: MenuData; onChoose(): void }) {
  return (
    <li className={`card${itemImage(item) ? '' : ' no-photo'}${item.available ? '' : ' is-out'}`}>
      {itemImage(item) && <Round item={item} className="card-photo" sizes="(min-width: 1200px) 220px, (min-width: 560px) 34vw, 112px" />}
      <div className="card-body">
        <h4 className="card-name"><Pick item={item} onChoose={onChoose} hint="choose a size and add to your order" /></h4>
        <Marks item={item} />
        {item.description && <p className="card-desc">{item.description}</p>}
      </div>
      <div className="card-foot">
        <Prices item={item} menu={m} />
        <Add item={item} />
      </div>
    </li>
  );
}

function Row({ item, menu: m, onChoose }: { item: MenuItem; menu: MenuData; onChoose(): void }) {
  const photo = !!itemImage(item);
  return (
    <li className={`item-row${photo ? ' has-photo' : ''}${item.available ? '' : ' is-out'}`}>
      {photo && <Round item={item} className="row-photo" sizes="80px" />}
      <div className="item-row-main">
        <h4 className="item-row-name"><Pick item={item} onChoose={onChoose} hint="add to your order" /></h4>
        <Marks item={item} />
        {item.description && <p className="item-row-desc">{item.description}</p>}
      </div>
      <div className="item-row-side">
        <Prices item={item} menu={m} />
        <Add item={item} />
      </div>
    </li>
  );
}

function LineBand() {
  const c = useContent();
  const pans = c.image('line.pans');
  const pic = picture(pans);
  const steps = c.list('line.steps').map((s) => String(s.title ?? '')).filter(Boolean);
  return (
    <section className="band" aria-labelledby="band-h">
      {pans && pic && (
        <figure className="band-photo">
          <picture>
            {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes="(min-width: 900px) 58vw, 100vw" />}
            <img src={pic.src} srcSet={pic.srcSet} sizes="(min-width: 900px) 58vw, 100vw" alt={pans.alt} width={pans.w} height={pans.h} loading="lazy" decoding="async" />
          </picture>
        </figure>
      )}
      <div className="band-text">
        <p className="eyebrow">The line</p>
        <h2 id="band-h" className="h2"><WithNumerals text={c.text('line.title')} /></h2>
        {steps.length > 0 && (
          <ol className="band-steps">
            {steps.map((t, i) => <li key={i} style={{ ['--c' as string]: sectionColor(i), ['--ci' as string]: sectionInk(i) }}><span className="band-n" aria-hidden="true">{i + 1}</span>{t}</li>)}
          </ol>
        )}
        <Link to="/the-line" className="text-link">How the line builds a bowl</Link>
      </div>
    </section>
  );
}

function VisitStrip() {
  const c = useContent();
  const { ordering: s } = useReadable(menu);
  const room = c.image('visit.image');
  const pic = picture(room);
  const a = s?.business.address;
  return (
    <section className="wrap visit-strip" aria-labelledby="vs-h">
      <div className="visit-strip-grid">
        <div className="vs-text">
          <p className="eyebrow">Visit</p>
          <h2 id="vs-h" className="h2">{c.text('visit.title')}</h2>
          {a && <address className="big-address"><WithNumerals text={a.line1 ?? ''} />{a.line2 ? <>, {a.line2}</> : null}<br />{[a.locality, a.region].filter(Boolean).join(', ')} <span className="num">{a.postcode}</span></address>}
          {s?.business.phone && <a className="num big-phone" href={`tel:${s.business.phone}`}>{phone(s.business.phone)}</a>}
          <Link to="/visit" className="text-link">Hours, pickup and delivery areas</Link>
        </div>
        {room && pic && (
          <figure className="vs-photo">
            <picture>
              {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes="(min-width: 900px) 56vw, 100vw" />}
              <img src={pic.src} srcSet={pic.srcSet} sizes="(min-width: 900px) 56vw, 100vw" alt={room.alt} width={room.w} height={room.h} loading="lazy" decoding="async" />
            </picture>
          </figure>
        )}
      </div>
    </section>
  );
}
