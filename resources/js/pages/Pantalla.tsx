import '../../css/pantalla.css';
import { Head, usePoll } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

type Llamado = { clave: string; codigo: string; ventanilla: string; preferente: boolean; activo: boolean };

/**
 * Un timbre de dos tonos y luego, si el navegador tiene voz, anuncia cada turno en orden
 * ("Turno R, 3. Ventanilla 1"). El navegador encola las voces: no se interrumpen entre sí.
 */
function anunciar(llamados: Llamado[]) {
    const ctx = new AudioContext();
    [880, 660].forEach((hz, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = hz; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(0.25, ctx.currentTime + i * 0.35);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.35 + 0.6);
        o.start(ctx.currentTime + i * 0.35); o.stop(ctx.currentTime + i * 0.35 + 0.6);
    });
    setTimeout(() => ctx.close(), 1500); // la pantalla pasa el día encendida: no acumular contextos de audio

    if (llamados.length && 'speechSynthesis' in window) {
        setTimeout(() => llamados.forEach((t) => {
            const [letra, numero] = t.codigo.split('-');
            const voz = new SpeechSynthesisUtterance(`Turno ${letra}, ${parseInt(numero)}. ${t.ventanilla}`);
            voz.lang = 'es'; voz.rate = 0.9;
            speechSynthesis.speak(voz);
        }), 900);
    }
}

export default function Pantalla({ turnos, enEspera }: { turnos: Llamado[]; enEspera: number }) {
    usePoll(3000, { only: ['turnos', 'enEspera'] }, { background: 'continue' });

    const [conSonido, setConSonido] = useState(false); // los navegadores solo permiten audio después de un clic
    const [reloj, setReloj] = useState('');
    const [destello, setDestello] = useState(0);
    const vistos = useRef<Set<string> | null>(null);

    useEffect(() => {
        const tic = () => setReloj(new Date().toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit', hour12: false }));
        tic();
        const id = setInterval(tic, 1000);
        return () => clearInterval(id);
    }, []);

    // Suena solo con llamadas nuevas (o repetidas), nunca con lo que ya estaba al abrir la pantalla.
    // Si varias ventanillas llamaron dentro de la misma consulta, se anuncian todas, de la más antigua a la más reciente.
    useEffect(() => {
        const nuevos = turnos.filter((t) => t.activo && vistos.current && !vistos.current.has(t.clave));
        vistos.current = new Set(turnos.map((t) => t.clave));
        if (nuevos.length) {
            if (conSonido) anunciar([...nuevos].reverse());
            setDestello((n) => n + 1);
        }
    }, [turnos]);

    const actual = turnos.find((t) => t.activo);

    return (
        <div className="pantalla">
            <Head title="Pantalla de turnos" />
            <header>
                <strong>Catastros y Avalúos · GAD Municipal</strong>
                <span className="reloj">{reloj}</span>
            </header>
            <main>
                {/* key cambia con cada llamada nueva: reinicia la animación de destello */}
                <section key={destello} className={`ahora ${actual ? (destello ? 'destello' : '') : 'vacia'}`} aria-live="assertive">
                    {actual ? (
                        <>
                            <small>Turno{actual.preferente ? ' preferente' : ''}</small>
                            <div className="codigo">{actual.codigo}</div>
                            <div className="ventanilla">{actual.ventanilla}</div>
                        </>
                    ) : (
                        <>
                            <small>Bienvenido</small>
                            <div className="ventanilla">Espere su turno</div>
                        </>
                    )}
                </section>
                <section className="lista" aria-label="Últimos turnos llamados">
                    <h2>Últimos llamados</h2>
                    {turnos.filter((t) => t !== actual).slice(0, 4).map((t) => (
                        <div className={`fila ${t.activo ? 'activo' : ''}`} key={t.clave}><span>{t.codigo}</span><span>{t.ventanilla}</span></div>
                    ))}
                </section>
            </main>
            <footer>
                <span>Personas en espera: <strong>{enEspera}</strong></span>
                {!conSonido && (
                    <button className="sonido" type="button" onClick={() => { setConSonido(true); anunciar([]); }}>Activar sonido</button>
                )}
            </footer>
        </div>
    );
}
