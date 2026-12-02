import { Link, router } from '@inertiajs/react';
import type { ReactNode } from 'react';

// Piezas que comparten las pantallas de administración.

export function Estado({ activo, si, no }: { activo: boolean; si: string; no: string }) {
    return <span className={`etiqueta ${activo ? 'ok' : ''}`}>{activo ? si : no}</span>;
}

export function Acciones({ editar, eliminar }: { editar: string; eliminar?: string }) {
    return (
        <div className="fila-acciones" style={{ justifyContent: 'flex-end' }}>
            <Link className="btn secundario chico" href={editar}>Editar</Link>
            {eliminar && (
                <button className="btn peligro chico" type="button"
                    onClick={() => confirm('¿Seguro que desea eliminar este registro?') && router.delete(eliminar, { preserveScroll: true })}>
                    Eliminar
                </button>
            )}
        </div>
    );
}

export function Campo({ id, etiqueta, error, ayuda, children }: { id: string; etiqueta: string; error?: string; ayuda?: string; children: ReactNode }) {
    return (
        <div className="campo">
            <label htmlFor={id}>{etiqueta}</label>
            {children}
            {error && <span className="error">{error}</span>}
            {ayuda && <small>{ayuda}</small>}
        </div>
    );
}

export function Botones({ volver, procesando }: { volver: string; procesando: boolean }) {
    return (
        <div className="fila-acciones">
            <button className="btn" disabled={procesando}>Guardar</button>
            <Link className="btn secundario" href={volver}>Cancelar</Link>
        </div>
    );
}
