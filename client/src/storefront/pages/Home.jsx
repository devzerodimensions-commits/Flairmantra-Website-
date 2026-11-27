import React, {useEffect, useRef, useState} from 'react';
import {ArrowRight, ChevronLeft, ChevronRight, Instagram, Play, Quote} from 'lucide-react';
import {useStore, isNew, slugify, inCollection, pid} from '../store';
import {Link, MeetFlairMantra, ProductRail, ProductCarousel, SectionHead, VideoProductRow} from '../components';
import {useSeo, useJsonLd, DEFAULT_DESCRIPTION} from '../seo';

// Poster slides carry their own artwork and text, so they are always shown whole (never cropped).
const posterSlides = [
  {id: 'poster-black-friday', poster: true, image: '/images/banners/black-friday-flyer.jpg', alt: 'FlairMantra Black Friday deal on fashion and traditional wear. Shop now.', eyebrow: 'Black Friday weekend', title: 'The Black Friday deal is on', copy: 'New 3-piece suits, festive wear and more for every celebration.', link: '/category/3-piece-suits', button: 'Shop 3-piece suits'},
  {id: 'poster-founders', poster: true, image: '/images/flairmantra-brand.jpg', alt: 'FlairMantra founders. Elevate your essence: wear your confidence, celebrate your style.', eyebrow: 'Meet FlairMantra', title: 'Wear your confidence, celebrate your style', copy: 'Indian occasion wear with expressive colour, timeless silhouettes and thoughtful craftsmanship.', link: '/about', button: 'Our story'}
];

const bannerDefaults = [
  {id: 'hero-wedding', eyebrow: 'The Wedding Edit 2026', title: 'Tradition, reimagined.', copy: 'Heirloom-worthy lehengas, sarees and sherwanis for every celebration.', image: '/images/wedding-bridal.png', link: '/category/festive-edit', button: 'Shop the edit'},
  {id: 'banner-women', eyebrow: 'The Women’s Edit', title: 'Drape yourself in confidence.', copy: 'Sarees, kurtas and festive silhouettes designed for modern celebrations.', image: '/images/women-blue-banarasi-saree.png', link: '/category/women', button: 'Shop women'},
  {id: 'banner-men', eyebrow: 'The Men’s Edit', title: 'Tradition, sharply tailored.', copy: 'Refined kurtas and statement sherwanis for every important moment.', image: '/images/men-emerald-sherwani.png', link: '/category/men', button: 'Shop men'},
  {id: 'banner-festive', eyebrow: 'Celebration Mode', title: 'Made to move. Made to shine.', copy: 'Joyful colour, mirror work and occasion-ready craft from the Festive Edit.', image: '/images/navratri-chaniya-choli.png', link: '/category/festive-edit', button: 'Explore festive'}
];

const sectionDefaults = {
  navratri: {eyebrow: 'Festive Edit · Navratri', title: 'Garba-ready chaniya cholis', productIds: ['fm-wl-01', 'fm-wl-02', 'fm-wl-03', 'fm-wl-04'], link: '/category/navratri', active: true},
  men: {eyebrow: 'The men’s edit', title: 'Tradition, tailored for him', productIds: ['fm-mk-01', 'fm-mk-02', 'fm-ms-01', 'fm-mj-01'], link: '/category/men', active: true},
  jewelry: {eyebrow: 'The finishing touch', title: 'Jewelry & accessories', productIds: ['fm-aj-01', 'fm-aj-02', 'fm-ab-01', 'fm-ab-02'], link: '/category/accessories', active: true},
  testimonials: {eyebrow: 'Real people. Real flair.', title: 'Loved by our clients', active: true, items: [
    {id: 'review-1', name: 'Pratixa P.', location: 'Ajax, Canada', quote: 'The fit, colour and detailing were beautiful. I felt confident throughout the celebration.', poster: '/social/flairmantra-tradition-orange.jpeg'},
    {id: 'review-2', name: 'FlairMantra Client', location: 'Toronto, Canada', quote: 'Thoughtful service and a festive outfit that looked even better in person.', poster: '/social/flairmantra-white-navratri.jpeg'}
  ]}
};

