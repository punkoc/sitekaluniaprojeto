import React, { useState, } from "react";
import Carousel from "./Carousel";
import "./EventosPage.css";
import usePageMeta from "../hooks/usePageMeta";

const totalFotos = 29; // Quantidade de fotos numeradas (1.jpg, 2.jpg, ...)

const EventosPage = () => {
  usePageMeta(
    "Eventos · Coletivo Literário Kalúnia",
    "Registros fotográficos dos eventos do Coletivo Literário Kalúnia."
  );
  const [classes, setClasses] = useState({});

  const handleImageLoad = (index, e) => {
    const img = e.target;
    const isVertical = img.naturalHeight > img.naturalWidth;
    setClasses((prev) => ({
      ...prev,
      [index]: isVertical ? "vertical" : "horizontal",
    }));
  };

  const items = Array.from({ length: totalFotos }, (_, i) => (
    <figure className="carousel-item-evento" key={i}>
      <img
        src={`${process.env.PUBLIC_URL}/images/eventos/${i + 1}.jpg`}
        alt={`Registro do evento ${i + 1}`}
        className={`foto-evento ${classes[i] || ""}`}
        onLoad={(e) => handleImageLoad(i, e)}
        loading="lazy"
      />
    </figure>
  ));

  return (
    <main id="conteudo-principal" className="eventos-container">
      <header className="page-header">
        <p className="eyebrow">Coletivo Literário Kalúnia</p>
        <h1 className="page-title">Eventos do Coletivo</h1>
        <p className="page-intro">
          Lançamento do livro "Salada Literária" do escritor <strong>Georges Elia Zaki.</strong>{" "}
          <span className="highlight"></span>
        </p>
      </header>

      <section aria-label="Fotos dos eventos">
        <Carousel items={items} />
      </section>
    </main>
  );
};

export default EventosPage;