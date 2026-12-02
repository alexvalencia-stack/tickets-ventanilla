// Datos que Laravel comparte con todas las páginas (ver HandleInertiaRequests).
export type Compartido = {
    auth: { nombre: string; esAdmin: boolean } | null;
    aviso: string | null;
    errors: Record<string, string>;
};

export type Opcion = { id: number; nombre: string };
export type Categoria = { valor: string; titulo: string; prefijo: string };
