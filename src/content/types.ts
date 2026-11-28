/** Content shapes. These mirror the CMS collections in spec section 9, so a CMS can replace the seed files without touching the UI. */

export type IconName =
  | 'talent' | 'events' | 'digital' | 'film' | 'podcast' | 'record' | 'photo' | 'stream'
  | 'menu' | 'close' | 'phone' | 'mail' | 'chat' | 'play' | 'copy' | 'check' | 'alert';

export type PostSection = 'News' | 'Events' | 'Podcasts' | 'New releases';

export type EnquiryType = 'Event' | 'Media production' | 'Book an artist' | 'Studio hire' | 'Other';

/** A real photograph. Until one is supplied the UI draws a designed placeholder (see ImageSlot). */
export interface ImageRef {
  src: string;
  alt: string;
  /** CSS object-position, so the subject stays inside the central 60 % */
  focal?: string;
  /** Pixel size of the file. A slot that must show the whole picture (a poster) takes its ratio from these */
  width?: number;
  height?: number;
}

/** A platform in the "Our partners" strip. Its logo is public/partners/<id>.svg (or .png); the name is the alt text. */
export interface Partner {
  id: string;
  name: string;
}

export interface Service {
  icon: IconName;
  name: string;
  description: string;
  /** Which enquiry chip the row preselects on the contact form (Proposed) */
  enquiry: EnquiryType;
}

export interface ServiceGroup {
  name: string;
  services: Service[];
}

export interface Artist {
  slug: string;
  name: string;
  initials: string;
  /** Short label on cards, e.g. "DJ trio" */
  role: string;
  /** Role line on the profile, e.g. "DJ · Producer · Vocalist" */
  profileRole: string;
  /** The picture on the profile page, shown whole (give width and height). Until it is supplied the card and profile show a monogram */
  image?: ImageRef;
  /** A 4:5 crop for the cards, when `image` is not 4:5 itself. Cards fall back to `image` */
  cardImage?: ImageRef;
  lead?: string;
  bio?: string;
  facts?: Array<[label: string, value: string]>;
  listen?: { label: string; href: string };
  /** Collaborators; `slug` links to another artist profile */
  worked?: Array<{ name: string; slug?: string }>;
  /** Slug of the Bulletin post shown as "Related story" */
  relatedPost?: string;
}

export interface Post {
  slug: string;
  title: string;
  /** ISO date, YYYY-MM-DD */
  date: string;
  section: PostSection;
  author: string;
  /** Card excerpt: its own field, written for the card and never cut from the body */
  excerpt?: string;
  readTime?: string;
  /** What the cover shows. Used for the placeholder caption and alt text */
  subject: string;
  /** Which of the three haze variants the placeholder uses */
  variant: 0 | 1 | 2;
  image?: ImageRef;
  body?: ArticleBlock[];
  /** Old WordPress path, kept so the redirect list can be generated */
  legacyPath: string;
}

/** What a card needs: a post without its body or old URL, so lists can be sent to the browser cheaply. */
export type PostCardData = Omit<Post, 'body' | 'legacyPath'>;

export type ArticleBlock =
  | { type: 'lead'; text: string }
  | { type: 'p'; text: string }
  | { type: 'term'; label: string; term: string; text: string };

export interface NextEvent {
  active: boolean;
  name: string;
  subtitle: string;
  /** ISO date. Left empty until VIBE supplies it */
  date?: string;
  venue?: string;
  ticketUrl: string;
}

export interface Milestone {
  date: string;
  title: string;
}

export interface Founder {
  name: string;
  initials: string;
  role: string;
}

export interface NumberedItem {
  title: string;
  description?: string;
}
