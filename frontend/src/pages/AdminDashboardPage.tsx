import { useState } from 'react';
import { format } from 'date-fns';
import { LayoutDashboard, Calendar, Filter, Users, Scissors } from 'lucide-react';
import { useAdminAppointments, useAdminUpdateStatus } from '../hooks/useAppointments';
import { useBarbers } from '../hooks/useBarbers';
import { useServices } from '../hooks/useServices';
import { StatusBadge } from '../components/ui/Badge';
import { PageSpinner } from '../components/ui/Spinner';
import { AppointmentCard } from '../components/appointments/AppointmentCard';
import { AdminBarbersTab } from '../components/admin/AdminBarbersTab';
import { AdminServicesTab } from '../components/admin/AdminServicesTab';
import { findService } from '../lib/services';
import type { AppointmentStatus } from '../api/appointments.api';

const STATUS_OPTIONS: Array<{ value: AppointmentStatus | ''; label: string }> = [
  { value: '', label: 'Todos os status' },
  { value: 'PENDING', label: 'Aguardando' },
  { value: 'CONFIRMED', label: 'Confirmado' },
  { value: 'COMPLETED', label: 'Concluído' },
  { value: 'CANCELLED', label: 'Cancelado' },
  { value: 'NO_SHOW', label: 'Não compareceu' },
];

type Tab = 'appointments' | 'barbers' | 'services';

export function AdminDashboardPage() {
  const today = format(new Date(), 'yyyy-MM-dd');
  const [activeTab, setActiveTab] = useState<Tab>('appointments');
  const [date, setDate] = useState(today);
  const [barberId, setBarberId] = useState('');
  const [status, setStatus] = useState<AppointmentStatus | ''>('');

  const { data: barbers } = useBarbers();
  const { data: services } = useServices();
  const { data: appointments, isLoading } = useAdminAppointments({
    date: date || undefined,
    barberId: barberId || undefined,
    status: status || undefined,
  });

  const { mutate: updateStatus } = useAdminUpdateStatus();

  const selectClass = "bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500 w-full";

  const tabs: Array<{ id: Tab; label: string; icon: React.ReactNode }> = [
    { id: 'appointments', label: 'Agendamentos', icon: <LayoutDashboard size={16} /> },
    { id: 'barbers', label: 'Barbeiros', icon: <Users size={16} /> },
    { id: 'services', label: 'Serviços', icon: <Scissors size={16} /> },
  ];

  return (
    <div className="page-container max-w-4xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-amber-500/20 border border-amber-500/30 rounded-xl flex items-center justify-center">
          <LayoutDashboard size={20} className="text-amber-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Painel Admin</h1>
          <p className="text-sm text-gray-400">Gerencie sua barbearia</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-gray-800/60 rounded-xl mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-150 ${
              activeTab === tab.id
                ? 'bg-amber-500 text-gray-950'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab: Agendamentos */}
      {activeTab === 'appointments' && (
        <>
          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            {[
              { label: 'Total', count: appointments?.length ?? 0, color: 'text-white' },
              {
                label: 'Hoje',
                count: appointments?.filter((a) => a.startsAt.startsWith(today)).length ?? 0,
                color: 'text-amber-400',
              },
              {
                label: 'Pendentes',
                count: appointments?.filter((a) => a.status === 'PENDING').length ?? 0,
                color: 'text-blue-400',
              },
            ].map((s) => (
              <div key={s.label} className="card p-3 text-center">
                <p className={`text-2xl font-bold ${s.color}`}>{s.count}</p>
                <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="card p-4 mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Filter size={16} className="text-amber-400" />
              <span className="text-sm font-medium text-gray-300">Filtros</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs text-gray-500 uppercase tracking-wider flex items-center gap-1">
                  <Calendar size={12} /> Data
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className={selectClass}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-gray-500 uppercase tracking-wider">Barbeiro</label>
                <select value={barberId} onChange={(e) => setBarberId(e.target.value)} className={selectClass}>
                  <option value="">Todos os barbeiros</option>
                  {barbers?.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-gray-500 uppercase tracking-wider">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as AppointmentStatus | '')}
                  className={selectClass}
                >
                  {STATUS_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {isLoading ? (
            <PageSpinner />
          ) : !appointments || appointments.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-gray-500">Nenhum agendamento encontrado.</p>
            </div>
          ) : (
            <>
              <div className="hidden sm:block card overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-800">
                      <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Cliente</th>
                      <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Barbeiro</th>
                      <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Serviço</th>
                      <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Data/Hora</th>
                      <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/50">
                    {appointments.map((a) => (
                      <tr key={a.id} className="hover:bg-gray-800/30 transition-colors">
                        <td className="px-4 py-3">
                          <p className="font-medium text-white">{a.user?.name ?? a.guestName}</p>
                          <p className="text-xs text-gray-500">{a.user?.phone || a.user?.email || a.guestPhone}</p>
                        </td>
                        <td className="px-4 py-3 text-gray-300">{a.barber.name}</td>
                        <td className="px-4 py-3 text-gray-300">
                          {services ? (findService(services, a.service)?.name ?? a.service) : a.service}
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-gray-300">{format(new Date(a.startsAt), 'dd/MM')}</p>
                          <p className="text-xs text-gray-500">{format(new Date(a.startsAt), 'HH:mm')}</p>
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={a.status} />
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={a.status}
                            onChange={(e) => updateStatus({ id: a.id, status: e.target.value as AppointmentStatus })}
                            className="bg-gray-800 border border-gray-700 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                          >
                            {STATUS_OPTIONS.filter((o) => o.value).map((o) => (
                              <option key={o.value} value={o.value}>{o.label}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="sm:hidden space-y-3">
                {appointments.map((a) => (
                  <AppointmentCard key={a.id} appointment={a} showUser />
                ))}
              </div>
            </>
          )}
        </>
      )}

      {/* Tab: Barbeiros */}
      {activeTab === 'barbers' && <AdminBarbersTab />}

      {/* Tab: Serviços */}
      {activeTab === 'services' && <AdminServicesTab />}
    </div>
  );
}
