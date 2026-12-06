import React, { useCallback, useEffect, useRef, useState } from "react";
import "./FotosPage.css";
import usePageMeta from "../hooks/usePageMeta";

// Gera dinamicamente os caminhos das imagens (29 fotos reais do coletivo)
const imagens = Array.from({ length: 29 }, (_, i) => `/images/fotos/foto${i + 1}.jpg`);

/**
 * Galeria de Fotos — grid responsivo com lightbox acessível.
 * O lightbox é um dialog modal com foco preso, navegação por setas,
 * fechamento por ESC/botão/sobreposição e devolução de foco ao abrir.
 */
const FotosPage = () => {
  usePageMeta(
    "Fotos · Coletivo Literário Kalúnia",
    "Galeria de fotos do Coletivo Literário Kalúnia: eventos, escritores e momentos do coletivo."
  );
  const [selectedIndex, setSelectedIndex] = useState(null);
  const dialogRef = useRef(null);
  const triggerRef = useRef(null);
  const total = imagens.length;

  const closeLightbox = useCallback(() => {
    setSelectedIndex(null);
    if (triggerRef.current) {
      triggerRef.current.focus();
      triggerRef.current = null;
    }
  }, []);

  const openLightbox = useCallback((index, event) => {
    triggerRef.current = event.currentTarget;
    setSelectedIndex(index);
  }, []);

  const showPrevious = useCallback(() => {
    setSelectedIndex((current) => (current - 1 + total) % total);
  }, [total]);

  const showNext = useCallback(() => {
    setSelectedIndex((current) => (current + 1) % total);
  }, [total]);

  // Teclado e trava de foco enquanto o lightbox está aberto
  useEffect(() => {
    if (selectedIndex === null) return undefined;

    const dialog = dialogRef.current;
    if (dialog) {
      const focusable = dialog.querySelectorAll("button");
      if (focusable.length) focusable[focusable.length - 1].focus();
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        showPrevious();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        showNext();
      } else if (event.key === "Tab" && dialog) {
        // Focus trap simples: alterna entre os botões do dialog
        const focusable = Array.from(dialog.querySelectorAll("button"));
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.classList.add("lightbox-open");
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.classList.remove("lightbox-open");
    };
  }, [selectedIndex, closeLightbox, showPrevious, showNext]);

  return (
    <main id="conteudo-principal" className="fotos-container">
      <header className="page-header">
        <p className="eyebrow">Coletivo Literário Kalúnia</p>
        <h1 className="page-title">Galeria de Fotos</h1>
        <p className="page-intro">
          Registro fotográfico dos encontros, lançamentos e momentos do
          coletivo.
        </p>
      </header>

      <section className="fotos-grid container" aria-label="Fotos do coletivo">
        {imagens.map((src, index) => (
          <button
            type="button"
            className="foto-thumb"
            key={src}
            onClick={(event) => openLightbox(index, event)}
            aria-label={`Ampliar foto ${index + 1} de ${total}`}
          >
            <img
              src={`${process.env.PUBLIC_URL}${src}`}
              alt={`Foto do coletivo ${index + 1}`}
              loading="lazy"
            />
            <span className="foto-numero" aria-hidden="true">
              {index + 1}
            </span>
          </button>
        ))}
      </section>

      {selectedIndex !== null && (
        <div
          className="lightbox-overlay"
          onClick={closeLightbox}
          role="presentation"
        >
          <div
            className="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={`Foto ${selectedIndex + 1} de ${total}`}
            ref={dialogRef}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="lightbox-button lightbox-fechar"
              onClick={closeLightbox}
              aria-label="Fechar galeria"
            >
              ✕
            </button>
            <button
              type="button"
              className="lightbox-button lightbox-anterior"
              onClick={showPrevious}
              aria-label="Foto anterior"
            >
              ‹
            </button>
            <figure className="lightbox-figure">
              <img
                src={`${process.env.PUBLIC_URL}${imagens[selectedIndex]}`}
                alt={`Foto do coletivo ${selectedIndex + 1}`}
              />
              <figcaption className="lightbox-legenda">
                Foto {selectedIndex + 1} de {total}
              </figcaption>
            </figure>
            <button
              type="button"
              className="lightbox-button lightbox-proxima"
              onClick={showNext}
              aria-label="Próxima foto"
            >
              ›
            </button>
          </div>
        </div>
      )}
    </main>
  );
};

export default FotosPage;