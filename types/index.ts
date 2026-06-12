export interface Client {
  id: string;
  name: string;
  email: string | null;
  phone: string;
  dateOfBirth: Date | string | null;
  birthPlace: string | null;
  zodiacSign: string | null;
  occupation: string | null;
  notes: string | null;
  tags: string | null; // Stored as a JSON string
  createdAt: Date | string;
  updatedAt: Date | string;
  consultations?: Consultation[];
  _count?: {
    consultations: number;
  };
}

export interface Astrologer {
  id: string;
  name: string;
  specialization: string;
  experience: number;
  phone: string | null;
  email: string | null;
  bio: string | null;
  isActive: boolean;
  joinedAt: Date | string;
}

export interface Consultation {
  id: string;
  clientId: string;
  client?: {
    id: string;
    name: string;
    email: string | null;
    phone: string;
    zodiacSign: string | null;
  };
  astrologerId: string | null;
  astrologer?: Astrologer | null;
  type: string;
  status: string; // 'scheduled' | 'completed' | 'cancelled'
  scheduledAt: Date | string;
  durationMinutes: number;
  amount: number | null;
  paid: boolean;
  sessionNotes: string | null;
  remedies: string | null;
  followUpDate: Date | string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface DashboardStats {
  totalClients: number;
  totalClientsThisMonth: number;
  consultationsThisMonth: number;
  revenueThisMonth: number;
  upcomingNext7Days: number;
  allTimeRevenue: number;
  allTimeConsultations: number;
  consultationsByType: { type: string; count: number }[];
  revenueByMonth: { month: string; amount: number }[];
  clientsByZodiac: { zodiac: string; count: number }[];
}
