<?php

namespace App\Exports;

use App\Models\RoomLoan;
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

class PrestamosExport implements FromCollection, WithHeadings, WithMapping, WithColumnWidths, WithStyles, WithEvents
{
    public function __construct(protected array $filters = []) {}

    public function collection(): Enumerable
    {
        $cols = RoomLoan::getTableColumns();
        $orderCol = in_array('id', $cols, true) ? 'id' : 'id_prestamo';

        return RoomLoan::with(['ciudadano', 'punto', 'gestor'])
            ->withCount('participantes')
            ->dateBetween($this->filters['fecha_desde'] ?? null, $this->filters['fecha_hasta'] ?? null)
            ->when(
                ! empty($this->filters['estado']),
                fn ($q) => $q->where('estado', $this->filters['estado']),
                fn ($q) => $q->whereNotIn('estado', ['Pendiente', 'Cancelado', 'Rechazado'])
            )
            ->when($this->filters['id_punto'] ?? null, fn($q, $p) => $q->where(function($sub) use ($p) {
                $sub->where('id_punto', $p)->orWhere('id_puntos', $p);
            }))
            ->when($this->filters['id_gestor'] ?? null, fn($q, $g) => $q->where(function($sub) use ($g) {
                $sub->where('id_gestor', $g)->orWhere('id_gestores', $g);
            }))
            ->orderByRaw('COALESCE(NULLIF(fecha_prestamo, "0000-00-00"), DATE(created_at)) DESC')
            ->orderByDesc($orderCol)
            ->get();
    }

    public function columnWidths(): array
    {
        return [
            'A' => 14, 'B' => 30, 'C' => 18, 'D' => 16, 'E' => 28,
            'F' => 28, 'G' => 22, 'H' => 16, 'I' => 16, 'J' => 14,
            'K' => 14, 'L' => 16, 'M' => 38, 'N' => 26, 'O' => 22,
        ];
    }

    public function headings(): array
    {
        return [
            'ID Préstamo',
            'Ciudadano Responsable',
            'N° Documento',
            'Teléfono Contacto',
            'Punto Vive Digital',
            'Tipo de Actividad',
            'Participantes Registrados',
            'Aforo Estimado',
            'Fecha Préstamo',
            'Hora Inicio',
            'Hora Fin',
            'Estado',
            'Observaciones',
            'Gestor Responsable',
            'Fecha Registro',
        ];
    }

    public function map($p): array
    {
        $responsable = $p->ciudadano?->nombre_completo 
            ?: ($p->nombre_responsable_texto ?: ($p->nombre ?: 'Sin registrar'));

        $puntoNombre = $p->punto?->nombre_punto 
            ?: (\App\Models\Point::find($p->id_punto ?? $p->id_puntos)?->nombre_punto ?? 'Sin punto asignado');

        $gestorNombre = $p->gestor?->name 
            ?: ($p->id_gestor ? \App\Models\User::find($p->id_gestor)?->name : null)
            ?: ($p->id_gestores ? \App\Models\User::find($p->id_gestores)?->name : null)
            ?: 'Sin gestor asignado';

        $fechaPrestamo = $p->fecha_prestamo?->toDateString() 
            ?: ($p->created_at ? $p->created_at->toDateString() : 'N/A');

        $observaciones = $p->observaciones ?: ($p->otro ?: '');

        return [
            $p->id_prestamo ?? $p->id,
            $responsable,
            $p->ciudadano?->documento ?? 'N/A',
            $p->ciudadano?->telefono ?? ($p->telefono ?: 'N/A'),
            $puntoNombre,
            $p->tipo_actividad ?: ($p->tipo_prestamo ?: 'Reunión comunitaria'),
            (int) ($p->participantes_count ?? 0),
            $p->num_asistentes ?? 1,
            $fechaPrestamo,
            $p->hora_inicio ?: 'N/A',
            $p->hora_fin ?: 'N/A',
            $p->estado ?: 'Completado',
            $observaciones,
            $gestorNombre,
            $p->created_at?->format('Y-m-d H:i:s'),
        ];
    }

    public function styles(Worksheet $sheet): ?array
    {
        return [
            1 => [
                'font' => ['bold' => true, 'color' => ['argb' => 'FFFFFFFF'], 'size' => 11],
                'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['argb' => 'FF059669']], // Esmeralda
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
