import { Check, User } from 'lucide-react';
import { useBarbers } from '../../hooks/useBarbers';
import { useBookingStore } from '../../store/bookingStore';
import { Spinner } from '../ui/Spinner';
import { Button } from '../ui/Button';
import type { Barber } from '../../api/barbers.api';

export function StepBarberPicker() {
  const { data: barbers, isLoading } = useBarbers();
  const { barber: selected, setBarber, nextStep } = useBookingStore();

  const handleSelect = (b: Barber) => {
    setBarber(b);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {barbers?.map((b) => (
          <button
            key={b.id}
            onClick={() => handleSelect(b)}
            className={`w-full text-left p-4 rounded-2xl border transition-all duration-150 ${
              selected?.id === b.id
                ? 'border-amber-500 bg-amber-500/10'
                : 'border-gray-700 bg-gray-800/50 hover:border-gray-600 hover:bg-gray-800'
            }`}
          >
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0 ${
                selected?.id === b.id ? 'bg-amber-500' : 'bg-gray-700'
              }`}>
                {b.avatarUrl ? (
                  <img src={b.avatarUrl} alt={b.name} className="w-full h-full rounded-full object-cover" />
                ) : (
                  <span className={`font-bold text-xl ${selected?.id === b.id ? 'text-gray-950' : 'text-gray-300'}`}>
                    {b.name.charAt(0)}
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-white">{b.name}</p>
                {b.bio && <p className="text-sm text-gray-400 mt-0.5 line-clamp-2">{b.bio}</p>}
              </div>
              {selected?.id === b.id && (
                <div className="w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <Check size={14} className="text-gray-950" />
                </div>
              )}
            </div>
          </button>
        ))}
      </div>

      <Button
        fullWidth
        size="lg"
        disabled={!selected}
        onClick={nextStep}
      >
        Continuar
      </Button>
    </div>
  );
}
