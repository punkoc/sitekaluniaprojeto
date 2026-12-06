import React, { useState, } from "react";
import Carousel from "./Carousel";
import "./EventosPage.css";

const totalFotos = 29; // Quantidade de fotos numeradas (1.jpg, 2.jpg, ...)

const EventosPage = () => {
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
    <div className="carousel-item-evento" key={i}>
      <img
        src={`${process.env.PUBLIC_URL}/images/eventos/${i + 1}.jpg`}
        alt={`Evento ${i + 1}`}
        className={`foto-evento ${classes[i] || ""}`}
        onLoad={(e) => handleImageLoad(i, e)}
      />
    </div>
  ));

  return (
    <div className="eventos-container">
      <h2>Eventos do Coletivo</h2>
      <p>
        Lançamento do livro "Salada Literária" do escritor <strong>Georges Elia Zaki.</strong>{" "}
        <span className="highlight"></span>
      </p>

      <Carousel items={items} />
    </div>
  );
};

export default EventosPage;