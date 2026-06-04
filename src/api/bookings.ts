import { apiClient } from './client';
import type { ApiSuccess } from '../types/clinic';

export interface BookingCustomer {
  name: string;
  phone: string;
  email?: string;
}

export interface CreateBookingPayload {
  clinic: string;
  serviceIndexes: number[];
  customer: BookingCustomer;
  date: string;
  time: string;
  notes?: string;
}

export interface BookingItem {
  name: { en: string; ar: string };
  price: number;
  durationMinutes: number;
}

export interface Booking {
  id: string;
  clinic: string;
  items: BookingItem[];
  customer: BookingCustomer;
  date: string;
  time: string;
  notes?: string;
  totalPrice: number;
  totalDuration: number;
  currency: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: string;
}

export const bookingsApi = {
  async create(payload: CreateBookingPayload): Promise<Booking> {
    const { data } = await apiClient.post<ApiSuccess<Booking>>('/bookings', payload);
    return data.data;
  },
};
