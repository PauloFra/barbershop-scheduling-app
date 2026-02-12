import { useState } from 'react';
import { Plus, Pencil, UserCheck, UserX, ChevronDown, ChevronUp } from 'lucide-react';
import { useAdminBarbers, useAdminCreateBarber, useAdminUpdateBarber, useAdminDeleteBarber } from '../../hooks/useBarbers';
import { Button } from '../ui/Button';
import { PageSpinner } from '../ui/Spinner';
import type { Barber, BarberSchedule } from '../../api/barbers.api';

const DAY_NAMES = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

interface BarberFormData {
  name: string;
  bio: string;
  avatarUrl: string;
}

interface ScheduleRow {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isWorking: boolean;
}

const defaultSchedules = (): ScheduleRow[] =>
  Array.from({ length: 7 }, (_, i) => ({
    dayOfWeek: i,
    startTime: '08:00',
    endTime: '19:00',
    isWorking: i !== 0,
  }));

function buildSchedules(existing: BarberSchedule[]): ScheduleRow[] {
  return Array.from({ length: 7 }, (_, i) => {
    const s = existing.find((e) => e.dayOfWeek === i);
    return s
      ? { dayOfWeek: i, startTime: s.startTime, endTime: s.endTime, isWorking: s.isWorking }
      : { dayOfWeek: i, startTime: '08:00', endTime: '19:00', isWorking: i !== 0 };
  });
}

