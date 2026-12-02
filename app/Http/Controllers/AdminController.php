<?php

namespace App\Http\Controllers;

use App\Models\Tramite;
use App\Models\Turno;
use App\Models\User;
use App\Models\Ventanilla;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class AdminController extends Controller
{
    private const MODELOS = ['tramites' => Tramite::class, 'ventanillas' => Ventanilla::class, 'usuarios' => User::class];

    public function index(Request $request)
    {
        $fecha = $request->date('fecha')?->toDateString() ?? today()->toDateString();
        $turnos = Turno::where('fecha', $fecha)->with('tramite')->get();
        // Los reservados otro día no cuentan: su "espera" incluiría la noche.
        $llamados = $turnos->whereNotNull('llamado_at')->filter(fn ($t) => $t->created_at->toDateString() === $t->fecha);
        $finalizados = $turnos->where('estado', 'atendido');

        return Inertia::render('Admin/Inicio', [
            'fecha' => $fecha,
            'fechaTexto' => Carbon::parse($fecha)->translatedFormat('l j \d\e F \d\e Y'),
            'fechaMaxima' => today()->addDays(10)->toDateString(),
            'indicadores' => [
                ['valor' => $turnos->count(), 'texto' => 'Turnos emitidos'],
                ['valor' => $turnos->where('estado', 'espera')->count(), 'texto' => 'En espera'],
                ['valor' => $finalizados->count(), 'texto' => 'Atendidos'],
                ['valor' => $turnos->where('estado', 'ausente')->count(), 'texto' => 'No se presentaron'],
                ['valor' => round($llamados->avg(fn ($t) => $t->created_at->diffInMinutes($t->llamado_at)) ?? 0).' min', 'texto' => 'Espera promedio'],
                ['valor' => round($finalizados->avg(fn ($t) => $t->llamado_at->diffInMinutes($t->finalizado_at)) ?? 0).' min', 'texto' => 'Atención promedio'],
            ],
            'porTramite' => $turnos->groupBy('tramite.nombre')->map->count()->sortDesc()
                ->map(fn ($cantidad, $nombre) => ['nombre' => $nombre, 'cantidad' => $cantidad])->values(),
        ]);
    }

    public function lista(Request $request)
    {
        $recurso = $request->route('recurso');
        $titulo = fn (?string $categoria) => $categoria ? Tramite::CATEGORIAS[$categoria][0] : null;

        $datos = match ($recurso) {
            'tramites' => [
                'items' => Tramite::orderBy('orden')->orderBy('nombre')->get()->map(fn (Tramite $t) => [
                    'id' => $t->id,
                    'orden' => $t->orden,
                    'nombre' => $t->nombre,
                    'tipo' => $titulo($t->categoria),
                    'horaLimite' => $t->horaLimiteCorta(),
                    'requisitos' => count($t->listaRequisitos()),
                    'activo' => $t->activo,
                ]),
                'cupos' => collect(Tramite::CATEGORIAS)->map(fn ($c, $clave) => [
                    'categoria' => $clave,
                    'titulo' => $c[0],
                    'cupo' => DB::table('cupos')->where('categoria', $clave)->value('cupo'),
                ])->values(),
                'diasAdelanto' => Turno::DIAS_ADELANTO,
            ],
            'ventanillas' => [
                'items' => Ventanilla::orderBy('nombre')->get()->map(fn (Ventanilla $v) => [
                    'id' => $v->id,
                    'nombre' => $v->nombre,
                    'atiende' => $titulo($v->categoria) ?? 'Todos los trámites',
                    'activo' => $v->activo,
                ]),
            ],
            'usuarios' => [
                'items' => User::with('ventanilla')->orderBy('name')->get()->map(fn (User $u) => [
                    'id' => $u->id,
                    'nombre' => $u->name,
                    'email' => $u->email,
                    'esAdmin' => $u->esAdmin(),
                    'ventanilla' => $u->ventanilla?->nombre,
                    'soyYo' => $u->is($request->user()),
                ]),
            ],
        };

        return Inertia::render('Admin/'.ucfirst($recurso), $datos);
    }

    public function form(Request $request)
    {
        // Laravel pasa los parámetros de ruta por posición, no por nombre: se leen de la ruta.
        [$recurso, $id] = [$request->route('recurso'), $request->route('id')];
        $item = $id ? self::MODELOS[$recurso]::findOrFail($id) : null;

        $valores = match ($recurso) {
            'tramites' => [
                'nombre' => $item->nombre ?? '',
                'descripcion' => $item->descripcion ?? '',
                'categoria' => $item->categoria ?? 'recepcion',
                'hora_limite' => $item?->horaLimiteCorta() ?? '',
                'orden' => $item->orden ?? 0,
                'requisitos' => $item->requisitos ?? '',
                'activo' => $item->activo ?? true,
            ],
            'ventanillas' => [
                'nombre' => $item->nombre ?? '',
                'categoria' => $item->categoria ?? '',
                'activo' => $item->activo ?? true,
            ],
            'usuarios' => [
                'name' => $item->name ?? '',
                'email' => $item->email ?? '',
                'rol' => $item->rol ?? 'operador',
                'ventanilla_id' => $item->ventanilla_id ?? '',
                'password' => '',
            ],
        };

        return Inertia::render('Admin/'.['tramites' => 'TramiteForm', 'ventanillas' => 'VentanillaForm', 'usuarios' => 'UsuarioForm'][$recurso], [
            'id' => $item?->id,
            'valores' => $valores,
            'categorias' => collect(Tramite::CATEGORIAS)->map(fn ($c, $clave) => ['valor' => $clave, 'titulo' => $c[0], 'prefijo' => $c[1]])->values(),
            'ventanillas' => Ventanilla::orderBy('nombre')->get(['id', 'nombre']),
        ]);
    }

    /** Máximo de turnos por día para cada tipo de trámite. Vacío = sin límite. */
    public function cupos(Request $request)
    {
        $datos = $request->validate(['cupo' => ['array'], 'cupo.*' => ['nullable', 'integer', 'min:1', 'max:999']]);

        foreach (array_keys(Tramite::CATEGORIAS) as $categoria) {
            DB::table('cupos')->updateOrInsert(['categoria' => $categoria], ['cupo' => $datos['cupo'][$categoria] ?? null]);
        }

        return back()->with('aviso', 'Cupos guardados.');
    }

    public function guardar(Request $request)
    {
        // Laravel pasa los parámetros de ruta por posición, no por nombre: se leen de la ruta.
        [$recurso, $id] = [$request->route('recurso'), $request->route('id')];
        $clase = self::MODELOS[$recurso];
        $item = $id ? $clase::findOrFail($id) : new $clase;
        $categorias = Rule::in(array_keys(Tramite::CATEGORIAS));

        $datos = $request->validate(match ($recurso) {
            'tramites' => [
                'nombre' => ['required', 'string', 'max:120'],
                'descripcion' => ['nullable', 'string', 'max:255'],
                'categoria' => ['required', $categorias],
                'requisitos' => ['nullable', 'string', 'max:5000'],
                'hora_limite' => ['nullable', 'date_format:H:i'],
                'orden' => ['required', 'integer', 'min:0', 'max:999'],
            ],
            'ventanillas' => [
                'nombre' => ['required', 'string', 'max:60'],
                'categoria' => ['nullable', $categorias],
            ],
            'usuarios' => [
                'name' => ['required', 'string', 'max:120'],
                'email' => ['required', 'email', 'max:255', Rule::unique('users')->ignore($item)],
                'rol' => ['required', Rule::in(['admin', 'operador'])],
                'ventanilla_id' => ['nullable', 'exists:ventanillas,id'],
                'password' => [$id ? 'nullable' : 'required', Password::min(8)],
            ],
        });

        if ($recurso === 'usuarios') {
            if (empty($datos['password'])) {
                unset($datos['password']); // en blanco = conservar la clave actual
            }
            if ($item->is($request->user()) && $datos['rol'] !== 'admin') {
                return back()->withErrors(['rol' => 'No puede quitarse a sí mismo el rol de administrador.'])->withInput();
            }
        } else {
            $datos['activo'] = $request->boolean('activo');
        }

        $item->fill($datos)->save();

        return redirect()->route("admin.$recurso")->with('aviso', 'Cambios guardados.');
    }

    public function eliminar(Request $request)
    {
        // Laravel pasa los parámetros de ruta por posición, no por nombre: se leen de la ruta.
        [$recurso, $id] = [$request->route('recurso'), $request->route('id')];
        $item = self::MODELOS[$recurso]::findOrFail($id);
        if ($item->is($request->user())) {
            return back()->withErrors(['eliminar' => 'No puede eliminar su propia cuenta.']);
        }

        if ($recurso === 'tramites' && Turno::where('tramite_id', $item->id)->exists()) {
            return back()->withErrors(['eliminar' => 'No se puede eliminar porque ya tiene turnos registrados. Desactívelo en su lugar.']);
        }
        $item->delete();

        return back()->with('aviso', 'Eliminado.');
    }
}
