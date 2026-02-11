import { useBookingStore } from '../../store/bookingStore';
import { useBarberSlots } from '../../hooks/useBarbers';
import { Button } from '../ui/Button';
import { Spinner } from '../ui/Spinner';
import { RefreshCw } from 'lucide-react';

export function StepTimePicker() {
  const { barber, service, date, time: selected, setTime, nextStep, prevStep } = useBookingStore();
  const { data: slots, isLoading, refetch } = useBarberSlots(barber?.id ?? null, date, service?.key ?? null);

  const availableSlots = slots?.filter((s) => s.available) ?? [];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-400">
          {availableSlots.length} horários disponíveis
        </p>
        <button
          onClick={() => refetch()}
          className="flex items-center gap-1.5 text-sm text-amber-400 hover:text-amber-300 transition-colors"
        >
          <RefreshCw size={14} />
          Atualizar
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-10">
          <Spinner />
        </div>
      ) : slots?.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-gray-500">Nenhum horário disponível para esta data.</p>
          <p className="text-sm text-gray-600 mt-1">Tente outra data ou barbeiro.</p>
        </div>
      ) : (
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
          {slots?.map((slot) => (
            <button
              key={slot.time}
              disabled={!slot.available}
              onClick={() => slot.available && setTime(slot.time)}
              className={`py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                selected === slot.time
                  ? 'bg-amber-500 text-gray-950 shadow-lg shadow-amber-500/20'
                  : slot.available
                  ? 'bg-gray-800 text-gray-200 hover:bg-gray-700 hover:text-white'
                  : 'bg-gray-800/40 text-gray-600 cursor-not-allowed line-through'
              }`}
            >
              {slot.time}
            </button>
          ))}
        </div>
      )}

      <div className="flex gap-3">
        <Button variant="secondary" onClick={prevStep} className="flex-1">
          Voltar
        </Button>
        <Button disabled={!selected} onClick={nextStep} className="flex-1">
          Continuar
        </Button>
      </div>
    </div>
  );
}
