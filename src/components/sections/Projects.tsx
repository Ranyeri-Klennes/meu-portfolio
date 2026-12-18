'use client';

import React, { useRef, useEffect } from 'react';
import Link from 'next/link';
import { GitHubRepo } from '../../types/portfolio';
import { ProjectCard } from '../ProjectCard';
import { ArrowIcon, CodeIcon } from '../Icons';
import { langColor } from '../../constants/portfolio';

type ProjectsProps = {
  repos: GitHubRepo[];
};

export const Projects = ({ repos }: ProjectsProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const targetOffsetRef = useRef(0);
  const isHoveredRef = useRef(false);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const dragStartOffsetRef = useRef(0);
  const dragDistanceRef = useRef(0);
  const singleWidthRef = useRef(0);
  const [selectedRepo, setSelectedRepo] = React.useState<GitHubRepo | null>(null);
  const [modalImgIdx, setModalImgIdx] = React.useState(0);

  // Lista de repositórios sem meu-portfolio na seção de destaques
  const displayRepos = React.useMemo(() => {
    if (!repos || repos.length === 0) return [];
    return repos.filter(
      (repo) => repo.name.toLowerCase() !== 'meu-portfolio'
    );
  }, [repos]);

  useEffect(() => {
    const updateWidth = () => {
      if (trackRef.current) {
        singleWidthRef.current = trackRef.current.scrollWidth / 2;
      }
    };
    updateWidth();

    const resizeObserver = new ResizeObserver(() => {
      updateWidth();
    });
    if (trackRef.current) {
      resizeObserver.observe(trackRef.current);
    }

    let animationFrameId: number;
    const speed = 0.75; // Velocidade suave do auto-scroll

    const loop = () => {
      const singleWidth = singleWidthRef.current;
      if (singleWidth > 0 && !isDraggingRef.current) {
        if (!isHoveredRef.current) {
          targetOffsetRef.current -= speed;
        }

        // Interpolação suave para clique nos botões (lerp)
        offsetRef.current += (targetOffsetRef.current - offsetRef.current) * 0.08;

        // Loop infinito contínuo e sem costuras
        while (offsetRef.current <= -singleWidth) {
          offsetRef.current += singleWidth;
          targetOffsetRef.current += singleWidth;
        }
        while (offsetRef.current > 0) {
          offsetRef.current -= singleWidth;
          targetOffsetRef.current -= singleWidth;
        }

        if (trackRef.current) {
          trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
        }
      }
      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);

    return () => {
      resizeObserver.disconnect();
      cancelAnimationFrame(animationFrameId);
    };
  }, [displayRepos]);

  useEffect(() => {
    if (!selectedRepo) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedRepo(null);
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedRepo]);

  const handlePrev = () => {
    targetOffsetRef.current += 340;
  };

  const handleNext = () => {
    targetOffsetRef.current -= 340;
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true;
    dragDistanceRef.current = 0;
    startXRef.current = e.clientX;
    dragStartOffsetRef.current = targetOffsetRef.current;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const deltaX = e.clientX - startXRef.current;
    dragDistanceRef.current = Math.abs(deltaX);
    targetOffsetRef.current = dragStartOffsetRef.current + deltaX;
    offsetRef.current = targetOffsetRef.current;
    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
    }
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const handleCardClick = (repo: GitHubRepo) => {
    if (dragDistanceRef.current > 8) return;
    setSelectedRepo(repo);
    setModalImgIdx(0);
  };

  const selectedImages = selectedRepo?.images && selectedRepo.images.length > 0 
    ? selectedRepo.images 
    : (selectedRepo?.image ? [selectedRepo.image] : []);

  const modalColors = selectedRepo?.language ? (langColor[selectedRepo.language] ?? langColor.default) : langColor.default;

  return (
    <section id="projetos" className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 reveal relative group/carousel overflow-hidden">
      <div className="flex items-center gap-4 mb-8 sm:mb-12">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">Projetos em Destaque</h2>
        <Link 
          href="/projetos" 
          className="p-2.5 rounded-full bg-blue-600/10 text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-sm group/link-detail"
          aria-label="Ver todos os projetos detalhados"
        >
          <ArrowIcon className="w-5 h-5 transition-transform group-hover/link-detail:translate-x-0.5" />
        </Link>
      </div>
      
      {/* Setas Laterais Premium */}
      <button
        type="button"
        onClick={handlePrev}
        className="absolute left-4 sm:left-8 top-[60%] -translate-y-1/2 z-30 w-12 h-12 flex items-center justify-center rounded-full bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/40 dark:border-white/10 shadow-2xl opacity-0 group-hover/carousel:opacity-100 transition-all duration-300 hover:scale-110 active:scale-95 text-slate-800 dark:text-white cursor-pointer select-none"
        aria-label="Anterior"
      >
        <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15,18 9,12 15,6" />
        </svg>
      </button>

      <button
        type="button"
        onClick={handleNext}
        className="absolute right-4 sm:right-8 top-[60%] -translate-y-1/2 z-30 w-12 h-12 flex items-center justify-center rounded-full bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/40 dark:border-white/10 shadow-2xl opacity-0 group-hover/carousel:opacity-100 transition-all duration-300 hover:scale-110 active:scale-95 text-slate-800 dark:text-white cursor-pointer select-none"
        aria-label="Próximo"
      >
        <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="9,18 15,12 9,6" />
        </svg>
      </button>

      <div 
        ref={containerRef}
        onMouseEnter={() => { isHoveredRef.current = true; }}
        onMouseLeave={() => { isHoveredRef.current = false; }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="w-full overflow-hidden cursor-grab active:cursor-grabbing select-none"
      >
        <div 
          ref={trackRef}
          className="flex w-max py-6 sm:py-8 will-change-transform"
        >
          {displayRepos.map((repo, idx) => (
            <ProjectCard 
              key={`loop1-${idx}`} 
              repo={repo} 
              set={1} 
              idx={idx} 
              onClick={() => handleCardClick(repo)}
            />
          ))}
          {displayRepos.map((repo, idx) => (
            <ProjectCard 
              key={`loop2-${idx}`} 
              repo={repo} 
              set={2} 
              idx={idx} 
              onClick={() => handleCardClick(repo)}
            />
          ))}
        </div>
      </div>

      {/* Modal de visualização ampliada completa */}
      {selectedRepo && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md"
          onClick={() => setSelectedRepo(null)}
        >
          <div 
            className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh] my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Botão Fechar */}
            <button
              type="button"
              onClick={() => setSelectedRepo(null)}
              className="absolute top-4 right-4 z-30 p-2.5 rounded-full bg-slate-900/70 hover:bg-slate-900 text-white backdrop-blur-md transition-all shadow-lg active:scale-90 cursor-pointer"
              aria-label="Fechar modal"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>

            {/* Imagem Completa (sem corte) */}
            <div className="relative w-full bg-slate-950 flex items-center justify-center min-h-[220px] max-h-[380px] sm:max-h-[420px] overflow-hidden border-b border-slate-200 dark:border-slate-800 shrink-0">
              {selectedImages.length > 0 ? (
                <>
                  <img 
                    src={selectedImages[modalImgIdx]} 
                    alt={`${selectedRepo.name} visualização`}
                    className="max-h-[380px] sm:max-h-[420px] w-full h-full object-contain select-none"
                  />
                  {selectedImages.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setModalImgIdx((prev) => (prev === 0 ? selectedImages.length - 1 : prev - 1));
                        }}
                        className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-slate-950/70 hover:bg-slate-950 text-white flex items-center justify-center backdrop-blur-md transition-all shadow-lg cursor-pointer"
                        aria-label="Imagem anterior"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="15,18 9,12 15,6" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setModalImgIdx((prev) => (prev === selectedImages.length - 1 ? 0 : prev + 1));
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-slate-950/70 hover:bg-slate-950 text-white flex items-center justify-center backdrop-blur-md transition-all shadow-lg cursor-pointer"
                        aria-label="Próxima imagem"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="9,18 15,12 9,6" />
                        </svg>
                      </button>
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex gap-2 px-3 py-1.5 rounded-full bg-slate-950/70 backdrop-blur-md">
                        {selectedImages.map((_, dotI) => (
                          <button
                            key={dotI}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setModalImgIdx(dotI);
                            }}
                            className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                              dotI === modalImgIdx ? 'w-6 bg-blue-400' : 'w-2 bg-white/40 hover:bg-white/70'
                            }`}
                            aria-label={`Ver imagem ${dotI + 1}`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="py-16 text-slate-500 flex flex-col items-center gap-2">
                  <CodeIcon className="w-16 h-16" />
                  <span className="text-sm font-medium">Sem imagem de capa</span>
                </div>
              )}
            </div>

            {/* Descrição e Detalhes Completos */}
            <div className="p-6 sm:p-8 overflow-y-auto space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  {selectedRepo.name}
                </h3>
                {selectedRepo.language && (
                  <span className={`text-xs ${modalColors.bg} ${modalColors.text} px-3 py-1 rounded-full font-bold border border-current/20`}>
                    {selectedRepo.language}
                  </span>
                )}
              </div>

              <div className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {selectedRepo.description ?? 'Projeto desenvolvido por Ranyeri Klennes com foco em arquitetura e soluções técnicas.'}
              </div>

              {selectedRepo.topics && selectedRepo.topics.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {selectedRepo.topics.map((topic) => (
                    <span 
                      key={topic}
                      className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60"
                    >
                      #{topic}
                    </span>
                  ))}
                </div>
              )}

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedRepo(null)}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                >
                  Fechar
                </button>
                <a
                  href={selectedRepo.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-md shadow-blue-500/20 transition-all active:scale-95"
                >
                  <span>Ver no GitHub</span>
                  <ArrowIcon className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
