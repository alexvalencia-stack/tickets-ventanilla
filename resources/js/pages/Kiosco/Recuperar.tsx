import { Link, useForm } from '@inertiajs/react';
import Layout from '../../components/Layout';
import { Icono } from '../../components/Iconos';

export default function Recuperar() {
    const form = useForm({ cedula: '' });

    return (
        <Layout titulo="Recuperar mi turno" estrecho>
            <Link className="volver" href="/"><Icono nombre="atras" /> Volver al inicio</Link>
            <div className="encabezado">
                <div>
                    <h1>Recuperar mi turno</h1>
                    <p className="suave">Si perdió el papel o el celular, escriba la cédula con la que sacó el turno y lo volverá a ver.</p>
                </div>
            </div>

            <form className="tarjeta" onSubmit={(e) => { e.preventDefault(); form.post('/recuperar'); }}>
                <div className="campo">
                    <label htmlFor="cedula">Número de cédula *</label>
                    <input id="cedula" value={form.data.cedula} onChange={(e) => form.setData('cedula', e.target.value)}
                        inputMode="numeric" pattern="[0-9]{10}" maxLength={10} autoComplete="off" required autoFocus
                        aria-invalid={form.errors.cedula ? true : undefined} aria-describedby={form.errors.cedula ? 'cedula-error' : undefined} />
                    {form.errors.cedula && <span className="error" id="cedula-error">{form.errors.cedula}</span>}
                    <small>Solo se recuperan turnos pendientes. Los de entrega de documentos y consultas no piden cédula y no se pueden recuperar: saque uno nuevo.</small>
                </div>
                <button className="btn grande" disabled={form.processing}>
                    <Icono nombre="buscar" /> Buscar mi turno
                </button>
            </form>
        </Layout>
    );
}
