import { Link, useForm } from '@inertiajs/react';
import Layout from '../../components/Layout';
import { Acciones, Estado } from '../../components/Admin';

type Props = {
    items: { id: number; orden: number; nombre: string; tipo: string; horaLimite: string | null; requisitos: number; activo: boolean }[];
    cupos: { categoria: string; titulo: string; cupo: number | null }[];
    diasAdelanto: number;
};

export default function Tramites({ items, cupos, diasAdelanto }: Props) {
    const form = useForm({ cupo: Object.fromEntries(cupos.map((c) => [c.categoria, c.cupo?.toString() ?? ''])) });

    return (
        <Layout titulo="Trámites">
            <div className="encabezado">
                <div>
                    <h1>Trámites</h1>
                    <p className="suave">Lo que el ciudadano ve en el kiosco, con sus requisitos y horario.</p>
                </div>
                <Link className="btn" href="/admin/tramites/nuevo">Nuevo trámite</Link>
            </div>

            <form className="tarjeta" style={{ marginBottom: 24 }} onSubmit={(e) => { e.preventDefault(); form.post('/admin/cupos', { preserveScroll: true }); }}>
                <h2>Turnos por día</h2>
                <p className="suave" style={{ margin: '4px 0 16px' }}>
                    Cuando se llena el cupo del día, o pasa la hora límite, el kiosco entrega turnos para el siguiente día hábil
                    (hasta {diasAdelanto} días). Vacío = sin límite.
                </p>
                <div className="dos">
                    {cupos.map((c) => (
                        <div className="campo" key={c.categoria}>
                            <label htmlFor={`cupo-${c.categoria}`}>{c.titulo}</label>
                            <input id={`cupo-${c.categoria}`} type="number" min={1} max={999} placeholder="Sin límite"
                                value={form.data.cupo[c.categoria]}
                                onChange={(e) => form.setData('cupo', { ...form.data.cupo, [c.categoria]: e.target.value })} />
                        </div>
                    ))}
                </div>
                <button className="btn" disabled={form.processing}>Guardar cupos</button>
            </form>

            <div className="tabla-caja">
                <table>
                    <thead><tr><th>Orden</th><th>Trámite</th><th>Tipo</th><th>Turnos hasta</th><th>Requisitos</th><th>Estado</th><th></th></tr></thead>
                    <tbody>
                        {items.map((t) => (
                            <tr key={t.id}>
                                <td className="num">{t.orden}</td>
                                <td><strong>{t.nombre}</strong></td>
                                <td>{t.tipo}</td>
                                <td className="num">{t.horaLimite ?? 'Todo el día'}</td>
                                <td className="num">{t.requisitos}</td>
                                <td><Estado activo={t.activo} si="Activo" no="Inactivo" /></td>
                                <td className="der"><Acciones editar={`/admin/tramites/${t.id}`} /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Layout>
    );
}
