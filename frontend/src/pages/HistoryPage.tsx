import { useState, useEffect } from 'react';
import { Clock, CalendarPlus, Search, Phone } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useMyAppointments } from '../hooks/useAppointments';
import { AppointmentCard } from '../components/appointments/AppointmentCard';
import { PageSpinner } from '../components/ui/Spinner';
import { Button } from '../components/ui/Button';
import { getAppointmentsByPhone } from '../api/appointments.api';
import { useAuthStore } from '../store/authStore';
import { formatPhone } from '../lib/utils';
import type { Appointment } from '../api/appointments.api';

type Tab = 'upcoming' | 'past' | 'cancelled';

function filterAppointments(appointments: Appointment[], tab: Tab) {
  const now = new Date();
  switch (tab) {
    case 'upcoming':
      return appointments.filter(
        (a) => ['PENDING', 'CONFIRMED'].includes(a.status) && new Date(a.startsAt) >= now
      );
    case 'past':
      return appointments.filter(
        (a) => a.status === 'COMPLETED' || (new Date(a.startsAt) < now && a.status !== 'CANCELLED')
      );
    case 'cancelled':
      return appointments.filter((a) => a.status === 'CANCELLED' || a.status === 'NO_SHOW');
  }
}

// ── Authenticated view ────────────────────────────────────────────────────────

function AuthenticatedHistory() {
  const [tab, setTab] = useState<Tab>('upcoming');
  const { data: appointments, isLoading } = useMyAppointments();

  const filtered = appointments ? filterAppointments(appointments, tab) : [];

  const tabs: { key: Tab; label: string }[] = [
    { key: 'upcoming', label: 'Próximos' },
    { key: 'past', label: 'Anteriores' },
    { key: 'cancelled', label: 'Cancelados' },
  ];

  return (
    <>
      <div className="flex gap-1 bg-gray-800/50 rounded-xl p-1 mb-6">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${
              tab === t.key
                ? 'bg-gray-700 text-white shadow'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <PageSpinner />
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 bg-gray-800 rounded-2xl flex items-center justify-center mb-4">
            <Clock size={28} className="text-gray-600" />
          </div>
          <p className="text-gray-400 font-medium">
            {tab === 'upcoming' ? 'Nenhum agendamento próximo' :
             tab === 'past' ? 'Nenhum histórico disponível' :
             'Nenhum cancelamento'}
          </p>
          {tab === 'upcoming' && (
            <Link
              to="/book"
              className="mt-4 flex items-center gap-2 text-sm text-amber-400 hover:text-amber-300 font-medium transition-colors"
            >
              <CalendarPlus size={16} />
              Fazer agendamento
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((a) => (
            <AppointmentCard key={a.id} appointment={a} />
          ))}
        </div>
      )}
    </>
  );
}

// ── Guest view ────────────────────────────────────────────────────────────────

function GuestHistory() {
  const [searchParams] = useSearchParams();
  const [phone, setPhone] = useState(() => formatPhone(searchParams.get('phone') ?? ''));
  const [appointments, setAppointments] = useState<Appointment[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const phoneDigits = phone.replace(/\D/g, '');

  // Auto-search if phone came from query param (redirect after booking)
  useEffect(() => {
    const paramPhone = searchParams.get('phone') ?? '';
    const digits = paramPhone.replace(/\D/g, '');
    if (digits.length >= 10) {
      handleSearch(digits);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSearch(rawPhone?: string) {
    const digits = rawPhone ?? phoneDigits;
    if (digits.length < 10) return;
    setLoading(true);
    setSearched(false);
    try {
      const data = await getAppointmentsByPhone(digits);
      setAppointments(data);
      setSearched(true);
    } catch {
      setAppointments([]);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* Phone search form */}
      <div className="card p-4 mb-6">
        <p className="text-sm text-gray-400 mb-3 flex items-center gap-2">
          <Phone size={14} />
          Digite seu celular para ver seus agendamentos
        </p>
        <div className="flex gap-2">
          <input
            value={phone}
            onChange={(e) => setPhone(formatPhone(e.target.value))}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="(11) 99999-8888"
            type="tel"
            className="flex-1 bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
          <Button
            onClick={() => handleSearch()}
            loading={loading}
            disabled={phoneDigits.length < 10}
            className="px-4 flex items-center gap-2"
          >
            <Search size={16} />
            Buscar
          </Button>
        </div>
      </div>

      {/* Results */}
      {loading && <PageSpinner />}

      {!loading && searched && appointments !== null && (
        appointments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 bg-gray-800 rounded-2xl flex items-center justify-center mb-4">
              <Clock size={28} className="text-gray-600" />
            </div>
            <p className="text-gray-400 font-medium">Nenhum agendamento encontrado para este celular.</p>
            <Link
              to="/book"
              className="mt-4 flex items-center gap-2 text-sm text-amber-400 hover:text-amber-300 font-medium transition-colors"
            >
              <CalendarPlus size={16} />
              Fazer agendamento
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {appointments.map((a) => (
              <AppointmentCard key={a.id} appointment={a} />
            ))}
          </div>
        )
      )}

      {!loading && !searched && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 bg-gray-800 rounded-2xl flex items-center justify-center mb-4">
            <Phone size={28} className="text-gray-600" />
          </div>
          <p className="text-gray-400 font-medium">Insira seu celular para ver seus agendamentos</p>
          <Link
            to="/book"
            className="mt-4 flex items-center gap-2 text-sm text-amber-400 hover:text-amber-300 font-medium transition-colors"
          >
            <CalendarPlus size={16} />
            Fazer agendamento
          </Link>
        </div>
      )}
    </>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export function HistoryPage() {
  const user = useAuthStore((s) => s.user);

  return (
    <div className="page-container">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-amber-500/20 border border-amber-500/30 rounded-xl flex items-center justify-center">
          <Clock size={20} className="text-amber-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Histórico</h1>
          <p className="text-sm text-gray-400">Seus agendamentos</p>
        </div>
      </div>

      {user ? <AuthenticatedHistory /> : <GuestHistory />}
    </div>
  );
}
