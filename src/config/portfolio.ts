/** User whose details the public site shows (UserMaster.userId). */
export const portfolioUserId = 1;

/*
 * The keys below are the codes in dbo.PortfolioDesignMaster. The design on the home page
 * is chosen in the admin panel, on Portfolio Design.
 */

/**
 * Styles in public/portfolio/animated/<code>.css, moving scene in scene.tsx.
 * `layout` holds classes from animated/base.css: hero, work, skills and timeline.
 */
const animatedDesigns = {
  showcase: {
    fonts: "Manrope:wght@400;600;800",
    layout: "h-split w-rows s-tiles t-line",
  },
  orbit: {
    fonts: "Space+Grotesk:wght@400;600;700",
    layout: "h-split w-stack s-pills t-line",
  },
  cube: {
    fonts: "Unbounded:wght@500;800&family=Onest:wght@400;600",
    layout: "h-split w-bento s-tiles t-cards",
  },
  coast: {
    fonts: "Fraunces:opsz,wght@9..144,600&family=Karla:wght@400;700",
    layout: "h-full w-rows s-pills t-split",
  },
  network: {
    fonts: "Red+Hat+Display:wght@500;800&family=Red+Hat+Text:wght@400;600",
    layout: "h-full w-grid s-list t-line",
  },
  spotlight: {
    fonts: "Anton&family=Instrument+Sans:wght@400;600",
    layout: "h-center w-stack s-list t-split",
  },
  city: {
    fonts: "Urbanist:wght@400;600;800",
    layout: "h-full w-scroll s-tiles t-cards",
  },
  isometric: {
    fonts: "Rubik:wght@400;600;800",
    layout: "h-split w-grid s-hex t-line",
  },
  liquid: {
    fonts: "Gabarito:wght@400;600;800",
    layout: "h-split w-rows s-pills t-cards",
  },
  kinetic: {
    fonts: "Dela+Gothic+One&family=Schibsted+Grotesk:wght@400;700",
    layout: "h-center w-stack s-list t-split",
  },
  glass: {
    fonts: "Albert+Sans:wght@400;600;800",
    layout: "h-split w-bento s-tiles t-cards",
  },
  arcade: {
    fonts: "Silkscreen:wght@400;700&family=Pixelify+Sans:wght@400;600",
    layout: "h-full w-grid s-tiles t-cards",
  },
  papercut: {
    fonts: "Baloo+2:wght@500;800&family=Mulish:wght@400;700",
    layout: "h-full w-scroll s-hex t-split",
  },
  machine: {
    fonts: "Big+Shoulders:wght@700;900&family=Barlow:wght@400;600",
    layout: "h-split w-grid s-tiles t-line",
  },
  neon: {
    fonts: "Tilt+Neon&family=Quicksand:wght@500;700",
    layout: "h-center w-bento s-pills t-cards",
  },
  circuit: {
    fonts: "Chakra+Petch:wght@400;600;700",
    layout: "h-split w-grid s-hex t-line",
  },
  launch: {
    fonts: "Lilita+One&family=Lexend:wght@400;600",
    layout: "h-split w-rows s-tiles t-line",
  },
  deepsea: {
    fonts: "Comfortaa:wght@700&family=Nunito:wght@400;700",
    layout: "h-full w-bento s-pills t-cards",
  },
  flip: {
    fonts: "Oswald:wght@500;700&family=Work+Sans:wght@400;600",
    layout: "h-center w-stack s-list t-split",
  },
  spring: {
    fonts: "Bagel+Fat+One&family=Hanken+Grotesk:wght@400;700",
    layout: "h-full w-scroll s-tiles t-line",
  },
} satisfies Record<string, { fonts: string; layout: string }>;

/** Styles in public/portfolio/classic/<code>.css, picture in classic-art.tsx. */
const classicDesigns = {
  blueprint: { fonts: "Saira+Condensed:wght@600&family=Saira:wght@400;600" },
  terminal: { fonts: "JetBrains+Mono:wght@400;700" },
  navy: { fonts: "Plus+Jakarta+Sans:wght@400;600;800" },
  newspaper: {
    fonts: "Old+Standard+TT:wght@400;700&family=Source+Serif+4:wght@400;600",
  },
  metro: { fonts: "Hind:wght@400;600;700" },
  bento: { fonts: "Outfit:wght@400;600;700" },
  swiss: { fonts: "Inter+Tight:wght@400;600;800" },
  resume: {
    fonts: "Source+Sans+3:wght@400;600&family=Source+Serif+4:wght@600",
  },
  kanban: { fonts: "Figtree:wght@400;600;800" },
  editor: { fonts: "Fira+Code:wght@400;600&family=Fira+Sans:wght@400;600" },
  comic: { fonts: "Bangers&family=Comic+Neue:wght@400;700" },
  night: { fonts: "Marcellus&family=Nunito+Sans:wght@400;700" },
  tickets: {
    fonts: "Barlow+Condensed:wght@600;700&family=Barlow:wght@400;600",
  },
  chat: { fonts: "Nunito:wght@400;700;800" },
  deck: { fonts: "Sora:wght@400;600;800" },
  desktop: { fonts: "Pixelify+Sans:wght@500;700" },
  notebook: { fonts: "Kalam:wght@400;700&family=Caveat:wght@700" },
  album: { fonts: "Syne:wght@700;800&family=DM+Sans:wght@400;600" },
  brutal: { fonts: "Archivo+Black&family=Archivo:wght@400;600" },
  elements: { fonts: "Lexend:wght@400;600;700" },
} satisfies Record<string, { fonts: string }>;

export const designs = { ...animatedDesigns, ...classicDesigns };

export type AnimatedDesignId = keyof typeof animatedDesigns;
export type ClassicDesignId = keyof typeof classicDesigns;
export type DesignId = keyof typeof designs;

export const isDesign = (code: string): code is DesignId =>
  Object.hasOwn(designs, code);
export const isAnimated = (code: DesignId): code is AnimatedDesignId =>
  Object.hasOwn(animatedDesigns, code);

/** Shown until a design is chosen in the admin panel. */
export const defaultDesign: DesignId = "showcase";
