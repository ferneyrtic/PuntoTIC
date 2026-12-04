<?php

namespace Tests\Feature;

use App\Models\DocumentType;
use App\Models\Point;
use App\Models\RoomLoan;
use App\Models\User;
use Database\Seeders\PuntosVdSeeder;
use Database\Seeders\RolesAndPermissionsSeeder;
use Database\Seeders\TipoIdSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SecurityAuditTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(PuntosVdSeeder::class);
        $this->seed(TipoIdSeeder::class);
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    public function test_citizen_cannot_access_staff_routes_or_exports(): void
    {
        $citizenUser = User::factory()->create(['cargo' => 'Ciudadano']);
        $citizenUser->assignRole('Usuario');

        $this->actingAs($citizenUser)->getJson('/ciudadanos')->assertForbidden();
        $this->actingAs($citizenUser)->getJson('/visitas')->assertForbidden();
        $this->actingAs($citizenUser)->getJson('/prestamos')->assertForbidden();
        $this->actingAs($citizenUser)->getJson('/impresiones')->assertForbidden();
        $this->actingAs($citizenUser)->getJson('/exportar')->assertForbidden();
        $this->actingAs($citizenUser)->getJson('/exportar/descargar?tipo=ciudadanos')->assertForbidden();
        $this->actingAs($citizenUser)->getJson('/auditoria')->assertForbidden();
        $this->actingAs($citizenUser)->getJson('/configuracion')->assertForbidden();

        $this->actingAs($citizenUser)->get('/ciudadanos')->assertRedirect(route('portal.index'));
        $this->actingAs($citizenUser)->get('/auditoria')->assertRedirect(route('portal.index'));
    }

    public function test_gestor_cannot_modify_room_loan_from_another_point(): void
    {
        $p1 = Point::create(['nombre_punto' => 'PVD Plus', 'zona' => 'Urbana', 'activo' => true]);
        $p2 = Point::create(['nombre_punto' => 'Las Colinas', 'zona' => 'Urbana', 'activo' => true]);

        $gestorP1 = User::factory()->create(['id_punto' => $p1->id_punto, 'cargo' => 'Gestor']);
        $gestorP1->assignRole('Gestor PVD');

        $loanP2 = RoomLoan::create([
            'id_punto' => $p2->id_punto,
            'tipo_actividad' => 'Taller',
            'num_asistentes' => 10,
            'fecha_prestamo' => now()->toDateString(),
            'estado' => 'Pendiente',
        ]);

        $this->actingAs($gestorP1)
            ->postJson(route('prestamos.update.post', ['prestamo' => $loanP2->getKey()]), ['estado' => 'Completado'])
            ->assertForbidden();

        $this->assertDatabaseHas('prestamo_sala', [
            'id_punto' => $p2->id_punto,
            'estado' => 'Pendiente',
        ]);
    }

    public function test_citizen_validation_rejects_invalid_document_negative_age_and_future_birthdate(): void
    {
        $admin = User::factory()->create(['cargo' => 'Administrador']);
        $admin->assignRole('Administrador');

        $docType = DocumentType::firstOrFail();

        $this->actingAs($admin)
            ->post(route('ciudadanos.store'), [
                'documento' => 'n',
                'id_tipo' => $docType->id_tipo,
                'nombres' => 'Juan',
                'apellidos' => 'Perez',
                'edad' => -5,
                'fecha_nac' => '2099-01-01',
                'zona' => 'Urbana',
                'telefono' => 'abc',
            ])
            ->assertSessionHasErrors(['documento', 'edad', 'fecha_nac', 'telefono']);
    }
}
