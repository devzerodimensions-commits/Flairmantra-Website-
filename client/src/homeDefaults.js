// Home page content shared by the storefront and the admin panel, so both always start from the same
// slides and sections. Whatever the owner saves in the admin replaces these defaults.

// Hero slides, in order. `poster: true` shows the whole image (flyers that carry their own text);
// otherwise the photo fills the banner with the text over it.
export const heroSlideDefaults = [
  {id: 'poster-black-friday', poster: true, image: '/images/banners/black-friday-flyer.jpg', eyebrow: 'Black Friday weekend', title: 'The Black Friday deal is on', copy: 'New 3-piece suits, festive wear and more for every celebration.', link: '/category/3-piece-suits', button: 'Shop 3-piece suits', active: true},
  {id: 'poster-founders', poster: true, image: '/images/flairmantra-brand.jpg', eyebrow: 'Meet FlairMantra', title: 'Wear your confidence, celebrate your style', copy: 'Indian occasion wear with expressive colour, timeless silhouettes and thoughtful craftsmanship.', link: '/about', button: 'Our story', active: true},
  {id: 'hero-wedding', poster: false, image: '/images/wedding-bridal.png', eyebrow: 'The Wedding Edit 2026', title: 'Tradition, reimagined.', copy: 'Heirloom-worthy lehengas, sarees and sherwanis for every celebration.', link: '/category/festive-edit', button: 'Shop the edit', active: true},
  {id: 'banner-women', poster: false, image: '/images/women-blue-banarasi-saree.png', eyebrow: 'The Women’s Edit', title: 'Drape yourself in confidence.', copy: 'Sarees, kurtas and festive silhouettes designed for modern celebrations.', link: '/category/women', button: 'Shop women', active: true},
  {id: 'banner-men', poster: false, image: '/images/men-emerald-sherwani.png', eyebrow: 'The Men’s Edit', title: 'Tradition, sharply tailored.', copy: 'Refined kurtas and statement sherwanis for every important moment.', link: '/category/men', button: 'Shop men', active: true},
  {id: 'banner-festive', poster: false, image: '/images/navratri-chaniya-choli.png', eyebrow: 'Celebration Mode', title: 'Made to move. Made to shine.', copy: 'Joyful colour, mirror work and occasion-ready craft from the Festive Edit.', link: '/category/festive-edit', button: 'Explore festive', active: true}
];

// The banner editor saves the full slide list, each slide with a `poster` flag. Lists saved by the
// older editor have no flag and only held the slides after the built-in ones, so those are kept in front.
export function heroSlidesFrom(saved) {
  if (!Array.isArray(saved) || !saved.length) return heroSlideDefaults;
  if (saved.some(b => b && 'poster' in b)) return saved;
  return [...heroSlideDefaults.filter(b => b.poster || b.id === 'hero-wedding'), ...saved.map(b => ({...b, poster: false}))];
}

export const homeSectionDefaults = {
  suits: {eyebrow: 'Kurta · Salwar · Dupatta', title: '3-Piece Suits', button: 'Shop all suits', link: '/category/3-piece-suits', active: true},
  men: {eyebrow: 'The men’s edit', title: 'Tradition, tailored for him', text: 'Refined kurtas, festive layers and statement sherwanis for every important celebration.', productIds: ['fm-mk-01', 'fm-mk-02', 'fm-ms-01', 'fm-mj-01'], button: 'Shop men', link: '/category/men', active: true},
  jewelry: {eyebrow: 'The finishing touch', title: 'Jewelry & accessories', text: 'Complete every celebration look with statement pieces selected for you.', productIds: ['fm-aj-01', 'fm-aj-02', 'fm-ab-01', 'fm-ab-02'], button: 'Shop accessories', link: '/category/accessories', active: true,
    videos: [{id: 'video-jewelry-1', title: 'Statement necklace', video: '/videos/jewelry-necklace.mp4', poster: '/videos/jewelry-necklace.jpg'}]},
  navratri: {eyebrow: 'Festive Edit · Navratri', title: 'Garba-ready chaniya cholis', text: 'Mirror work, joyful colour and festive silhouettes made to move with you.', productIds: ['fm-nv-01', 'fm-wl-02', 'fm-wl-03'], button: 'Shop Navratri', link: '/category/navratri', active: true,
    videos: [
      {id: 'video-navratri-1', title: 'Navratri collection', video: '/videos/navratri-collection-1.mp4', poster: '/videos/navratri-collection-1.jpg'},
      {id: 'video-navratri-2', title: 'Chaniya choli colours', video: '/videos/navratri-collection-2.mp4', poster: '/videos/navratri-collection-2.jpg'}
    ]},
  testimonials: {eyebrow: 'Real people. Real flair.', title: 'Loved by our clients', text: 'Celebration stories from the FlairMantra community.', active: true, items: [
    {id: 'review-1', name: 'Pratixa P.', location: 'Ajax, Canada', quote: 'The fit, colour and detailing were beautiful. I felt confident throughout the celebration.', video: '', poster: '/social/flairmantra-tradition-orange.jpeg'},
    {id: 'review-2', name: 'FlairMantra Client', location: 'Toronto, Canada', quote: 'Thoughtful service and a festive outfit that looked even better in person.', video: '', poster: '/social/flairmantra-white-navratri.jpeg'}
  ]}
};

// Saved sections keep any field the owner never touched (e.g. videos added after their last save).
export const homeSectionsFrom = saved => ({...(saved || {}), ...Object.fromEntries(Object.entries(homeSectionDefaults).map(([k, d]) => [k, {...d, ...(saved?.[k] || {})}]))});

// Pages a menu link or button can point to, offered as choices in the admin.
export const subCollectionLinks = [['3-Piece Suits', '3-piece-suits'], ['Western Collection', 'western-collection'], ['Summer Trend', 'summer-trend'], ['Winter Trend', 'winter-trend'], ['Navratri', 'navratri']];

// Images that ship with the site, offered in the admin's image picker.
export const builtInImages = ['/images/banners/black-friday-flyer.jpg', '/images/flairmantra-brand.jpg', '/images/suits/zisa-3805-front.jpg', '/images/suits/zisa-3806-front.jpg', '/images/suits/zisa-3803-front.jpg', '/images/suits/zisa-green-front.jpg', '/images/suits/zisa-chevron-front.jpg', '/images/navratri/purple-chevron-chaniya-choli.jpg'];
