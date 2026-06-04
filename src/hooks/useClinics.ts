import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { categoriesApi, clinicsApi, type ClinicListResult } from '../api/clinics';
import type { Category, ClinicQueryParams, Clinic } from '../types/clinic';

export function useClinics(params: ClinicQueryParams) {
  return useQuery<ClinicListResult>({
    queryKey: ['clinics', params],
    queryFn: () => clinicsApi.list(params),
    placeholderData: (previous) => previous,
  });
}

export function usePromotedClinics() {
  return useQuery<Clinic[]>({
    queryKey: ['clinics', 'promoted'],
    queryFn: () => clinicsApi.listPromoted(),
  });
}

export function useClinic(id: string | undefined) {
  return useQuery<Clinic>({
    queryKey: ['clinic', id],
    queryFn: () => clinicsApi.getById(id as string),
    enabled: Boolean(id),
  });
}

export function useClinicReviews(id: string | undefined) {
  return useQuery({
    queryKey: ['clinic', id, 'reviews'],
    queryFn: () => clinicsApi.listReviews(id as string),
    enabled: Boolean(id),
  });
}

export function useCreateReview(clinicId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { author: string; rating: number; comment: string }) =>
      clinicsApi.createReview(clinicId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['clinic', clinicId] });
    },
  });
}

export function useCategories() {
  return useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.list(),
    staleTime: 5 * 60 * 1000,
  });
}
