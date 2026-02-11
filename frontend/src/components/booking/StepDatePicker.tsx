import { useState } from 'react';
import { format, addDays, startOfToday, isSunday, isSameDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useBookingStore } from '../../store/bookingStore';
import { Button } from '../ui/Button';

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

export function StepDatePicker() {
  const { date: selectedDate, setDate, nextStep, prevStep } = useBookingStore();
  const [weekOffset, setWeekOffset] = useState(0);

  const allDates = generateDates();
  const DAYS_PER_PAGE = 7;
  const visibleDates = allDates.slice(weekOffset * DAYS_PER_PAGE, (weekOffset + 1) * DAYS_PER_PAGE);
  const maxOffset = Math.floor((allDates.length - 1) / DAYS_PER_PAGE);

  return (
    <div className="space-y-5">
      {/* Week navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setWeekOffset(Math.max(0, weekOffset - 1))}
          disabled={weekOffset === 0}
          className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 disabled:opacity-30 transition-colors"
        >
          <ChevronLeft size={20} />
        </button>
        <span className="text-sm text-gray-400 font-medium capitalize">
          {visibleDates[0] && format(visibleDates[0], "MMMM yyyy", { locale: ptBR })}
        </span>
        <button
          onClick={() => setWeekOffset(Math.min(maxOffset, weekOffset + 1))}
          disabled={weekOffset >= maxOffset}
          className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 disabled:opacity-30 transition-colors"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-1.5">
        {visibleDates.map((date) => {
          const isSelected = selectedDate
            ? isSameDay(date, new Date(selectedDate + 'T12:00:00'))
            : false;
          const dayLabel = format(date, 'EEE', { locale: ptBR }).slice(0, 3);
          const dayNum = format(date, 'd');
          const isToday = isSameDay(date, startOfToday());

          return (
            <button
              key={date.toISOString()}
              onClick={() => setDate(format(date, 'yyyy-MM-dd'))}
              className={`flex flex-col items-center gap-1 py-2.5 px-1 rounded-xl transition-all duration-150 ${
                isSelected
                  ? 'bg-amber-500 text-gray-950'
                  : isToday
                  ? 'border border-amber-500/50 text-amber-400 hover:bg-gray-800'
                  : 'text-gray-300 hover:bg-gray-800'
              }`}
            >
              <span className={`text-xs font-medium uppercase ${isSelected ? 'text-gray-800' : 'text-gray-500'}`}>
                {dayLabel}
              </span>
              <span className="text-lg font-bold leading-none">{dayNum}</span>
            </button>
          );
        })}
      </div>

      {selectedDate && (
        <div className="bg-gray-800/50 rounded-xl p-3 text-center">
          <p className="text-sm text-gray-400">Data selecionada:</p>
          <p className="font-semibold text-white capitalize">
            {format(new Date(selectedDate + 'T12:00:00'), "EEEE, dd 'de' MMMM", { locale: ptBR })}
          </p>
        </div>
      )}

      <div className="flex gap-3">
        <Button variant="secondary" onClick={prevStep} className="flex-1">
          Voltar
        </Button>
        <Button disabled={!selectedDate} onClick={nextStep} className="flex-1">
          Continuar
        </Button>
      </div>
    </div>
  );
}
