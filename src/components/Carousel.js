import React, { useState, useEffect, useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";
import "./Carousel.css";

/**
 * Carrossel compartilhado do site (substitui o react-alice-carousel, sem
 * manutenção ativa). Motor: Embla Carousel 8 — leve (~10 kB), acessível
 * (navegação por teclado nativa dos botões, aria-labels) e com arrasto
 * por mouse/touch habilitado por padrão.
 *
 * Props:
 * - items: array de elementos React (um por slide).
 * - infinite: loop contínuo (padrão true, como no Alice).
 * - showDots / showArrows: controles (padrão true).
 * - onSlideChanged: callback (índice) a cada troca de slide.
 * - className: classe adicional no contêiner raiz.
 */
export default function Carousel({
  items = [],
  infinite = true,
  showDots = true,
  showArrows = true,
  onSlideChanged,
  className = "",
}) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: infinite });
  const [selectedIndex, setSelectedIndex] = useState(0);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    const idx = emblaApi.selectedScrollSnap();
    setSelectedIndex(idx);
    if (onSlideChanged) onSlideChanged(idx);
  }, [emblaApi, onSlideChanged]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  if (items.length === 0) return null;

  const hasMultiple = items.length > 1;

  // Aplica a classe de slide preservando as classes já existentes nos itens.
  const slideItems = items.map((item, i) =>
    React.cloneElement(item, {
      key: item.key ?? i,
      className: `kalunia-slide ${item.props.className || ""}`,
    })
  );

  return (
    <div className={`kalunia-carousel ${className}`}>
      {showArrows && hasMultiple && (
        <button
          type="button"
          className="kalunia-arrow kalunia-arrow--prev"
          aria-label="Slide anterior"
          onClick={() => emblaApi && emblaApi.scrollPrev()}
        >
          ❮
        </button>
      )}

      <div className="kalunia-viewport" ref={emblaRef}>
        <div className="kalunia-container">{slideItems}</div>
      </div>

      {showArrows && hasMultiple && (
        <button
          type="button"
          className="kalunia-arrow kalunia-arrow--next"
          aria-label="Próximo slide"
          onClick={() => emblaApi && emblaApi.scrollNext()}
        >
          ❯
        </button>
      )}

      {showDots && hasMultiple && (
        <div className="kalunia-dots">
          {items.map((_, i) => (
            <button
              type="button"
              key={i}
              className={`kalunia-dot ${i === selectedIndex ? "is-active" : ""}`}
              aria-label={`Ir para o slide ${i + 1} de ${items.length}`}
              aria-current={i === selectedIndex}
              onClick={() => emblaApi && emblaApi.scrollTo(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}