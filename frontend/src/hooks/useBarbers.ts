import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getBarbers,
  getBarberSlots,
  adminGetBarbers,
  adminCreateBarber,
  adminUpdateBarber,
  adminDeleteBarber,
} from '../api/barbers.api';
import toast from 'react-hot-toast';

export function useBarbers() {
  return useQuery({
    queryKey: ['barbers'],
    queryFn: getBarbers,
    staleTime: 5 * 60 * 1000,
  });
}

export function useBarberSlots(barberId: string | null, date: string | null, service: string | null) {
  return useQuery({
    queryKey: ['barber-slots', barberId, date, service],
    queryFn: () => getBarberSlots(barberId!, date!, service!),
    enabled: !!barberId && !!date && !!service,
    staleTime: 30 * 1000,
  });
}

export function useAdminBarbers() {
  return useQuery({
    queryKey: ['admin', 'barbers'],
    queryFn: adminGetBarbers,
  });
}

export function useAdminCreateBarber() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminCreateBarber,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['barbers'] });
      qc.invalidateQueries({ queryKey: ['admin', 'barbers'] });
      toast.success('Barbeiro criado com sucesso!');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Erro ao criar barbeiro.');
    },
  });
}

export function useAdminUpdateBarber() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof adminUpdateBarber>[1] }) =>
      adminUpdateBarber(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['barbers'] });
      qc.invalidateQueries({ queryKey: ['admin', 'barbers'] });
      toast.success('Barbeiro atualizado.');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Erro ao atualizar barbeiro.');
    },
  });
}

export function useAdminDeleteBarber() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminDeleteBarber,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['barbers'] });
      qc.invalidateQueries({ queryKey: ['admin', 'barbers'] });
      toast.success('Barbeiro desativado.');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Erro ao desativar barbeiro.');
    },
  });
}
