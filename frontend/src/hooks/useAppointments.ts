import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getMyAppointments,
  cancelAppointment,
  adminGetAppointments,
  adminUpdateStatus,
  type AppointmentStatus,
} from '../api/appointments.api';
import toast from 'react-hot-toast';

export function useMyAppointments() {
  return useQuery({
    queryKey: ['appointments', 'my'],
    queryFn: getMyAppointments,
  });
}

export function useCancelAppointment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: cancelAppointment,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Agendamento cancelado.');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Erro ao cancelar agendamento.');
    },
  });
}

export function useAdminAppointments(params?: { date?: string; barberId?: string; status?: AppointmentStatus }) {
  return useQuery({
    queryKey: ['admin', 'appointments', params],
    queryFn: () => adminGetAppointments(params),
  });
}

export function useAdminUpdateStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: AppointmentStatus }) =>
      adminUpdateStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'appointments'] });
      toast.success('Status atualizado.');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Erro ao atualizar status.');
    },
  });
}
