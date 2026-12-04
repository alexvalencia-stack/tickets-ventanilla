import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import Layout from '../components/Layout';

export default function Login() {
    const form = useForm({ email: '', password: '', recordar: false });
    const [verClave, setVerClave] = useState(false);

    return (
        <Layout titulo="Ingreso del personal">
            <form className="tarjeta ingreso" onSubmit={(e) => { e.preventDefault(); form.post('/login', { onFinish: () => form.reset('password') }); }}>
                <h1 style={{ fontSize: '1.5rem', marginBottom: 18 }}>Ingreso del personal</h1>
                <div className="campo">
                    <label htmlFor="email">Correo</label>
                    <input id="email" type="email" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)}
                        autoComplete="username" required autoFocus />
                </div>
                <div className="campo">
                    <label htmlFor="password">Contraseña</label>
                    <div className="campo-clave">
                        <input id="password" type={verClave ? 'text' : 'password'} value={form.data.password}
                            onChange={(e) => form.setData('password', e.target.value)} autoComplete="current-password" required />
                        <button type="button" className="ver-clave" aria-pressed={verClave} aria-controls="password"
                            onClick={() => setVerClave(!verClave)}>
                            {verClave ? 'Ocultar' : 'Mostrar'}
                        </button>
                    </div>
                </div>
                <label className="campo-check">
                    <input type="checkbox" checked={form.data.recordar} onChange={(e) => form.setData('recordar', e.target.checked)} />
                    Mantener la sesión en este equipo
                </label>
                <button className="btn grande" disabled={form.processing}>Ingresar</button>
            </form>
        </Layout>
    );
}
