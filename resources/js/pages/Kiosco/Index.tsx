import { Link, usePoll } from '@inertiajs/react';
import Layout from '../../components/Layout';
import { Icono } from '../../components/Iconos';

type Grupo = {
    categoria: string;
    titulo: string;
    etiqueta: { tipo: 'ok' | 'aviso' | 'cerrado'; texto: string } | null;
    tramites: { id: number; nombre: string; descripcion: string | null; disponible: boolean; accion: string }[];
};

export default function Index({ ahora, grupos }: { ahora: string; grupos: Grupo[] }) {
    // Cada 5 minutos refresca horarios y cupos (el kiosco pasa el día entero abierto).
    usePoll(5 * 60 * 1000, {}, { background: 'continue' });

    return (
        <Layout titulo="Elija su trámite">
            <div className="encabezado">
                <div>
                    <h1>¿Qué trámite va a realizar?</h1>
                    <p className="suave">Toque un trámite para ver los documentos que necesita y sacar su turno.</p>
                </div>
                <span className="etiqueta num">{ahora}</span>
            </div>

            <Link className="opcion" href="/recuperar" style={{ minHeight: 0, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                <Icono nombre="buscar" style={{ width: '1.6em', height: '1.6em', color: 'var(--acento)' }} />
                <span style={{ flex: 1, color: 'var(--texto)' }}>
                    <strong>¿Ya sacó su turno y lo perdió?</strong><br />
                    <span className="suave">Recupérelo con su número de cédula.</span>
                </span>
                <Icono nombre="adelante" style={{ color: 'var(--acento)' }} />
            </Link>

            {grupos.length === 0 && <div className="tarjeta">No hay trámites configurados todavía.</div>}
            {grupos.map((grupo) => (
                <section className="grupo" key={grupo.categoria} aria-labelledby={`grupo-${grupo.categoria}`}>
                    <h2 id={`grupo-${grupo.categoria}`}>
                        {grupo.titulo}
                        {grupo.etiqueta && <span className={`etiqueta ${grupo.etiqueta.tipo}`}>{grupo.etiqueta.texto}</span>}
                    </h2>
                    <div className="rejilla">
                        {grupo.tramites.map((t) => (
                            <Link key={t.id} className={`opcion ${t.disponible ? '' : 'cerrada'}`} href={`/tramites/${t.id}`}>
                                <strong>{t.nombre}</strong>
                                <span>{t.descripcion}</span>
                                <em>{t.accion} <Icono nombre="adelante" /></em>
                            </Link>
                        ))}
                    </div>
                </section>
            ))}
        </Layout>
    );
}
