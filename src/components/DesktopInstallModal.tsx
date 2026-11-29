import { useState } from 'react';
import { Check, Copy, Download, HardDrive, MonitorDown, X } from 'lucide-react';
import { DatabaseEngineInfo } from '../db/localDb';

interface DesktopInstallModalProps {
  open: boolean;
  onClose: () => void;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  dbInfo: DatabaseEngineInfo;
  onTriggerPWAInstall: () => Promise<boolean>;
}

const INSTALLER_COMMANDS = [
  {
    os: 'Windows (.exe instalador + portable)',
    cmd: 'npm install && npm run desktop:installer:win',
  },
  {
    os: 'macOS (.dmg)',
    cmd: 'npm install && npm run desktop:installer:mac',
  },
  {
    os: 'Linux (.deb y .AppImage)',
    cmd: 'npm install && npm run desktop:installer:linux',
  },
];

export function DesktopInstallModal({
  open,
  onClose,
  isInstallable,
  isInstalled,
  isIOS,
  dbInfo,
  onTriggerPWAInstall,
}: DesktopInstallModalProps) {
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  if (!open) return null;

  const copyCommand = async (cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedCmd(cmd);
      window.setTimeout(() => setCopiedCmd(null), 2000);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-dialog-title"
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4"
    >
      <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div>
            <h2
              id="install-dialog-title"
              className="text-lg font-semibold text-slate-900"
            >
              Instalar Brújula CM en tu computadora (100 % offline)
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Funciona sin internet y guarda todas tus marcas en una base de datos local en tu equipo.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana de instalación"
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="divide-y divide-slate-200 px-6 py-2">
          {/* Option 1: Direct Standalone Desktop App (PWA) */}
          <section className="py-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <MonitorDown className="h-4 w-4 text-blue-700 shrink-0" aria-hidden="true" />
              <span>1. Instalación directa en escritorio (inmediata)</span>
            </div>

            {dbInfo.isDesktopElectron || isInstalled ? (
              <p className="text-sm text-emerald-700 leading-relaxed">
                Brújula CM ya se está ejecutando como aplicación standalone instalada en tu equipo con motor{' '}
                <strong>{dbInfo.engine}</strong>.
              </p>
            ) : isInstallable ? (
              <div className="space-y-3">
                <p className="text-sm text-slate-600 leading-relaxed">
                  Instala Brújula CM ahora mismo como programa independiente en tu escritorio (con icono propio, ventana sin barras de navegador, caché offline y base de datos local IndexedDB).
                </p>
                <button
                  type="button"
                  onClick={async () => {
                    const accepted = await onTriggerPWAInstall();
                    if (accepted) onClose();
                  }}
                  className="inline-flex items-center gap-2 rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 transition-colors"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Instalar ahora en mi escritorio
                </button>
              </div>
            ) : isIOS ? (
              <p className="text-sm text-slate-600 leading-relaxed">
                En Safari (iPhone/iPad): pulsa el botón <strong>Compartir</strong> y elige{' '}
                <strong>Añadir a pantalla de inicio</strong> para usarla sin conexión.
              </p>
            ) : (
              <p className="text-sm text-slate-600 leading-relaxed">
                Abre la URL directa de esta aplicación en Chrome o Edge (fuera de una vista previa embebida) y haz clic en el icono <strong>Instalar Brújula CM</strong> en la barra de direcciones para crear el acceso directo offline en tu escritorio.
              </p>
            )}
          </section>

          {/* Option 2: Native Electron + SQLite Installer (.exe / .dmg / .deb) */}
          <section className="py-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <HardDrive className="h-4 w-4 text-blue-700 shrink-0" aria-hidden="true" />
              <span>2. Instalador nativo standalone con SQLite en disco (.exe / .dmg / .deb)</span>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              Este proyecto ya incluye el empaquetador nativo de escritorio (
              <code className="font-mono text-xs text-slate-800">electron/main.cjs</code>, base de datos local{' '}
              <code className="font-mono text-xs text-slate-800">electron/database.cjs</code> en SQLite y{' '}
              <code className="font-mono text-xs text-slate-800">electron-builder.yml</code>). Descarga el proyecto en tu computadora con Node.js 22+ y ejecuta el comando de tu sistema para generar el instalador en la carpeta{' '}
              <code className="font-mono text-xs text-slate-800">release/</code>:
            </p>

            <div className="space-y-2.5">
              {INSTALLER_COMMANDS.map((item) => (
                <div
                  key={item.os}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-700">{item.os}</p>
                    <code className="mt-0.5 block font-mono text-xs text-slate-900 break-all">
                      {item.cmd}
                    </code>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyCommand(item.cmd)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedCmd === item.cmd ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Copiar
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Nota técnica: en escritorio nativo la base de datos SQLite se guarda automáticamente en disco (<code className="font-mono">brujula-cm.sqlite</code> en la carpeta de datos del usuario) sin requerir internet ni servidores externos.
            </p>
          </section>
        </div>

        <div className="flex justify-end border-t border-slate-200 bg-slate-50/70 px-6 py-3.5 rounded-b-xl">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-slate-900 px-4 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition-colors"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
