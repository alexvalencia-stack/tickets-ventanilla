import { Link } from '@inertiajs/react';
import Layout from '../../components/Layout';
import { Acciones } from '../../components/Admin';

type Props = { items: { id: number; nombre: string; email: string; esAdmin: boolean; ventanilla: string | null; soyYo: boolean }[] };

export default function Usuarios({ items }: Props) {
    return (
        <Layout titulo="Usuarios">
            <div className="encabezado">
                <h1>Usuarios</h1>
                <Link className="btn" href="/admin/usuarios/nuevo">Nuevo usuario</Link>
            </div>
            <div className="tabla-caja">
                <table>
                    <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Ventanilla</th><th></th></tr></thead>
                    <tbody>
                        {items.map((u) => (
                            <tr key={u.id}>
                                <td><strong>{u.nombre}</strong></td>
                                <td>{u.email}</td>
                                <td><span className={`etiqueta ${u.esAdmin ? 'aviso' : ''}`}>{u.esAdmin ? 'Administrador' : 'Operador'}</span></td>
                                <td>{u.ventanilla ?? '—'}</td>
                                {/* La propia cuenta no se puede eliminar */}
                                <td className="der"><Acciones editar={`/admin/usuarios/${u.id}`} eliminar={u.soyYo ? undefined : `/admin/usuarios/${u.id}`} /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Layout>
    );
}
