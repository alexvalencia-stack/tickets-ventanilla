<?php

namespace App\Http\Controllers;

use App\Models\Tramite;
use App\Models\Turno;
use App\Rules\Cedula;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;

class KioscoController extends Controller
{
    public function index()
    {
        $tramites = Tramite::where('activo', true)->orderBy('orden')->orderBy('nombre')->get();
        $hoy = today()->toDateString();
        $dia = fn (string $fecha, string $formato) => Carbon::parse($fecha)->translatedFormat($formato);

        // Día en que se atendería cada trámite. Los de un mismo tipo y horario comparten resultado.
        $memo = $fechas = [];
        foreach ($tramites as $t) {
            $fechas[$t->id] = ($memo["$t->categoria|$t->hora_limite"] ??= [Turno::fechaPara($t)])[0];
        }

        $grupos = $tramites->groupBy('categoria')
            // Lo que se atiende hoy mismo va arriba (por la tarde, las entregas).
            ->sortBy(fn ($grupo) => ! $grupo->contains(fn ($t) => $fechas[$t->id] === $hoy))
            ->map(function ($grupo, $categoria) use ($fechas, $hoy, $dia) {
                $fecha = $fechas[$grupo->first()->id];
                $uniforme = $grupo->every(fn ($t) => $fechas[$t->id] === $fecha);
                $limite = $grupo->first()->horaLimiteCorta();

                return [
                    'categoria' => $categoria,
                    'titulo' => Tramite::CATEGORIAS[$categoria][0],
                    'etiqueta' => match (true) {
                        $uniforme && ! $fecha => ['tipo' => 'cerrado', 'texto' => 'Sin turnos disponibles estos días'],
                        $uniforme && $fecha !== $hoy => ['tipo' => 'aviso', 'texto' => 'Hoy ya no hay turnos · se entregan para el '.$dia($fecha, 'l j \d\e F')],
                        $uniforme && (bool) $limite => ['tipo' => 'ok', 'texto' => "Turnos para hoy hasta las $limite"],
                        default => null,
                    },
                    'tramites' => $grupo->map(fn (Tramite $t) => [
                        'id' => $t->id,
                        'nombre' => $t->nombre,
                        'descripcion' => $t->descripcion,
                        'disponible' => (bool) $fechas[$t->id],
                        'accion' => match (true) {
                            ! $fechas[$t->id] => 'Ver requisitos',
                            $fechas[$t->id] === $hoy => 'Ver requisitos y sacar turno',
                            default => 'Ver requisitos y sacar turno para el '.$dia($fechas[$t->id], 'l j'),
                        },
                    ])->values(),
                ];
            })->values();

        return Inertia::render('Kiosco/Index', [
            'ahora' => now()->translatedFormat('l j \d\e F').' · '.now()->format('H:i'),
            'grupos' => $grupos,
        ]);
    }

    public function show(Tramite $tramite)
    {
        abort_unless($tramite->activo, 404);
        $fecha = Turno::fechaPara($tramite);

        return Inertia::render('Kiosco/Tramite', [
            'tramite' => [
                'id' => $tramite->id,
                'nombre' => $tramite->nombre,
                'descripcion' => $tramite->descripcion,
                'requisitos' => $tramite->listaRequisitos(),
            ],
            'disponible' => (bool) $fecha,
            'esHoy' => $fecha === today()->toDateString(),
            'dia' => $fecha ? Carbon::parse($fecha)->translatedFormat('l j \d\e F') : null,
            'pideCedula' => $tramite->cupo() !== null,
        ]);
    }

    public function store(Request $request)
    {
        $datos = $request->validate([
            'tramite_id' => ['required', 'exists:tramites,id'],
            'preferente' => ['nullable', 'boolean'],
            'cedula' => ['nullable', new Cedula],
        ]);
        $tramite = Tramite::findOrFail($datos['tramite_id']);
        $fecha = $tramite->activo ? Turno::fechaPara($tramite) : null;
        $cedula = null;

        if (! $fecha) {
            return back()->withErrors(['tramite_id' => 'No quedan turnos disponibles para este trámite en los próximos días.']);
        }

        // Los trámites con cupo llevan cédula: evita que una sola persona se lleve todos los turnos del día.
        if ($tramite->cupo() !== null) {
            $cedula = $datos['cedula'] ?? null;
            if (! $cedula) {
                return back()->withErrors(['cedula' => 'Escriba su número de cédula para sacar el turno.']);
            }
            if (Turno::where('cedula', $cedula)->where('estado', 'espera')->where('fecha', '>=', today()->toDateString())->exists()) {
                return back()->withErrors(['cedula' => 'Esta cédula ya tiene un turno pendiente. Solo se permite uno a la vez.']);
            }
        }

        return redirect()->route('kiosco.ticket', Turno::emitir($tramite, (bool) ($datos['preferente'] ?? false), $fecha, $cedula));
    }

    public function recuperar()
    {
        return Inertia::render('Kiosco/Recuperar');
    }

    /** Vuelve a mostrar el turno pendiente de una cédula (se perdió el papel o el celular). */
    public function buscar(Request $request)
    {
        $datos = $request->validate(['cedula' => ['required', new Cedula]]);

        $turno = Turno::where('cedula', $datos['cedula'])
            ->whereIn('estado', ['espera', 'llamado'])
            ->where('fecha', '>=', today()->toDateString())
            ->orderBy('fecha')->first();

        if (! $turno) {
            return back()->withErrors(['cedula' => 'No encontramos un turno pendiente con esa cédula. Si ya fue atendido o la fecha pasó, saque un turno nuevo.']);
        }

        return redirect()->route('kiosco.ticket', $turno);
    }

    public function ticket(Turno $turno)
    {
        $hoy = today()->toDateString();
        $delante = $turno->estado !== 'espera' || $turno->fecha !== $hoy ? 0
            : Turno::hoy()->where('estado', 'espera')
                ->where(function ($q) use ($turno) {
                    $q->where(fn ($q) => $q->where('preferente', $turno->preferente)->where('id', '<', $turno->id));
                    if (! $turno->preferente) {
                        $q->orWhere('preferente', true);
                    }
                })->count();
        $turno->load('tramite', 'ventanilla');

        return Inertia::render('Kiosco/Ticket', [
            'turno' => [
                'codigo' => $turno->codigo,
                'estado' => $turno->estado,
                'ventanilla' => $turno->ventanilla?->nombre,
                'archivo' => "turno-{$turno->codigo}-{$turno->fecha}.png",
            ],
            // futuro | vencido | espera | llamado | atendido | ausente
            'situacion' => match (true) {
                $turno->esFuturo() => 'futuro',
                $turno->fecha !== $hoy => 'vencido',
                default => $turno->estado,
            },
            // Turno sacado para otro día: la fecha va visible (también en papel) para quien no escanee el QR.
            'diaReservado' => $turno->fecha !== $turno->created_at->toDateString()
                ? Carbon::parse($turno->fecha)->translatedFormat('l j \d\e F') : null,
            'fechaCorta' => Carbon::parse($turno->fecha)->format('d/m/Y'),
            'delante' => $delante,
            // El ticket muestra solo el número; trámite, cédula y fechas van dentro del QR.
            'qr' => $turno->qr(),
            'textoQr' => $turno->textoQr(),
        ]);
    }
}
