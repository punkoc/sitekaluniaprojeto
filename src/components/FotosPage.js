import React from "react";
import Carousel from "./Carousel";
import "./FotosPage.css";

// Gera dinamicamente os caminhos das imagens
const imagens = Array.from({ length: 29 }, (_, i) => `/images/fotos/foto${i + 1}.jpg`);

const items = imagens.map((src, index) => (
  <figure className="foto-item" key={index}>
    <img
      src={process.env.PUBLIC_URL + src}
      alt={`Foto do coletivo ${index + 1}`}
      loading="lazy"
    />
  </figure>
));

const FotosPage = () => {
  return (
    <main className="fotos-container">
      <header className="page-header">
        <p className="eyebrow">Coletivo Literário Kalúnia</p>
        <h1 className="page-title">Galeria de Fotos</h1>
      </header>

      <section aria-label="Fotos do coletivo">
        <Carousel items={items} />
      </section>
    </main>
  );
};

export default FotosPage;