<?php

use App\Http\Controllers\AuditLogController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\CitizenController;
use App\Http\Controllers\ChristmasTreeController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DynamicFieldController;
use App\Http\Controllers\ExportController;
use App\Http\Controllers\PortalController;
use App\Http\Controllers\PrintRecordController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\RoomLoanController;
use App\Http\Controllers\RoomLoanParticipantController;
use App\Http\Controllers\SettingController;
use App\Http\Controllers\TrainingController;
use App\Http\Controllers\VisitController;
use App\Http\Middleware\EnsureStaffUser;
use App\Models\Citizen;
use App\Models\Point;
use App\Models\RoomLoan;
use App\Models\RoomLoanParticipant;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Redirección inicial: Landing Page para visitantes, o Dashboard/Portal para usuarios autenticados
Route::get('/', [DashboardController::class, 'welcome'])->name('home');

// Preinscripción pública a capacitaciones ciudadanas
Route::post('/capacitaciones/inscribirse', [TrainingController::class, 'inscribirsePublico'])
    ->middleware('throttle:30,1')
    ->name('capacitaciones.inscribirse');

// Rutas autenticadas del sistema PVD
Route::middleware(['auth'])->group(function () {
    // Dashboard General con métricas
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Módulos operativos exclusivos para personal TIC / Gestores / Coordinadores (bloquea Ciudadanos)
    Route::middleware([EnsureStaffUser::class])->group(function () {
        // Gestión de Ciudadanos (Directorio, Búsqueda, Creación y Edición)
        Route::model('ciudadano', Citizen::class);
        Route::resource('ciudadanos', CitizenController::class)->except(['destroy']);
        Route::post('ciudadanos/{ciudadano}', [CitizenController::class, 'update'])->name('ciudadanos.update.post');
        Route::post('/api/ciudadanos/verificar', [CitizenController::class, 'verify'])
            ->middleware('throttle:60,1')
            ->name('ciudadanos.verify');
        Route::get('/api/ciudadanos/buscar-estudiantes', [CitizenController::class, 'searchStudents'])
            ->middleware('throttle:60,1')
            ->name('ciudadanos.buscar-estudiantes');

        // Registro y Listado de Visitas
        Route::resource('visitas', VisitController::class)->only(['index', 'create', 'store']);
        Route::post('/api/visitas/clasificar-nlp', [VisitController::class, 'classifyNlp'])
            ->middleware('throttle:30,1')
            ->name('visitas.classify-nlp');

        // Préstamos de Salas
        Route::model('prestamo', RoomLoan::class);
        Route::resource('prestamos', RoomLoanController::class)->only(['index', 'store', 'update']);
        Route::post('prestamos/{prestamo}', [RoomLoanController::class, 'update'])->name('prestamos.update.post');
        Route::get('prestamos/{prestamo}/participantes', [RoomLoanParticipantController::class, 'index'])->name('prestamos.participantes.index');
        Route::post('prestamos/{prestamo}/participantes', [RoomLoanParticipantController::class, 'store'])->name('prestamos.participantes.store');
        Route::delete('prestamos/{prestamo}/participantes/{participante}', [RoomLoanParticipantController::class, 'destroy'])->name('prestamos.participantes.destroy');
        Route::post('prestamos/{prestamo}/participantes/{participante}/delete', [RoomLoanParticipantController::class, 'destroy'])->name('prestamos.participantes.destroy.post');

        // Registro de Impresiones
        Route::resource('impresiones', PrintRecordController::class)->only(['index', 'store']);

        // Exportaciones Avanzadas (Protegidas con rate limiting contra DoS)
        Route::get('/exportar', [ExportController::class, 'index'])->name('exportar.index');
        Route::get('/exportar/descargar', [ExportController::class, 'download'])
            ->middleware('throttle:20,1')
            ->name('exportar.download');
        Route::get('/exportar/listado-asistencia', [ExportController::class, 'listadoAsistencia'])
            ->middleware('throttle:20,1')
            ->name('exportar.listado-asistencia');

        // Juego Navideño: Decoración de Árboles para Gestores
        Route::get('/api/navidad/arboles', [ChristmasTreeController::class, 'index'])->name('navidad.arboles.index');
        Route::post('/api/navidad/arbol', [ChristmasTreeController::class, 'store'])->name('navidad.arboles.store');
        Route::post('/api/navidad/arbol/{id}/reaccionar', [ChristmasTreeController::class, 'reaccionar'])->name('navidad.arboles.reaccionar');
    });

    // Gestión de Categorías y Subcategorías (Exclusivo para Coordinación General y Administración)
    Route::middleware(['role:Administrador|Super Administrador|Super Admin|Coordinador General|Coordinador PVD|Coordinador Aula Digital|Coordinador'])->group(function () {
        Route::get('categorias', [CategoryController::class, 'index'])->name('categorias.index');
        Route::post('categorias', [CategoryController::class, 'store'])->name('categorias.store');
        Route::match(['put', 'post'], 'categorias/{categoria}', [CategoryController::class, 'update'])->name('categorias.update');
        Route::match(['delete', 'post'], 'categorias/{categoria}/delete', [CategoryController::class, 'destroy'])->name('categorias.destroy.post');
        Route::delete('categorias/{categoria}', [CategoryController::class, 'destroy'])->name('categorias.destroy');
        Route::post('/categorias/{categoria}/subcategorias', [CategoryController::class, 'storeSubcategory'])->name('categorias.subcategorias.store');
        Route::match(['put', 'patch', 'post'], '/subcategorias/{subcategoria}', [CategoryController::class, 'updateSubcategory'])->name('categorias.subcategorias.update');
        Route::match(['delete', 'post'], '/subcategorias/{subcategoria}/delete', [CategoryController::class, 'deleteSubcategory'])->name('categorias.subcategorias.destroy.post');
        Route::delete('/subcategorias/{subcategoria}', [CategoryController::class, 'deleteSubcategory'])->name('categorias.subcategorias.destroy');

        // Campos Dinámicos (Solo Administrador y Coordinador General)
        Route::resource('campos-dinamicos', DynamicFieldController::class)
            ->parameters(['campos-dinamicos' => 'campo'])
            ->only(['index', 'store', 'destroy']);

        // Gestión de Capacitaciones y Talleres (Espacio de administración para publicar cursos)
        Route::resource('capacitaciones', TrainingController::class)
            ->parameters(['capacitaciones' => 'capacitacione'])
            ->except(['show', 'create', 'edit']);
        Route::patch('capacitaciones/{capacitacion}/toggle', [TrainingController::class, 'toggleActive'])
            ->name('capacitaciones.toggle');
        Route::post('campos-dinamicos/{campo}/delete', [DynamicFieldController::class, 'destroy'])->name('campos-dinamicos.destroy.post');
    });

    // Configuración y Auditoría del Sistema (Blindada: Administrador / Super Admin / Coordinador General con isAdmin)
    Route::middleware(['role:Administrador|Super Administrador|Super Admin|Coordinador General'])->group(function () {
        Route::get('/configuracion', [SettingController::class, 'index'])->name('configuracion.index');
        Route::post('/configuracion', [SettingController::class, 'update'])->name('configuracion.update');
        Route::get('/auditoria', [AuditLogController::class, 'index'])->name('auditoria.index');
    });

    // Portal Ciudadano y Solicitud de Espacios / Salas
    Route::get('/portal', [PortalController::class, 'index'])->name('portal.index');
    Route::post('/portal/solicitar-sala', [PortalController::class, 'solicitarSala'])->name('portal.solicitar-sala');
    Route::get('/api/portal/disponibilidad', [PortalController::class, 'disponibilidad'])->name('portal.disponibilidad');

    // Perfil de usuario autenticado
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::match(['patch', 'post'], '/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::match(['delete', 'post'], '/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