export function AdminBarbersTab() {
  const { data: barbers, isLoading } = useAdminBarbers();
  const { mutate: createBarber, isPending: creating } = useAdminCreateBarber();
  const { mutate: updateBarber, isPending: updating } = useAdminUpdateBarber();
  const { mutate: deleteBarber } = useAdminDeleteBarber();

  const [showCreate, setShowCreate] = useState(false);
  const [editingBarber, setEditingBarber] = useState<Barber | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [form, setForm] = useState<BarberFormData>({ name: '', bio: '', avatarUrl: '' });
  const [schedules, setSchedules] = useState<ScheduleRow[]>(defaultSchedules());

  const inputClass =
    'w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500';

  function openCreate() {
    setForm({ name: '', bio: '', avatarUrl: '' });
    setSchedules(defaultSchedules());
    setEditingBarber(null);
    setShowCreate(true);
  }

  function openEdit(barber: Barber) {
    setForm({ name: barber.name, bio: barber.bio ?? '', avatarUrl: barber.avatarUrl ?? '' });
    setSchedules(buildSchedules(barber.barberSchedules ?? []));
    setEditingBarber(barber);
    setShowCreate(true);
  }

  function handleSave() {
    const payload = {
      name: form.name.trim(),
      bio: form.bio.trim() || undefined,
      avatarUrl: form.avatarUrl.trim() || undefined,
      schedules,
    };

    if (editingBarber) {
      updateBarber(
        { id: editingBarber.id, data: payload },
        { onSuccess: () => setShowCreate(false) }
      );
    } else {
      createBarber(
        { name: payload.name, bio: payload.bio, avatarUrl: payload.avatarUrl },
        { onSuccess: () => setShowCreate(false) }
      );
    }
  }

  function updateSchedule(day: number, field: keyof ScheduleRow, value: string | boolean) {
    setSchedules((prev) =>
      prev.map((s) => (s.dayOfWeek === day ? { ...s, [field]: value } : s))
    );
  }

  if (isLoading) return <PageSpinner />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-400">{barbers?.length ?? 0} barbeiros cadastrados</p>
        <Button onClick={openCreate} className="flex items-center gap-2 text-sm px-4 py-2">
          <Plus size={16} /> Novo Barbeiro
        </Button>
      </div>

      {/* Create/Edit form */}
      {showCreate && (
        <div className="card p-5 space-y-4 border border-amber-500/30">
          <h3 className="font-semibold text-white">
            {editingBarber ? 'Editar Barbeiro' : 'Novo Barbeiro'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs text-gray-500 uppercase tracking-wider">Nome *</label>
              <input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Ex: Carlos Silva"
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-gray-500 uppercase tracking-wider">URL do Avatar</label>
              <input
                value={form.avatarUrl}
                onChange={(e) => setForm((f) => ({ ...f, avatarUrl: e.target.value }))}
                placeholder="https://..."
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs text-gray-500 uppercase tracking-wider">Bio</label>
              <textarea
                value={form.bio}
                onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                placeholder="Especialidade do barbeiro..."
                rows={2}
                className={`${inputClass} resize-none`}
              />
            </div>
          </div>

          {/* Schedules (only when editing) */}
          {editingBarber && (
            <div className="space-y-2">
              <label className="text-xs text-gray-500 uppercase tracking-wider">Horários por dia</label>
              <div className="space-y-2">
                {schedules.map((s) => (
                  <div key={s.dayOfWeek} className="flex items-center gap-3 text-sm">
                    <div className="w-8 text-gray-400 font-medium">{DAY_NAMES[s.dayOfWeek]}</div>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={s.isWorking}
                        onChange={(e) => updateSchedule(s.dayOfWeek, 'isWorking', e.target.checked)}
                        className="accent-amber-500"
                      />
                      <span className="text-gray-400 text-xs">Trabalha</span>
                    </label>
                    {s.isWorking && (
                      <>
                        <input
                          type="time"
                          value={s.startTime}
                          onChange={(e) => updateSchedule(s.dayOfWeek, 'startTime', e.target.value)}
                          className="bg-gray-900 border border-gray-700 rounded-lg px-2 py-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                        />
                        <span className="text-gray-600">–</span>
                        <input
                          type="time"
                          value={s.endTime}
                          onChange={(e) => updateSchedule(s.dayOfWeek, 'endTime', e.target.value)}
                          className="bg-gray-900 border border-gray-700 rounded-lg px-2 py-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                        />
                      </>
                    )}
                    {!s.isWorking && <span className="text-gray-600 text-xs">Folga</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <Button variant="secondary" onClick={() => setShowCreate(false)} className="flex-1">
              Cancelar
            </Button>
            <Button
              onClick={handleSave}
              loading={creating || updating}
              disabled={!form.name.trim()}
              className="flex-1"
            >
              {editingBarber ? 'Salvar' : 'Criar'}
            </Button>
          </div>
        </div>
      )}

      {/* Barber list */}
      <div className="space-y-3">
        {barbers?.map((barber) => (
          <div
            key={barber.id}
            className={`card p-4 ${!barber.isActive ? 'opacity-60' : ''}`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-amber-700 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-gray-950 font-bold text-sm">{barber.name.charAt(0)}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-white truncate">{barber.name}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${
                    barber.isActive
                      ? 'bg-green-500/10 text-green-400 border-green-500/30'
                      : 'bg-red-500/10 text-red-400 border-red-500/30'
                  }`}>
                    {barber.isActive ? 'Ativo' : 'Inativo'}
                  </span>
                </div>
                {barber.bio && (
                  <p className="text-xs text-gray-500 truncate mt-0.5">{barber.bio}</p>
                )}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => setExpandedId(expandedId === barber.id ? null : barber.id)}
                  className="text-gray-500 hover:text-gray-300 transition-colors"
                  title="Ver horários"
                >
                  {expandedId === barber.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                <button
                  onClick={() => openEdit(barber)}
                  className="text-gray-400 hover:text-amber-400 transition-colors"
                  title="Editar"
                >
                  <Pencil size={15} />
                </button>
                {barber.isActive ? (
                  <button
                    onClick={() => deleteBarber(barber.id)}
                    className="text-gray-400 hover:text-red-400 transition-colors"
                    title="Desativar"
                  >
                    <UserX size={15} />
                  </button>
                ) : (
                  <button
                    onClick={() => updateBarber({ id: barber.id, data: { isActive: true } })}
                    className="text-gray-400 hover:text-green-400 transition-colors"
                    title="Reativar"
                  >
                    <UserCheck size={15} />
                  </button>
                )}
              </div>
            </div>

            {/* Expanded schedules */}
            {expandedId === barber.id && barber.barberSchedules && (
              <div className="mt-3 pt-3 border-t border-gray-800 grid grid-cols-2 sm:grid-cols-4 gap-2">
                {barber.barberSchedules.map((s) => (
                  <div key={s.dayOfWeek} className="text-xs">
                    <span className="text-gray-500 font-medium">{DAY_NAMES[s.dayOfWeek]}: </span>
                    {s.isWorking
                      ? <span className="text-gray-300">{s.startTime}–{s.endTime}</span>
                      : <span className="text-gray-600">Folga</span>
                    }
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        {!barbers?.length && (
          <div className="text-center py-12 text-gray-500">
            <p>Nenhum barbeiro cadastrado.</p>
          </div>
        )}
      </div>
    </div>
  );
}
