import React, { useEffect, useState } from 'react';
import {
    Eye,
    Volume2,
    VolumeX,
    ZoomIn,
    ZoomOut,
    Contrast,
    RotateCcw,
    X,
} from 'lucide-react';

interface AccessibilityBarProps {
    targetId?: string;
}

export default function AccessibilityBar({ targetId = 'main-content' }: AccessibilityBarProps) {
    const [open, setOpen] = useState(false);
    const [fontScale, setFontScale] = useState<number>(100);
    const [highContrast, setHighContrast] = useState<boolean>(false);
    const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

    useEffect(() => {
        document.documentElement.style.fontSize = fontScale === 100 ? '' : `${fontScale}%`;
    }, [fontScale]);

    useEffect(() => {
        document.documentElement.style.filter = highContrast ? 'contrast(1.25) saturate(1.1)' : '';
    }, [highContrast]);

    useEffect(() => {
        return () => {
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                window.speechSynthesis.cancel();
            }
            document.documentElement.style.fontSize = '';
            document.documentElement.style.filter = '';
        };
    }, []);

    const handleToggleSpeech = () => {
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
            return;
        }

        if (isSpeaking) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
            return;
        }

        const selection = window.getSelection()?.toString().trim();
        const targetEl = document.getElementById(targetId) || document.querySelector('main') || document.body;
        const textToRead = selection || (targetEl ? (targetEl as HTMLElement).innerText : '');

        if (!textToRead) return;

        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(textToRead.slice(0, 4000));
        utterance.lang = 'es-CO';
        utterance.rate = 1;
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);

        setIsSpeaking(true);
        window.speechSynthesis.speak(utterance);
    };

    const handleReset = () => {
        setFontScale(100);
        setHighContrast(false);
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
        setIsSpeaking(false);
    };

    const supportsSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window;

    return (
        <>
            {/* Enlace rápido para lectores de pantalla y navegación por teclado (MinTIC 1519) */}
            <a
                href={`#${targetId}`}
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#1B6B35] focus:text-white focus:rounded-xl focus:text-xs focus:font-bold focus:shadow-lg"
            >
                Saltar al contenido principal
            </a>

            {/* Botón flotante discreto de Accesibilidad */}
            <div className="fixed bottom-4 left-4 z-40">
                {open && (
                    <div
                        role="dialog"
                        aria-label="Panel de accesibilidad web"
                        className="mb-2.5 w-64 bg-white border border-slate-200 rounded-2xl shadow-2xl p-3.5 text-slate-800 space-y-3"
                    >
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                            <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                                <Eye className="w-3.5 h-3.5 text-[#1B6B35]" />
                                Accesibilidad
                            </span>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                aria-label="Cerrar panel de accesibilidad"
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Tamaño de texto */}
                        <div>
                            <span className="block text-[11px] font-bold text-slate-500 mb-1.5">
                                Tamaño de texto ({fontScale}%)
                            </span>
                            <div className="grid grid-cols-3 gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => setFontScale((s) => Math.max(90, s - 10))}
                                    aria-label="Reducir tamaño de texto"
                                    className="py-1.5 px-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-bold flex items-center justify-center gap-1"
                                >
                                    <ZoomOut className="w-3.5 h-3.5" />
                                    A-
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFontScale(100)}
                                    aria-label="Tamaño de texto normal"
                                    className="py-1.5 px-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-bold"
                                >
                                    Normal
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFontScale((s) => Math.min(130, s + 10))}
                                    aria-label="Aumentar tamaño de texto"
                                    className="py-1.5 px-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-bold flex items-center justify-center gap-1"
                                >
                                    <ZoomIn className="w-3.5 h-3.5" />
                                    A+
                                </button>
                            </div>
                        </div>

                        {/* Alto Contraste */}
                        <button
                            type="button"
                            onClick={() => setHighContrast((c) => !c)}
                            aria-pressed={highContrast}
                            className={`w-full py-2 px-3 rounded-xl text-xs font-bold border flex items-center justify-between transition-colors ${
                                highContrast
                                    ? 'bg-slate-900 text-white border-slate-900'
                                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                        >
                            <span className="flex items-center gap-1.5">
                                <Contrast className="w-3.5 h-3.5" />
                                Alto Contraste
                            </span>
                            <span className="text-[10px] uppercase">{highContrast ? 'Activo' : 'Off'}</span>
                        </button>

                        {/* Lectura en voz alta */}
                        {supportsSpeech && (
                            <button
                                type="button"
                                onClick={handleToggleSpeech}
                                aria-pressed={isSpeaking}
                                className={`w-full py-2 px-3 rounded-xl text-xs font-bold border flex items-center justify-between transition-colors ${
                                    isSpeaking
                                        ? 'bg-rose-600 text-white border-rose-600'
                                        : 'bg-[#1B6B35] hover:bg-[#145328] text-white border-[#1B6B35]'
                                }`}
                            >
                                <span className="flex items-center gap-1.5">
                                    {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                                    {isSpeaking ? 'Detener lectura' : 'Escuchar página'}
                                </span>
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={handleReset}
                            className="w-full py-1.5 text-[11px] font-semibold text-slate-500 hover:text-slate-800 flex items-center justify-center gap-1"
                        >
                            <RotateCcw className="w-3 h-3" />
                            Restablecer ajustes
                        </button>
                    </div>
                )}

                <button
                    type="button"
                    onClick={() => setOpen((v) => !v)}
                    aria-label="Opciones de accesibilidad"
                    aria-expanded={open}
                    title="Accesibilidad (Tamaño de texto, contraste y lectura en voz alta)"
                    className="h-10 px-3.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white shadow-lg border border-slate-700 flex items-center gap-2 text-xs font-bold transition-transform hover:scale-105 active:scale-95"
                >
                    <Eye className="w-4 h-4 text-emerald-400" />
                    <span className="hidden sm:inline">Accesibilidad</span>
                </button>
            </div>
        </>
    );
}
