import React, { useState } from 'react';
import { PlayCircle, WifiOff, Headphones, FileDown, Video, BookOpen } from 'lucide-react';

/**
 * Extrae el ID limpio de YouTube aunque el admin pegue la URL completa.
 */
function parseYouTubeId(input = '') {
    if (!input) return '';
    const trimmed = input.trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
    const match = trimmed.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : trimmed;
}

/**
 * Extrae el ID limpio de Vimeo aunque se pegue la URL completa.
 */
function parseVimeoId(input = '') {
    if (!input) return '';
    const match = input.trim().match(/vimeo\.com\/(?:video\/)?(\d+)/);
    return match ? match[1] : input.trim();
}

export default function VideoPlayer({ lesson }) {
    const [lowBandwidthMode, setLowBandwidthMode] = useState(false);

    if (!lesson) return null;

    const provider = lesson.video_provider || 'youtube';
    const rawId = lesson.video_id || '';
    const hasVideo = Boolean(rawId.trim());

    const renderEmbed = () => {
        if (!hasVideo || provider === 'none') {
            return (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-zinc-950 via-zinc-900 to-black">
                    <div className="w-16 h-16 rounded-2xl bg-primary/15 border border-primary/35 flex items-center justify-center text-primary mb-4">
                        <PlayCircle className="w-9 h-9" />
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-primary mb-2">
                        Sesión Lista para Video (Fase Piloto)
                    </span>
                    <h3 className="text-lg md:text-xl font-extrabold text-white max-w-lg mb-2">
                        {lesson.title}
                    </h3>
                    <p className="text-xs md:text-sm text-zinc-400 max-w-md leading-relaxed">
                        El video de esta lección se puede cargar en segundos desde el{' '}
                        <strong className="text-primary">Panel Mentor / Admin</strong> pegando un enlace de YouTube oculto, Vimeo o Bunny.net Stream. Mientras tanto, puedes estudiar el resumen práctico, los pasajes bíblicos y tomar tus notas abajo.
                    </p>
                </div>
            );
        }

        if (provider === 'youtube') {
            const ytId = parseYouTubeId(rawId);
            return (
                <iframe
                    className="w-full h-full"
                    src={`https://www.youtube-nocookie.com/embed/${ytId}?rel=0&modestbranding=1`}
                    title={lesson.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                />
            );
        }

        if (provider === 'vimeo') {
            const vimeoId = parseVimeoId(rawId);
            return (
                <iframe
                    className="w-full h-full"
                    src={`https://player.vimeo.com/video/${vimeoId}?dnt=1&title=0&byline=0&portrait=0`}
                    title={lesson.title}
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                />
            );
        }

        if (provider === 'bunny') {
            // Soporta URL directa del iframe de Bunny.net Stream (https://iframe.mediadelivery.net/embed/...)
            const bunnySrc = rawId.startsWith('http')
                ? rawId
                : `https://iframe.mediadelivery.net/embed/${rawId}`;
            return (
                <iframe
                    className="w-full h-full"
                    src={bunnySrc}
                    title={lesson.title}
                    loading="lazy"
                    allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                />
            );
        }

        // HLS / MP4 directo
        return (
            <video controls playsInline className="w-full h-full bg-black">
                <source src={rawId} />
            </video>
        );
    };

    return (
        <div className="space-y-3">
            {/* Barra superior del reproductor: optimizada para conectividad en Venezuela */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-[11px] font-semibold">
                        <Video className="w-3.5 h-3.5 text-primary" />
                        {provider === 'bunny'
                            ? 'Bunny Stream Adaptativo'
                            : provider === 'vimeo'
                                ? 'Vimeo HD'
                                : 'Video Clase EFMA'}
                    </span>
                </div>

                <button
                    type="button"
                    onClick={() => setLowBandwidthMode((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${lowBandwidthMode
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                            : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-primary/40 hover:text-primary'
                        }`}
                >
                    <WifiOff className="w-3.5 h-3.5" />
                    <span>
                        {lowBandwidthMode
                            ? 'Modo Datos Bajos Activo (Volver a Video)'
                            : 'Modo Datos Bajos (Venezuela / Offline)'}
                    </span>
                </button>
            </div>

            {/* Contenedor de Video o Modo Ligero */}
            <div className="efma-keep-dark aspect-video w-full rounded-2xl overflow-hidden bg-black border border-zinc-800 shadow-2xl">
                {lowBandwidthMode ? (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 md:p-10 text-center bg-gradient-to-br from-zinc-950 via-zinc-900 to-black">
                        <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-4">
                            <Headphones className="w-7 h-7" />
                        </div>
                        <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-400 mb-2">
                            Modo Ahorro de Datos • Lectura & Audio
                        </span>
                        <h3 className="text-lg font-bold text-white mb-2 max-w-lg">{lesson.title}</h3>
                        <p className="text-xs text-zinc-400 max-w-md mb-5">
                            Video pausado para ahorrar datos móviles. Puedes escuchar el audio ligero o descargar la guía de estudio en PDF.
                        </p>

                        {lesson.audio_url ? (
                            <audio controls className="w-full max-w-md mb-4">
                                <source src={lesson.audio_url} />
                            </audio>
                        ) : (
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 mb-4">
                                <BookOpen className="w-4 h-4 text-primary" />
                                <span>Guía textual completa disponible en las pestañas inferiores</span>
                            </div>
                        )}

                        {lesson.pdf_guide_url && (
                            <a
                                href={lesson.pdf_guide_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-dark font-extrabold text-xs uppercase tracking-wider no-underline hover:bg-yellow-400 transition-colors"
                            >
                                <FileDown className="w-4 h-4" />
                                Descargar Guía PDF Offline
                            </a>
                        )}
                    </div>
                ) : (
                    renderEmbed()
                )}
            </div>
        </div>
    );
}
