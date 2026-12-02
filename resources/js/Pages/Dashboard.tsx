import React, { useState, useEffect } from 'react';
import { Head, Link, router, usePage, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { RevealOnScroll } from '@/Components/ui/Skeleton';
import {
    Users,
    Printer,
    TrendingUp,
    TrendingDown,
    AlertTriangle,
    ArrowRight,
    Activity,
    Building2,
    Clock,
    MapPin,
    DoorOpen,
    Globe,
    FileText,
    GraduationCap,
    BarChart3,
    Layers,
    Calendar,
    Phone,
    CheckCircle2,
    Sparkles,
    UserCheck,
    PieChart as PieChartIcon,
    ChevronRight,
    RotateCcw,
    SlidersHorizontal,
    Share2,
    Award,
    X,
    HelpCircle,
} from 'lucide-react';
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    Cell,
    PieChart,
    Pie,
    Legend,
} from 'recharts';
import ReporteGraficoModal from '@/Components/Dashboard/ReporteGraficoModal';

const SEDE_COLORS = ['#059669', '#2563eb', '#d97706', '#0d9488', '#6366f1'];
const GENERO_COLORS = ['#ec4899', '#3b82f6', '#8b5cf6'];
const EDAD_COLORS = ['#10b981', '#06b6d4', '#3b82f6', '#f59e0b'];

const renderAgeCustomTickDashboard = ({ x, y, payload }: any) => (
    <text x={x} y={y + 12} textAnchor="middle" fill="#64748B" fontSize={10} fontWeight={600}>
        {payload.value}
    </text>
);

interface Props {
    stats: {
        scope: {
            id_punto: number | null;
            zona: string | null;
            tipo: 'consolidado' | 'zona' | 'individual';
            nombre: string;
            es_rural: boolean;
        };
        periodo: {
            key: string;
            label: string;
            fecha_desde: string;
            fecha_hasta: string;
        };
        kpis: {
            visitas_periodo: number;
            visitas_hoy: number;
            delta_visitas_hoy: number;
            ciudadanos_unicos: number;
            total_ciudadanos: number;
            impresiones_hojas: number;
            impresiones_hoy_hojas: number;
            prestamos_salas: number;
            asistentes_salas: number;
            prestamos_hoy: number;
        };
        chart_serie: Array<{ dia: string; fecha: string; visitas: number; es_hoy: boolean }>;
        comparativa_sedes: Array<{
            id_punto: number;
            nombre_punto: string;
            codigo: string;
            zona: string;
            es_aula_digital: boolean;
            total_visitas: number;
            total_hojas: number;
            total_prestamos: number;
            total_asistentes: number;
            porcentaje: number;
        }>;
        distribucion_categorias: Array<{
            id_categoria: number;
            nombre: string;
            color: string;
            icono: string;
            total_visitas: number;
            porcentaje: number;
        }>;
        dependencia_tramites: {
            total_atenciones: number;
            top_tramites: Array<{
                id_subcategoria: number;
                nombre: string;
                total: number;
                porcentaje: number;
            }>;
        };
        dependencia_formacion: {
            total_formacion_visitas: number;
            total_ciudadanos_analizados: number;
            genero: {
                femenino: number;
                masculino: number;
                otro: number;
            };
            grupos_edad: {
                jovenes: number;
                adultos: number;
                adulto_mayor: number;
                ninos: number;
            };
            nivel_educativo: Record<string, number>;
            nivel_educativo_distribucion?: Array<{ nombre: string; total: number; porcentaje: number }>;
            etnias?: Array<{ nombre: string; total: number; porcentaje: number }>;
            ocupacion?: Array<{ nombre: string; total: number; porcentaje: number }>;
            demografia_capacitaciones?: {
                total_asistentes: number;
                generos: { femenino: number; masculino: number; otro: number };
                grupos_edad: { ninos: number; jovenes: number; adultos: number; adulto_mayor: number; sin_registrar?: number };
                nivel_educativo: Array<{ nombre: string; total: number; porcentaje: number }>;
                total_victimas: number;
                porcentaje_victimas: number;
                grupos_poblacionales: Array<{ nombre: string; total: number; porcentaje: number }>;
                por_origen?: {
                    propias: {
                        total_asistentes: number;
                        generos: { femenino: number; masculino: number; otro: number };
                        grupos_edad: { ninos: number; jovenes: number; adultos: number; adulto_mayor: number; sin_registrar?: number };
                        nivel_educativo: Array<{ nombre: string; total: number; porcentaje: number }>;
                        total_victimas: number;
                        porcentaje_victimas: number;
                        grupos_poblacionales: Array<{ nombre: string; total: number; porcentaje: number }>;
                    };
                    salas_convenios: {
                        total_asistentes: number;
                        generos: { femenino: number; masculino: number; otro: number };
                        grupos_edad: { ninos: number; jovenes: number; adultos: number; adulto_mayor: number; sin_registrar?: number };
                        nivel_educativo: Array<{ nombre: string; total: number; porcentaje: number }>;
                        total_victimas: number;
                        porcentaje_victimas: number;
                        grupos_poblacionales: Array<{ nombre: string; total: number; porcentaje: number }>;
                    };
                };
            };
            grupos_poblacionales?: Array<{ nombre: string; total: number; porcentaje: number }>;
            zona_residencia: {
                urbana: number;
                rural: number;
            };
        };
        dependencia_salas: {
            total_eventos: number;
            total_asistentes: number;
            promedio_asistentes: number;
            actividades: Array<{
                tipo: string;
                eventos: number;
                asistentes: number;
                porcentaje: number;
            }>;
        };
        dependencia_impresiones: {
            total_hojas: number;
            total_solicitudes: number;
            ciudadanos_atendidos: number;
            promedio_hojas: number;
            tipos: Array<{
                tipo: string;
                solicitudes: number;
                hojas: number;
                porcentaje: number;
            }>;
        };
        franjas_horarias?: {
            total: number;
            resumen: Array<{ franja: string; total: number; porcentaje: number }>;
            por_hora: Array<{ hora: string; visitas: number }>;
        };
    };
    churnAlerts: Array<{
        id_form_pvd: number;
        documento: string;
        nombre_completo: string;
        telefono: string;
        punto_nombre: string;
        total_visitas: number;
        ultima_visita_fecha: string;
        dias_inactivo: number;
        nivel_riesgo: string;
    }>;
    recentVisits: Array<any>;
    points: Array<{
        id_punto: number;
        nombre_punto: string;
        codigo: string;
        zona: string;
    }>;
    canSelectScope?: boolean;
    filters: {
        id_punto: number | null;
        zona: string | null;
        periodo: string;
        fecha_desde?: string;
        fecha_hasta?: string;
    };
}

