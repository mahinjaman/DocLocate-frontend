export interface LocalizedString {
  en: string;
  ar: string;
}

export interface ClinicImage {
  url: string;
  alt?: LocalizedString;
}

export interface ClinicLinks {
  website?: string;
  whatsapp?: string;
  phone?: string;
  mapUrl?: string;
}

export interface ClinicService {
  name: LocalizedString;
  price: number;
  durationMinutes: number;
  category?: LocalizedString;
}

export type Weekday =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';

export interface OpeningHours {
  day: Weekday;
  open: string;
  close: string;
  closed: boolean;
}

export interface TeamMember {
  name: string;
  title: LocalizedString;
  avatar?: string;
  rating: number;
  bio?: LocalizedString;
  experienceYears: number;
  specialties: string[];
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Review {
  id: string;
  clinic: string;
  author: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export type RatingDistribution = Record<string, number>;

export interface ReviewsResult {
  items: Review[];
  distribution: RatingDistribution;
  meta?: PaginationMeta;
}

export interface Category {
  id: string;
  slug: string;
  name: LocalizedString;
  icon?: string;
}

export interface Clinic {
  id: string;
  name: LocalizedString;
  description: LocalizedString;
  category: Category;
  city: LocalizedString;
  address: LocalizedString;
  coverImage: string;
  gallery: ClinicImage[];
  services: ClinicService[];
  team: TeamMember[];
  links: ClinicLinks;
  openingHours: OpeningHours[];
  coordinates?: Coordinates;
  rating: number;
  reviewsCount: number;
  currency: string;
  isPromoted: boolean;
  isActive: boolean;
  promotionLabel?: LocalizedString;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}

export interface ClinicQueryParams {
  category?: string;
  search?: string;
  promoted?: boolean;
  page?: number;
  limit?: number;
}
