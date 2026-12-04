<?php

namespace App\Http\Controllers;

use App\Models\Turno;
use Inertia\Inertia;

class PantallaController extends Controller
{
    public function index()
    {
        // Primero los que están siendo llamados ahora; después los últimos ya atendidos.
        $turnos = Turno::hoy()->whereNotNull('llamado_at')->with('ventanilla')
            ->orderByRaw("case when estado = 'llamado' then 0 else 1 end")
            ->orderByDesc('updated_at')->orderByDesc('id')->limit(6)->get(); // id: desempata llamados del mismo segundo

        return Inertia::render('Pantalla', [
            'turnos' => $turnos->map(fn (Turno $t) => [
                'clave' => "{$t->id}:{$t->llamadas}", // cambia cuando se vuelve a llamar
                'codigo' => $t->codigo,
                'ventanilla' => $t->ventanilla?->nombre ?? '—',
                'preferente' => $t->preferente,
                'activo' => $t->estado === 'llamado',
            ]),
            'enEspera' => Turno::hoy()->where('estado', 'espera')->count(),
        ]);
    }
}
