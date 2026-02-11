import { Check, Scissors } from 'lucide-react';
import { useBookingStore } from '../../store/bookingStore';
import { Button } from '../ui/Button';
import { PageSpinner } from '../ui/Spinner';
import { formatCurrency } from '../../lib/utils';
import { getServiceEmoji } from '../../lib/services';
import { useServices } from '../../hooks/useServices';

export function StepServicePicker() {
  const { service: selected, setService, nextStep, prevStep } = useBookingStore();
  const { data: services, isLoading } = useServices();

  return (
    <div className="space-y-4">
      {isLoading ? (
        <PageSpinner />
      ) : (
        <div className="space-y-3">
          {services?.map((s) => (
            <button
              key={s.key}
              onClick={() => setService(s)}
              className={`w-full text-left p-4 rounded-2xl border transition-all duration-150 ${
                selected?.key === s.key
                  ? 'border-amber-500 bg-amber-500/10'
                  : 'border-gray-700 bg-gray-800/50 hover:border-gray-600 hover:bg-gray-800'
              }`}
            >
              <div className="flex items-center gap-4">
                <span className="text-3xl">{getServiceEmoji(s.key)}</span>
                <div className="flex-1">
                  <p className="font-semibold text-white">{s.name}</p>
                  <p className="text-sm text-gray-400 mt-0.5">{s.durationMinutes} minutos</p>
                  {s.description && (
                    <p className="text-xs text-gray-500 mt-0.5 truncate">{s.description}</p>
                  )}
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-bold text-amber-400">{formatCurrency(s.price)}</p>
                  {selected?.key === s.key && (
                    <div className="w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center ml-auto mt-1">
                      <Check size={14} className="text-gray-950" />
                    </div>
                  )}
                </div>
              </div>
            </button>
          ))}
          {!services?.length && (
            <div className="text-center py-10 text-gray-500">
              <Scissors size={32} className="mx-auto mb-2 opacity-30" />
              <p>Nenhum serviço disponível.</p>
            </div>
          )}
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