const socialDefaults = [
  {id: 's1', url: '/social/flairmantra-tradition-orange.jpeg', caption: 'Step into tradition. Shine with confidence.'},
  {id: 's2', url: '/social/flairmantra-white-navratri.jpeg', caption: 'Tradition. Elegance. You.'},
  {id: 's3', url: '/social/flairmantra-fashion-reel.webp', caption: 'The FlairMantra festive story.', type: 'animation'},
  {id: 's4', url: '/social/flairmantra-orange-full.jpeg', caption: 'Crafted with love and care.'},
  {id: 's5', url: '/social/flairmantra-grey-navratri.jpeg', caption: 'Festive ready, made for every you.'}
];

const navratriVideos = [
  {src: '/videos/navratri-collection-1', title: 'Navratri collection'},
  {src: '/videos/navratri-collection-2', title: 'Chaniya choli colours'}
];
const jewelryVideos = [{src: '/videos/jewelry-necklace', title: 'Statement necklace'}];

const buttonLabel = b => (b.button || 'Shop now').toLowerCase().replace(/^\w/, c => c.toUpperCase());

function HeroSlide({b, active, eager}) {
  const tab = active ? 0 : -1;
  const loading = eager ? 'eager' : 'lazy';
  const copy = <div className="sf-hs-copy">
    {b.eyebrow && <p className="sf-eyebrow">{b.eyebrow}</p>}
    <h2>{b.title}</h2>
    {b.copy && <p>{b.copy}</p>}
    <Link to={b.link || '/shop'} className="sf-btn sf-btn-gold" tabIndex={tab}>{buttonLabel(b)} <ArrowRight/></Link>
  </div>;
  return <div className={`sf-hs-slide ${b.poster ? 'poster' : 'photo'}`} role="group" aria-roledescription="slide" aria-hidden={!active}>
    {b.poster ? <>
      <img className="sf-hs-blur" src={b.image} alt="" loading={loading}/>
      <div className="sf-wrap sf-hs-poster">
        <Link to={b.link} className="sf-hs-poster-img" tabIndex={tab}><img src={b.image} alt={b.alt || b.title} loading={loading}/></Link>
        {copy}
      </div>
    </> : <>
      <img className="sf-hs-photo" src={b.image} alt="" loading={loading}/>
      <div className="sf-wrap sf-hs-inner">{copy}</div>
    </>}
  </div>;
}

// Slides move sideways like a poster carousel. A copy of the first slide sits at the end so the
// last-to-first step keeps moving forward; once it lands, the track jumps back without animating.
function Hero() {
  const saved = useStore().content.banners;
  const slides = [...posterSlides, bannerDefaults[0], ...(saved || bannerDefaults.slice(1))].filter(b => b.active !== false);
  const n = slides.length;
  const [pos, setPos] = useState(0);
  const [anim, setAnim] = useState(true);
  const [paused, setPaused] = useState(false);
  const touch = useRef(null);
  const next = () => { setAnim(true); setPos(p => Math.min(p + 1, n)); };
  const prev = () => {
    if (pos > 0) { setAnim(true); setPos(pos - 1); return; }
    setAnim(false); setPos(n);
    requestAnimationFrame(() => requestAnimationFrame(() => { setAnim(true); setPos(n - 1); }));
  };
  // The 5-second timer restarts on every move, so a slide picked by hand stays up for the full time.
  useEffect(() => {
    if (paused || n < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => { if (!document.hidden) next(); }, 5000);
    return () => clearInterval(t);
  }, [paused, n, pos]);
  useEffect(() => {
    if (pos !== n) return;
    const t = setTimeout(() => { setAnim(false); setPos(0); }, 850);
    return () => clearTimeout(t);
  }, [pos, n]);
  useEffect(() => {
    if (anim) return;
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setAnim(true)));
    return () => cancelAnimationFrame(r);
  }, [anim]);
  const current = pos % n;
  const track = n > 1 ? [...slides, slides[0]] : slides;
  return <section className="sf-hs" aria-roledescription="carousel" aria-label="Featured collections"
    onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
    onTouchStart={e => { touch.current = e.touches[0].clientX; setPaused(true); }}
    onTouchEnd={e => { const dx = e.changedTouches[0].clientX - (touch.current ?? 0); if (Math.abs(dx) > 40) (dx < 0 ? next : prev)(); setPaused(false); }}>
    <div className={`sf-hs-track ${anim ? '' : 'no-anim'}`} style={{transform: `translateX(${-pos * 100}%)`}}>
      {track.map((b, k) => <HeroSlide key={`${b.id}-${k}`} b={b} active={k === pos && k < n} eager={k === 0 || Math.abs(k - pos) <= 1}/>)}
    </div>
    {n > 1 && <>
      <button className="sf-hero-arrow prev" onClick={prev} aria-label="Previous slide"><ChevronLeft/></button>
      <button className="sf-hero-arrow next" onClick={next} aria-label="Next slide"><ChevronRight/></button>
      <div className="sf-hs-dots">{slides.map((b, k) => <button key={b.id} className={k === current ? 'on' : ''} onClick={() => { setAnim(true); setPos(k); }} aria-label={`Slide ${k + 1}: ${b.title}`} aria-current={k === current}/>)}</div>
    </>}
  </section>;
}

