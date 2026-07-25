import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import type {
  Conversation,
  Message,
  CaregiverNote,
  CaregiverAlert,
  EducationalResource,
  Milestone
} from '../types/api';

export function useConversations() {
  return useQuery<Conversation[]>({
    queryKey: ['conversations'],
    queryFn: async () => {
      const response = await apiClient.get<Conversation[]>('/api/conversations');
      return response.data;
    },
    staleTime: 0,
    gcTime: 0,
  });
}

export function useConversationMessages(conversationId: string | null) {
  return useQuery<Message[]>({
    queryKey: ['messages', conversationId],
    queryFn: async () => {
      if (!conversationId || conversationId === 'new') return [];
      const response = await apiClient.get<Message[]>(`/api/conversations/${conversationId}/messages`);
      return response.data;
    },
    enabled: !!conversationId && conversationId !== 'new',
    staleTime: 0,
    gcTime: 0,
  });
}

export function useApprovedCaregiverAlerts() {
  return useQuery<CaregiverAlert[]>({
    queryKey: ['caregiver-alerts-approved'],
    queryFn: async () => {
      const response = await apiClient.get<CaregiverAlert[]>('/api/caregiver/alerts');
      return response.data;
    },
    staleTime: 0,
    gcTime: 0,
  });
}

export function usePendingCaregiverAlerts() {
  return useQuery<CaregiverAlert[]>({
    queryKey: ['caregiver-alerts-pending'],
    queryFn: async () => {
      const response = await apiClient.get<CaregiverAlert[]>('/api/caregiver/pending-alerts');
      return response.data;
    },
    refetchInterval: 5000,
    staleTime: 0,
    gcTime: 0,
  });
}

export function useCaregiverNotes(conversationId: string | null) {
  return useQuery<CaregiverNote[]>({
    queryKey: ['caregiver-notes', conversationId],
    queryFn: async () => {
      const url = conversationId && conversationId !== 'new'
        ? `/api/caregiver/notes?conversation_id=${conversationId}`
        : '/api/caregiver/notes';
      const response = await apiClient.get<CaregiverNote[]>(url);
      return response.data;
    },
    staleTime: 0,
    gcTime: 0,
  });
}

export function useMatchedResources(signals: string[]) {
  return useQuery<EducationalResource[]>({
    queryKey: ['matched-resources', signals],
    queryFn: async () => {
      const params = new URLSearchParams();
      signals.forEach((s) => params.append('signals', s));
      const response = await apiClient.get<EducationalResource[]>(`/api/educational-resources/match?${params.toString()}`);
      return response.data;
    },
    staleTime: 0,
    gcTime: 0,
  });
}

export function useOpenCrisis() {
  return useQuery<{ has_open_crisis: boolean; assessment_id?: string; reasoning?: string }>({
    queryKey: ['open-crisis'],
    queryFn: async () => {
      const response = await apiClient.get('/api/risk-assessments/open-crisis');
      return response.data;
    },
    refetchInterval: 10000,
    staleTime: 0,
    gcTime: 0,
  });
}

export function useMilestones() {
  return useQuery<Milestone[]>({
    queryKey: ['milestones'],
    queryFn: async () => {
      const response = await apiClient.get<Milestone[]>('/api/milestones');
      return response.data;
    },
    staleTime: 0,
    gcTime: 0,
  });
}

export function useApproveAlert() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (alertId: string) => {
      const response = await apiClient.post(`/api/caregiver-alerts/${alertId}/approve`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['caregiver-alerts-approved'] });
      queryClient.invalidateQueries({ queryKey: ['caregiver-alerts-pending'] });
    },
  });
}

export function useSuppressAlert() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (alertId: string) => {
      const response = await apiClient.post(`/api/caregiver-alerts/${alertId}/suppress`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['caregiver-alerts-pending'] });
    },
  });
}

export function useSaveScript() {
  return useMutation({
    mutationFn: async (scriptId: string) => {
      const response = await apiClient.post(`/api/emergency-scripts/${scriptId}/save`);
      return response.data;
    },
  });
}

export function useRegenerateScript() {
  return useMutation({
    mutationFn: async (scriptId: string) => {
      const response = await apiClient.post(`/api/emergency-scripts/${scriptId}/regenerate`);
      return response.data;
    },
  });
}

export function useResolveSafety() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ assessmentId, isSafe, notes }: { assessmentId: string; isSafe: boolean; notes?: string }) => {
      const response = await apiClient.post(`/api/risk-assessments/${assessmentId}/resolve`, {
        safe: isSafe,
        is_safe: isSafe,
        isSafe,
        notes,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['open-crisis'] });
    },
  });
}
