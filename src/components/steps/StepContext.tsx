import { useState } from 'react';
import { Plus } from 'lucide-react';
import { AVAILABLE_CHANNELS } from '../../data/presets';
import { BrandContext } from '../../types/strategy';
import { FormField, inputClassName, textareaClassName } from '../FormControls';

interface StepContextProps {
  value: BrandContext;
  onChange: (next: BrandContext) => void;
}

export function StepContext({ value, onChange }: StepContextProps) {
  const [customChannel, setCustomChannel] = useState('');

  const update = <K extends keyof BrandContext>(key: K, fieldVal: BrandContext[K]) => {
    onChange({ ...value, [key]: fieldVal });
  };

  const toggleChannel = (channel: string) => {
    const exists = value.channels.includes(channel);
    const next = exists
      ? value.channels.filter((c) => c !== channel)
      : [...value.channels, channel];
    update('channels', next);
  };

  const addCustomChannel = () => {
    const trimmed = customChannel.trim();
    if (!trimmed) return;
    if (!value.channels.includes(trimmed)) {
      update('channels', [...value.channels, trimmed]);
    }
    setCustomChannel('');
  };

  const allDisplayChannels = Array.from(new Set([...AVAILABLE_CHANNELS, ...value.channels]));

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <FormField
          label="Nombre de la marca o proyecto"
          required
          hint="Aparecerá como titular en el reporte PDF y Excel."
        >
          <input
            type="text"
            value={value.brandName}
            onChange={(e) => update('brandName', e.target.value)}
            placeholder="Ej. Consultora de Talleres de IA Aplicada"
            className={inputClassName}
          />
        </FormField>

        <FormField
          label="Duración del ciclo de trabajo"
          hint="El framework recomienda un ciclo inicial de 30 días."
        >
          <input
            type="text"
            value={value.cycleDuration}
            onChange={(e) => update('cycleDuration', e.target.value)}
            placeholder="Ej. 30 días"
            className={inputClassName}
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <FormField label="Fecha de inicio del ciclo">
          <input
            type="date"
            value={value.startDate}
            onChange={(e) => update('startDate', e.target.value)}
            className={`${inputClassName} font-mono tabular-nums`}
          />
        </FormField>

        <FormField label="Fecha de cierre del ciclo">
          <input
            type="date"
            value={value.endDate}
            onChange={(e) => update('endDate', e.target.value)}
            className={`${inputClassName} font-mono tabular-nums`}
          />
        </FormField>
      </div>

      <FormField
        label="Oferta principal de la marca"
        required
        hint="¿Qué producto, servicio o propuesta ofrece la marca a su audiencia?"
      >
        <textarea
          rows={2}
          value={value.offer}
          onChange={(e) => update('offer', e.target.value)}
          placeholder="Ej. Talleres prácticos de inteligencia artificial aplicada para equipos corporativos."
          className={textareaClassName}
        />
      </FormField>

      <FormField
        label="Objetivo de negocio"
        required
        hint="¿Qué problema o meta comercial debe apoyar la operación de Community Management?"
      >
        <textarea
          rows={2}
          value={value.businessObjective}
          onChange={(e) => update('businessObjective', e.target.value)}
          placeholder="Ej. Incrementar solicitudes calificadas de cotización para talleres empresariales."
          className={textareaClassName}
        />
      </FormField>

      <div className="border-t border-slate-200 pt-7">
        <FormField
          label="Canales disponibles en el ciclo"
          required
          hint="Selecciona los canales activos que se diagnostican y operan en este periodo."
        >
          <div className="flex flex-wrap gap-2 pt-1">
            {allDisplayChannels.map((channel) => {
              const selected = value.channels.includes(channel);
              return (
                <button
                  key={channel}
                  type="button"
                  onClick={() => toggleChannel(channel)}
                  aria-pressed={selected}
                  className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    selected
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {channel}
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex max-w-sm gap-2">
            <input
              type="text"
              value={customChannel}
              onChange={(e) => setCustomChannel(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addCustomChannel();
                }
              }}
              placeholder="Agregar otro canal (ej. Telegram)"
              className={inputClassName}
            />
            <button
              type="button"
              onClick={addCustomChannel}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Añadir
            </button>
          </div>
        </FormField>
      </div>

      <div className="border-t border-slate-200 pt-7 space-y-5">
        <h2 className="text-base font-semibold text-slate-900">
          Capacidad operativa, permisos y restricciones
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormField
            label="Horas disponibles del equipo"
            required
            hint="Ajusta el volumen editorial y la atención a la capacidad real."
          >
            <input
              type="text"
              value={value.teamHoursPerWeek}
              onChange={(e) => update('teamHoursPerWeek', e.target.value)}
              placeholder="Ej. 12 h/semana de CM + 2 h/semana de Ventas"
              className={inputClassName}
            />
          </FormField>

          <FormField
            label="Presupuesto disponible"
            hint="Indica pauta, herramientas o si la operación es orgánica."
          >
            <input
              type="text"
              value={value.budget}
              onChange={(e) => update('budget', e.target.value)}
              placeholder="Ej. Sin pauta inicial / $300 USD en anuncios"
              className={inputClassName}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormField
            label="Permisos y accesos requeridos"
            hint="Cuentas, bandejas, CRM o administradores necesarios para operar."
          >
            <textarea
              rows={2}
              value={value.permissionsAccess}
              onChange={(e) => update('permissionsAccess', e.target.value)}
              placeholder="Ej. Administrador en Instagram, WhatsApp Business y acceso al CRM."
              className={textareaClassName}
            />
          </FormField>

          <FormField
            label="Restricciones de marca"
            hint="Límites legales, tono, promesas prohibidas o lineamientos internos."
          >
            <textarea
              rows={2}
              value={value.brandRestrictions}
              onChange={(e) => update('brandRestrictions', e.target.value)}
              placeholder="Ej. No prometer resultados sin respaldo; toda demo debe ser un ejercicio real."
              className={textareaClassName}
            />
          </FormField>
        </div>
      </div>
    </div>
  );
}
