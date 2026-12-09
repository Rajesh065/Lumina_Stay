export type HotelCategory = "boutique" | "luxury" | "eco" | "business" | "resort" | "urban";
export type RoomType = "standard" | "deluxe" | "suite" | "penthouse" | "villa";
export type BookingStatus = "upcoming" | "active" | "completed" | "cancelled";
export type Amenity =
  | "wifi"
  | "pool"
  | "spa"
  | "gym"
  | "restaurant"
  | "bar"
  | "parking"
  | "ev_charging"
  | "workspace"
  | "pet_friendly"
  | "sustainable"
  | "rooftop"
  | "beach_access"
  | "airport_shuttle"
  | "yoga";

export interface Location {
  city: string;
  country: string;
  address: string;
  lat: number;
  lng: number;
  neighborhood?: string;
}

export interface Room {
  id: string;
  name: string;
  type: RoomType;
  description: string;
  pricePerNight: number;
  capacity: number;
  sizeSqm: number;
  bedType: string;
  amenities: Amenity[];
  images: string[];
  available: boolean;
}

export interface Hotel {
  id: string;
  name: string;
  slug: string;
  category: HotelCategory;
  description: string;
  shortDescription: string;
  location: Location;
  rating: number;
  reviewCount: number;
  priceFrom: number;
  currency: string;
  images: string[];
  amenities: Amenity[];
  sustainabilityScore: number; // 0-100
  tags: string[];
  rooms: Room[];
  highlights: string[];
  checkInTime: string;
  checkOutTime: string;
  featured?: boolean;
}

export interface Review {
  id: string;
  hotelId: string;
  userName: string;
  userAvatar: string;
  rating: number;
  title: string;
  comment: string;
  date: string;
  stayType: string;
}

export interface Booking {
  id: string;
  hotelId: string;
  hotelName: string;
  hotelImage: string;
  roomId: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: number;
  status: BookingStatus;
  confirmationCode: string;
  createdAt: string;
}

export interface GuestService {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: "room" | "wellness" | "dining" | "experience" | "transport";
  price?: number;
  available: boolean;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  hotels?: string[]; // hotel slugs to render as quick cards
}

export interface SearchFilters {
  query: string;
  category: HotelCategory | "all";
  minPrice: number;
  maxPrice: number;
  minRating: number;
  amenities: Amenity[];
  sustainabilityOnly: boolean;
}
