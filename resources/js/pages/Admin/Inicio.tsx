import { router } from '@inertiajs/react';
import Layout from '../../components/Layout';

type Props = {
    fecha: string;
    fechaTexto: string;
    fechaMaxima: string;
    indicadores: { valor: number | string; texto: string }[];
    porTramite: { nombre: string; cantidad: number }[];
};

export default function Inicio({ fecha, fechaTexto, fechaMaxima, indicadores, porTramite }: Props) {
    return (
        <Layout titulo="Resumen">
            <div className="encabezado">
                <div>
                    <h1>Resumen del día</h1>
                    <p className="suave">{fechaTexto}</p>
                </div>
                <div className="campo" style={{ margin: 0 }}>
                    <label htmlFor="fecha" className="solo-lector">Fecha</label>
                    <input id="fecha" type="date" value={fecha} max={fechaMaxima}
                        onChange={(e) => e.target.value && router.get('/admin', { fecha: e.target.value })} />
                </div>
            </div>

            <div className="indicadores">
                {indicadores.map((i) => <div className="indicador" key={i.texto}><b>{i.valor}</b><span>{i.texto}</span></div>)}
            </div>

            <div className="tabla-caja">
                <table>
                    <thead><tr><th>Trámite</th><th className="der">Turnos</th></tr></thead>
                    <tbody>
                        {porTramite.length === 0 && <tr><td colSpan={2} className="suave">No se emitieron turnos este día.</td></tr>}
                        {porTramite.map((t) => <tr key={t.nombre}><td>{t.nombre}</td><td className="der num">{t.cantidad}</td></tr>)}
                    </tbody>
                </table>
            </div>
        </Layout>
    );
}
