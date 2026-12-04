import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    CheckCircle2,
    Circle,
    Lock,
    FileDown,
    BookOpen,
    StickyNote,
    MessageSquare,
    Send,
    ChevronRight,
    FileCheck2,
    Save,
    Award,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import VideoPlayer from '../components/VideoPlayer';
import {
    toggleLessonComplete,
    fetchLessonNote,
    saveLessonNote,
    fetchLessonComments,
    postLessonComment,
} from '../lib/api';

export default function ClassroomPage({ schools, courses }) {
    const { courseSlug, lessonSlug } = useParams();
    const navigate = useNavigate();
    const { user, profile, progressMap, setProgressMap, hasSchoolAccess } = useAuth();

    const course = courses.find((c) => c.slug === courseSlug);
    const school = course ? schools.find((s) => s.id === course.school_id) : null;
    const lessons = course?.lessons || [];
    const currentIndex = lessons.findIndex((l) => l.slug === lessonSlug);
    const lesson = currentIndex >= 0 ? lessons[currentIndex] : lessons[0];
    const nextLesson = currentIndex >= 0 && currentIndex < lessons.length - 1 ? lessons[currentIndex + 1] : null;

    const [activeTab, setActiveTab] = useState('resumen');
    const [noteText, setNoteText] = useState('');
    const [noteSaving, setNoteSaving] = useState(false);
    const [noteSavedMsg, setNoteSavedMsg] = useState('');
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [postingComment, setPostingComment] = useState(false);
    const [toggling, setToggling] = useState(false);

    const unlocked = hasSchoolAccess(school);
    const canViewLesson = unlocked || Boolean(lesson?.is_free_preview);
    const isCompleted = lesson ? Boolean(progressMap[lesson.id]?.completed) : false;

    useEffect(() => {
        if (!lesson) return;
        let active = true;

        async function loadExtras() {
            if (user) {
                const n = await fetchLessonNote(user.id, lesson.id);
                if (active) setNoteText(n);
            } else {
                setNoteText('');
            }
            const c = await fetchLessonComments(lesson.id);
            if (active) setComments(c);
        }

        loadExtras();
        return () => {
            active = false;
        };
    }, [lesson, user]);

    if (!course || !lesson) {
        return (
            <div className="container mx-auto max-w-4xl px-4 py-20 text-center">
                <h2 className="text-2xl font-extrabold text-white mb-3">Clase no encontrada</h2>
                <Link to="/" className="text-primary font-bold text-sm no-underline">
                    ← Volver al Catálogo
                </Link>
            </div>
        );
    }

    const completedCount = lessons.filter((l) => progressMap[l.id]?.completed).length;
    const percent = lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;

    const handleToggleComplete = async (andGoNext = false) => {
        if (!user) {
            navigate('/login', { state: { from: `/aula/${course.slug}/${lesson.slug}` } });
            return;
        }
        setToggling(true);
        try {
            const targetState = andGoNext ? true : !isCompleted;
            const res = await toggleLessonComplete(user.id, lesson.id, targetState);
            setProgressMap((prev) => ({
                ...prev,
                [lesson.id]: res || { lesson_id: lesson.id, completed: targetState },
            }));
            if (andGoNext && nextLesson && (unlocked || nextLesson.is_free_preview)) {
                navigate(`/aula/${course.slug}/${nextLesson.slug}`);
            }
        } finally {
            setToggling(false);
        }
    };

    const handleSaveNote = async () => {
        if (!user) {
            navigate('/login');
            return;
        }
        setNoteSaving(true);
        try {
            await saveLessonNote(user.id, lesson.id, noteText);
            setNoteSavedMsg('Notas guardadas ✓');
            setTimeout(() => setNoteSavedMsg(''), 2500);
        } finally {
            setNoteSaving(false);
        }
    };

    const handlePostComment = async (e) => {
        e.preventDefault();
        if (!user) {
            navigate('/login');
            return;
        }
        if (!newComment.trim()) return;
        setPostingComment(true);
        try {
            const created = await postLessonComment(user.id, lesson.id, newComment, profile || {});
            if (created) {
                setComments((prev) => [created, ...prev]);
                setNewComment('');
            }
        } finally {
            setPostingComment(false);
        }
    };

    return (
        <div className="container mx-auto max-w-[1440px] px-4 md:px-6 py-8 pb-20">
            {/* Breadcrumb superior */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                    <Link
                        to={`/curso/${course.slug}`}
                        className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-primary font-bold no-underline"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        {course.title}
                    </Link>
                </div>

                <div className="flex items-center gap-3 text-xs">
                    <span className="text-zinc-400">
                        Avance: <strong className="text-primary">{completedCount}/{lessons.length} ({percent}%)</strong>
                    </span>
                </div>
            </div>

            {/* Layout 2 columnas estilo Platzi */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* COLUMNA IZQUIERDA: Reproductor + Pestañas */}
                <div className="lg:col-span-8 space-y-6">
                    {canViewLesson ? (
                        <VideoPlayer lesson={lesson} />
                    ) : (
                        <div className="efma-keep-dark aspect-video rounded-2xl bg-zinc-950 border border-primary/35 flex flex-col items-center justify-center p-8 text-center">
                            <div className="w-14 h-14 rounded-2xl bg-primary/15 text-primary flex items-center justify-center mb-4">
                                <Lock className="w-7 h-7" />
                            </div>
                            <h2 className="text-xl font-extrabold text-white mb-2">
                                Clase exclusiva para alumnos admitidos
                            </h2>
                            <p className="text-xs sm:text-sm text-zinc-400 max-w-md mb-6">
                                Esta sesión pertenece a <strong className="text-white">{school?.title}</strong>. Completa tu postulación ministerial y autoevaluación de carácter para ser evaluado por nuestros mentores.
                            </p>
                            <Link
                                to={`/postulacion?escuela=${school?.slug || ''}`}
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-dark font-extrabold text-xs uppercase tracking-wider no-underline"
                            >
                                <FileCheck2 className="w-4 h-4" />
                                Ir al Formulario de Postulación
                            </Link>
                        </div>
                    )}

                    {/* Cabecera de la lección + Botón Completar */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-zinc-950 border border-zinc-800/90 rounded-2xl p-5">
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                                Clase {currentIndex + 1} de {lessons.length}
                            </span>
                            <h1 className="text-xl md:text-2xl font-extrabold text-white mt-0.5">
                                {lesson.title}
                            </h1>
                        </div>

                        {canViewLesson && (
                            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                                <button
                                    type="button"
                                    disabled={toggling}
                                    onClick={() => handleToggleComplete(false)}
                                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${isCompleted
                                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                            : 'bg-zinc-900 text-zinc-200 border-zinc-700 hover:border-primary hover:text-primary'
                                        }`}
                                >
                                    <CheckCircle2 className="w-4 h-4" />
                                    {isCompleted ? 'Completada' : 'Marcar completada'}
                                </button>

                                {nextLesson ? (
                                    <button
                                        type="button"
                                        disabled={toggling}
                                        onClick={() => handleToggleComplete(true)}
                                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary to-yellow-500 text-dark font-extrabold text-xs uppercase tracking-wider cursor-pointer hover:brightness-110 transition-all"
                                    >
                                        <span>Siguiente</span>
                                        <ChevronRight className="w-4 h-4" />
                                    </button>
                                ) : (
                                    <Link
                                        to={`/examen/${course.slug}`}
                                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary to-yellow-500 text-dark font-extrabold text-xs uppercase tracking-wider no-underline hover:brightness-110 transition-all"
                                    >
                                        <Award className="w-4 h-4" />
                                        <span>Examen Final</span>
                                    </Link>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Pestañas del Aula */}
                    <div className="bg-zinc-950 border border-zinc-800/90 rounded-2xl overflow-hidden">
                        <div className="flex border-b border-zinc-800 overflow-x-auto">
                            {[
                                { id: 'resumen', label: 'Resumen & Taller', icon: BookOpen },
                                { id: 'recursos', label: 'Guía PDF Offline', icon: FileDown },
                                { id: 'notas', label: 'Mis Notas', icon: StickyNote },
                                { id: 'comunidad', label: `Comunidad (${comments.length})`, icon: MessageSquare },
                            ].map((tab) => (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`inline-flex items-center gap-2 px-5 py-3.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap cursor-pointer ${activeTab === tab.id
                                            ? 'border-primary text-primary bg-zinc-900/60'
                                            : 'border-transparent text-zinc-400 hover:text-white'
                                        }`}
                                >
                                    <tab.icon className="w-4 h-4" />
                                    <span>{tab.label}</span>
                                </button>
                            ))}
                        </div>

                        <div className="p-6">
                            {activeTab === 'resumen' && (
                                <div className="space-y-5">
                                    <div>
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-primary mb-2">
                                            Resumen de la Sesión
                                        </h3>
                                        <p className="text-sm text-zinc-300 leading-relaxed">
                                            {lesson.summary}
                                        </p>
                                    </div>

                                    {lesson.biblical_refs && (
                                        <div className="p-4 rounded-xl bg-zinc-900 border border-primary/25">
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-primary block mb-1">
                                                Base Bíblica de Estudio
                                            </span>
                                            <p className="text-sm font-semibold text-white">
                                                📖 {lesson.biblical_refs}
                                            </p>
                                        </div>
                                    )}

                                    {lesson.practical_content && (
                                        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25">
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 block mb-1">
                                                Aplicación Práctica / Taller (Aprender Haciendo)
                                            </span>
                                            <p className="text-sm text-zinc-200 leading-relaxed">
                                                {lesson.practical_content}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'recursos' && (
                                <div className="space-y-4">
                                    <p className="text-sm text-zinc-300">
                                        Descarga la guía de estudio imprimible para repasarla sin conexión a internet o compartirla con tu grupo de discipulado.
                                    </p>
                                    {lesson.pdf_guide_url ? (
                                        <a
                                            href={lesson.pdf_guide_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-dark font-extrabold text-xs uppercase tracking-wider no-underline"
                                        >
                                            <FileDown className="w-4 h-4" />
                                            Descargar Guía de Estudio (PDF)
                                        </a>
                                    ) : (
                                        <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-400">
                                            El archivo PDF de esta sesión aún no ha sido adjuntado por el equipo docente. Puedes añadir el enlace del PDF desde el <strong>Panel Mentor / Admin</strong>.
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'notas' && (
                                <div className="space-y-3">
                                    {!user ? (
                                        <div className="text-center py-6">
                                            <p className="text-sm text-zinc-400 mb-3">
                                                Inicia sesión para guardar tus apuntes personales en la nube.
                                            </p>
                                            <Link
                                                to="/login"
                                                className="inline-flex px-5 py-2 rounded-full bg-primary text-dark font-bold text-xs no-underline"
                                            >
                                                Iniciar Sesión
                                            </Link>
                                        </div>
                                    ) : (
                                        <>
                                            <textarea
                                                rows={6}
                                                value={noteText}
                                                onChange={(e) => setNoteText(e.target.value)}
                                                placeholder="Escribe aquí revelaciones, citas bíblicas o acuerdos prácticos para tu iglesia..."
                                                className="w-full rounded-xl bg-zinc-900 border border-zinc-800 p-4 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-primary"
                                            />
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs text-emerald-400 font-semibold">
                                                    {noteSavedMsg}
                                                </span>
                                                <button
                                                    type="button"
                                                    disabled={noteSaving}
                                                    onClick={handleSaveNote}
                                                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-dark font-extrabold text-xs uppercase tracking-wider cursor-pointer"
                                                >
                                                    <Save className="w-4 h-4" />
                                                    {noteSaving ? 'Guardando...' : 'Guardar Notas'}
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}

                            {activeTab === 'comunidad' && (
                                <div className="space-y-6">
                                    <form onSubmit={handlePostComment} className="space-y-3">
                                        <textarea
                                            rows={3}
                                            value={newComment}
                                            onChange={(e) => setNewComment(e.target.value)}
                                            placeholder={
                                                user
                                                    ? 'Comparte una pregunta, aprendizaje o testimonio de tu congregación...'
                                                    : 'Inicia sesión para participar en la comunidad de esta clase...'
                                            }
                                            className="w-full rounded-xl bg-zinc-900 border border-zinc-800 p-3.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-primary"
                                        />
                                        <div className="flex justify-end">
                                            <button
                                                type="submit"
                                                disabled={postingComment || !newComment.trim()}
                                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-dark font-extrabold text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50"
                                            >
                                                <Send className="w-3.5 h-3.5" />
                                                {postingComment ? 'Publicando...' : 'Publicar Aporte'}
                                            </button>
                                        </div>
                                    </form>

                                    <div className="space-y-3">
                                        {comments.length === 0 ? (
                                            <p className="text-xs text-zinc-500 text-center py-4">
                                                Sé el primero en compartir un aporte o pregunta sobre esta clase.
                                            </p>
                                        ) : (
                                            comments.map((c) => (
                                                <div
                                                    key={c.id}
                                                    className="p-4 rounded-xl bg-zinc-900/80 border border-zinc-800"
                                                >
                                                    <div className="flex items-center justify-between gap-2 mb-1.5">
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-xs font-bold text-white">
                                                                {c.profiles?.full_name || 'Estudiante EFMA'}
                                                            </span>
                                                            {c.profiles?.church_name && (
                                                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400">
                                                                    {c.profiles.church_name}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <span className="text-[10px] text-zinc-500">
                                                            {new Date(c.created_at).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                                                        {c.content}
                                                    </p>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* COLUMNA DERECHA: Temario Lateral estilo Platzi */}
                <aside className="lg:col-span-4 bg-zinc-950 border border-zinc-800/90 rounded-2xl p-5 lg:sticky lg:top-[152px]">
                    <div className="mb-4 pb-4 border-b border-zinc-800">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-primary mb-1">
                            Temario del Módulo
                        </p>
                        <h2 className="text-base font-extrabold text-white leading-snug mb-3">
                            {course.title}
                        </h2>
                        <div className="h-1.5 rounded-full bg-zinc-900 overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-primary to-yellow-400 transition-all"
                                style={{ width: `${percent}%` }}
                            />
                        </div>
                    </div>

                    <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
                        {lessons.map((item, idx) => {
                            const active = item.id === lesson.id;
                            const done = Boolean(progressMap[item.id]?.completed);
                            const allowed = unlocked || item.is_free_preview;
                            const mins = Math.max(1, Math.round((item.duration_seconds || 900) / 60));

                            return (
                                <Link
                                    key={item.id}
                                    to={`/aula/${course.slug}/${item.slug}`}
                                    className={`flex items-start gap-3 p-3 rounded-xl border transition-all no-underline ${active
                                            ? 'bg-primary/15 border-primary/50 text-white'
                                            : 'bg-zinc-900/50 border-transparent hover:border-zinc-700 text-zinc-300'
                                        }`}
                                >
                                    <div className="mt-0.5 shrink-0">
                                        {done ? (
                                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                        ) : allowed ? (
                                            <Circle className={`w-4 h-4 ${active ? 'text-primary' : 'text-zinc-600'}`} />
                                        ) : (
                                            <Lock className="w-4 h-4 text-zinc-600" />
                                        )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className={`text-xs font-bold leading-snug ${active ? 'text-primary' : 'text-white'}`}>
                                            {idx + 1}. {item.title}
                                        </p>
                                        <span className="text-[10px] text-zinc-500">{mins} min</span>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </aside>
            </div>
        </div>
    );
}
