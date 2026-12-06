import React, { useState, useEffect, useRef } from "react";
import "./WritersPage.css";
import writers from "../data/writers.json";

/**
 * Página de escritores/as: grade editorial de cards com modal de bio.
 * Acessibilidade do modal: role="dialog", aria-modal, fechamento por
 * Escape, foco preso dentro do diálogo e devolvido ao card de origem.
 */
const WritersPage = () => {
  const [selectedWriter, setSelectedWriter] = useState(null);
  const [lastFocused, setLastFocused] = useState(null);
  const modalRef = useRef(null);
  const closeButtonRef = useRef(null);

  const handleOpenModal = (writer, event) => {
    setLastFocused(event.currentTarget);
    setSelectedWriter(writer);
  };

  const handleCloseModal = () => {
    setSelectedWriter(null);
    if (lastFocused) lastFocused.focus();
  };

  // Escape fecha o modal; Tab circula dentro do diálogo (focus trap básico)
  useEffect(() => {
    if (!selectedWriter) return;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        handleCloseModal();
        return;
      }
      if (event.key !== "Tab") return;
      const focusables = modalRef.current?.querySelectorAll(
        'button, a[href], [tabindex]:not([tabindex="-1"])'
      );
      if (!focusables || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedWriter]);

  return (
    <main id="conteudo-principal" className="writers-container">
      <header className="page-header container">
        <p className="eyebrow">Coletivo Literário Kalúnia</p>
        <h1 className="page-title">Conheça nossos/as escritores/as</h1>
      </header>

      <section className="writers-grid container" aria-label="Escritores e escritoras do coletivo">
        {writers.map((writer, index) => (
          <div
            className="writer-card"
            key={index}
            role="button"
            tabIndex={0}
            aria-haspopup="dialog"
            onClick={(event) => handleOpenModal(writer, event)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                handleOpenModal(writer, event);
              }
            }}
          >
            <img
              src={process.env.PUBLIC_URL + writer.image}
              alt={`Retrato de ${writer.name}`}
              className="writer-image"
              loading="lazy"
            />
            <p className="writer-name">{writer.name}</p>
          </div>
        ))}
      </section>

      {selectedWriter && (
        <div
          className="modal-overlay"
          onClick={handleCloseModal}
          role="dialog"
          aria-modal="true"
          aria-label={`Biografia de ${selectedWriter.name}`}
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <img
              src={process.env.PUBLIC_URL + selectedWriter.image}
              alt={`Retrato de ${selectedWriter.name}`}
              className="modal-image"
            />
            <div
              className="modal-bio"
              dangerouslySetInnerHTML={{ __html: selectedWriter.bio }}
            />
            <button
              ref={closeButtonRef}
              className="close-button"
              onClick={handleCloseModal}
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </main>
  );
};

export default WritersPage;