function CategoryStrip() {
  const {categories, products} = useStore();
  const tiles = categories.map(c => {
    const slug = c.id || slugify(c.name);
    return {c, slug, count: products.filter(p => inCollection(p, slug)).length};
  }).filter(t => t.count > 0 || !t.c.parent); // new sub-categories appear once they have products
  return <section className="sf-section sf-cats">
    <SectionHead eyebrow="Shop by category" title="Find your occasion"/>
    <div className="sf-cat-row">
      {tiles.map(({c, slug, count}) => <Link key={slug} to={`/category/${slug}`} className="sf-cat">
        <span className="sf-cat-img"><img src={c.image} alt="" loading="lazy"/></span>
        <b>{c.name}</b><small>{count ? `${count} styles` : c.subtitle}</small>
      </Link>)}
    </div>
  </section>;
}

function PromoSplit() {
  return <section className="sf-section sf-promo-split">
    <Link to="/category/women" className="sf-promo">
      <img src="/images/women-blue-banarasi-saree.png" alt="" loading="lazy"/>
      <div><p className="sf-eyebrow">For her</p><h3>Sarees &amp; kurtas</h3><span>Shop women <ArrowRight/></span></div>
    </Link>
    <Link to="/category/men" className="sf-promo">
      <img src="/images/men-emerald-sherwani.png" alt="" loading="lazy"/>
      <div><p className="sf-eyebrow">For him</p><h3>Kurtas &amp; sherwanis</h3><span>Shop men <ArrowRight/></span></div>
    </Link>
    <Link to="/category/accessories" className="sf-promo">
      <img src="/images/accessories/kundan-necklace.jpg" alt="" loading="lazy"/>
      <div><p className="sf-eyebrow">Finishing touch</p><h3>Jewelry &amp; bags</h3><span>Shop accessories <ArrowRight/></span></div>
    </Link>
  </section>;
}

function PriceBands() {
  const bands = [['Under $50', '/shop?max=50'], ['$50 – $100', '/shop?min=50&max=100'], ['$100 – $200', '/shop?min=100&max=200'], ['Luxe $200+', '/shop?min=200']];
  return <section className="sf-section sf-bands">
    <SectionHead eyebrow="Shop by budget" title="Something for every celebration"/>
    <div className="sf-band-row">{bands.map(([label, to]) => <Link key={to} to={to} className="sf-band"><span>{label}</span><ArrowRight/></Link>)}</div>
  </section>;
}

// Client reviews with the Meet FlairMantra card beside them, so the brand story no longer needs its own full-width block.
function ReviewsAndStory({config}) {
  const items = config.active === false ? [] : (config.items || []).filter(x => x.quote);
  return <section className={`sf-section sf-duo ${items.length ? '' : 'solo'}`}>
    {items.length > 0 && <div className="sf-reviews">
      <SectionHead eyebrow={config.eyebrow} title={config.title}/>
      <div className="sf-review-row">{items.map(r => <figure key={r.id} className="sf-review">
        {r.video ? <video src={r.video} poster={r.poster} controls playsInline preload="metadata"/> : r.poster && <img src={r.poster} alt="" loading="lazy"/>}
        <blockquote><Quote aria-hidden/>{r.quote}</blockquote>
        <figcaption><b>{r.name}</b><small>{r.location}</small></figcaption>
      </figure>)}</div>
    </div>}
    <MeetFlairMantra compact/>
  </section>;
}

