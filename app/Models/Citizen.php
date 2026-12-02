<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class Citizen extends Model
{
    use HasFactory;

    protected $table = 'form_pvd';

    protected static ?array $columnsCache = null;

    public static function getTableColumns(): array
    {
        if (static::$columnsCache !== null) {
            return static::$columnsCache;
        }

        try {
            return static::$columnsCache = Schema::getColumnListing('form_pvd');
        } catch (\Throwable $e) {
            return [];
        }
    }

    public function getKeyName()
    {
        $cols = static::getTableColumns();

        return in_array('id', $cols, true) ? 'id' : 'id_form_pvd';
    }

    public function getIncrementing()
    {
        $cols = static::getTableColumns();

        return ! in_array('id', $cols, true);
    }

    protected static function booted(): void
    {
        static::saving(function ($citizen) {
            $cols = static::getTableColumns();
            if (empty($cols)) {
                return;
            }

            if (in_array('id', $cols, true) && empty($citizen->id) && ! empty($citizen->documento)) {
                $num = preg_replace('/\D/', '', (string) $citizen->documento);
                $citizen->attributes['id'] = ! empty($num) ? (int) $num : (int) (substr((string) time(), -8).rand(10, 99));
            }
            if (in_array('id_form_pvd', $cols, true) && empty($citizen->id_form_pvd)) {
                $citizen->attributes['id_form_pvd'] = $citizen->attributes['id'] ?? null;
            }

            if (in_array('id_tipo', $cols, true) && empty($citizen->id_tipo)) {
                $citizen->attributes['id_tipo'] = $citizen->attributes['tipo_id'] ?? 1;
            }
            if (in_array('tipo_id', $cols, true) && empty($citizen->tipo_id)) {
                $citizen->attributes['tipo_id'] = $citizen->attributes['id_tipo'] ?? 1;
            }

            foreach ($citizen->attributes as $key => $val) {
                if (! in_array($key, $cols, true)) {
                    unset($citizen->attributes[$key]);
                }
            }
        });
    }

    protected $fillable = [
        'id',
        'id_form_pvd',
        'documento',
        'id_tipo',
        'tipo_id',
        'nombres',
        'apellidos',
        'fecha_nac',
        'edad',
        'genero',
        'correo',
        'telefono',
        'direccion',
        'barrio',
        'zona',
        'up',
        'estrato',
        'grupo_etnico',
        'nivel_educativo', // 100% editable
        'ocupacion',
        'g_poblacional',
        't_aseguramiento',
        'id_punto',
        'id_gestor',
        'activo',
    ];

    protected $casts = [
        'fecha_nac' => 'date',
        'edad' => 'integer',
        'estrato' => 'integer',
        'activo' => 'boolean',
    ];

    protected $appends = ['nombre_completo', 'id_form_pvd', 'documento', 'id_tipo'];

    protected function nombreCompleto(): Attribute
    {
        return Attribute::make(
            get: fn () => trim("{$this->nombres} {$this->apellidos}")
        );
    }

    public function getIdFormPvdAttribute()
    {
        return $this->attributes['id_form_pvd'] ?? $this->attributes['id'] ?? null;
    }

    public function getDocumentoAttribute()
    {
        return $this->attributes['documento'] ?? (isset($this->attributes['id']) ? (string) $this->attributes['id'] : '');
    }

    public function getIdTipoAttribute()
    {
        return $this->attributes['id_tipo'] ?? $this->attributes['tipo_id'] ?? null;
    }

    public function setDocumentoAttribute($value)
    {
        $this->attributes['documento'] = (string) $value;
        if (! isset($this->attributes['id']) || empty($this->attributes['id'])) {
            $num = preg_replace('/\D/', '', (string) $value);
            if (! empty($num)) {
                $this->attributes['id'] = (int) $num;
            } else {
                $this->attributes['id'] = (int) (substr((string) time(), -7).rand(100, 999));
            }
        }
        if (! isset($this->attributes['id_form_pvd']) || empty($this->attributes['id_form_pvd'])) {
            $this->attributes['id_form_pvd'] = $this->attributes['id'];
        }
    }

    public function setIdTipoAttribute($value)
    {
        $this->attributes['id_tipo'] = $value;
        $this->attributes['tipo_id'] = $value;
    }

    public function resolveRouteBinding($value, $field = null)
    {
        return $this->where($field ?? $this->getRouteKeyName(), $value)
            ->orWhere('id_form_pvd', $value)
            ->orWhere('documento', (string) $value)
            ->first();
    }

    public function tipoDocumento(): BelongsTo
    {
        return $this->belongsTo(DocumentType::class, 'id_tipo', 'id_tipo');
    }

    public function punto(): BelongsTo
    {
        return $this->belongsTo(Point::class, 'id_punto', 'id_punto');
    }

    public function gestor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'id_gestor', 'id');
    }

    public function visitas(): HasMany
    {
        return $this->hasMany(Visit::class, 'id_form_pvd', 'id_form_pvd')->orderBy('created_at', 'desc');
    }

    public function prestamos(): HasMany
    {
        return $this->hasMany(RoomLoan::class, 'id_form_pvd', 'id_form_pvd')->orderBy('created_at', 'desc');
    }

    public function impresiones(): HasMany
    {
        return $this->hasMany(PrintRecord::class, 'id_form_pvd', 'id_form_pvd')->orderBy('created_at', 'desc');
    }

    public function valoresCamposDinamicos(): HasMany
    {
        return $this->hasMany(DynamicFieldValue::class, 'entidad_id', 'id_form_pvd')
            ->where('entidad_tipo', 'form_pvd');
    }

    // Query Scopes
    public function scopeSearch(Builder $query, ?string $term): Builder
    {
        if (blank($term)) {
            return $query;
        }

        return $query->where(function (Builder $q) use ($term) {
            $q->where('documento', 'like', "%{$term}%")
                ->orWhere('id', 'like', "%{$term}%")
                ->orWhere('nombres', 'like', "%{$term}%")
                ->orWhere('apellidos', 'like', "%{$term}%")
                ->orWhere('correo', 'like', "%{$term}%")
                ->orWhere('telefono', 'like', "%{$term}%");
        });
    }

    public function scopeFilterByPoint(Builder $query, $pointId): Builder
    {
        return $pointId ? $query->where('id_punto', $pointId) : $query;
    }

    public function scopeFilterByZone(Builder $query, ?string $zone): Builder
    {
        if (! $zone) {
            return $query;
        }

        if (strcasecmp(trim($zone), 'Urbana') === 0 || strcasecmp(trim($zone), 'Urbano') === 0) {
            return $query->whereIn('zona', ['Urbana', 'URBANA', 'Urbano', 'URBANO', 'urbana', 'urbano']);
        }

        if (strcasecmp(trim($zone), 'Rural') === 0) {
            return $query->whereIn('zona', ['Rural', 'RURAL', 'rural']);
        }

        return $query->where('zona', $zone);
    }

    public function scopeInactiveLongerThan(Builder $query, int $days = 60): Builder
    {
        $threshold = Carbon::now()->subDays($days);

        return $query->whereDoesntHave('visitas', function (Builder $q) use ($threshold) {
            $q->where('created_at', '>=', $threshold);
        });
    }

    /**
     * Devuelve los IDs únicos de ciudadanos atendidos en el período y ámbito dados,
     * combinando Visitas individuales, participantes reales de Salas (no pendientes/cancelados)
     * y registros de Impresiones — idéntico al KPI Ciudadanos Únicos / Demografía.
     */
    public static function attendedInPeriodIds(?string $from, ?string $to, ?array $pointIds = null): array
    {
        $fromDate = $from ? substr(trim($from), 0, 10) : null;
        $toDate = $to ? substr(trim($to), 0, 10) : null;
        $fromDt = $fromDate ? $fromDate.' 00:00:00' : null;
        $toDt = $toDate ? $toDate.' 23:59:59' : null;

        $visitIds = DB::table('visitas')
            ->when($pointIds, fn ($q) => $q->whereIn('id_punto', $pointIds))
            ->when($fromDt, fn ($q) => $q->where('created_at', '>=', $fromDt))
            ->when($toDt, fn ($q) => $q->where('created_at', '<=', $toDt))
            ->whereNotNull('id_form_pvd')
            ->distinct()
            ->pluck('id_form_pvd');

        $dateLoanCol = DB::raw('COALESCE(NULLIF(ps.fecha_prestamo, "0000-00-00"), DATE(ps.created_at))');
        $loanIds = DB::table('prestamo_sala_participantes as psp')
            ->join('prestamo_sala as ps', DB::raw('COALESCE(ps.id_prestamo, ps.id)'), '=', 'psp.id_prestamo')
            ->whereNotIn('ps.estado', ['Pendiente', 'Cancelado', 'Rechazado'])
            ->when($pointIds, function ($q) use ($pointIds) {
                $q->where(function ($sub) use ($pointIds) {
                    $sub->whereIn('ps.id_punto', $pointIds)->orWhereIn('ps.id_puntos', $pointIds);
                });
            })
            ->when($fromDate, fn ($q) => $q->where($dateLoanCol, '>=', $fromDate))
            ->when($toDate, fn ($q) => $q->where($dateLoanCol, '<=', $toDate))
            ->whereNotNull('psp.id_form_pvd')
            ->distinct()
            ->pluck('psp.id_form_pvd');

        $printIds = DB::table('registro_impresion')
            ->when($pointIds, fn ($q) => $q->whereIn('id_punto', $pointIds))
            ->when($fromDt, fn ($q) => $q->where('created_at', '>=', $fromDt))
            ->when($toDt, fn ($q) => $q->where('created_at', '<=', $toDt))
            ->whereNotNull('id_form_pvd')
            ->distinct()
            ->pluck('id_form_pvd');

        return $visitIds->merge($loanIds)->merge($printIds)->unique()->values()->all();
    }
}
