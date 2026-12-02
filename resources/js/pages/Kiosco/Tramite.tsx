import { Link, useForm } from '@inertiajs/react';
import Layout from '../../components/Layout';
import { Icono } from '../../components/Iconos';

type Props = {
    tramite: { id: number; nombre: string; descripcion: string | null; requisitos: string[] };
    disponible: boolean;
    esHoy: boolean;
    dia: string | null;
    pideCedula: boolean;
};

export default function Tramite({ tramite, disponible, esHoy, dia, pideCedula }: Props) {
    const form = useForm({ tramite_id: tramite.id, preferente: false, cedula: '' });

    return (
        <Layout titulo={tramite.nombre} estrecho>
            <Link className="volver" href="/"><Icono nombre="atras" /> Elegir otro trámite</Link>
            <div className="encabezado">
                <div>
                    <h1>{tramite.nombre}</h1>
                    <p className="suave">{tramite.descripcion}</p>
                </div>
            </div>

            {!disponible && (
                <div className="alerta aviso" role="status">
                    No quedan turnos para este trámite en los próximos días. Puede revisar los requisitos y volver a intentar mañana.
                </div>
            )}
            {disponible && !esHoy && (
                <div className="alerta info" role="status">
                    <div>
                        <strong>Hoy ya no hay turnos para este trámite.</strong>{' '}
                        Puede sacar uno para el <strong>{dia}</strong> y venir ese día con su carpeta completa.
                    </div>
                </div>
            )}

            <div className="tarjeta">
                <h2>Documentos que debe traer</h2>
                {tramite.requisitos.length > 0 ? (
                    <>
                        <p className="suave">Marque lo que ya tiene. Si le falta algo, es posible que su carpeta no sea recibida.</p>
                        <ul className="requisitos">
                            {tramite.requisitos.map((r) => (
                                <li key={r}><label><input type="checkbox" /> <span>{r}</span></label></li>
                            ))}
                        </ul>
                    </>
                ) : (
                    <p className="suave">Este trámite no tiene requisitos registrados. Consulte en ventanilla.</p>
                )}
            </div>

            {disponible && (
                <form onSubmit={(e) => { e.preventDefault(); form.post('/turnos'); }}>
                    <label className="marca-check">
                        <input type="checkbox" checked={form.data.preferente} onChange={(e) => form.setData('preferente', e.target.checked)} />
                        <span><strong>Atención preferente</strong>
                            <small>Adultos mayores, personas con discapacidad, embarazadas o con niños en brazos.</small></span>
                    </label>
                    {pideCedula && (
                        <div className="campo">
                            <label htmlFor="cedula">Número de cédula *</label>
                            <input id="cedula" value={form.data.cedula} onChange={(e) => form.setData('cedula', e.target.value)}
                                inputMode="numeric" pattern="[0-9]{10}" maxLength={10} autoComplete="off" required
                                aria-invalid={form.errors.cedula ? true : undefined} aria-describedby={form.errors.cedula ? 'cedula-error' : undefined} />
                            {form.errors.cedula && <span className="error" id="cedula-error">{form.errors.cedula}</span>}
                            <small>10 dígitos. Los turnos de este trámite son limitados: cada persona puede tener uno pendiente.</small>
                        </div>
                    )}
                    <button className="btn grande" disabled={form.processing}>
                        <Icono nombre="ticket" />
                        {esHoy ? 'Sacar turno' : `Sacar turno para el ${dia}`}
                    </button>
                </form>
            )}
        </Layout>
    );
}
