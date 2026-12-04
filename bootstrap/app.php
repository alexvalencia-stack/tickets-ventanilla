<?php

use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [HandleInertiaRequests::class]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        // 419 = la página llevaba mucho tiempo abierta (o se inició sesión en otra pestaña) y su código de
        // seguridad venció. En vez de mostrar el error, se recarga la página con un código nuevo; si la sesión
        // ya expiró, la ruta protegida lleva sola al ingreso.
        $exceptions->respond(function (Response $response) {
            return $response->getStatusCode() === 419
                ? back()->with('aviso', 'La página estuvo abierta mucho tiempo y se actualizó. Vuelva a intentarlo.')
                : $response;
        });
    })->create();
