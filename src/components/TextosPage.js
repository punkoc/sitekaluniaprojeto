import React, { useState, useEffect } from "react";
import Carousel from "./Carousel";
import "./TextosPage.css";
import { monthlyTexts } from "../data/monthlyTexts";

const TextosPage = () => {
  const [selectedMonth, setSelectedMonth] = useState(monthlyTexts[0] || null);
  const [images, setImages] = useState([]);

  useEffect(() => {
    if (selectedMonth) {
      const items = selectedMonth.images.map((filename, index) => (
        <div key={filename} className="carousel-item">
          <img
            src={`${process.env.PUBLIC_URL}/images/textos/${selectedMonth.folder}/${filename}`}
            alt={`Texto ${filename.split('.')[0]}`}
            className="carousel-image"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = `${process.env.PUBLIC_URL}/placeholder.png`;
            }}
          />
          <div className="image-counter">
            {index + 1} / {selectedMonth.images.length}
          </div>
        </div>
      ));
      
      setImages(items);
    }
  }, [selectedMonth]);

  return (
    <main id="conteudo-principal" className="textos-container">
      <header className="page-header">
        <p className="eyebrow">Coletivo Literário Kalúnia</p>
        <h1 className="page-title">Textos do Mês</h1>
      </header>
      
      <div className="month-selector">
        {monthlyTexts.map(month => (
          <button
            key={month.id}
            className={`month-button ${selectedMonth?.id === month.id ? 'active' : ''}`}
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
    </main>
  );
};

export default TextosPage;