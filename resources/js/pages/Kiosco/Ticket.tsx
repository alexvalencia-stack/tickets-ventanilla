import { Link, usePoll } from '@inertiajs/react';
import { useEffect } from 'react';
import Layout from '../../components/Layout';
import { Icono } from '../../components/Iconos';

type Props = {
    turno: { codigo: string; estado: string; ventanilla: string | null; archivo: string };
    situacion: 'futuro' | 'vencido' | 'espera' | 'llamado' | 'atendido' | 'ausente';
    diaReservado: string | null;
    fechaCorta: string;
    delante: number;
    qr: number[][];
    textoQr: string;
};

const MARGEN = 4; // módulos de margen blanco alrededor del QR, como pide el estándar

/** El ticket muestra solo el número (y la fecha si es para otro día); el resto de datos va en el QR. */
function CodigoQr({ qr, texto }: { qr: number[][]; texto: string }) {
    const lado = qr.length + MARGEN * 2;
    const trazo = qr.flatMap((fila, y) => fila.map((oscuro, x) => (oscuro ? `M${x + MARGEN} ${y + MARGEN}h1v1h-1z` : ''))).join('');

    return (
        <>
            <svg className="qr" viewBox={`0 0 ${lado} ${lado}`} role="img" aria-labelledby="qr-datos" shapeRendering="crispEdges">
                <rect width="100%" height="100%" fill="#fff" />
                <path d={trazo} fill="#000" />
            </svg>
            <p className="solo-lector" id="qr-datos">Código QR con los datos del turno: {texto.replaceAll('\n', '. ')}</p>
        </>
    );
}

/** Dibuja el ticket en un canvas (número, fecha y QR) y lo descarga como PNG: sin internet ni librerías. */
function guardarImagen({ turno, diaReservado, qr }: Props) {
    const W = 720, fuente = 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    const modulo = Math.floor(440 / (qr.length + MARGEN * 2)), ladoQr = modulo * (qr.length + MARGEN * 2);
    const extra = diaReservado ? 90 : 0; // espacio para la fecha en turnos de otro día
    const c = document.createElement('canvas'), g = c.getContext('2d')!;
    c.width = W;
    c.height = 340 + extra + ladoQr + 110;

    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, c.height);
    g.strokeStyle = '#cbd5e1'; g.lineWidth = 4;
    g.strokeRect(2, 2, W - 4, c.height - 4);
    g.textAlign = 'center'; g.textBaseline = 'top';

    const texto = (s: string, px: number, peso: number, color: string, y: number) => {
        g.font = `${peso} ${px}px ${fuente}`; g.fillStyle = color; g.fillText(s, W / 2, y);
    };
    texto('GAD Municipal · Catastros y Avalúos', 26, 400, '#475569', 56);
    texto('Su turno', 32, 700, '#0f172a', 100);
    texto(turno.codigo, 150, 700, '#0f172a', 150);
    if (diaReservado) {
        texto('Válido solo el', 26, 400, '#475569', 320);
        texto(diaReservado, 36, 700, '#075985', 354);
    }

    const x0 = (W - ladoQr) / 2 + MARGEN * modulo, y0 = 330 + extra + MARGEN * modulo;
    g.fillStyle = '#000';
    qr.forEach((fila, y) => fila.forEach((oscuro, x) => { if (oscuro) g.fillRect(x0 + x * modulo, y0 + y * modulo, modulo, modulo); }));
    texto('Escanee el código para ver los datos del turno.', 24, 400, '#475569', 340 + extra + ladoQr + 30);

    c.toBlob((blob) => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob!);
        a.download = turno.archivo;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    }, 'image/png');
}

export default function Ticket(props: Props) {
    const { turno, situacion, diaReservado, fechaCorta, delante, qr, textoQr } = props;

    // Mientras espera hoy, se actualiza solo: quien lo mira en el celular ve cuándo lo llaman.
    const vivo = situacion === 'espera' || situacion === 'llamado';
    const { stop } = usePoll(10000, { only: ['turno', 'situacion', 'delante'] }, { autoStart: vivo });
    useEffect(() => { if (!vivo) stop(); }, [vivo]);

    return (
        <Layout titulo={`Turno ${turno.codigo}`} estrecho>
            <div className="tarjeta ticket">
                <p className="suave">GAD Municipal · Catastros y Avalúos</p>
                <p><strong>Su turno</strong></p>
                <div className="codigo">{turno.codigo}</div>
                {diaReservado && <p className="fecha-turno">Válido solo el<br /><strong>{diaReservado}</strong></p>}
                <CodigoQr qr={qr} texto={textoQr} />
                <p className="suave">Escanee el código para ver los datos del turno.</p>

                <div className="no-imprimir">
                    <hr />
                    {situacion === 'futuro' && <p className="suave">Venga ese día con su carpeta completa y espere a que su número aparezca en la pantalla.</p>}
                    {situacion === 'vencido' && <p>Este turno fue válido solo el {fechaCorta}.</p>}
                    {situacion === 'espera' && (
                        <>
                            <p className="num">
                                {delante === 0
                                    ? <strong>Usted es el siguiente.</strong>
                                    : <>Tiene <strong>{delante}</strong> {delante === 1 ? 'persona' : 'personas'} delante.</>}
                            </p>
                            <p className="suave">Espere a que su número aparezca en la pantalla.</p>
                        </>
                    )}
                    {situacion === 'llamado' && (
                        <div className="alerta exito" role="status" style={{ justifyContent: 'center', margin: 0 }}>
                            <strong>Es su turno: pase a {turno.ventanilla ?? 'la ventanilla'}</strong>
                        </div>
                    )}
                    {situacion === 'atendido' && <p>Turno atendido. Gracias por su visita.</p>}
                    {situacion === 'ausente' && <p>Lo llamamos y no se presentó. Si aún necesita atención, saque un nuevo turno.</p>}
                </div>

                <div className="acciones no-imprimir">
                    {turno.estado === 'espera' && (
                        <button className="btn" type="button" onClick={() => guardarImagen(props)}>
                            <Icono nombre="descargar" /> Guardar como imagen
                        </button>
                    )}
                    <button className="btn secundario" type="button" onClick={() => window.print()}>
                        <Icono nombre="imprimir" /> Imprimir turno
                    </button>
                    <Link className="btn secundario" href="/">Volver al inicio</Link>
                </div>
            </div>
        </Layout>
    );
}
