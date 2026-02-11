import { useState } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CalendarCheck, User, Scissors, Clock, MessageSquare, Phone, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useBookingStore } from '../../store/bookingStore';
import { Button } from '../ui/Button';
import { formatCurrency, formatPhone } from '../../lib/utils';
import { createAppointment, createGuestAppointment } from '../../api/appointments.api';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../store/authStore';

export function StepConfirmation() {
  const { barber, service, date, time, guestName, guestPhone, setGuestName, setGuestPhone, prevStep, reset } = useBookingStore();
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const isGuest = !user;

  const formattedDate = date
    ? format(new Date(date + 'T12:00:00'), "EEEE, dd 'de' MMMM", { locale: ptBR })
    : '';

  const guestPhoneDigits = guestPhone.replace(/\D/g, '');
  const guestValid = !isGuest || (guestName.trim().length >= 2 && guestPhoneDigits.length >= 10);

  const handleConfirm = async () => {
    if (!barber || !service || !date || !time) return;
    if (!guestValid) return;

    setLoading(true);
    try {
      if (isGuest) {
        await createGuestAppointment({
          guestName: guestName.trim(),
          guestPhone: guestPhoneDigits,
          barberId: barber.id,
          service: service.key,
          date,
          time,
          notes: notes || undefined,
        });
        qc.invalidateQueries({ queryKey: ['appointments'] });
        toast.success('Agendamento realizado! Guarde seu celular para consultar o histórico.');
        reset();
        navigate(`/history?phone=${encodeURIComponent(guestPhoneDigits)}`);
      } else {
        await createAppointment({
          barberId: barber.id,
          service: service.key,
          date,
          time,
          notes: notes || undefined,
        });
        qc.invalidateQueries({ queryKey: ['appointments'] });
        toast.success('Agendamento realizado com sucesso!');
        reset();
        navigate('/history');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erro ao confirmar agendamento.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">

      {/* ── Summary card ───────────────────────────────────── */}
      <div className="bg-gray-800/50 rounded-2xl border border-gray-700 overflow-hidden">
        <div className="bg-amber-500/8 border-b border-amber-500/15 px-4 py-3 flex items-center gap-2">
          <CalendarCheck size={16} className="text-amber-400" />
          <span className="font-semibold text-amber-400 text-sm">Resumo do Agendamento</span>
        </div>

        {/* Details grid */}
        <div className="grid grid-cols-3 divide-x divide-gray-700/60 border-b border-gray-700/60">
          <div className="px-3 py-3.5">
            <div className="flex items-center gap-1.5 mb-1">
              <User size={11} className="text-gray-500" />
              <p className="text-[10px] text-gray-500 uppercase tracking-wider">Barbeiro</p>
            </div>
            <p className="font-semibold text-white text-sm leading-tight">{barber?.name}</p>
          </div>
          <div className="px-3 py-3.5">
            <div className="flex items-center gap-1.5 mb-1">
              <Scissors size={11} className="text-gray-500" />
              <p className="text-[10px] text-gray-500 uppercase tracking-wider">Serviço</p>
            </div>
            <p className="font-semibold text-white text-sm leading-tight">{service?.name}</p>
            <p className="text-gray-500 text-xs mt-0.5">{service?.durationMinutes} min</p>
          </div>
          <div className="px-3 py-3.5">
            <div className="flex items-center gap-1.5 mb-1">
              <Clock size={11} className="text-gray-500" />
              <p className="text-[10px] text-gray-500 uppercase tracking-wider">Data & Hora</p>
            </div>
            <p className="font-semibold text-white text-sm leading-tight capitalize">
              {date ? format(new Date(date + 'T12:00:00'), "dd 'de' MMM", { locale: ptBR }) : ''}
            </p>
            <p className="text-gray-500 text-xs mt-0.5">{time}</p>
          </div>
        </div>

        {/* Full date + total */}
        <div className="px-4 py-3 flex items-center justify-between">
          <p className="text-xs text-gray-500 capitalize">{formattedDate}</p>
          <span className="text-xl font-black text-amber-400">
            {service && formatCurrency(service.price)}
          </span>
        </div>
      </div>

      {/* ── Guest form — only when not logged in ────────────── */}
      {isGuest && (
        <div className="space-y-3">
          {/* Badge */}
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold px-3 py-1 rounded-full">
              <ShieldCheck size={11} />
              Sem cadastro necessário
            </span>
            <span className="text-xs text-gray-600">Só nome e celular</span>
          </div>

          {/* Name input */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
              Nome completo
            </label>
            <div className="relative">
              <User
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
              />
              <input
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Seu nome"
                autoComplete="name"
                className="w-full bg-gray-900 border border-gray-700 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          {/* Phone input */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
              Celular{' '}
              <span className="text-gray-600 font-normal normal-case">
                · para consultar seus agendamentos depois
              </span>
            </label>
            <div className="relative">
              <Phone
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
              />
              <input
                type="tel"
                value={guestPhone}
                onChange={(e) => setGuestPhone(formatPhone(e.target.value))}
                placeholder="(11) 99999-8888"
                autoComplete="tel"
                className="w-full bg-gray-900 border border-gray-700 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
              />
            </div>
          </div>
        </div>
      )}

      {/* ── Notes ───────────────────────────────────────────── */}
      <div>
        <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
          <MessageSquare size={11} />
          Observações{' '}
          <span className="text-gray-600 font-normal normal-case">(opcional)</span>
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Ex: Prefiro degradê nas laterais..."
          rows={2}
          className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all resize-none text-sm"
        />
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <Button variant="secondary" onClick={prevStep} className="flex-1" disabled={loading}>
          Voltar
        </Button>
        <Button onClick={handleConfirm} loading={loading} disabled={!guestValid} className="flex-1">
          Confirmar Agendamento
        </Button>
      </div>
    </div>
  );
}
