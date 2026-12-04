<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureStaffUser
{
    /**
     * Bloquea el acceso de cuentas ciudadanas a rutas operativas y administrativas del personal.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user || $user->es_usuario_ciudadano) {
            abort(403, 'Acceso restringido al personal autorizado.');
        }

        return $next($request);
    }
}
