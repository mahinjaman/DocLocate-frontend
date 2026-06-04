import { apiClient } from './client';
import type {
  ApiSuccess,
  Category,
  Clinic,
  ClinicQueryParams,
  PaginationMeta,
  RatingDistribution,
  Review,
  ReviewsResult,
} from '../types/clinic';

export interface ClinicListResult {
  items: Clinic[];
  meta?: PaginationMeta;
}

export const clinicsApi = {
  async list(params: ClinicQueryParams): Promise<ClinicListResult> {
    const { data } = await apiClient.get<ApiSuccess<Clinic[]>>('/clinics', { params });
    return { items: data.data, meta: data.meta };
  },

  async listPromoted(): Promise<Clinic[]> {
    const { data } = await apiClient.get<ApiSuccess<Clinic[]>>('/clinics/promoted');
    return data.data;
  },

  async getById(id: string): Promise<Clinic> {
    const { data } = await apiClient.get<ApiSuccess<Clinic>>(`/clinics/${id}`);
    return data.data;
  },

  async listReviews(clinicId: string, page = 1, limit = 6): Promise<ReviewsResult> {
    const { data } = await apiClient.get<
      ApiSuccess<{ items: Review[]; distribution: RatingDistribution }>
    >(`/clinics/${clinicId}/reviews`, { params: { page, limit } });
    return { items: data.data.items, distribution: data.data.distribution, meta: data.meta };
  },

  async createReview(
    clinicId: string,
    payload: { author: string; rating: number; comment: string },
  ): Promise<Review> {
    const { data } = await apiClient.post<ApiSuccess<Review>>(
      `/clinics/${clinicId}/reviews`,
      payload,
    );
    return data.data;
  },
};

export const categoriesApi = {
  async list(): Promise<Category[]> {
    const { data } = await apiClient.get<ApiSuccess<Category[]>>('/categories');
    return data.data;
  },
};
