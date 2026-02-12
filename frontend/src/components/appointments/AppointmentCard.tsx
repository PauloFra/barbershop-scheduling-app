import { useState } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Calendar, Clock, User, Scissors, X } from 'lucide-react';
import { StatusBadge } from '../ui/Badge';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { findService } from '../../lib/services';
import { formatCurrency } from '../../lib/utils';
import { useCancelAppointment } from '../../hooks/useAppointments';
import { useServices } from '../../hooks/useServices';
import type { Appointment } from '../../api/appointments.api';

interface Props {
  appointment: Appointment;
  showUser?: boolean;
}

export function AppointmentCard({ appointment, showUser = false }: Props) {
  const [showCancel, setShowCancel] = useState(false);
  const { mutate: cancel, isPending } = useCancelAppointment();
  const { data: services } = useServices();

  const svc = services ? findService(services, appointment.service) : null;
  const serviceName = svc?.name ?? appointment.service;
  const serviceDuration = svc?.durationMinutes;
  const servicePrice = svc?.price;

  const startsAt = new Date(appointment.startsAt);
  const canCancel = ['PENDING', 'CONFIRMED'].includes(appointment.status) && startsAt > new Date();

  const dateStr = format(startsAt, "EEE, dd 'de' MMM", { locale: ptBR });
  const timeStr = format(startsAt, 'HH:mm', { locale: ptBR });

  return (
    <>
      <div className="card p-4 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-amber-700 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-gray-950 font-bold">
                {appointment.barber.name.charAt(0)}
              </span>
            </div>
            <div>
              <p className="font-semibold text-white">{appointment.barber.name}</p>
              {showUser && appointment.user && (
                <p className="text-xs text-gray-400 flex items-center gap-1">
                  <User size={12} />
                  {appointment.user.name}
                </p>
              )}
            </div>
          </div>
          <StatusBadge status={appointment.status} />
        </div>

        {/* Details */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2 text-gray-400">
            <Scissors size={14} className="flex-shrink-0" />
            <span className="truncate">{serviceName}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-400">
            <Clock size={14} className="flex-shrink-0" />
            <span>{serviceDuration ? `${serviceDuration} min` : '—'}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-400">
            <Calendar size={14} className="flex-shrink-0" />
            <span className="capitalize">{dateStr}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-400">
            <Clock size={14} className="flex-shrink-0" />
            <span>{timeStr}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-1 border-t border-gray-800">
          <span className="font-bold text-amber-400">
            {servicePrice !== undefined ? formatCurrency(servicePrice) : '—'}
          </span>
          {canCancel && (
            <button
              onClick={() => setShowCancel(true)}
              className="flex items-center gap-1.5 text-sm text-red-400 hover:text-red-300 transition-colors"
            >
              <X size={14} />
              Cancelar
            </button>
          )}
        </div>
      </div>

      {/* Cancel modal */}
      <Modal
        open={showCancel}
        onClose={() => setShowCancel(false)}
        title="Cancelar agendamento?"
      >
        <div className="space-y-4">
          <p className="text-gray-400 text-sm">
            Tem certeza que deseja cancelar o agendamento com <strong className="text-white">{appointment.barber.name}</strong> em{' '}
            <strong className="text-white capitalize">{dateStr}</strong> às <strong className="text-white">{timeStr}</strong>?
          </p>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setShowCancel(false)} className="flex-1">
              Manter
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              loading={isPending}
              onClick={() => cancel(appointment.id, { onSuccess: () => setShowCancel(false) })}
            >
              Cancelar
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
