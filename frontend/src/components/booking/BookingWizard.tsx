import { useBookingStore } from '../../store/bookingStore';
import { StepBarberPicker } from './StepBarberPicker';
import { StepServicePicker } from './StepServicePicker';
import { StepDateTimePicker } from './StepDateTimePicker';
import { StepConfirmation } from './StepConfirmation';

const STEPS = [
  { label: 'Barbeiro', short: '1' },
  { label: 'Serviço', short: '2' },
  { label: 'Data & Hora', short: '3' },
  { label: 'Confirmar', short: '4' },
];

export function BookingWizard() {
  const step = useBookingStore((s) => s.step);

  return (
    <div className="space-y-6">
      {/* Step indicator */}
      <div className="flex items-center">
        {STEPS.map((s, i) => {
          const num = i + 1;
          const isActive = step === num;
          const isDone = step > num;

          return (
            <div key={s.label} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                    isDone
                      ? 'bg-amber-500 text-gray-950'
                      : isActive
                      ? 'bg-amber-500/20 border-2 border-amber-500 text-amber-400'
                      : 'bg-gray-800 text-gray-500'
                  }`}
                >
                  {isDone ? '✓' : s.short}
                </div>
                <span
                  className={`text-xs font-medium hidden sm:block ${
                    isActive ? 'text-amber-400' : isDone ? 'text-gray-400' : 'text-gray-600'
                  }`}
                >
                  {s.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-2 transition-colors ${
                    isDone ? 'bg-amber-500' : 'bg-gray-700'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Step title */}
      <div>
        <h2 className="text-xl font-bold text-white">
          {step === 1 && 'Escolha o Barbeiro'}
          {step === 2 && 'Escolha o Serviço'}
          {step === 3 && 'Data & Horário'}
          {step === 4 && 'Confirmar Agendamento'}
        </h2>
        <p className="text-sm text-gray-400 mt-0.5">Passo {step} de {STEPS.length}</p>
      </div>

      {/* Step content */}
      {step === 1 && <StepBarberPicker />}
      {step === 2 && <StepServicePicker />}
      {step === 3 && <StepDateTimePicker />}
      {step === 4 && <StepConfirmation />}
    </div>
  );
}
