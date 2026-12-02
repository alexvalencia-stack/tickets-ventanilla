import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState, type ReactNode } from 'react';
import type { Compartido } from '../types';
import { Icono } from './Iconos';

const LIMITE = 60; // segundos sin tocar la pantalla antes de volver al inicio (modo kiosco)
const AVISO = 15; // segundos antes del regreso en que se avisa
let ultimaActividad = Date.now(); // sobrevive al cambio de página y a las recargas parciales

const leer = (clave: string) => {
    try { return localStorage.getItem(clave); } catch { return null; }
};
const guardar = (clave: string, valor: string | null) => {
    try { valor === null ? localStorage.removeItem(clave) : localStorage.setItem(clave, valor); } catch { /* sin almacenamiento */ }
};

/**
 * Modo kiosco: tras un minuto sin que nadie toque la pantalla vuelve al inicio, para que el siguiente
 * ciudadano no vea el ticket del anterior. Se activa abriendo /?kiosco=1 en el equipo del kiosco y se
 * quita con /?kiosco=0; en los celulares nunca se activa.
 */
function useModoKiosco() {
    const [quedan, setQuedan] = useState<number | null>(null);

    useEffect(() => {
        const modo = new URLSearchParams(location.search).get('kiosco');
        if (modo !== null) guardar('kiosco', modo === '1' ? '1' : null);
        if (leer('kiosco') !== '1') return;

        const tocar = () => { ultimaActividad = Date.now(); };
        const eventos = ['pointerdown', 'keydown', 'input'];
        eventos.forEach((e) => document.addEventListener(e, tocar, { passive: true }));

        const reloj = setInterval(() => {
            if (location.pathname === '/') { tocar(); setQuedan(null); return; }
            const restan = LIMITE - Math.floor((Date.now() - ultimaActividad) / 1000);
            if (restan <= 0) { tocar(); router.visit('/'); return; }
            setQuedan(restan <= AVISO ? restan : null);
        }, 1000);

        return () => {
            clearInterval(reloj);
            eventos.forEach((e) => document.removeEventListener(e, tocar));
        };
    }, []);

    return quedan;
}

type Props = { titulo: string; estrecho?: boolean; children: ReactNode };

export default function Layout({ titulo, estrecho, children }: Props) {
    const { auth, aviso, errors } = usePage<Compartido>().props;
    const ruta = usePage().url.split('?')[0];
    const quedan = useModoKiosco();
    const errores = Object.values(errors ?? {});
    const enlace = (href: string, texto: string, activo: boolean) => (
        <Link href={href} aria-current={activo ? 'page' : undefined}>{texto}</Link>
    );

    return (
        <>
            <Head title={titulo} />
            <a className="salto" href="#contenido">Saltar al contenido</a>
            <header className="cabecera">
                <div className="cabecera-in">
                    <Link className="marca" href="/">
                        <span className="marca-logo" aria-hidden="true"><Icono nombre="edificio" /></span>
                        <span>Catastros y Avalúos<small>Sistema de turnos · GAD Municipal</small></span>
                    </Link>
                    {auth && (
                        <nav className="nav" aria-label="Principal">
                            {enlace('/ventanilla', 'Mi ventanilla', ruta === '/ventanilla')}
                            {auth.esAdmin && (
                                <>
                                    {enlace('/admin', 'Resumen', ruta === '/admin')}
                                    {enlace('/admin/tramites', 'Trámites', ruta.startsWith('/admin/tramites'))}
                                    {enlace('/admin/ventanillas', 'Ventanillas', ruta.startsWith('/admin/ventanillas'))}
                                    {enlace('/admin/usuarios', 'Usuarios', ruta.startsWith('/admin/usuarios'))}
                                </>
                            )}
                            <a href="/pantalla" target="_blank" rel="noopener">Pantalla</a>
                            <button type="button" onClick={() => router.post('/logout')}>Salir ({auth.nombre})</button>
                        </nav>
                    )}
                </div>
            </header>
            <main id="contenido" className={`contenido ${estrecho ? 'estrecho' : ''}`}>
                {aviso && <div className="alerta exito" role="status">{aviso}</div>}
                {errores.length > 0 && (
                    <div className="alerta error" role="alert">
                        <div>{errores.map((e) => <div key={e}>{e}</div>)}</div>
                    </div>
                )}
                {children}
            </main>
            {quedan !== null && (
                <div className="aviso-inactividad" role="status">
                    Por inactividad volverá al inicio en {quedan} s. Toque la pantalla para continuar.
                </div>
            )}
        </>
    );
}
