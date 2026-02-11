import { useState } from 'react';
import { format, addDays, startOfToday, isSunday, isSameDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, RefreshCw, Sunrise, Sunset } from 'lucide-react';
import { useBookingStore } from '../../store/bookingStore';
import { useBarberSlots } from '../../hooks/useBarbers';
import { Button } from '../ui/Button';
import { Spinner } from '../ui/Spinner';
import type { TimeSlot } from '../../api/barbers.api';

const MAX_DAYS_AHEAD = 30;

function generateDates() {
  const today = startOfToday();
  const dates: Date[] = [];
  for (let i = 0; i <= MAX_DAYS_AHEAD; i++) {
    const d = addDays(today, i);
    if (!isSunday(d)) dates.push(d);
  }
  return dates;
}

function SlotButton({
  slot,
  selected,
  onSelect,
}: {
  slot: TimeSlot;
  selected: boolean;
  onSelect: (t: string) => void;
}) {
  return (
    <button
      disabled={!slot.available}
      onClick={() => slot.available && onSelect(slot.time)}
      className={`py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 ${
        selected
          ? 'bg-amber-500 text-gray-950 shadow-md shadow-amber-500/30 scale-[1.04]'
          : slot.available
          ? 'bg-gray-900 text-gray-200 hover:bg-gray-700 hover:text-white border border-transparent hover:border-gray-600'
          : 'bg-gray-900/30 text-gray-600 cursor-not-allowed line-through decoration-gray-700 text-xs'
      }`}
    >
      {slot.time}
    </button>
  );
}

export function StepDateTimePicker() {
  const {
    barber,
    service,
    date: selectedDate,
    time: selectedTime,
    setDate,
    setTime,
    nextStep,
    prevStep,
  } = useBookingStore();

  const [weekOffset, setWeekOffset] = useState(0);

  const allDates = generateDates();
  const DAYS_PER_PAGE = 7;
  const visibleDates = allDates.slice(
    weekOffset * DAYS_PER_PAGE,
    (weekOffset + 1) * DAYS_PER_PAGE
  );
  const maxOffset = Math.floor((allDates.length - 1) / DAYS_PER_PAGE);

  const { data: slots, isLoading: slotsLoading, refetch } = useBarberSlots(
    barber?.id ?? null,
    selectedDate,
    service?.key ?? null
  );

  const morningSlots = slots?.filter((s) => s.time < '12:00') ?? [];
  const afternoonSlots = slots?.filter((s) => s.time >= '12:00') ?? [];
  const availableCount = slots?.filter((s) => s.available).length ?? 0;

  const formattedDate = selectedDate
    ? format(new Date(selectedDate + 'T12:00:00'), "EEE, dd 'de' MMM", { locale: ptBR })
    : null;

  return (
    <div className="space-y-4">
      {/* ── Unified card ─────────────────────────────────── */}
      <div className="bg-gray-800/50 rounded-2xl border border-gray-700 overflow-hidden">

        {/* Header: selected date label + week navigation */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700/70">
          <div className="min-w-0 flex-1">
            {formattedDate ? (
              <p className="text-sm font-bold text-amber-400 capitalize">{formattedDate}</p>
            ) : (
              <p className="text-sm text-gray-500">Selecione uma data</p>
            )}
          </div>
          <div className="flex items-center gap-0.5 flex-shrink-0 ml-2">
            <span className="text-xs text-gray-500 capitalize mr-1">
              {visibleDates[0] && format(visibleDates[0], 'MMM yy', { locale: ptBR })}
            </span>
            <button
              onClick={() => setWeekOffset(Math.max(0, weekOffset - 1))}
              disabled={weekOffset === 0}
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 disabled:opacity-25 transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => setWeekOffset(Math.min(maxOffset, weekOffset + 1))}
              disabled={weekOffset >= maxOffset}
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 disabled:opacity-25 transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Day strip */}
        <div className="px-3 py-3 border-b border-gray-700/70 bg-gray-900/30">
          <div className="grid grid-cols-7 gap-1">
            {visibleDates.map((date) => {
              const isSelected = selectedDate
                ? isSameDay(date, new Date(selectedDate + 'T12:00:00'))
                : false;
              const isToday = isSameDay(date, startOfToday());

              return (
                <button
                  key={date.toISOString()}
                  onClick={() => setDate(format(date, 'yyyy-MM-dd'))}
                  className={`flex flex-col items-center gap-1 py-3 rounded-xl transition-all duration-150 ${
                    isSelected
                      ? 'bg-amber-500 shadow-lg shadow-amber-500/20'
                      : isToday
                      ? 'border border-amber-500/30 bg-amber-500/5 hover:bg-gray-700'
                      : 'hover:bg-gray-700/60'
                  }`}
                >
                  <span className={`text-[9px] font-bold uppercase tracking-wide ${
                    isSelected ? 'text-amber-900' : isToday ? 'text-amber-400' : 'text-gray-500'
                  }`}>
                    {format(date, 'EEE', { locale: ptBR }).slice(0, 3)}
                  </span>
                  <span className={`text-base font-black leading-none ${
                    isSelected ? 'text-gray-950' : isToday ? 'text-amber-400' : 'text-gray-200'
                  }`}>
                    {format(date, 'd')}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Time slots area */}
        <div className="px-4 py-4">
          {!selectedDate ? (
            <div className="py-8 text-center">
              <p className="text-gray-500 text-sm">Escolha uma data acima para ver os horários disponíveis</p>
            </div>
          ) : slotsLoading ? (
            <div className="flex justify-center py-8">
              <Spinner />
            </div>
          ) : !slots?.length ? (
            <div className="py-8 text-center">
              <p className="text-gray-400 font-medium text-sm">Sem horários disponíveis</p>
              <p className="text-gray-600 text-xs mt-1">Tente outra data ou barbeiro.</p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Count + refresh row */}
              <div className="flex items-center justify-between">
                <p className="text-xs text-gray-500">
                  <span className="text-white font-semibold">{availableCount}</span>{' '}
                  horário{availableCount !== 1 ? 's' : ''} livre{availableCount !== 1 ? 's' : ''}
                </p>
                <button
                  onClick={() => refetch()}
                  className="flex items-center gap-1 text-xs text-gray-500 hover:text-amber-400 transition-colors"
                >
                  <RefreshCw size={11} /> Atualizar
                </button>
              </div>

              {/* Morning slots */}
              {morningSlots.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 mb-2.5">
                    <Sunrise size={12} className="text-amber-400/50" />
                    <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">Manhã</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {morningSlots.map((slot) => (
                      <SlotButton
                        key={slot.time}
                        slot={slot}
                        selected={selectedTime === slot.time}
                        onSelect={setTime}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Afternoon slots */}
              {afternoonSlots.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 mb-2.5">
                    <Sunset size={12} className="text-orange-400/50" />
                    <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">Tarde</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {afternoonSlots.map((slot) => (
                      <SlotButton
                        key={slot.time}
                        slot={slot}
                        selected={selectedTime === slot.time}
                        onSelect={setTime}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <Button variant="secondary" onClick={prevStep} className="flex-1">
          Voltar
        </Button>
        <Button
          disabled={!selectedDate || !selectedTime}
          onClick={nextStep}
          className="flex-1"
        >
          {selectedDate && selectedTime ? `Continuar · ${selectedTime}` : 'Continuar'}
        </Button>
      </div>
    </div>
  );
}
