export interface User {
  username: string;
  email: string;
  role: "user" | "admin";
}

export interface SpiritualQuery {
  id: string;
  name: string;
  email: string;
  question: string;
  category: string;
  status: "Pending" | "Answered";
  answer: string;
  createdAt: string;
}

export interface Feedback {
  id: string;
  name: string;
  email: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Booking {
  id: string;
  email: string;
  name: string;
  packageName: string;
  packageType: "pooja" | "astrology";
  price: number;
  bookingDetails: {
    date?: string;
    gothra?: string;
    rashi?: string;
    birthPlace?: string;
    notes?: string;
  };
  status: string;
  txId: string;
  createdAt: string;
}

export interface BlogPost {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  category: string;
  author: string;
  createdAt: string;
}

export interface PoojaPackage {
  id: string;
  title: string;
  subtitle: string;
  price: number;
  duration: string;
  description: string;
  benefits: string[];
  samagriIncluded: boolean;
  onlineTelecast: boolean;
  image: string;
}

export interface AstrologyPackage {
  id: string;
  title: string;
  price: number;
  duration: string;
  description: string;
  includes: string[];
}
