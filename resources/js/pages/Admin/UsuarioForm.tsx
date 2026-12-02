import { Link, useForm } from '@inertiajs/react';
import Layout from '../../components/Layout';
import { Botones, Campo } from '../../components/Admin';
import type { Opcion } from '../../types';

type Valores = { name: string; email: string; rol: string; ventanilla_id: number | string; password: string };

export default function UsuarioForm({ id, valores, ventanillas }: { id: number | null; valores: Valores; ventanillas: Opcion[] }) {
    const form = useForm(valores);
    const titulo = id ? 'Editar usuario' : 'Nuevo usuario';

    return (
        <Layout titulo={titulo} estrecho>
            <Link className="volver" href="/admin/usuarios">← Usuarios</Link>
            <div className="encabezado"><h1>{titulo}</h1></div>

            <form className="tarjeta" onSubmit={(e) => { e.preventDefault(); form.post(id ? `/admin/usuarios/${id}` : '/admin/usuarios'); }}>
                <Campo id="name" etiqueta="Nombre *" error={form.errors.name}>
                    <input id="name" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} maxLength={120} required />
                </Campo>
                <Campo id="email" etiqueta="Correo *" error={form.errors.email}>
                    <input id="email" type="email" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} autoComplete="off" required />
                </Campo>
                <div className="dos">
                    <Campo id="rol" etiqueta="Rol *" error={form.errors.rol}>
                        <select id="rol" value={form.data.rol} onChange={(e) => form.setData('rol', e.target.value)} required>
                            <option value="operador">Operador de ventanilla</option>
                            <option value="admin">Administrador</option>
                        </select>
                    </Campo>
                    <Campo id="ventanilla_id" etiqueta="Ventanilla habitual" error={form.errors.ventanilla_id}>
                        <select id="ventanilla_id" value={form.data.ventanilla_id} onChange={(e) => form.setData('ventanilla_id', e.target.value)}>
                            <option value="">Sin asignar</option>
                            {ventanillas.map((v) => <option key={v.id} value={v.id}>{v.nombre}</option>)}
                        </select>
                    </Campo>
                </div>
                <Campo id="password" etiqueta={id ? 'Contraseña' : 'Contraseña *'} error={form.errors.password}
                    ayuda={`Mínimo 8 caracteres.${id ? ' Déjela vacía para no cambiarla.' : ''}`}>
                    <input id="password" type="password" value={form.data.password} onChange={(e) => form.setData('password', e.target.value)}
                        minLength={8} autoComplete="new-password" required={!id} />
                </Campo>
                <Botones volver="/admin/usuarios" procesando={form.processing} />
            </form>
        </Layout>
    );
}
