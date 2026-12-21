// "The line": how a bowl goes down the counter, in the order it happens.
import { useReadable } from '@profitstudio/restaurant-engine/react';
import type { ImageValue } from '@profitstudio/restaurant-engine';
import { useContent } from '../lib/content';
import { picture } from '../lib/images';
import { menu } from '../lib/store';
import { WithNumerals } from './Num';
import { sectionColor, sectionInk } from './Plan';
import { BuildLink } from './ui';

function Photo({ img, sizes, className, eager = false }: { img: ImageValue | null; sizes: string; className: string; eager?: boolean }) {
  const pic = picture(img);
  if (!img || !pic) return null;
  return (
    <figure className={className}>
      <picture>
        {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes={sizes} />}
        <img src={pic.src} srcSet={pic.srcSet} sizes={sizes} alt={img.alt} width={img.w} height={img.h} loading={eager ? undefined : 'lazy'} decoding="async" />
      </picture>
    </figure>
  );
}

export function Story() {
  const c = useContent();
  const { ordering } = useReadable(menu);
  const steps = c.list('line.steps');
  const prep = ordering?.methods.pickup.enabled ? ordering.methods.pickup.prepMinutes : null;
  return (
    <div className="story">
      <section className="story-head" aria-labelledby="story-h">
        <div className="wrap">
          <p className="eyebrow">The line</p>
          <h1 id="story-h" className="display"><WithNumerals text={c.text('line.title')} /></h1>
          {c.text('line.intro') && <p className="lede"><WithNumerals text={c.text('line.intro')} /></p>}
        </div>
      </section>

      <Photo img={c.image('line.pans')} sizes="100vw" className="story-pans" eager />

      <section className="wrap" aria-label="How a bowl is built">
        <ol className="story-steps">
          {steps.map((s, i) => (
            <li key={i} className="story-step" style={{ ['--c' as string]: sectionColor(i), ['--ci' as string]: sectionInk(i) }}>
              <h2><span className="story-n num" aria-hidden="true">{i + 1}</span>{String(s.title ?? '')}</h2>
              {s.text ? <p><WithNumerals text={String(s.text)} /></p> : null}
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap story-close" aria-labelledby="close-h">
        <Photo img={c.image('line.close')} sizes="(min-width: 900px) 40vw, 100vw" className="story-close-photo" />
        <div className="story-close-text">
          <h2 id="close-h" className="h2">Your turn at the counter.</h2>
          {prep !== null && <p className="lede"><WithNumerals text={`Order now and it is on the pickup shelf in about ${prep} minutes.`} /></p>}
          <BuildLink className="btn btn-primary btn-lg">Build your bowl</BuildLink>
        </div>
      </section>
    </div>
  );
}
