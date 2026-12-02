import { Link, useForm } from '@inertiajs/react';
import Layout from '../../components/Layout';
import { Botones, Campo } from '../../components/Admin';
import type { Categoria } from '../../types';

type Valores = { nombre: string; categoria: string; activo: boolean };

export default function VentanillaForm({ id, valores, categorias }: { id: number | null; valores: Valores; categorias: Categoria[] }) {
    const form = useForm(valores);
    const titulo = id ? 'Editar ventanilla' : 'Nueva ventanilla';

    return (
        <Layout titulo={titulo} estrecho>
            <Link className="volver" href="/admin/ventanillas">← Ventanillas</Link>
            <div className="encabezado"><h1>{titulo}</h1></div>

            <form className="tarjeta" onSubmit={(e) => { e.preventDefault(); form.post(id ? `/admin/ventanillas/${id}` : '/admin/ventanillas'); }}>
                <Campo id="nombre" etiqueta="Nombre *" error={form.errors.nombre} ayuda="Así se muestra y se anuncia en la pantalla, por ejemplo «Ventanilla 4».">
                    <input id="nombre" value={form.data.nombre} onChange={(e) => form.setData('nombre', e.target.value)} maxLength={60} required />
                </Campo>
                <Campo id="categoria" etiqueta="Atiende" error={form.errors.categoria}>
                    <select id="categoria" value={form.data.categoria} onChange={(e) => form.setData('categoria', e.target.value)}>
                        <option value="">Todos los trámites</option>
                        {categorias.map((c) => <option key={c.valor} value={c.valor}>Solo: {c.titulo}</option>)}
                    </select>
                </Campo>
                <label className="campo-check">
                    <input type="checkbox" checked={form.data.activo} onChange={(e) => form.setData('activo', e.target.checked)} /> Activa
                </label>
                <Botones volver="/admin/ventanillas" procesando={form.processing} />
            </form>
        </Layout>
    );
}
