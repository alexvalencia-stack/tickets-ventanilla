import { Link, useForm } from '@inertiajs/react';
import Layout from '../../components/Layout';
import { Botones, Campo } from '../../components/Admin';
import type { Categoria } from '../../types';

type Valores = { nombre: string; descripcion: string; categoria: string; hora_limite: string; orden: number | string; requisitos: string; activo: boolean };

export default function TramiteForm({ id, valores, categorias }: { id: number | null; valores: Valores; categorias: Categoria[] }) {
    const form = useForm(valores);
    const titulo = id ? 'Editar trámite' : 'Nuevo trámite';
    const texto = (campo: 'nombre' | 'descripcion' | 'hora_limite' | 'orden') => ({
        id: campo, value: form.data[campo], onChange: (e: React.ChangeEvent<HTMLInputElement>) => form.setData(campo, e.target.value),
    });

    return (
        <Layout titulo={titulo} estrecho>
            <Link className="volver" href="/admin/tramites">← Trámites</Link>
            <div className="encabezado"><h1>{titulo}</h1></div>

            <form className="tarjeta" onSubmit={(e) => { e.preventDefault(); form.post(id ? `/admin/tramites/${id}` : '/admin/tramites'); }}>
                <Campo id="nombre" etiqueta="Nombre *" error={form.errors.nombre}><input {...texto('nombre')} maxLength={120} required /></Campo>
                <Campo id="descripcion" etiqueta="Descripción corta" error={form.errors.descripcion}><input {...texto('descripcion')} maxLength={255} /></Campo>
                <div className="dos">
                    <Campo id="categoria" etiqueta="Tipo *" error={form.errors.categoria}>
                        <select id="categoria" value={form.data.categoria} onChange={(e) => form.setData('categoria', e.target.value)} required>
                            {categorias.map((c) => <option key={c.valor} value={c.valor}>{c.titulo} (turnos {c.prefijo}-001…)</option>)}
                        </select>
                    </Campo>
                    <Campo id="hora_limite" etiqueta="Se entregan turnos hasta" error={form.errors.hora_limite} ayuda="Vacío = todo el día.">
                        <input type="time" {...texto('hora_limite')} />
                    </Campo>
                    <Campo id="orden" etiqueta="Orden en el kiosco *" error={form.errors.orden}>
                        <input type="number" min={0} max={999} {...texto('orden')} required />
                    </Campo>
                </div>
                <Campo id="requisitos" etiqueta="Requisitos" error={form.errors.requisitos}
                    ayuda="Un documento por línea. Así los verá el ciudadano antes de sacar el turno.">
                    <textarea id="requisitos" value={form.data.requisitos} maxLength={5000} onChange={(e) => form.setData('requisitos', e.target.value)} />
                </Campo>
                <label className="campo-check">
                    <input type="checkbox" checked={form.data.activo} onChange={(e) => form.setData('activo', e.target.checked)} /> Visible en el kiosco
                </label>
                <Botones volver="/admin/tramites" procesando={form.processing} />
            </form>
        </Layout>
    );
}
