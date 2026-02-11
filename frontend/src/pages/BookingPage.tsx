import { Scissors } from 'lucide-react';
import { BookingWizard } from '../components/booking/BookingWizard';
import { useEffect } from 'react';
import { useBookingStore } from '../store/bookingStore';

export function BookingPage() {
  const reset = useBookingStore((s) => s.reset);

  useEffect(() => {
    reset();
  }, []);

  return (
    <div className="page-container">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-amber-500/20 border border-amber-500/30 rounded-xl flex items-center justify-center">
          <Scissors size={20} className="text-amber-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Agendar</h1>
          <p className="text-sm text-gray-400">Marque seu horário em poucos passos</p>
        </div>
      </div>

      <BookingWizard />
    </div>
  );
}
