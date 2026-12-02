// Íconos de trazo (estilo Lucide) dibujados en línea: sin librerías ni internet.
const trazos = {
    edificio: 'M3 21h18M5 21V10l7-6 7 6v11M9 21v-6h6v6',
    adelante: 'M5 12h14M13 6l6 6-6 6',
    atras: 'M19 12H5M11 6l-6 6 6 6',
    ticket: 'M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z',
    imprimir: 'M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v7H6z',
    descargar: 'M12 3v12M7 10l5 5 5-5M5 21h14',
    buscar: 'M16 16l4 4M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0z',
};

export function Icono({ nombre, style }: { nombre: keyof typeof trazos; style?: React.CSSProperties }) {
    return (
        <svg className="icono" viewBox="0 0 24 24" aria-hidden="true" style={style}>
            <path d={trazos[nombre]} />
        </svg>
    );
}