function Social() {
  const {settings, content} = useStore();
  const items = (content.social || socialDefaults).filter(x => x.active !== false);
  return <section className="sf-section sf-social-strip">
    <SectionHead eyebrow="@flairmantra" title="Seen on Instagram" link={settings.instagram} linkLabel="Follow us"/>
    <div className="sf-insta">{items.map(s => <a key={s.id} href={settings.instagram} target="_blank" rel="noreferrer" className="sf-insta-tile">
      {s.type === 'video' ? <video src={s.url} poster={s.poster} muted playsInline preload="metadata"/> : <img src={s.url} alt={s.caption || ''} loading="lazy"/>}
      <span>{['video', 'animation'].includes(s.type) ? <Play/> : <Instagram/>}{s.caption}</span>
    </a>)}</div>
  </section>;
}

export default function Home() {
  const {products, recent, findProduct, content, settings} = useStore();
  const config = {...sectionDefaults, ...(content['home-sections'] || {})};
  const pick = key => {
    const s = config[key];
    if (!s || s.active === false) return [];
    return (s.productIds || []).map(findProduct).filter(p => p && (p.status || 'active') === 'active');
  };
  const newIn = products.filter(isNew);
  const suits = products.filter(p => inCollection(p, '3-piece-suits'));
  const navratri = config.navratri.active === false ? [] : [...products.filter(p => inCollection(p, 'navratri')), ...pick('navratri')]
    .filter((p, i, list) => list.findIndex(x => pid(x) === pid(p)) === i).slice(0, 3);
  const recentItems = recent.map(findProduct).filter(Boolean).slice(0, 8);
  useSeo({title: 'FlairMantra | Indian Occasion Wear Online in Canada', description: DEFAULT_DESCRIPTION, path: '/'});
  useJsonLd('store', {
    '@context': 'https://schema.org', '@type': 'ClothingStore', name: 'FlairMantra', url: location.origin, logo: location.origin + settings.logoUrl,
    image: location.origin + '/images/flairmantra-brand.jpg', description: DEFAULT_DESCRIPTION, telephone: settings.phone1, email: settings.email,
    address: {'@type': 'PostalAddress', streetAddress: settings.address.split('\n')[0], addressLocality: 'Ajax', addressRegion: 'ON', addressCountry: 'CA'},
    sameAs: [settings.instagram, settings.facebook, settings.youtube].filter(Boolean)
  });
  return <>
    <h1 className="sf-sr-only">FlairMantra: Indian occasion wear online in Canada</h1>
    <Hero/>
    <div className="sf-tint"><ProductCarousel eyebrow="Just landed" title="New arrivals" items={newIn} link="/category/new-arrivals"/></div>
    <CategoryStrip/>
    <ProductCarousel eyebrow="Kurta · Salwar · Dupatta" title="3-Piece Suits" items={suits} link="/category/3-piece-suits" linkLabel="Shop all suits"/>
    <PriceBands/>
    <ProductRail eyebrow={config.men.eyebrow} title={config.men.title} items={pick('men')} link={config.men.link}/>
    {config.jewelry.active !== false && <VideoProductRow eyebrow={config.jewelry.eyebrow} title={config.jewelry.title} link={config.jewelry.link} videos={jewelryVideos} items={pick('jewelry')}/>}
    {navratri.length > 0 && <VideoProductRow eyebrow={config.navratri.eyebrow} title={config.navratri.title} link={config.navratri.link} linkLabel="Shop Navratri" videos={navratriVideos} items={navratri}/>}
    <PromoSplit/>
    <ReviewsAndStory config={config.testimonials}/>
    {recentItems.length > 0 && <ProductRail eyebrow="Pick up where you left off" title="Recently viewed" items={recentItems}/>}
    <Social/>
  </>;
}
