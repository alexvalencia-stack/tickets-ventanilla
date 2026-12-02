import { router, usePoll } from '@inertiajs/react';
import { useState } from 'react';
import Layout from '../components/Layout';
import type { Opcion } from '../types';

type Props = {
    ventanilla: { id: number; nombre: string; atiende: string | null } | null;
    ventanillas: Opcion[];
    actual: {
        id: number; codigo: string; preferente: boolean; tramite: string; cedula: string | null;
        llamadoA: string; llamadas: number; requisitos: string[];
    } | null;
    cola: { id: number; codigo: string; tramite: string; preferente: boolean; hora: string }[];
    enEspera: number;
    atendidosHoy: number;
};

export default function Ventanilla({ ventanilla, ventanillas, actual, cola, enEspera, atendidosHoy }: Props) {
    // La fila se actualiza sola cada 5 s.
    usePoll(5000, { only: ['cola', 'enEspera'] });
    const [enviando, setEnviando] = useState(false);
    const enviar = (url: string, datos = {}) =>
        router.post(url, datos, { preserveScroll: true, onStart: () => setEnviando(true), onFinish: () => setEnviando(false) });

    return (
        <Layout titulo="Mi ventanilla">
            <div className="encabezado">
                <div>
                    <h1>{ventanilla?.nombre ?? 'Elija su ventanilla'}</h1>
                    <p className="suave">
                        {ventanilla?.atiende && <>Atiende solo: {ventanilla.atiende} · </>}
                        Atendidos por usted hoy: <strong className="num">{atendidosHoy}</strong>
                    </p>
                </div>
                <div className="fila-acciones">
                    <label htmlFor="ventanilla_id" className="suave">Estoy en</label>
                    <div className="campo" style={{ margin: 0 }}>
                        <select id="ventanilla_id" value={ventanilla?.id ?? ''} disabled={!!actual}
                            onChange={(e) => enviar('/ventanilla/elegir', { ventanilla_id: e.target.value })}>
                            <option value="" disabled>Seleccione…</option>
                            {ventanillas.map((v) => <option key={v.id} value={v.id}>{v.nombre}</option>)}
                        </select>
                    </div>
                </div>
            </div>

            <div className="puesto">
                <section className="tarjeta actual" aria-live="polite">
                    {actual ? (
                        <>
                            <p className="suave">Atendiendo ahora</p>
                            <div className="codigo">{actual.codigo}</div>
                            {actual.preferente && <p><span className="etiqueta ok">Atención preferente</span></p>}
                            <p><strong>{actual.tramite}</strong></p>
                            {actual.cedula && <p className="num">Cédula <strong>{actual.cedula}</strong></p>}
                            <p className="suave num">Llamado a las {actual.llamadoA} · {actual.llamadas} {actual.llamadas === 1 ? 'llamada' : 'llamadas'}</p>

                            <div className="acciones">
                                <button className="btn exito grande ancho" disabled={enviando} onClick={() => enviar(`/ventanilla/turnos/${actual.id}/atendido`)}>
                                    Finalizar atención
                                </button>
                                <button className="btn secundario" disabled={enviando} onClick={() => enviar(`/ventanilla/turnos/${actual.id}/rellamar`)}>
                                    Volver a llamar
                                </button>
                                <button className="btn peligro" disabled={enviando} onClick={() => enviar(`/ventanilla/turnos/${actual.id}/ausente`)}>
                                    No se presentó
                                </button>
                            </div>

                            {actual.requisitos.length > 0 && (
                                <details open>
                                    <summary>Revisar documentos de la carpeta ({actual.requisitos.length})</summary>
                                    {/* key: al cambiar de turno las casillas empiezan vacías */}
                                    <ul className="requisitos" key={actual.id}>
                                        {actual.requisitos.map((r) => <li key={r}><label><input type="checkbox" /> <span>{r}</span></label></li>)}
                                    </ul>
                                </details>
                            )}
                        </>
                    ) : (
                        <>
                            <p className="suave">En espera</p>
                            <div className="codigo">{enEspera}</div>
                            <p className="suave">{enEspera === 1 ? 'persona esperando' : 'personas esperando'}</p>
                            <div className="acciones">
                                <button className="btn grande ancho" disabled={!ventanilla || enviando} onClick={() => enviar('/ventanilla/llamar')}>
                                    Llamar siguiente
                                </button>
                            </div>
                        </>
                    )}
                </section>

                <aside className="tarjeta">
                    <h2>Siguientes en la fila</h2>
                    <ul className="cola">
                        {cola.length === 0 && <li><span>No hay nadie esperando.</span></li>}
                        {cola.map((t) => (
                            <li key={t.id}>
                                <b>{t.codigo}</b>
                                <span>{t.tramite}</span>
                                {t.preferente && <span className="etiqueta ok" style={{ flex: 'none' }}>Preferente</span>}
                                <span className="num" style={{ flex: 'none' }}>{t.hora}</span>
                            </li>
                        ))}
                    </ul>
                </aside>
            </div>
        </Layout>
    );
}
