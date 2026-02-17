import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getServices,
  adminGetServices,
  adminCreateService,
  adminUpdateService,
} from '../api/services.api';
import toast from 'react-hot-toast';

export function useServices() {
  return useQuery({
    queryKey: ['services'],
    queryFn: getServices,
    staleTime: 5 * 60 * 1000,
  });
}

export function useAdminServices() {
  return useQuery({
    queryKey: ['admin', 'services'],
    queryFn: adminGetServices,
  });
}

export function useAdminCreateService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminCreateService,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['services'] });
      qc.invalidateQueries({ queryKey: ['admin', 'services'] });
      toast.success('Serviço criado com sucesso!');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Erro ao criar serviço.');
    },
  });
}

export function useAdminUpdateService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof adminUpdateService>[1] }) =>
      adminUpdateService(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['services'] });
      qc.invalidateQueries({ queryKey: ['admin', 'services'] });
      toast.success('Serviço atualizado.');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Erro ao atualizar serviço.');
    },
  });
}
