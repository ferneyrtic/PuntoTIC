<?php

namespace App\Exports;

use App\Models\Citizen;
use Illuminate\Support\Enumerable;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithColumnWidths;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Events\AfterSheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class CiudadanosExport implements FromCollection, WithHeadings, WithMapping, WithColumnWidths, WithStyles, WithEvents
{
    public const DEFAULT_COLUMNS = [
        'id', 'tipo_doc', 'documento', 'nombres', 'apellidos',
        'fecha_nac', 'edad', 'genero', 'correo', 'telefono',
        'direccion', 'barrio', 'zona', 'up', 'estrato',
        'nivel_educativo', 'ocupacion', 'grupo_etnico',
        'g_poblacional', 't_aseguramiento', 'punto',
        'visitas_count', 'created_at',
    ];

    public const HEADER_MAP = [
        'id' => 'ID',
        'tipo_doc' => 'Tipo Documento',
        'documento' => 'N° Documento',
        'nombres' => 'Nombres',
        'apellidos' => 'Apellidos',
        'fecha_nac' => 'Fecha Nacimiento',
        'edad' => 'Edad',
        'genero' => 'Género',
        'correo' => 'Correo Electrónico',
        'telefono' => 'Teléfono',
        'direccion' => 'Dirección',
        'barrio' => 'Barrio / Vereda',
        'zona' => 'Zona',
        'up' => 'Unidad Poblacional / Comuna',
        'estrato' => 'Estrato',
        'nivel_educativo' => 'Nivel Educativo',
        'ocupacion' => 'Ocupación',
        'grupo_etnico' => 'Grupo Étnico',
        'g_poblacional' => 'Grupo Poblacional',
        't_aseguramiento' => 'Tipo Aseguramiento',
        'punto' => 'Punto Registro',
        'visitas_count' => 'Total Visitas',
        'created_at' => 'Fecha Registro',
    ];

    public const COLUMN_WIDTHS_MAP = [
        'id' => 12, 'tipo_doc' => 16, 'documento' => 18, 'nombres' => 24,
        'apellidos' => 24, 'fecha_nac' => 18, 'edad' => 10, 'genero' => 14,
        'correo' => 28, 'telefono' => 16, 'direccion' => 30, 'barrio' => 26,
        'zona' => 14, 'up' => 26, 'estrato' => 10, 'nivel_educativo' => 22,
        'ocupacion' => 22, 'grupo_etnico' => 20, 'g_poblacional' => 24,
        't_aseguramiento' => 22, 'punto' => 28, 'visitas_count' => 14, 'created_at' => 22,
    ];

    public const NUMERIC_COLUMNS = ['id', 'edad', 'estrato', 'visitas_count'];

    public const HEADINGS = [
        'ID',
        'Tipo Documento',
        'N° Documento',
        'Nombres',
        'Apellidos',
        'Fecha Nacimiento',
        'Edad',
        'Género',
        'Correo Electrónico',
        'Teléfono',
        'Dirección',
        'Barrio / Vereda',
        'Zona',
        'Unidad Poblacional / Comuna',
        'Estrato',
        'Nivel Educativo',
        'Ocupación',
        'Grupo Étnico',
        'Grupo Poblacional',
        'Tipo Aseguramiento',
        'Punto Registro',
        'Total Visitas',
        'Fecha Registro',
    ];

    public const COLUMN_WIDTHS = [
        12, 16, 18, 24, 24, 18, 10, 14, 28, 16, 30, 26,
        14, 26, 10, 22, 22, 20, 24, 22, 28, 14, 22,
    ];

    protected array $selectedColumns;

    public function __construct(
        protected array $filters = [],
        ?array $selectedColumns = null
    ) {
        $valid = ! empty($selectedColumns)
            ? array_values(array_intersect($selectedColumns, self::DEFAULT_COLUMNS))
            : [];
        $this->selectedColumns = ! empty($valid) ? $valid : self::DEFAULT_COLUMNS;
    }

    public function collection(): Enumerable
    {
        $modo = $this->filters['modo_ciudadanos'] ?? 'nuevos';
        $query = Citizen::with(['tipoDocumento', 'punto'])
            ->withCount('visitas')
            ->search($this->filters['search'] ?? null)
            ->filterByZone($this->filters['zona'] ?? null);

        if ($modo === 'atendidos') {
            $pkCol = in_array('id', Citizen::getTableColumns(), true) ? 'id' : 'id_form_pvd';
            $pointIds = ! empty($this->filters['id_punto']) ? [(int) $this->filters['id_punto']] : null;
            $ids = Citizen::attendedInPeriodIds(
                $this->filters['fecha_desde'] ?? null,
                $this->filters['fecha_hasta'] ?? null,
                $pointIds
            );
            $query->whereIn($pkCol, empty($ids) ? [-1] : $ids);
        } else {
            $query->when(! empty($this->filters['fecha_desde']), fn ($q) => $q->whereDate('created_at', '>=', $this->filters['fecha_desde']))
                ->when(! empty($this->filters['fecha_hasta']), fn ($q) => $q->whereDate('created_at', '<=', $this->filters['fecha_hasta']))
                ->filterByPoint($this->filters['id_punto'] ?? null);
        }

        return $query->latest('created_at')->get();
    }

    public function headings(): array
    {
        return array_map(
            fn (string $col) => self::HEADER_MAP[$col] ?? ucfirst($col),
            $this->selectedColumns
        );
    }

    public function columnWidths(): array
    {
        $widths = [];
        foreach ($this->selectedColumns as $idx => $col) {
            $widths[\PhpOffice\PhpSpreadsheet\Cell\Coordinate::stringFromColumnIndex($idx + 1)] = self::COLUMN_WIDTHS_MAP[$col] ?? 20;
        }

        return $widths;
    }

    public function map($c): array
    {
        $out = [];
        foreach ($this->selectedColumns as $col) {
            $out[] = match ($col) {
                'id' => $c->id_form_pvd,
                'tipo_doc' => $c->tipoDocumento?->sigla ?? 'CC',
                'documento' => $c->documento,
                'nombres' => $c->nombres,
                'apellidos' => $c->apellidos,
                'fecha_nac' => $c->fecha_nac?->toDateString(),
                'edad' => $c->edad,
                'genero' => $c->genero,
                'correo' => $c->correo,
                'telefono' => $c->telefono,
                'direccion' => $c->direccion,
                'barrio' => $c->barrio,
                'zona' => $c->zona,
                'up' => $c->up,
                'estrato' => $c->estrato,
                'nivel_educativo' => $c->nivel_educativo,
                'ocupacion' => $c->ocupacion,
                'grupo_etnico' => $c->grupo_etnico,
                'g_poblacional' => $c->g_poblacional,
                't_aseguramiento' => $c->t_aseguramiento,
                'punto' => $c->punto?->nombre_punto,
                'visitas_count' => $c->visitas_count,
                'created_at' => $c->created_at?->format('Y-m-d H:i:s'),
                default => '',
            };
        }

        return $out;
    }

    public function styles(Worksheet $sheet): ?array
    {
        return [
            1 => [
                'font' => ['bold' => true, 'color' => ['argb' => 'FFFFFFFF'], 'size' => 11],
                'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['argb' => 'FF1A4A7A']], // Azul institucional
                'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER, 'vertical' => Alignment::VERTICAL_CENTER],
            ],
        ];
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function (AfterSheet $event) {
                $sheet = $event->sheet->getDelegate();
                $sheet->freezePane('A2');
                $highestColumn = $sheet->getHighestColumn();
                $sheet->getStyle("A1:{$highestColumn}1")->getBorders()->getAllBorders()->setBorderStyle(Border::BORDER_THIN)->getColor()->setARGB('FFE5E7EB');
                $sheet->getRowDimension(1)->setRowHeight(28);
            },
        ];
    }
}
