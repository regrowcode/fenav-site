import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    Award,
    CheckCircle2,
    XCircle,
    RotateCcw,
    Sparkles,
    ChevronRight,
    FileCheck2,
    Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchCourseQuiz, submitQuizAttempt } from '../lib/api';

export default function QuizPage({ schools, courses }) {
    const { courseSlug } = useParams();
    const { user, profile, hasSchoolAccess } = useAuth();

    const course = courses.find((c) => c.slug === courseSlug);
    const school = course ? schools.find((s) => s.id === course.school_id) : null;
    const unlocked = hasSchoolAccess(school);

    const [quiz, setQuiz] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentIdx, setCurrentIdx] = useState(0);
    const [selectedAnswers, setSelectedAnswers] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!course) return;
        setLoading(true);
        fetchCourseQuiz(course)
            .then(setQuiz)
            .finally(() => setLoading(false));
    }, [course]);

    if (!course) {
        return (
            <div className="container mx-auto max-w-3xl px-4 py-20 text-center">
                <h2 className="text-xl font-extrabold text-white mb-3">Módulo no encontrado</h2>
                <Link to="/" className="text-primary font-bold text-sm no-underline">
                    ← Volver al Catálogo
                </Link>
            </div>
        );
    }

    if (!unlocked) {
        return (
            <div className="container mx-auto max-w-2xl px-4 py-16 text-center">
                <div className="bg-zinc-950 border border-primary/35 rounded-3xl p-8 space-y-4">
                    <div className="w-14 h-14 rounded-2xl bg-primary/15 text-primary flex items-center justify-center mx-auto">
                        <Lock className="w-7 h-7" />
                    </div>
                    <h1 className="text-2xl font-extrabold text-white">Examen reservado para alumnos admitidos</h1>
                    <p className="text-sm text-zinc-400">
                        Este módulo pertenece a <strong>{school?.title}</strong>. Completa tu postulación para acceder a las clases y presentar la evaluación oficial.
                    </p>
                    <Link
                        to={`/postulacion?escuela=${school?.slug || ''}`}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-dark font-extrabold text-xs uppercase tracking-wider no-underline"
                    >
                        <FileCheck2 className="w-4 h-4" />
                        Ir a Postulación
                    </Link>
                </div>
            </div>
        );
    }

    if (loading || !quiz) {
        return (
            <div className="container mx-auto max-w-3xl px-4 py-20 text-center text-sm text-zinc-400">
                Cargando evaluación del módulo...
            </div>
        );
    }

    const questions = quiz.questions || [];
    const currentQ = questions[currentIdx];
    const totalQ = questions.length;
    const answeredCount = Object.keys(selectedAnswers).length;
    const progressPercent = totalQ > 0 ? Math.round(((currentIdx + 1) / totalQ) * 100) : 0;

    const handleSelectOption = (optionIndex) => {
        setSelectedAnswers((prev) => ({ ...prev, [currentIdx]: optionIndex }));
    };

    const handleFinish = async () => {
        setSubmitting(true);
        setError('');
        try {
            let correctCount = 0;
            const answersArray = questions.map((q, idx) => {
                const chosen = selectedAnswers[idx];
                const isCorrect = chosen === q.correct;
                if (isCorrect) correctCount += 1;
                return { questionIndex: idx, chosen, correct: q.correct, isCorrect };
            });

            const score = totalQ > 0 ? Math.round((correctCount / totalQ) * 100) : 0;
            const passed = score >= (quiz.passing_score || 70);

            const res = await submitQuizAttempt({
                course,
                score,
                passed,
                answers: answersArray,
                user,
                profile,
            });

            setResult({
                score,
                passed,
                correctCount,
                totalQ,
                answersArray,
                certificate: res?.certificate || null,
            });
        } catch (err) {
            setError(err?.message || 'No se pudo registrar tu examen. Intenta de nuevo.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleRetry = () => {
        setResult(null);
        setSelectedAnswers({});
        setCurrentIdx(0);
    };

    return (
        <div className="container mx-auto max-w-3xl px-4 md:px-6 py-10 pb-24 space-y-6">
            <Link
                to={`/curso/${course.slug}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400 hover:text-primary no-underline"
            >
                <ArrowLeft className="w-4 h-4" />
                Volver a {course.title}
            </Link>

            {error && (
                <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-200">
                    {error}
                </div>
            )}

            {/* PANTALLA DE RESULTADOS */}
            {result ? (
                <div className="space-y-6">
                    <div
                        className={`rounded-3xl border p-8 text-center space-y-5 ${
                            result.passed
                                ? 'bg-zinc-950 border-emerald-500/45 shadow-xl'
                                : 'bg-zinc-950 border-amber-500/40'
                        }`}
                    >
                        <div
                            className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center ${
                                result.passed
                                    ? 'bg-emerald-500/20 text-emerald-400'
                                    : 'bg-amber-500/20 text-amber-400'
                            }`}
                        >
                            {result.passed ? <Award className="w-9 h-9" /> : <RotateCcw className="w-8 h-8" />}
                        </div>

                        <div>
                            <span className="text-xs font-extrabold uppercase tracking-widest text-primary">
                                {result.passed ? '¡Evaluación Aprobada!' : 'Sigue repasando'}
                            </span>
                            <h1 className="text-3xl sm:text-4xl font-extrabold text-white mt-1">
                                {result.score}%{' '}
                                <span className="text-base font-bold text-zinc-400">
                                    ({result.correctCount} de {result.totalQ} correctas)
                                </span>
                            </h1>
                            <p className="text-xs sm:text-sm text-zinc-400 mt-2 max-w-md mx-auto">
                                {result.passed
                                    ? 'Has demostrado dominio práctico de este módulo. Tu acreditación oficial EFMA ha sido registrada.'
                                    : `Necesitas al menos ${quiz.passing_score || 70}% para aprobar. Revisa las explicaciones abajo e intenta de nuevo.`}
                            </p>
                        </div>

                        <div className="flex flex-wrap justify-center gap-3 pt-2">
                            {result.certificate && (
                                <Link
                                    to={`/certificados/${result.certificate.verification_code}`}
                                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-primary via-yellow-400 to-primary text-dark font-extrabold text-xs uppercase tracking-wider no-underline shadow-lg shadow-primary/25 hover:scale-105 transition-all"
                                >
                                    <Award className="w-4 h-4" />
                                    Ver y Descargar Mi Certificado QR →
                                </Link>
                            )}
                            {!result.passed && (
                                <button
                                    type="button"
                                    onClick={handleRetry}
                                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-dark font-extrabold text-xs uppercase tracking-wider cursor-pointer"
                                >
                                    <RotateCcw className="w-4 h-4" />
                                    Intentar de Nuevo
                                </button>
                            )}
                            <Link
                                to="/mi-aprendizaje"
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-zinc-700 text-zinc-200 hover:border-primary font-bold text-xs uppercase tracking-wider no-underline"
                            >
                                Ir a Mi Aprendizaje
                            </Link>
                        </div>
                    </div>

                    {/* Retroalimentación pregunta por pregunta */}
                    <div className="space-y-3">
                        <h2 className="text-base font-extrabold text-white">Revisión y Base Bíblica</h2>
                        {questions.map((q, idx) => {
                            const ans = result.answersArray[idx];
                            return (
                                <div
                                    key={idx}
                                    className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-2"
                                >
                                    <div className="flex items-start gap-2.5">
                                        {ans?.isCorrect ? (
                                            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                                        ) : (
                                            <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                                        )}
                                        <p className="text-sm font-bold text-white">
                                            {idx + 1}. {q.q}
                                        </p>
                                    </div>
                                    <p className="text-xs text-zinc-400 pl-7">
                                        Respuesta correcta:{' '}
                                        <strong className="text-emerald-300">{q.options[q.correct]}</strong>
                                    </p>
                                    {q.explanation && (
                                        <p className="text-xs text-zinc-300 pl-7 pt-1 border-t border-zinc-800/70">
                                            💡 {q.explanation}
                                        </p>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            ) : (
                /* CUESTIONARIO PASO A PASO */
                <div className="bg-zinc-950 border border-primary/35 rounded-3xl p-6 md:p-8 space-y-6 shadow-xl">
                    <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-widest text-primary">
                                <Sparkles className="w-3.5 h-3.5" />
                                Examen de Aprobación • Mínimo {quiz.passing_score || 70}%
                            </span>
                            <span className="text-xs font-bold text-zinc-400">
                                Pregunta {currentIdx + 1} de {totalQ}
                            </span>
                        </div>
                        <h1 className="text-xl md:text-2xl font-extrabold text-white">{quiz.title}</h1>
                        <div className="h-2 rounded-full bg-zinc-900 overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-primary to-yellow-400 transition-all duration-300"
                                style={{ width: `${progressPercent}%` }}
                            />
                        </div>
                    </div>

                    {currentQ && (
                        <div className="space-y-4 pt-2">
                            <h2 className="text-base md:text-lg font-bold text-white leading-snug">
                                {currentQ.q}
                            </h2>

                            <div className="space-y-2.5">
                                {currentQ.options.map((opt, oIdx) => {
                                    const chosen = selectedAnswers[currentIdx] === oIdx;
                                    const letter = String.fromCharCode(65 + oIdx);
                                    return (
                                        <button
                                            key={oIdx}
                                            type="button"
                                            onClick={() => handleSelectOption(oIdx)}
                                            className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer ${
                                                chosen
                                                    ? 'bg-primary/15 border-primary text-white shadow-sm'
                                                    : 'bg-zinc-900/70 border-zinc-800 hover:border-zinc-600 text-zinc-300'
                                            }`}
                                        >
                                            <span
                                                className={`w-6 h-6 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 ${
                                                    chosen
                                                        ? 'bg-primary text-dark'
                                                        : 'bg-zinc-800 text-zinc-400'
                                                }`}
                                            >
                                                {letter}
                                            </span>
                                            <span className="text-sm leading-snug">{opt}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    <div className="pt-4 border-t border-zinc-800 flex items-center justify-between gap-3">
                        <button
                            type="button"
                            disabled={currentIdx === 0}
                            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                            className="px-4 py-2.5 rounded-xl border border-zinc-700 text-xs font-bold text-zinc-300 disabled:opacity-40 cursor-pointer"
                        >
                            Anterior
                        </button>

                        {currentIdx < totalQ - 1 ? (
                            <button
                                type="button"
                                disabled={selectedAnswers[currentIdx] === undefined}
                                onClick={() => setCurrentIdx((i) => i + 1)}
                                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-primary text-dark font-extrabold text-xs uppercase tracking-wider disabled:opacity-40 cursor-pointer"
                            >
                                Siguiente
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        ) : (
                            <button
                                type="button"
                                disabled={submitting || answeredCount < totalQ}
                                onClick={handleFinish}
                                className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-primary via-yellow-400 to-primary text-dark font-extrabold text-xs uppercase tracking-wider disabled:opacity-40 cursor-pointer"
                            >
                                <Award className="w-4 h-4" />
                                {submitting ? 'Calificando...' : 'Finalizar y Calificar'}
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
