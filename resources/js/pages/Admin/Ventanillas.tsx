import { Link } from '@inertiajs/react';
import Layout from '../../components/Layout';
import { Acciones, Estado } from '../../components/Admin';

type Props = { items: { id: number; nombre: string; atiende: string; activo: boolean }[] };

export default function Ventanillas({ items }: Props) {
    return (
        <Layout titulo="Ventanillas">
            <div className="encabezado">
                <h1>Ventanillas</h1>
                <Link className="btn" href="/admin/ventanillas/nuevo">Nueva ventanilla</Link>
            </div>
            <div className="tabla-caja">
                <table>
                    <thead><tr><th>Nombre</th><th>Atiende</th><th>Estado</th><th></th></tr></thead>
                    <tbody>
                        {items.map((v) => (
                            <tr key={v.id}>
                                <td><strong>{v.nombre}</strong></td>
                                <td>{v.atiende}</td>
                                <td><Estado activo={v.activo} si="Activa" no="Inactiva" /></td>
                                <td className="der"><Acciones editar={`/admin/ventanillas/${v.id}`} eliminar={`/admin/ventanillas/${v.id}`} /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Layout>
    );
}
