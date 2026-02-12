import { useState } from 'react';
import { Plus, Pencil, Eye, EyeOff } from 'lucide-react';
import { useAdminServices, useAdminCreateService, useAdminUpdateService } from '../../hooks/useServices';
import { Button } from '../ui/Button';
import { PageSpinner } from '../ui/Spinner';
import { formatCurrency } from '../../lib/utils';
import { getServiceEmoji } from '../../lib/services';
import type { Service } from '../../api/services.api';

interface ServiceFormData {
  key: string;
  name: string;
  description: string;
  durationMinutes: number;
  price: number;
}

const emptyForm = (): ServiceFormData => ({
  key: '',
  name: '',
  description: '',
  durationMinutes: 30,
  price: 0,
});

export function AdminServicesTab() {
  const { data: services, isLoading } = useAdminServices();
  const { mutate: createService, isPending: creating } = useAdminCreateService();
  const { mutate: updateService, isPending: updating } = useAdminUpdateService();

  const [showForm, setShowForm] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [form, setForm] = useState<ServiceFormData>(emptyForm());

  const inputClass =
    'w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500';

  function openCreate() {
    setForm(emptyForm());
    setEditingService(null);
    setShowForm(true);
  }

  function openEdit(svc: Service) {
    setForm({
      key: svc.key,
      name: svc.name,
      description: svc.description ?? '',
      durationMinutes: svc.durationMinutes,
      price: svc.price,
    });
    setEditingService(svc);
    setShowForm(true);
  }

  function handleSave() {
    if (editingService) {
      updateService(
        {
          id: editingService.id,
          data: {
            name: form.name.trim(),
            description: form.description.trim() || undefined,
            durationMinutes: form.durationMinutes,
            price: form.price,
          },
        },
        { onSuccess: () => setShowForm(false) }
      );
    } else {
      createService(
        {
          key: form.key.trim().toUpperCase().replace(/\s+/g, '_'),
          name: form.name.trim(),
          description: form.description.trim() || undefined,
          durationMinutes: form.durationMinutes,
          price: form.price,
        },
        { onSuccess: () => setShowForm(false) }
      );
    }
  }

  function toggleActive(svc: Service) {
    updateService({ id: svc.id, data: { isActive: !svc.isActive } });
  }

  const isValid = form.name.trim().length >= 2 && (!editingService ? form.key.trim().length >= 1 : true) && form.durationMinutes >= 5 && form.price >= 0;

  if (isLoading) return <PageSpinner />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-400">{services?.length ?? 0} serviços cadastrados</p>
        <Button onClick={openCreate} className="flex items-center gap-2 text-sm px-4 py-2">
          <Plus size={16} /> Novo Serviço
        </Button>
      </div>

      {/* Create/Edit form */}
      {showForm && (
        <div className="card p-5 space-y-4 border border-amber-500/30">
          <h3 className="font-semibold text-white">
            {editingService ? 'Editar Serviço' : 'Novo Serviço'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {!editingService && (
              <div className="space-y-1.5">
                <label className="text-xs text-gray-500 uppercase tracking-wider">
                  Chave interna *
                  <span className="normal-case ml-1 text-gray-600">(ex: HIDRATACAO)</span>
                </label>
                <input
                  value={form.key}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, key: e.target.value.toUpperCase().replace(/\s+/g, '_') }))
                  }
                  placeholder="MINHA_CHAVE"
                  className={inputClass}
                />
              </div>
            )}
            <div className="space-y-1.5">
              <label className="text-xs text-gray-500 uppercase tracking-wider">Nome *</label>
              <input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Ex: Hidratação Capilar"
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-gray-500 uppercase tracking-wider">Duração (minutos) *</label>
              <input
                type="number"
                min={5}
                max={480}
                value={form.durationMinutes}
                onChange={(e) => setForm((f) => ({ ...f, durationMinutes: Number(e.target.value) }))}
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-gray-500 uppercase tracking-wider">Preço (R$) *</label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) }))}
                className={inputClass}
              />
            </div>
            <div className={`space-y-1.5 ${!editingService ? 'sm:col-span-2' : 'sm:col-span-2'}`}>
              <label className="text-xs text-gray-500 uppercase tracking-wider">Descrição</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Descreva o serviço..."
                rows={2}
                className={`${inputClass} resize-none`}
              />
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            <Button variant="secondary" onClick={() => setShowForm(false)} className="flex-1">
              Cancelar
            </Button>
            <Button
              onClick={handleSave}
              loading={creating || updating}
              disabled={!isValid}
              className="flex-1"
            >
              {editingService ? 'Salvar' : 'Criar'}
            </Button>
          </div>
        </div>
      )}

      {/* Services list */}
      <div className="space-y-3">
        {services?.map((svc) => (
          <div
            key={svc.id}
            className={`card p-4 ${!svc.isActive ? 'opacity-60' : ''}`}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl flex-shrink-0">{getServiceEmoji(svc.key)}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-white">{svc.name}</p>
                  <span className="text-xs text-gray-600 font-mono bg-gray-800 px-1.5 py-0.5 rounded">
                    {svc.key}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${
                    svc.isActive
                      ? 'bg-green-500/10 text-green-400 border-green-500/30'
                      : 'bg-red-500/10 text-red-400 border-red-500/30'
                  }`}>
                    {svc.isActive ? 'Ativo' : 'Inativo'}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                  <span>{svc.durationMinutes} min</span>
                  <span className="text-amber-400 font-medium">{formatCurrency(svc.price)}</span>
                  {svc.description && <span className="truncate hidden sm:inline">{svc.description}</span>}
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => openEdit(svc)}
                  className="text-gray-400 hover:text-amber-400 transition-colors"
                  title="Editar"
                >
                  <Pencil size={15} />
                </button>
                <button
                  onClick={() => toggleActive(svc)}
                  className={`transition-colors ${
                    svc.isActive
                      ? 'text-gray-400 hover:text-red-400'
                      : 'text-gray-400 hover:text-green-400'
                  }`}
                  title={svc.isActive ? 'Desativar' : 'Ativar'}
                >
                  {svc.isActive ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
          </div>
        ))}

        {!services?.length && (
          <div className="text-center py-12 text-gray-500">
            <p>Nenhum serviço cadastrado.</p>
          </div>
        )}
      </div>
    </div>
  );
}
