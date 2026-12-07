import React, { useState, useEffect, useRef } from "react";
import Carousel from "./Carousel";
import "./TextosPage.css";
import { monthlyTexts } from "../data/monthlyTexts";
import usePageMeta from "../hooks/usePageMeta";

/**
 * Textos do Mês: seletor de meses + carrossel de páginas escaneadas.
 *
 * As imagens dos textos literários podem ser ampliadas em um lightbox
 * de leitura (clique/Enter na imagem). Acessibilidade do lightbox:
 * role="dialog", aria-modal, Escape fecha, foco vai para o botão de
 * fechar e é devolvido à imagem de origem, rolagem da página travada.
 */
const TextosPage = () => {
  usePageMeta(
    "Textos do Mês · Coletivo Literário Kalúnia",
    "Textos literários publicados mensalmente pelo Coletivo Literário Kalúnia."
  );
  const [selectedMonth, setSelectedMonth] = useState(monthlyTexts[0] || null);
  const [images, setImages] = useState([]);
  const [zoomedImage, setZoomedImage] = useState(null);
  const lastFocusedRef = useRef(null);
  const zoomCloseRef = useRef(null);

  useEffect(() => {
    if (selectedMonth) {
      const items = selectedMonth.images.map((filename, index) => (
        <div key={filename} className="carousel-item">
          <button
            type="button"
            className="image-zoom-button"
            aria-label={`Ampliar página ${index + 1} de ${selectedMonth.images.length} do texto ${selectedMonth.name}`}
            onClick={(event) => {
              lastFocusedRef.current = event.currentTarget;
              setZoomedImage(filename);
            }}
          >
            <img
              src={`${process.env.PUBLIC_URL}/images/textos/${selectedMonth.folder}/${filename}`}
              alt={`Página ${index + 1} do texto “${selectedMonth.name}” — clique para ampliar`}
              className="carousel-image"
              loading={index === 0 ? "eager" : "lazy"}
              decoding="async"
            />
          </button>
          <div className="image-counter" aria-hidden="true">
            {index + 1} de {selectedMonth.images.length}
          </div>
        </div>
      ));

      setImages(items);
    }
  }, [selectedMonth]);

  // Lightbox de leitura: Escape fecha, foco preso no diálogo e
  // rolagem da página travada enquanto estiver aberto.
  useEffect(() => {
    if (!zoomedImage) return;
    zoomCloseRef.current?.focus();
    document.body.classList.add("lightbox-open");

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setZoomedImage(null);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.classList.remove("lightbox-open");
    };
  }, [zoomedImage]);

  const closeZoom = () => {
    setZoomedImage(null);
    if (lastFocusedRef.current) lastFocusedRef.current.focus();
  };

  return (
    <main id="conteudo-principal" className="textos-container">
      <header className="page-header">
        <p className="eyebrow">Coletivo Literário Kalúnia</p>
        <h1 className="page-title">Textos do Mês</h1>
      </header>

      <div className="month-selector" role="group" aria-label="Selecionar mês">
        {monthlyTexts.map((month) => (
          <button
            key={month.id}
            className={`month-button ${selectedMonth?.id === month.id ? "active" : ""}`}
            aria-pressed={selectedMonth?.id === month.id}
            onClick={() => {
              if (selectedMonth?.id !== month.id) {
                setSelectedMonth(month);
              }
            }}
          >
            {month.name}
          </button>
        ))}
      </div>

      {selectedMonth && (
        <div className="carousel-container">
          <h3>{selectedMonth.name}</h3>
          {images.length > 0 ? (
            // key força reinicialização do carrossel ao trocar de mês
            <Carousel key={selectedMonth.id} items={images} />
          ) : (
            <p className="no-images">Nenhuma imagem encontrada para este mês.</p>
          )}
        </div>
      )}

      {zoomedImage && selectedMonth && (
        <div className="modal-overlay" onClick={closeZoom}>
          <div
            className="text-zoom-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={`Texto ampliado — ${selectedMonth.name}`}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              ref={zoomCloseRef}
              className="modal-close"
              onClick={closeZoom}
              aria-label="Fechar texto ampliado"
            >
              ✕
            </button>
            <img
              src={`${process.env.PUBLIC_URL}/images/textos/${selectedMonth.folder}/${zoomedImage}`}
              alt={`Página ampliada do texto “${selectedMonth.name}”`}
              className="text-zoom-image"
            />
          </div>
        </div>
      )}
    </main>
  );
};

export default TextosPage;