export default function Dashboard({
    stats,
    churnAlerts,
    recentVisits,
    points,
    filters,
    canSelectScope,
}: Props) {
    const { scope, periodo, kpis, chart_serie, comparativa_sedes, distribucion_categorias } = stats;

    const { auth } = usePage<any>().props;
    const isGlobal = Boolean(auth?.user?.tiene_alcance_global ?? canSelectScope ?? auth?.user?.is_admin);
    const isAdmin = Boolean(
        auth?.is_admin ||
        auth?.user?.is_admin ||
        auth?.user?.roles_nombres?.some((r: string) =>
            ['Administrador', 'Super Administrador', 'Super Admin', 'SuperAdm', 'Admin'].includes(r)
        )
    );

    // Pestaña activa del dashboard
    const [activeTab, setActiveTab] = useState<'general' | 'tramites' | 'formacion' | 'salas' | 'impresiones'>('general');
    const [trainingScope, setTrainingScope] = useState<'todas' | 'propias' | 'salas_convenios'>('todas');
    const [servicesScope, setServicesScope] = useState<'todas' | 'individuales'>('todas');
    const [isModalReporteOpen, setIsModalReporteOpen] = useState(false);

    const baseCapDemo = stats.dependencia_formacion.demografia_capacitaciones;
    const activeCapDemo =
        trainingScope === 'propias' && baseCapDemo?.por_origen?.propias
            ? baseCapDemo.por_origen.propias
            : trainingScope === 'salas_convenios' && baseCapDemo?.por_origen?.salas_convenios
            ? baseCapDemo.por_origen.salas_convenios
            : baseCapDemo;

    // Selector de rango de fechas / mes personalizado
    const [showCustomRange, setShowCustomRange] = useState(periodo.key === 'custom');
    const [customFrom, setCustomFrom] = useState(filters.fecha_desde || periodo.fecha_desde || '');
    const [customTo, setCustomTo] = useState(filters.fecha_hasta || periodo.fecha_hasta || '');
    const [customMonth, setCustomMonth] = useState('');

    // Manejador para abrir el generador de gráficas e informe oficial en PDF
    const handlePrintPdf = () => {
        setIsModalReporteOpen(true);
    };

    // Auto-activación del modal de reporte gráfico en PDF si viene con parámetro en la URL y soporte claro para Ctrl+P
    useEffect(() => {
        let wasDark = false;

        const handleBeforePrint = () => {
            if (document.documentElement.classList.contains('dark')) {
                wasDark = true;
                document.documentElement.classList.remove('dark');
            }
        };

        const handleAfterPrint = () => {
            if (wasDark) {
                document.documentElement.classList.add('dark');
                wasDark = false;
            }
        };

        window.addEventListener('beforeprint', handleBeforePrint);
        window.addEventListener('afterprint', handleAfterPrint);

        if (typeof window !== 'undefined') {
            const urlParams = new URLSearchParams(window.location.search);
            if (urlParams.get('print') === 'true' || urlParams.get('pdf') === 'true') {
                setIsModalReporteOpen(true);
            }
        }

        return () => {
            window.removeEventListener('beforeprint', handleBeforePrint);
            window.removeEventListener('afterprint', handleAfterPrint);
        };
    }, []);

    // Manejador del cambio de ámbito (Sede individual o Consolidado)
    const handleScopeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const val = e.target.value;
        const nextParams: any = { periodo: filters.periodo || 'mes' };
        if (filters.periodo === 'custom') {
            if (filters.fecha_desde) nextParams.fecha_desde = filters.fecha_desde;
            if (filters.fecha_hasta) nextParams.fecha_hasta = filters.fecha_hasta;
        }

        if (val === 'all') {
            // Consolidado total
        } else if (val === 'zona_rural') {
            nextParams.zona = 'Rural';
        } else if (val === 'zona_urbana') {
            nextParams.zona = 'Urbana';
        } else {
            nextParams.id_punto = val;
        }

        router.get(route('dashboard'), nextParams, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    // Manejador del cambio de período temporal
    const handlePeriodChange = (newPeriod: string) => {
        if (newPeriod === 'custom') {
            setShowCustomRange((prev) => !prev);
            return;
        }

        setShowCustomRange(false);
        const nextParams: any = { periodo: newPeriod };
        if (filters.id_punto) nextParams.id_punto = filters.id_punto;
        if (filters.zona) nextParams.zona = filters.zona;

        router.get(route('dashboard'), nextParams, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleApplyCustomRange = (fromDate: string, toDate: string) => {
        if (!fromDate && !toDate) return;
        const nextParams: any = {
            periodo: 'custom',
            fecha_desde: fromDate || toDate,
            fecha_hasta: toDate || fromDate,
        };
        if (filters.id_punto) nextParams.id_punto = filters.id_punto;
        if (filters.zona) nextParams.zona = filters.zona;

        router.get(route('dashboard'), nextParams, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleCustomMonthChange = (monthStr: string) => {
        setCustomMonth(monthStr);
        if (!monthStr) return;
        const [year, month] = monthStr.split('-').map(Number);
        const lastDay = new Date(year, month, 0).getDate();
        const from = `${year}-${String(month).padStart(2, '0')}-01`;
        const to = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
        setCustomFrom(from);
        setCustomTo(to);
        handleApplyCustomRange(from, to);
    };

    // Resetear filtros al consolidado municipal o sede asignada
    const handleResetToAll = () => {
        const nextParams: any = { periodo: 'mes' };
        if (!isGlobal && filters.id_punto) {
            nextParams.id_punto = filters.id_punto;
        }
        router.get(route('dashboard'), nextParams, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    // Valor seleccionado para el select de ámbito
    const currentScopeValue = filters.id_punto
        ? String(filters.id_punto)
        : filters.zona === 'Rural'
        ? 'zona_rural'
        : filters.zona === 'Urbana'
        ? 'zona_urbana'
        : 'all';

    // Tooltip personalizado para Recharts
    const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-slate-900 text-white px-3.5 py-2.5 rounded-2xl shadow-xl border border-slate-700/80 text-xs">
                    <p className="font-semibold text-slate-300">{label}</p>
                    <p className="text-emerald-400 font-bold text-sm mt-0.5">
                        {payload[0].value.toLocaleString()} <span className="text-[11px] font-normal text-slate-300">atenciones</span>
                    </p>
                </div>
            );
        }
        return null;
    };

    const totalMunicipalVisitas = comparativa_sedes.reduce((acc, p) => acc + (p.total_visitas || 0), 0) || 1;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-2">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                                Centro de Mando & Analítica
                            </h1>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium mt-1">
                            Panel integral de monitoreo operativo, estadísticas por dependencia y gestión territorial
                        </p>
                    </div>

                    {/* Controles de Ámbito y Período */}
                    <div className="flex flex-wrap items-center gap-2.5">
                        {/* Selector de Ámbito / Sede */}
                        <div className="relative flex-1 sm:flex-initial min-w-[240px]">
                            {isGlobal ? (
                                <>
                                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                    <select
                                        value={currentScopeValue}
                                        onChange={handleScopeChange}
                                        className="w-full pl-9 pr-8 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 shadow-xs hover:border-emerald-500 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all cursor-pointer"
                                    >
                                        <option value="all">Consolidado Municipal (Toda la Red)</option>
                                        <optgroup label="Agrupaciones por Zona">
                                            <option value="zona_urbana">PVD Urbanos (PLUS + Tradicional)</option>
                                            <option value="zona_rural">Aulas Rurales (Dinamarca + Chichimene)</option>
                                        </optgroup>
                                        <optgroup label="Puntos y Aulas Individuales">
                                            {points.map((p) => (
                                                <option key={p.id_punto} value={p.id_punto}>
                                                    {p.nombre_punto} ({p.zona})
                                                </option>
                                            ))}
                                        </optgroup>
                                    </select>
                                </>
                            ) : (
                                <div className="flex items-center gap-2 pl-9 pr-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 text-xs font-bold text-emerald-900 dark:text-emerald-200 shadow-xs">
                                    <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                    <span className="truncate">{scope?.nombre || points[0]?.nombre_punto || 'Sede Asignada'}</span>
                                    <span className="text-[10px] bg-emerald-600 text-white px-2 py-0.5 rounded-full font-bold ml-auto shrink-0 uppercase tracking-wider">Tu Sede</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            }
        >
            <Head title="Centro de Mando & Analítica · PuntoTIC" />

            {/* Barra de Ámbito y Período Activo */}
            <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs mb-6 flex flex-col gap-3 transition-colors duration-200">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            Ámbito actual:
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-black bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                            {scope.nombre}
                        </span>
                        {scope.tipo !== 'consolidado' && (
                            <button
                                onClick={handleResetToAll}
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 px-2 py-1 rounded-lg transition-colors"
                                title="Restablecer a toda la red"
                            >
                                <RotateCcw className="w-3 h-3" />
                                <span>Ver todo</span>
                            </button>
                        )}
                    </div>

                    {/* Filtro de Período Temporal */}
                    <div className="flex items-center gap-1 bg-slate-100/90 dark:bg-slate-800 p-1 rounded-xl self-start md:self-auto overflow-x-auto max-w-full">
                        {[
                            { key: 'hoy', label: 'Hoy' },
                            { key: 'semana', label: '7 Días' },
                            { key: 'mes', label: 'Mes Actual' },
                            { key: 'trimestre', label: 'Trimestre' },
                            { key: 'ano', label: 'Año' },
                            { key: 'custom', label: 'Personalizado' },
                        ].map((p) => (
                            <button
                                key={p.key}
                                onClick={() => handlePeriodChange(p.key)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                                    periodo.key === p.key || (p.key === 'custom' && showCustomRange)
                                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                                }`}
                            >
                                {p.key === 'custom' && <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
                                <span>{p.key === 'custom' && periodo.key === 'custom' ? periodo.label : p.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Panel Desplegable de Rango / Mes Personalizado */}
                {showCustomRange && (
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-end gap-3 animate-fade-in">
                        <div>
                            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                                Escoger Mes Completo
                            </label>
                            <input
                                type="month"
                                value={customMonth}
                                onChange={(e) => handleCustomMonthChange(e.target.value)}
                                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-semibold focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none"
                            />
                        </div>

                        <div className="hidden sm:block h-8 w-px bg-slate-200 dark:bg-slate-700 self-center mt-4"></div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                                Desde
                            </label>
                            <input
                                type="date"
                                value={customFrom}
                                onChange={(e) => {
                                    setCustomMonth('');
                                    setCustomFrom(e.target.value);
                                }}
                                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-semibold focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                                Hasta
                            </label>
                            <input
                                type="date"
                                value={customTo}
                                onChange={(e) => {
                                    setCustomMonth('');
                                    setCustomTo(e.target.value);
                                }}
                                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-semibold focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none"
                            />
                        </div>

                        <button
                            type="button"
                            onClick={() => handleApplyCustomRange(customFrom, customTo)}
                            className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors"
                        >
                            Aplicar Rango
                        </button>
                    </div>
                )}
            </div>

            {/* Tarjetas Principales de KPIs (Grid Bento Uniforme) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 items-stretch">
                {/* KPI 1: Atenciones del Período */}
                <RevealOnScroll delay={0} className="h-full flex flex-col">
                    <div className="h-full bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col justify-between hover:shadow-md hover:scale-[1.015] transition-all duration-200 cursor-default">
                        <div>
                            <div className="flex items-center justify-between mb-2 min-h-[32px]">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 truncate">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
                                    <span className="truncate">Atenciones en el Período</span>
                                </span>
                                <div className="flex items-center gap-1.5 shrink-0">
                                    <div className="relative group">
                                        <button
                                            aria-label="Explicación del indicador"
                                            className="w-5 h-5 rounded-full flex items-center justify-center text-slate-400 hover:text-emerald-600 transition-colors"
                                            type="button"
                                        >
                                            <HelpCircle className="w-4 h-4" />
                                        </button>
                                        <div className="absolute right-0 top-6 w-64 bg-slate-900 text-white text-[11px] rounded-xl p-3 shadow-xl z-50 hidden group-hover:block leading-relaxed">
                                            <p className="font-bold mb-1 text-emerald-300">¿Qué cuenta este número?</p>
                                            <p>Suma total de <strong>visitas registradas</strong> + <strong>participantes reales agregados</strong> a préstamos de sala en el período seleccionado.</p>
                                            <p className="mt-1 text-slate-400">Crear un préstamo de sala no suma personas hasta que el gestor agregue los participantes reales.</p>
                                        </div>
                                    </div>
                                    <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
                                        <Activity className="w-4 h-4" />
                                    </div>
                                </div>
                            </div>
                            <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight tabular-nums mt-1">
                                {kpis.visitas_periodo.toLocaleString()}
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1 line-clamp-2 min-h-[32px]">
                                {(kpis as any).visitas_individuales !== undefined
                                    ? `${((kpis as any).visitas_individuales || 0).toLocaleString()} visitas individuales + ${(kpis.asistentes_salas || 0).toLocaleString()} asistentes en salas`
                                    : 'Atenciones y servicios ciudadanos registrados'}
                            </p>
                        </div>

                        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 mt-4 flex items-center justify-between text-xs">
                            <span className="text-slate-400 dark:text-slate-500">
                                Hoy: <strong className="text-slate-800 dark:text-slate-200">{kpis.visitas_hoy}</strong>
                            </span>
                            <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg font-bold text-[11px] ${
                                    kpis.delta_visitas_hoy >= 0
                                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                                }`}
                            >
                                {kpis.delta_visitas_hoy >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                {kpis.delta_visitas_hoy >= 0 ? `+${kpis.delta_visitas_hoy}%` : `${kpis.delta_visitas_hoy}%`}
                            </span>
                        </div>
                    </div>
                </RevealOnScroll>

                {/* KPI 2: Ciudadanos Únicos */}
                <RevealOnScroll delay={80} className="h-full flex flex-col">
                    <div className="h-full bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col justify-between hover:shadow-md hover:scale-[1.015] transition-all duration-200 cursor-default">
                        <div>
                            <div className="flex items-center justify-between mb-2 min-h-[32px]">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
                                    Ciudadanos Beneficiados
                                </span>
                                <div className="flex items-center gap-1.5 shrink-0">
                                    <div className="relative group">
                                        <button
                                            aria-label="Explicación de ciudadanos beneficiados"
                                            className="w-5 h-5 rounded-full flex items-center justify-center text-slate-400 hover:text-purple-600 transition-colors"
                                            type="button"
                                        >
                                            <HelpCircle className="w-4 h-4" />
                                        </button>
                                        <div className="absolute right-0 top-6 w-64 bg-slate-900 text-white text-[11px] rounded-xl p-3 shadow-xl z-50 hidden group-hover:block leading-relaxed">
                                            <p className="font-bold mb-1 text-purple-300">¿Qué cuenta este número?</p>
                                            <p>Cantidad de <strong>personas distintas</strong> (cédulas únicas) atendidas en el período. Si un mismo ciudadano visitó el Punto 3 veces, solo cuenta <strong>1</strong>.</p>
                                            <p className="mt-1 text-slate-400">"Padrón" muestra el total histórico de ciudadanos registrados en toda la plataforma.</p>
                                        </div>
                                    </div>
                                    <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 flex items-center justify-center">
                                        <Users className="w-4 h-4" />
                                    </div>
                                </div>
                            </div>
                            <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight tabular-nums mt-1">
                                {kpis.ciudadanos_unicos.toLocaleString()}
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1 line-clamp-2 min-h-[32px]">
                                Usuarios únicos atendidos en este período
                            </p>
                        </div>

                        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 mt-4 flex items-center justify-between text-xs">
                            <span className="text-slate-400 dark:text-slate-500 truncate mr-2">
                                Padrón: <strong className="text-slate-800 dark:text-slate-200">{kpis.total_ciudadanos.toLocaleString()}</strong>
                            </span>
                            <Link
                                href={route('ciudadanos.index')}
                                className="font-bold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 flex items-center gap-0.5 shrink-0"
                            >
                                <span>Ver</span>
                                <ArrowRight className="w-3 h-3" />
                            </Link>
                        </div>
                    </div>
                </RevealOnScroll>

                {/* KPI 3: Impresiones y Digitalización */}
                <RevealOnScroll delay={160} className="h-full flex flex-col">
                    <div className="h-full bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col justify-between hover:shadow-md hover:scale-[1.015] transition-all duration-200 cursor-default">
                        <div>
                            <div className="flex items-center justify-between mb-2 min-h-[32px]">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
                                    Hojas de Impresión / Copias
                                </span>
                                <div className="flex items-center gap-1.5 shrink-0">
                                    <div className="relative group">
                                        <button
                                            aria-label="Explicación de hojas de impresión"
                                            className="w-5 h-5 rounded-full flex items-center justify-center text-slate-400 hover:text-amber-600 transition-colors"
                                            type="button"
                                        >
                                            <HelpCircle className="w-4 h-4" />
                                        </button>
                                        <div className="absolute right-0 top-6 w-64 bg-slate-900 text-white text-[11px] rounded-xl p-3 shadow-xl z-50 hidden group-hover:block leading-relaxed">
                                            <p className="font-bold mb-1 text-amber-300">¿Qué cuenta este número?</p>
                                            <p>Total de <strong>hojas impresas o copiadas</strong> registradas por los gestores en el módulo de Impresiones.</p>
                                            <p className="mt-1 text-slate-400">Permite controlar el consumo de papel, tóner e insumos en cada sede. Si está en 0, significa que no se han registrado impresiones en el período.</p>
                                        </div>
                                    </div>
                                    <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 flex items-center justify-center">
                                        <Printer className="w-4 h-4" />
                                    </div>
                                </div>
                            </div>
                            <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight tabular-nums mt-1">
                                {kpis.impresiones_hojas.toLocaleString()}
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1 line-clamp-2 min-h-[32px]">
                                Hojas procesadas y consumibles controlados
                            </p>
                        </div>

                        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 mt-4 flex items-center justify-between text-xs">
                            <span className="text-slate-400 dark:text-slate-500 truncate mr-2">
                                Hoy: <strong className="text-slate-800 dark:text-slate-200">{kpis.impresiones_hoy_hojas} hojas</strong>
                            </span>
                            <Link
                                href={route('impresiones.index')}
                                className="font-bold text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 flex items-center gap-0.5 shrink-0"
                            >
                                <span>Detalle</span>
                                <ArrowRight className="w-3 h-3" />
                            </Link>
                        </div>
                    </div>
                </RevealOnScroll>

                {/* KPI 4: Préstamos de Salas y Asistentes */}
                <RevealOnScroll delay={240} className="h-full flex flex-col">
                    <div className="h-full bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col justify-between hover:shadow-md hover:scale-[1.015] transition-all duration-200 cursor-default">
                        <div>
                            <div className="flex items-center justify-between mb-2 min-h-[32px]">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
                                    Salas & Espacios Comunitarios
                                </span>
                                <div className="flex items-center gap-1.5 shrink-0">
                                    <div className="relative group">
                                        <button
                                            aria-label="Explicación del indicador"
                                            className="w-5 h-5 rounded-full flex items-center justify-center text-slate-400 hover:text-emerald-600 transition-colors"
                                            type="button"
                                        >
                                            <HelpCircle className="w-4 h-4" />
                                        </button>
                                        <div className="absolute right-0 top-6 w-64 bg-slate-900 text-white text-[11px] rounded-xl p-3 shadow-xl z-50 hidden group-hover:block leading-relaxed">
                                            <p className="font-bold mb-1 text-emerald-300">¿Qué cuenta este número?</p>
                                            <p>Número grande = <strong>eventos o préstamos de sala</strong> registrados (cursos SENA, talleres, reuniones JAC, cine comunitario, etc.).</p>
                                            <p className="mt-1">Número verde = <strong>participantes reales agregados</strong> manualmente a cada préstamo (el campo "N° Asistentes" es solo capacidad prevista).</p>
                                            <p className="mt-1 text-slate-400">"Hoy en curso" muestra los préstamos activos o completados de hoy.</p>
                                        </div>
                                    </div>
                                    <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
                                        <DoorOpen className="w-4 h-4" />
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-baseline gap-2 mt-1">
                                <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight tabular-nums">
                                    {kpis.prestamos_salas}
                                </span>
                                <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">eventos</span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1 line-clamp-2 min-h-[32px]">
                                <strong className="text-emerald-700 dark:text-emerald-400 font-bold mr-1">{kpis.asistentes_salas.toLocaleString()}</strong> asistentes congregados
                            </p>
                        </div>

                        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 mt-4 flex items-center justify-between text-xs">
                            <span className="text-slate-400 dark:text-slate-500 truncate mr-2">
                                Hoy: <strong className="text-slate-800 dark:text-slate-200">{kpis.prestamos_hoy} en curso</strong>
                            </span>
                            <Link
                                href={route('prestamos.index')}
                                className="font-bold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 flex items-center gap-0.5 shrink-0"
                            >
                                <span>Agenda</span>
                                <ArrowRight className="w-3 h-3" />
                            </Link>
                        </div>
                    </div>
                </RevealOnScroll>
            </div>

            {/* Pestañas de Especialización por Dependencia / Área */}
            <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 mb-6 overflow-x-auto pb-px">
                {[
                    { id: 'general', label: 'Vista General & Sedes', icon: BarChart3 },
                    { id: 'tramites', label: 'Trámites en Línea', icon: FileText },
                    { id: 'formacion', label: 'Formación & Demografía', icon: GraduationCap },
                    { id: 'salas', label: 'Salas & Infraestructura', icon: DoorOpen },
                    { id: 'impresiones', label: 'Impresiones & Recursos', icon: Printer },
                ].map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                                isActive
                                    ? 'border-emerald-600 dark:border-emerald-400 text-emerald-700 dark:text-emerald-300 bg-emerald-50/40 dark:bg-emerald-950/40 rounded-t-xl'
                                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
                            }`}
                        >
                            <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`} />
                            <span>{tab.label}</span>
                        </button>
                    );
                })}
            </div>

            {/* CONTENIDO DE LAS PESTAÑAS */}

            {/* PESTAÑA 1: VISTA GENERAL & SEDES */}
            {activeTab === 'general' && (
                <div className="space-y-6">
                    {/* Gráfico de Afluencia Temporal + Red de Sedes */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Gráfico Temporal (2 Columnas) */}
                        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col justify-between transition-colors duration-200">
                            <div>
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
                                    <div>
                                        <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                            Afluencia y Demanda Temporal
                                        </h2>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                                            Comportamiento de la demanda en {periodo.label} ({scope.nombre})
                                        </p>
                                    </div>
                                    <span className="self-start sm:self-auto text-xs font-bold px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                        {chart_serie.length} puntos de registro
                                    </span>
                                </div>

                                <div className="h-64 sm:h-72 w-full pt-2">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={chart_serie} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.5} />
                                            <XAxis dataKey="dia" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                                            <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                                            <Tooltip content={<CustomTooltip />} />
                                            <Bar dataKey="visitas" radius={[6, 6, 0, 0]}>
                                                {chart_serie.map((entry, index) => (
                                                    <Cell
                                                        key={`cell-${index}`}
                                                        fill={entry.es_hoy ? '#059669' : '#94A3B8'}
                                                        className="transition-all hover:opacity-85"
                                                    />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                                <div className="flex items-center gap-4">
                                    <span className="flex items-center gap-1.5 font-medium">
                                        <span className="w-2.5 h-2.5 rounded bg-emerald-600 inline-block"></span>
                                        Actual
                                    </span>
                                    <span className="flex items-center gap-1.5 font-medium">
                                        <span className="w-2.5 h-2.5 rounded bg-slate-400 inline-block"></span>
                                        Histórico
                                    </span>
                                </div>
                                <Link
                                    href={route('visitas.index')}
                                    className="font-bold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 flex items-center gap-1"
                                >
                                    <span>Ver registro de visitas</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                            </div>
                        </div>

                        {/* Comparativa de Sedes (1 Columna si es Global, o Ficha de Sede si es local) */}
                        {isGlobal && comparativa_sedes.length > 1 ? (
                            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col justify-between transition-colors duration-200">
                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                            Demanda por Sede
                                        </h2>
                                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                            {comparativa_sedes.length} Sedes
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-3">
                                        Participación de demanda en {periodo.label}
                                    </p>

                                    {/* Gráfico Donut de Participación por Sede */}
                                    <div className="h-40 w-full mb-3">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={comparativa_sedes.map((s) => ({
                                                        name: s.nombre_punto,
                                                        value: s.total_visitas,
                                                        porcentaje: s.porcentaje,
                                                    }))}
                                                    dataKey="value"
                                                    nameKey="name"
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={36}
                                                    outerRadius={65}
                                                    paddingAngle={3}
                                                >
                                                    {comparativa_sedes.map((_, index) => (
                                                        <Cell key={`cell-sede-${index}`} fill={SEDE_COLORS[index % SEDE_COLORS.length]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip formatter={(value: any, name: any) => [`${value} visitas`, name]} />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>

                                    <div className="space-y-3">
                                        {comparativa_sedes.map((punto, idx) => (
                                            <div key={punto.id_punto} className="space-y-1">
                                                <div className="flex items-center justify-between text-xs">
                                                    <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
                                                        <span
                                                            className="w-2.5 h-2.5 rounded-full shrink-0"
                                                            style={{ backgroundColor: SEDE_COLORS[idx % SEDE_COLORS.length] }}
                                                        />
                                                        <span className="truncate max-w-[140px]">{punto.nombre_punto}</span>
                                                        <span
                                                            className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                                                                punto.zona === 'Rural'
                                                                    ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                                                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                                                            }`}
                                                        >
                                                            {punto.zona}
                                                        </span>
                                                    </div>
                                                    <span className="font-bold text-slate-700 dark:text-slate-300 tabular-nums">
                                                        {punto.total_visitas.toLocaleString()} ({punto.porcentaje}%)
                                                    </span>
                                                </div>
                                                <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                                    <div
                                                        className="h-full rounded-full transition-all duration-500"
                                                        style={{
                                                            width: `${Math.max(4, punto.porcentaje)}%`,
                                                            backgroundColor: SEDE_COLORS[idx % SEDE_COLORS.length],
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 mt-4 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
                                    <span>PVD Urbanos y Aulas Digitales</span>
                                    {isAdmin && (
                                        <Link href={route('configuracion.index')} className="font-bold text-emerald-700 dark:text-emerald-400 hover:underline">
                                            Configurar
                                        </Link>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col justify-between transition-colors duration-200">
                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                            Sede Asignada
                                        </h2>
                                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                                            Operativo
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-4">
                                        Ámbito operativo exclusivo de gestión
                                    </p>

                                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-3">
                                        <div>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Punto / Sede</span>
                                            <span className="text-sm font-black text-slate-900 dark:text-white block mt-0.5">
                                                {scope.nombre}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200/60 dark:border-slate-700">
                                            <span className="text-slate-500">Zona Territorial:</span>
                                            <span className="font-bold text-slate-800 dark:text-slate-200">{scope.zona || 'Urbana'}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-xs pt-1">
                                            <span className="text-slate-500">Atenciones en {periodo.label}:</span>
                                            <span className="font-bold text-emerald-600 dark:text-emerald-400">{kpis.visitas_periodo.toLocaleString()}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-xs pt-1">
                                            <span className="text-slate-500">Préstamos de sala:</span>
                                            <span className="font-bold text-slate-800 dark:text-slate-200">{kpis.prestamos_salas} ({kpis.asistentes_salas} pers.)</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 mt-4 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
                                    <span>Gestión Operativa de Sede</span>
                                    <Link href={route('visitas.create')} className="font-bold text-emerald-700 dark:text-emerald-400 hover:underline">
                                        Registrar Visita →
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Gráfico de Categorías y Servicios más Demandados */}
                    {distribucion_categorias && distribucion_categorias.length > 0 && (
                        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs transition-colors duration-200">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
                                <div>
                                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                        Distribución de Atención por Categorías y Servicios
                                    </h2>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                                        Volumen de atenciones discriminado por tipo de servicio en {periodo.label} ({scope.nombre})
                                    </p>
                                </div>
                                <span className="text-xs font-bold px-3 py-1 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800 self-start sm:self-auto">
                                    {distribucion_categorias.length} Categorías Activas
                                </span>
                            </div>

                            <div className="h-64 sm:h-72 w-full pt-2">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart
                                        data={distribucion_categorias.map((c) => ({
                                            name: c.nombre.length > 28 ? c.nombre.substring(0, 26) + '...' : c.nombre,
                                            fullName: c.nombre,
                                            visitas: c.total_visitas,
                                            porcentaje: c.porcentaje,
                                            color: c.color || '#059669',
                                        }))}
                                        layout="vertical"
                                        margin={{ top: 10, right: 30, left: 20, bottom: 0 }}
                                    >
                                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" opacity={0.5} />
                                        <XAxis type="number" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                                        <YAxis dataKey="name" type="category" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} width={140} />
                                        <Tooltip
                                            formatter={(value: any, name: any, props: any) => [
                                                `${value} atenciones (${props.payload.porcentaje}%)`,
                                                props.payload.fullName,
                                            ]}
                                        />
                                        <Bar dataKey="visitas" radius={[0, 6, 6, 0]}>
                                            {distribucion_categorias.map((entry, index) => (
                                                <Cell
                                                    key={`cat-cell-${index}`}
                                                    fill={entry.color || '#059669'}
                                                />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )}

                    {/* Tabla de Comparativa Multidimensional de Sedes (Exclusiva para Coordinador General y Administrador con alcance global) */}
                    {isGlobal && comparativa_sedes.length > 1 && (
                        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden transition-colors duration-200">
                            <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                                <div>
                                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                        Balance Operativo por Punto Digital y Aula Rural
                                    </h2>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                                        Desglose de atenciones, impresiones y salas congregadas por punto
                                    </p>
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50 dark:bg-slate-800/60 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                                        <tr>
                                            <th className="px-6 py-4">Sede / Aula Digital</th>
                                            <th className="px-4 py-4">Zona</th>
                                            <th className="px-4 py-4 text-center">Atenciones</th>
                                            <th className="px-4 py-4 text-center">% Cobertura</th>
                                            <th className="px-4 py-4 text-center">Hojas Impresas</th>
                                            <th className="px-4 py-4 text-center">Préstamos Sala</th>
                                            <th className="px-6 py-4 text-right">Acción</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {comparativa_sedes.map((p) => (
                                            <tr key={p.id_punto} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                                                <td className="px-6 py-4 font-bold text-slate-900 dark:text-white text-xs">
                                                    <div className="flex items-center gap-2">
                                                        <span className={`w-2 h-2 rounded-full ${p.zona === 'Rural' ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
                                                        <span>{p.nombre_punto}</span>
                                                    </div>
                                                    <div className="text-[10px] text-slate-400 font-mono mt-0.5">{p.codigo}</div>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <span
                                                        className={`inline-block px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                                                            p.zona === 'Rural'
                                                                ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60'
                                                                : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60'
                                                        }`}
                                                    >
                                                        {p.zona}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-4 text-center font-bold text-slate-800 dark:text-slate-200 text-xs tabular-nums">
                                                    {p.total_visitas.toLocaleString()}
                                                </td>
                                                <td className="px-4 py-4 text-center text-xs">
                                                    <span className="font-semibold text-slate-600 dark:text-slate-300">{p.porcentaje}%</span>
                                                </td>
                                                <td className="px-4 py-4 text-center text-xs text-amber-700 dark:text-amber-400 font-bold tabular-nums">
                                                    {p.total_hojas.toLocaleString()} págs
                                                </td>
                                                <td className="px-4 py-4 text-center text-xs text-slate-700 dark:text-slate-300 font-medium tabular-nums">
                                                    {p.total_prestamos} ({p.total_asistentes} pers.)
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <button
                                                        onClick={() => {
                                                            router.get(route('dashboard'), { ...filters, id_punto: p.id_punto }, { preserveState: true });
                                                        }}
                                                        className="btn-tactile text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800/60 transition-colors"
                                                    >
                                                        Filtrar esta sede
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Uso por Franja Horaria (Descriptivo para todo el período) */}
                    {stats.franjas_horarias && (
                        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-xs transition-colors duration-200">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                                <div>
                                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                        Uso por Franja Horaria
                                    </h2>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                                        Distribución de visitas por hora del día en {periodo.label} ({stats.franjas_horarias.total.toLocaleString()} registros)
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {stats.franjas_horarias.resumen.map((f) => (
                                        <div key={f.franja} className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs">
                                            <span className="text-slate-500 dark:text-slate-400 font-medium mr-1.5">{f.franja}:</span>
                                            <strong className="text-slate-900 dark:text-white font-black">{f.total.toLocaleString()}</strong>
                                            <span className="text-emerald-700 dark:text-emerald-400 font-bold ml-1">({f.porcentaje}%)</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="h-52 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={stats.franjas_horarias.por_hora} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.5} />
                                        <XAxis dataKey="hora" fontSize={11} stroke="#64748B" tickLine={false} axisLine={false} />
                                        <YAxis fontSize={11} stroke="#64748B" tickLine={false} axisLine={false} allowDecimals={false} />
                                        <Tooltip formatter={(value: any) => [`${value} visitas`, 'Afluencia']} />
                                        <Bar dataKey="visitas" fill="#0d9488" radius={[6, 6, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )}

                    {/* Flujo de Atenciones Recientes */}
                    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden transition-colors duration-200">
                        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            <div>
                                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                    Flujo de Atenciones Ciudadanas Recientes
                                </h2>
                                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                                    Últimos registros procesados en la red
                                </p>
                            </div>
                            <Link
                                href={route('visitas.index')}
                                className="btn-tactile text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100/70 dark:hover:bg-emerald-900/60 px-3.5 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800/60 transition-colors flex items-center gap-1"
                            >
                                <span>Ver Historial</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>

                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {recentVisits.map((v) => (
                                <div
                                    key={v.id_visita}
                                    className="p-4 sm:px-6 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-black text-xs flex items-center justify-center shrink-0">
                                            {v.ciudadano?.nombres ? v.ciudadano.nombres.charAt(0) : 'C'}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                                <Link
                                                    href={route('ciudadanos.show', v.ciudadano?.id_form_pvd || 1)}
                                                    className="font-bold text-slate-900 dark:text-white text-xs hover:text-emerald-700 dark:hover:text-emerald-400 truncate"
                                                >
                                                    {v.ciudadano?.nombre_completo || 'Ciudadano'}
                                                </Link>
                                                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                                                    CC {v.ciudadano?.documento}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                                <span className="font-semibold text-slate-700 dark:text-slate-300">
                                                    {v.subcategoria?.nombre || v.categoria?.nombre || v.servicio_texto || 'Servicio General'}
                                                </span>
                                                <span>•</span>
                                                <span className="text-slate-400 dark:text-slate-500">{v.punto?.nombre_punto}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                                        <div className="text-right">
                                            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                {new Date(v.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                            <div className="text-[10px] text-slate-400 dark:text-slate-500">
                                                Gestor: {v.gestor?.name || 'Ventanilla'}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {recentVisits.length === 0 && (
                                <div className="p-8 text-center text-xs text-slate-400">
                                    No hay registros recientes para este filtro.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* PESTAÑA 2: TRÁMITES EN LÍNEA & GOBIERNO DIGITAL */}
            {activeTab === 'tramites' && (
                <div className="space-y-6">
                    {/* Tarjetas Informativas de Trámites */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
                            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Total Atenciones Trámites</div>
                            <div className="text-3xl font-black text-slate-900">{stats.dependencia_tramites.total_atenciones.toLocaleString()}</div>
                            <div className="text-[11px] text-slate-400">solicitudes institucionales gestionadas</div>
                        </div>

                        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
                            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Trámite con Mayor Demanda</div>
                            <div className="text-xl font-black text-emerald-700 truncate">
                                {stats.dependencia_tramites.top_tramites[0]?.nombre || 'Sin datos'}
                            </div>
                            <div className="text-[11px] text-slate-400">
                                {stats.dependencia_tramites.top_tramites[0]?.total || 0} ciudadanos atendidos
                            </div>
                        </div>

                        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
                            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Dependencias de la Alcaldía</div>
                            <div className="text-3xl font-black text-slate-900">Gobierno Digital</div>
                            <div className="text-[11px] text-slate-400">SISBEN, Hacienda, Salud, Tránsito</div>
                        </div>
                    </div>

                    {/* Top Trámites Solicitados */}
                    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    Ranking de Trámites y Servicios más Demandados
                                </h2>
                                <p className="text-xs text-slate-500 font-medium">
                                    Frecuencia y volumen de trámites realizados en {periodo.label} ({scope.nombre})
                                </p>
                            </div>
                            <span className="text-xs font-bold px-3 py-1 rounded-xl bg-slate-100 text-slate-700">
                                Top {stats.dependencia_tramites.top_tramites.length}
                            </span>
                        </div>

                        {stats.dependencia_tramites.top_tramites.length > 0 ? (
                            <div className="space-y-6">
                                {/* Gráfico de Barras de Trámites */}
                                <div className="h-64 sm:h-72 w-full pt-2">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart
                                            data={stats.dependencia_tramites.top_tramites.map((t) => ({
                                                name: t.nombre.length > 25 ? t.nombre.substring(0, 23) + '...' : t.nombre,
                                                fullName: t.nombre,
                                                total: t.total,
                                                porcentaje: t.porcentaje,
                                            }))}
                                            layout="vertical"
                                            margin={{ top: 10, right: 30, left: 20, bottom: 0 }}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" opacity={0.5} />
                                            <XAxis type="number" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                                            <YAxis dataKey="name" type="category" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} width={130} />
                                            <Tooltip
                                                formatter={(value: any, name: any, props: any) => [
                                                    `${value} solicitudes (${props.payload.porcentaje}%)`,
                                                    props.payload.fullName,
                                                ]}
                                            />
                                            <Bar dataKey="total" fill="#2563eb" radius={[0, 6, 6, 0]}>
                                                {stats.dependencia_tramites.top_tramites.map((_, index) => (
                                                    <Cell
                                                        key={`tramite-cell-${index}`}
                                                        fill={index === 0 ? '#1d4ed8' : index === 1 ? '#2563eb' : index === 2 ? '#0284c7' : '#0ea5e9'}
                                                    />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>

                                <div className="space-y-4 pt-3 border-t border-slate-100">
                                    {stats.dependencia_tramites.top_tramites.map((t, idx) => (
                                        <div key={t.id_subcategoria} className="space-y-1.5">
                                            <div className="flex items-center justify-between text-xs font-bold">
                                                <div className="flex items-center gap-2">
                                                    <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-black flex items-center justify-center">
                                                        {idx + 1}
                                                    </span>
                                                    <span className="text-slate-800">{t.nombre}</span>
                                                </div>
                                                <div className="text-slate-700 tabular-nums">
                                                    <span>{t.total.toLocaleString()} trámites</span>
                                                    <span className="text-slate-400 font-normal ml-1">({t.porcentaje}%)</span>
                                                </div>
                                            </div>
                                            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                                                <div
                                                    className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 transition-all duration-500"
                                                    style={{ width: `${Math.max(5, t.porcentaje)}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="py-8 text-center text-xs text-slate-400">
                                No hay registros de trámites en el período seleccionado.
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* PESTAÑA 3: FORMACIÓN DIGITAL & DEMOGRAFÍA */}
            {activeTab === 'formacion' && (
                <div className="space-y-6">
                    {/* Tarjetas KPI de Formación */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
                            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Asistencias a Formación</div>
                            <div className="text-3xl font-black text-purple-700">{stats.dependencia_formacion.total_formacion_visitas}</div>
                            <div className="text-[11px] text-slate-400">
                                {(stats.dependencia_formacion as any).formacion_visitas_individuales !== undefined
                                    ? `${(stats.dependencia_formacion as any).formacion_visitas_individuales} individuales + ${(stats.dependencia_formacion as any).formacion_asistentes_salas} en cursos de sala`
                                    : `talleres y capacitaciones en ${periodo.label}`}
                            </div>
                        </div>

                        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
                            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Muestra Demográfica</div>
                            <div className="text-3xl font-black text-slate-900">{stats.dependencia_formacion.total_ciudadanos_analizados.toLocaleString()}</div>
                            <div className="text-[11px] text-slate-400">ciudadanos con perfil sociodemográfico</div>
                        </div>

                        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
                            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Equidad Territorial</div>
                            <div className="text-xl font-black text-slate-800">
                                {stats.dependencia_formacion.zona_residencia.rural} Rurales · {stats.dependencia_formacion.zona_residencia.urbana} Urbanos
                            </div>
                            <div className="text-[11px] text-slate-400">inclusión digital veredal y municipal</div>
                        </div>
                    </div>

                    {/* Demografía Exclusiva de Capacitaciones y Formación */}
                    {activeCapDemo && (
                        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-purple-200/80 dark:border-purple-900/40 p-5 sm:p-6 shadow-xs space-y-4">
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                                <div>
                                    <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                                        <GraduationCap className="w-5 h-5 text-purple-600" />
                                        <span>Demografía de Capacitaciones y Formación</span>
                                    </h2>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        {trainingScope === 'propias'
                                            ? `Solo capacitaciones dictadas por el Gestor (${activeCapDemo.total_asistentes.toLocaleString()} ciudadanos únicos)`
                                            : trainingScope === 'salas_convenios'
                                            ? `Solo convenios SENA / cursos en sala (${activeCapDemo.total_asistentes.toLocaleString()} ciudadanos únicos)`
                                            : `Consolidado: dictadas por el gestor + convenios SENA/salas (${activeCapDemo.total_asistentes.toLocaleString()} ciudadanos únicos)`}
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    {baseCapDemo?.por_origen && (
                                        <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/70 text-[11px] font-bold">
                                            {[
                                                {
                                                    key: 'todas' as const,
                                                    label: `Consolidado (${baseCapDemo.total_asistentes})`,
                                                },
                                                {
                                                    key: 'propias' as const,
                                                    label: `Dictadas por Gestor (${baseCapDemo.por_origen.propias.total_asistentes})`,
                                                },
                                                {
                                                    key: 'salas_convenios' as const,
                                                    label: `SENA / Salas (${baseCapDemo.por_origen.salas_convenios.total_asistentes})`,
                                                },
                                            ].map((opt) => (
                                                <button
                                                    key={opt.key}
                                                    type="button"
                                                    onClick={() => setTrainingScope(opt.key)}
                                                    className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                                                        trainingScope === opt.key
                                                            ? 'bg-purple-600 text-white shadow-2xs'
                                                            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                                                    }`}
                                                >
                                                    {opt.label}
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/60">
                                        Víctimas del Conflicto: {activeCapDemo.total_victimas} ({activeCapDemo.porcentaje_victimas}%)
                                    </span>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                {/* 1. Grupo Edades */}
                                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-2.5">
                                    <div className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wide">
                                        1. Grupos de Edades
                                    </div>
                                    <div className="space-y-1.5 text-xs">
                                        {[
                                            { label: 'Niños (0–13)', val: activeCapDemo.grupos_edad.ninos },
                                            { label: 'Jóvenes (14–28)', val: activeCapDemo.grupos_edad.jovenes },
                                            { label: 'Adultos (29–59)', val: activeCapDemo.grupos_edad.adultos },
                                            { label: 'Adulto Mayor (60+)', val: activeCapDemo.grupos_edad.adulto_mayor },
                                            ...((activeCapDemo.grupos_edad.sin_registrar || 0) > 0
                                                ? [{ label: 'Sin Edad Registrada', val: activeCapDemo.grupos_edad.sin_registrar || 0 }]
                                                : []),
                                        ].map((item) => (
                                            <div key={item.label} className="flex items-center justify-between">
                                                <span className="text-slate-600 dark:text-slate-300 font-medium">{item.label}</span>
                                                <span className="font-black text-slate-900 dark:text-white tabular-nums">{item.val}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* 2. Grupo Géneros */}
                                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-2.5">
                                    <div className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wide">
                                        2. Géneros
                                    </div>
                                    <div className="space-y-1.5 text-xs">
                                        {[
                                            { label: 'Femenino', val: activeCapDemo.generos.femenino },
                                            { label: 'Masculino', val: activeCapDemo.generos.masculino },
                                            { label: 'Otro / No binario', val: activeCapDemo.generos.otro },
                                        ].map((item) => (
                                            <div key={item.label} className="flex items-center justify-between">
                                                <span className="text-slate-600 dark:text-slate-300 font-medium">{item.label}</span>
                                                <span className="font-black text-slate-900 dark:text-white tabular-nums">{item.val}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* 3. Grupo Educativo */}
                                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-2.5">
                                    <div className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wide">
                                        3. Nivel Educativo
                                    </div>
                                    <div className="space-y-1.5 text-xs">
                                        {activeCapDemo.nivel_educativo.length > 0 ? (
                                            activeCapDemo.nivel_educativo.map((ed) => (
                                                <div key={ed.nombre} className="flex items-center justify-between gap-2">
                                                    <span className="text-slate-600 dark:text-slate-300 font-medium truncate">{ed.nombre}</span>
                                                    <span className="font-black text-slate-900 dark:text-white tabular-nums shrink-0">{ed.total}</span>
                                                </div>
                                            ))
                                        ) : (
                                            <span className="text-slate-400">Sin registros en el período</span>
                                        )}
                                    </div>
                                </div>

                                {/* 4. Grupo Víctima / Enfoque Poblacional */}
                                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-2.5">
                                    <div className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wide">
                                        4. Víctimas y Enfoque
                                    </div>
                                    <div className="space-y-1.5 text-xs">
                                        {activeCapDemo.grupos_poblacionales.length > 0 ? (
                                            activeCapDemo.grupos_poblacionales.map((gp) => (
                                                <div key={gp.nombre} className="flex items-center justify-between gap-2">
                                                    <span className="text-slate-600 dark:text-slate-300 font-medium truncate">{gp.nombre}</span>
                                                    <span className="font-black text-slate-900 dark:text-white tabular-nums shrink-0">{gp.total}</span>
                                                </div>
                                            ))
                                        ) : (
                                            <span className="text-slate-400">Sin registros en el período</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Gráficas para Informe de Metas (6 Distribuciones Clave — Todos los Servicios Incluyendo Impresiones) */}
                    <div className="space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                                <h2 className="text-base font-black text-slate-900 dark:text-white">Gráficas para Informe de Metas (Todos los Servicios)</h2>
                                <p className="text-xs text-slate-500 dark:text-slate-400">Incluye Visitas, Salas e Impresiones: Grupo Étnico, Nivel Educativo, Ocupación, Grupo Poblacional y Género</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsModalReporteOpen(true)}
                                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors self-start sm:self-auto"
                            >
                                Exportar Informe Gráfico (PDF)
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {[
                                {
                                    title: '1. Grupo Étnico (Todos los Servicios)',
                                    subtitle: 'Pertenencia étnica de los ciudadanos atendidos (incluye impresiones)',
                                    items: stats.dependencia_formacion.etnias || [],
                                    color: '#059669',
                                },
                                {
                                    title: '2. Nivel Educativo (Todos los Servicios)',
                                    subtitle: 'Escolaridad de los beneficiarios atendidos',
                                    items: stats.dependencia_formacion.nivel_educativo_distribucion || [],
                                    color: '#2563eb',
                                },
                                {
                                    title: '3. Ocupación (Todos los Servicios)',
                                    subtitle: 'Actividad ocupacional declarada',
                                    items: stats.dependencia_formacion.ocupacion || [],
                                    color: '#7c3aed',
                                },
                                {
                                    title: '4. Grupo Poblacional (Todos los Servicios)',
                                    subtitle: 'Grupos poblacionales y enfoque diferencial',
                                    items: stats.dependencia_formacion.grupos_poblacionales || [],
                                    color: '#d97706',
                                },
                                {
                                    title: '5. Géneros (Todos los Servicios)',
                                    subtitle: 'Distribución por género (incluye impresiones)',
                                    items: [
                                        {
                                            nombre: 'Femenino',
                                            total: stats.dependencia_formacion.genero?.femenino || 0,
                                            porcentaje: Math.round(((stats.dependencia_formacion.genero?.femenino || 0) / (stats.dependencia_formacion.total_ciudadanos_analizados || 1)) * 1000) / 10,
                                        },
                                        {
                                            nombre: 'Masculino',
                                            total: stats.dependencia_formacion.genero?.masculino || 0,
                                            porcentaje: Math.round(((stats.dependencia_formacion.genero?.masculino || 0) / (stats.dependencia_formacion.total_ciudadanos_analizados || 1)) * 1000) / 10,
                                        },
                                        ...((stats.dependencia_formacion.genero?.otro || 0) > 0
                                            ? [{
                                                nombre: 'Otro / No esp.',
                                                total: stats.dependencia_formacion.genero.otro,
                                                porcentaje: Math.round((stats.dependencia_formacion.genero.otro / (stats.dependencia_formacion.total_ciudadanos_analizados || 1)) * 1000) / 10,
                                            }]
                                            : []),
                                    ],
                                    color: '#db2777',
                                },
                            ].map((chart) => (
                                <div key={chart.title} className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
                                    <h3 className="text-sm font-bold text-slate-900 mb-0.5">{chart.title}</h3>
                                    <p className="text-xs text-slate-500 font-medium mb-3">{chart.subtitle}</p>
                                    {chart.items.length > 0 ? (
                                        <div className="space-y-3">
                                            <div className="h-52 w-full">
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <BarChart
                                                        data={chart.items.map((item) => ({
                                                            name: item.nombre.length > 22 ? item.nombre.substring(0, 20) + '...' : item.nombre,
                                                            fullName: item.nombre,
                                                            total: item.total,
                                                        }))}
                                                        layout="vertical"
                                                        margin={{ top: 4, right: 20, left: 4, bottom: 4 }}
                                                    >
                                                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" opacity={0.5} />
                                                        <XAxis type="number" fontSize={10} stroke="#64748B" allowDecimals={false} />
                                                        <YAxis dataKey="name" type="category" width={130} fontSize={10} stroke="#475569" tickLine={false} />
                                                        <Tooltip
                                                            formatter={(val: any, _n: any, props: any) => [`${val} ciudadanos`, props?.payload?.fullName || 'Total']}
                                                        />
                                                        <Bar dataKey="total" fill={chart.color} radius={[0, 6, 6, 0]} />
                                                    </BarChart>
                                                </ResponsiveContainer>
                                            </div>
                                            <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-slate-100 text-[11px]">
                                                {chart.items.map((item) => (
                                                    <div key={item.nombre} className="flex items-center justify-between px-2 py-1 rounded-lg bg-slate-50">
                                                        <span className="truncate text-slate-700 font-medium mr-2" title={item.nombre}>{item.nombre}</span>
                                                        <span className="font-bold text-slate-900 shrink-0">{item.total} ({item.porcentaje}%)</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="h-44 flex items-center justify-center text-xs text-slate-400">
                                            Sin registros en el período seleccionado
                                        </div>
                                    )}
                                </div>
                            ))}

                            {/* 5. Género */}
                            <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
                                <h3 className="text-sm font-bold text-slate-900 mb-0.5">5. Distribución Género</h3>
                                <p className="text-xs text-slate-500 font-medium mb-3">Participación ciudadana en la oferta TIC</p>
                            
                            <div className="h-44 w-full flex items-center justify-center mb-3">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={[
                                                { name: 'Mujeres', value: stats.dependencia_formacion.genero.femenino },
                                                { name: 'Hombres', value: stats.dependencia_formacion.genero.masculino },
                                                { name: 'Otro / No esp.', value: stats.dependencia_formacion.genero.otro },
                                            ].filter((g) => g.value > 0)}
                                            dataKey="value"
                                            nameKey="name"
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={36}
                                            outerRadius={65}
                                            paddingAngle={3}
                                        >
                                            <Cell fill="#ec4899" />
                                            <Cell fill="#3b82f6" />
                                            <Cell fill="#8b5cf6" />
                                        </Pie>
                                        <Tooltip formatter={(value: any, name: any) => [`${value} ciudadanos`, name]} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>

                            <div className="grid grid-cols-3 gap-2.5 text-center">
                                <div className="p-3 rounded-2xl bg-pink-50 border border-pink-200/60">
                                    <div className="text-xl font-black text-pink-700">{stats.dependencia_formacion.genero.femenino}</div>
                                    <div className="text-[11px] font-bold text-pink-800 mt-0.5">Mujeres</div>
                                </div>
                                <div className="p-3 rounded-2xl bg-blue-50 border border-blue-200/60">
                                    <div className="text-xl font-black text-blue-700">{stats.dependencia_formacion.genero.masculino}</div>
                                    <div className="text-[11px] font-bold text-blue-800 mt-0.5">Hombres</div>
                                </div>
                                <div className="p-3 rounded-2xl bg-purple-50 border border-purple-200/60">
                                    <div className="text-xl font-black text-purple-700">{stats.dependencia_formacion.genero.otro}</div>
                                    <div className="text-[11px] font-bold text-purple-800 mt-0.5">Otro / No esp.</div>
                                </div>
                            </div>
                        </div>

                        {/* Grupos de Edad */}
                        <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
                            <h3 className="text-sm font-bold text-slate-900 mb-1">Grupos Etarios</h3>
                            <p className="text-xs text-slate-500 font-medium mb-3">Distribución de edades de los beneficiarios</p>

                            <div className="h-44 w-full mb-3 pt-2">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart
                                        data={[
                                            { name: 'Niños (0-13)', value: stats.dependencia_formacion.grupos_edad.ninos },
                                            { name: 'Jóvenes (14-28)', value: stats.dependencia_formacion.grupos_edad.jovenes },
                                            { name: 'Adultos (29-59)', value: stats.dependencia_formacion.grupos_edad.adultos },
                                            { name: 'Mayores (60+)', value: stats.dependencia_formacion.grupos_edad.adulto_mayor },
                                            ...(((stats.dependencia_formacion.grupos_edad as any).sin_registrar || 0) > 0
                                                ? [{ name: 'Sin edad', value: (stats.dependencia_formacion.grupos_edad as any).sin_registrar }]
                                                : []),
                                        ]}
                                        margin={{ top: 5, right: 18, left: -16, bottom: 5 }}
                                    >
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.5} />
                                        <XAxis dataKey="name" interval={0} tick={renderAgeCustomTickDashboard} tickLine={false} axisLine={false} />
                                        <YAxis stroke="#64748B" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                                        <Tooltip formatter={(value: any) => [`${value} beneficiarios`, 'Cantidad']} />
                                        <Bar dataKey="value" radius={[5, 5, 0, 0]}>
                                            {EDAD_COLORS.map((col, idx) => (
                                                <Cell key={`cell-edad-${idx}`} fill={col} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                                <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100">
                                    <div className="text-lg font-black text-emerald-800">{stats.dependencia_formacion.grupos_edad.ninos}</div>
                                    <div className="text-[10px] font-bold text-emerald-700 uppercase mt-0.5">Niños (0-13)</div>
                                </div>
                                <div className="p-2.5 rounded-xl bg-cyan-50/70 border border-cyan-100">
                                    <div className="text-lg font-black text-cyan-800">{stats.dependencia_formacion.grupos_edad.jovenes}</div>
                                    <div className="text-[10px] font-bold text-cyan-700 uppercase mt-0.5">Jóvenes (14-28)</div>
                                </div>
                                <div className="p-2.5 rounded-xl bg-blue-50/70 border border-blue-100">
                                    <div className="text-lg font-black text-blue-800">{stats.dependencia_formacion.grupos_edad.adultos}</div>
                                    <div className="text-[10px] font-bold text-blue-700 uppercase mt-0.5">Adultos (29-59)</div>
                                </div>
                                <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-100">
                                    <div className="text-lg font-black text-amber-800">{stats.dependencia_formacion.grupos_edad.adulto_mayor}</div>
                                    <div className="text-[10px] font-bold text-amber-700 uppercase mt-0.5">Mayores (60+)</div>
                                </div>
                                {((stats.dependencia_formacion.grupos_edad as any).sin_registrar || 0) > 0 && (
                                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 col-span-2 sm:col-span-4">
                                        <div className="text-lg font-black text-slate-700">{(stats.dependencia_formacion.grupos_edad as any).sin_registrar}</div>
                                        <div className="text-[10px] font-bold text-slate-500 uppercase mt-0.5">Sin edad ni fecha de nacimiento registrada</div>
                                    </div>
                                )}
                            </div>
                        </div>
                        </div>

                        {/* 6. Distribución Servicios Prestados */}
                        <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-3">
                                <div>
                                    <h3 className="text-sm font-bold text-slate-900 mb-0.5">6. Distribución Servicios Prestados</h3>
                                    <p className="text-xs text-slate-500 font-medium">
                                        {servicesScope === 'individuales'
                                            ? `Solo visitas individuales (${((kpis as any).visitas_individuales ?? 0).toLocaleString()} registros, sin sumar asistentes de salas — igual al Excel de Visitas)`
                                            : `${kpis.visitas_periodo.toLocaleString()} atenciones totales (${((kpis as any).visitas_individuales ?? kpis.visitas_periodo).toLocaleString()} visitas indiv. + ${(kpis.asistentes_salas || 0).toLocaleString()} en salas) · De ${kpis.ciudadanos_unicos.toLocaleString()} personas únicas`}
                                    </p>
                                </div>

                                <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200/80 text-[11px] font-bold self-start lg:self-auto shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => setServicesScope('todas')}
                                        className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                                            servicesScope === 'todas'
                                                ? 'bg-emerald-600 text-white shadow-2xs'
                                                : 'text-slate-600 hover:text-slate-900'
                                        }`}
                                    >
                                        Total Atenciones ({kpis.visitas_periodo.toLocaleString()})
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setServicesScope('individuales')}
                                        className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                                            servicesScope === 'individuales'
                                                ? 'bg-emerald-600 text-white shadow-2xs'
                                                : 'text-slate-600 hover:text-slate-900'
                                        }`}
                                    >
                                        Solo Visitas Indiv. ({((kpis as any).visitas_individuales ?? kpis.visitas_periodo).toLocaleString()})
                                    </button>
                                </div>
                            </div>

                            {(() => {
                                const indivBase = (kpis as any).visitas_individuales || distribucion_categorias.reduce((a: number, c: any) => a + (c.visitas_individuales ?? c.total_visitas), 0) || 1;
                                const activeCats = (servicesScope === 'individuales'
                                    ? distribucion_categorias
                                          .map((c: any) => {
                                              const val = c.visitas_individuales ?? c.total_visitas;
                                              return {
                                                  ...c,
                                                  display_total: val,
                                                  display_pct: Math.round((val / indivBase) * 1000) / 10,
                                              };
                                          })
                                          .filter((c: any) => c.display_total > 0)
                                          .sort((a: any, b: any) => b.display_total - a.display_total)
                                    : distribucion_categorias.map((c: any) => ({
                                          ...c,
                                          display_total: c.total_visitas,
                                          display_pct: c.porcentaje,
                                      }))
                                );

                                return activeCats.length > 0 ? (
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
                                        <div className="h-56 w-full">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <BarChart
                                                    data={activeCats.map((c: any) => ({
                                                        name: c.nombre.length > 26 ? c.nombre.substring(0, 24) + '...' : c.nombre,
                                                        fullName: c.nombre,
                                                        total: c.display_total,
                                                        color: c.color || '#059669',
                                                    }))}
                                                    layout="vertical"
                                                    margin={{ top: 4, right: 20, left: 4, bottom: 4 }}
                                                >
                                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" opacity={0.5} />
                                                    <XAxis type="number" fontSize={10} stroke="#64748B" allowDecimals={false} />
                                                    <YAxis dataKey="name" type="category" width={160} fontSize={10} stroke="#475569" tickLine={false} />
                                                    <Tooltip formatter={(val: any, _n: any, props: any) => [`${val} atenciones`, props?.payload?.fullName || 'Total']} />
                                                    <Bar dataKey="total" radius={[0, 6, 6, 0]}>
                                                        {activeCats.map((c: any, idx: number) => (
                                                            <Cell key={`srv-${idx}`} fill={c.color || '#059669'} />
                                                        ))}
                                                    </Bar>
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                        <div className="space-y-2">
                                            {activeCats.map((c: any) => {
                                                const hasSalasMix =
                                                    servicesScope === 'todas' &&
                                                    c.id_categoria === 67 &&
                                                    (c.asistentes_salas || 0) > 0 &&
                                                    (c.visitas_individuales || 0) > 0;
                                                return (
                                                    <div key={c.id_categoria} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                                                        <div className="flex items-center gap-2 min-w-0">
                                                            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: c.color || '#059669' }} />
                                                            <span className="font-semibold text-slate-700 truncate">{c.nombre}</span>
                                                        </div>
                                                        <span className="font-black text-slate-900 shrink-0 ml-2 text-right">
                                                            {servicesScope === 'todas' && c.id_categoria === 67
                                                                ? hasSalasMix
                                                                    ? `${c.display_total.toLocaleString()} (${c.asistentes_salas} en ${stats.dependencia_salas?.total_eventos ?? kpis.prestamos_salas ?? 0} prést. + ${c.visitas_individuales} visitas · ${c.display_pct}%)`
                                                                    : `${c.display_total.toLocaleString()} asist. (${stats.dependencia_salas?.total_eventos ?? kpis.prestamos_salas ?? 0} préstamos · ${c.display_pct}%)`
                                                                : `${c.display_total.toLocaleString()} (${c.display_pct}%)`}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="h-36 flex items-center justify-center text-xs text-slate-400">
                                        Sin servicios registrados en el período
                                    </div>
                                );
                            })()}
                        </div>
                    </div>
                </div>
            )}

            {/* PESTAÑA 4: SALAS & INFRAESTRUCTURA */}
            {activeTab === 'salas' && (
                <div className="space-y-6">
                    {/* Tarjetas KPI de Salas */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
                            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Préstamos Realizados</div>
                            <div className="text-3xl font-black text-slate-900">{stats.dependencia_salas.total_eventos}</div>
                            <div className="text-[11px] text-slate-400">eventos en salas y auditorios</div>
                        </div>

                        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
                            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Asistentes Congregados</div>
                            <div className="text-3xl font-black text-emerald-700">{stats.dependencia_salas.total_asistentes.toLocaleString()}</div>
                            <div className="text-[11px] text-slate-400">personas que usaron la infraestructura</div>
                        </div>

                        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
                            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Aforo Promedio</div>
                            <div className="text-3xl font-black text-slate-900">{stats.dependencia_salas.promedio_asistentes} pers.</div>
                            <div className="text-[11px] text-slate-400">asistentes promedio por evento</div>
                        </div>
                    </div>

                    {/* Desglose por Tipo de Actividad */}
                    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    Motivos de Préstamo de Infraestructura y Aforo
                                </h2>
                                <p className="text-xs text-slate-500 font-medium">
                                    Reuniones comunitarias, institucionales y eventos JAC
                                </p>
                            </div>
                        </div>

                        {stats.dependencia_salas.actividades.length > 0 ? (
                            <div className="space-y-6">
                                {/* Gráfico de Actividades y Asistentes en Salas */}
                                <div className="h-64 sm:h-72 w-full pt-2">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart
                                            data={stats.dependencia_salas.actividades.map((a) => ({
                                                name: a.tipo.length > 25 ? a.tipo.substring(0, 23) + '...' : a.tipo,
                                                fullName: a.tipo,
                                                eventos: a.eventos,
                                                asistentes: a.asistentes,
                                                porcentaje: a.porcentaje,
                                            }))}
                                            margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.5} />
                                            <XAxis dataKey="name" stroke="#64748B" fontSize={10} tickLine={false} axisLine={false} />
                                            <YAxis stroke="#64748B" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                                            <Tooltip
                                                formatter={(value: any, name: any) => [
                                                    name === 'asistentes' ? `${value} asistentes` : `${value} eventos`,
                                                    name === 'asistentes' ? 'Personas' : 'Sesiones',
                                                ]}
                                            />
                                            <Bar dataKey="asistentes" fill="#8b5cf6" name="asistentes" radius={[6, 6, 0, 0]} />
                                            <Bar dataKey="eventos" fill="#059669" name="eventos" radius={[6, 6, 0, 0]} />
                                            <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>

                                <div className="space-y-4 pt-3 border-t border-slate-100">
                                    {stats.dependencia_salas.actividades.map((act) => (
                                        <div key={act.tipo} className="space-y-1.5">
                                            <div className="flex items-center justify-between text-xs font-bold">
                                                <span className="text-slate-800">{act.tipo}</span>
                                                <div className="text-slate-700">
                                                    <span>{act.eventos} eventos</span> · <strong className="text-purple-700">{act.asistentes} asistentes</strong> ({act.porcentaje}%)
                                                </div>
                                            </div>
                                            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                                                <div
                                                    className="h-full rounded-full bg-gradient-to-r from-purple-600 to-indigo-500 transition-all duration-500"
                                                    style={{ width: `${Math.max(4, act.porcentaje)}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="py-8 text-center text-xs text-slate-400">
                                No hay préstamos registrados en el período seleccionado.
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* PESTAÑA 5: IMPRESIONES & RECURSOS */}
            {activeTab === 'impresiones' && (
                <div className="space-y-6">
                    {/* Tarjetas KPI de Impresiones */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
                            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Hojas Totales</div>
                            <div className="text-3xl font-black text-amber-600">{stats.dependencia_impresiones.total_hojas.toLocaleString()}</div>
                            <div className="text-[11px] text-slate-400">impresas en {periodo.label}</div>
                        </div>

                        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
                            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Ciudadanos Atendidos</div>
                            <div className="text-3xl font-black text-slate-900">{stats.dependencia_impresiones.ciudadanos_atendidos.toLocaleString()}</div>
                            <div className="text-[11px] text-slate-400">usuarios con servicio de impresión</div>
                        </div>

                        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
                            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Promedio de Hojas</div>
                            <div className="text-3xl font-black text-slate-900">{stats.dependencia_impresiones.promedio_hojas} págs</div>
                            <div className="text-[11px] text-slate-400">consumo promedio por ciudadano</div>
                        </div>
                    </div>

                    {/* Desglose por Tipo de Impresión */}
                    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    Distribución Gráfica de Consumibles por Tipo de Documento
                                </h2>
                                <p className="text-xs text-slate-500 font-medium">
                                    Control y auditoría de uso de papel y digitalización
                                </p>
                            </div>
                        </div>

                        {stats.dependencia_impresiones.tipos.length > 0 ? (
                            <div className="space-y-6">
                                {/* Gráfico de Hojas y Solicitudes */}
                                <div className="h-64 sm:h-72 w-full pt-2">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart
                                            data={stats.dependencia_impresiones.tipos.map((t) => ({
                                                name: t.tipo.length > 25 ? t.tipo.substring(0, 23) + '...' : t.tipo,
                                                fullName: t.tipo,
                                                hojas: t.hojas,
                                                solicitudes: t.solicitudes,
                                                porcentaje: t.porcentaje,
                                            }))}
                                            margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.5} />
                                            <XAxis dataKey="name" stroke="#64748B" fontSize={10} tickLine={false} axisLine={false} />
                                            <YAxis stroke="#64748B" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                                            <Tooltip
                                                formatter={(value: any, name: any) => [
                                                    name === 'hojas' ? `${value} hojas impresas` : `${value} solicitudes`,
                                                    name === 'hojas' ? 'Páginas' : 'Trámites',
                                                ]}
                                            />
                                            <Bar dataKey="hojas" fill="#d97706" name="hojas" radius={[6, 6, 0, 0]} />
                                            <Bar dataKey="solicitudes" fill="#0d9488" name="solicitudes" radius={[6, 6, 0, 0]} />
                                            <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>

                                <div className="space-y-4 pt-3 border-t border-slate-100">
                                    {stats.dependencia_impresiones.tipos.map((t) => (
                                        <div key={t.tipo} className="space-y-1.5">
                                            <div className="flex items-center justify-between text-xs font-bold">
                                                <span className="text-slate-800">{t.tipo}</span>
                                                <div className="text-slate-700">
                                                    <strong className="text-amber-700">{t.hojas.toLocaleString()} hojas</strong> ({t.solicitudes} trámites) · {t.porcentaje}%
                                                </div>
                                            </div>
                                            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                                                <div
                                                    className="h-full rounded-full bg-amber-500 transition-all duration-500"
                                                    style={{ width: `${Math.max(4, t.porcentaje)}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="py-8 text-center text-xs text-slate-400">
                                No hay registros de impresiones en el período seleccionado.
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Modal de Generación y Descarga de Reporte Gráfico Oficial */}
            <ReporteGraficoModal
                isOpen={isModalReporteOpen}
                onClose={() => {
                    setIsModalReporteOpen(false);
                    if (typeof window !== 'undefined' && (window.location.search.includes('print=') || window.location.search.includes('pdf='))) {
                        const url = new URL(window.location.href);
                        url.searchParams.delete('print');
                        url.searchParams.delete('pdf');
                        window.history.replaceState({}, '', url.pathname + (url.search ? url.search : ''));
                    }
                }}
                stats={stats}
                user={auth?.user}
                trainingScope={trainingScope}
            />
        </AuthenticatedLayout>
    );
}
