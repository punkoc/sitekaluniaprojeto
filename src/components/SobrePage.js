import React from "react";
import { Link } from "react-router-dom";
import "./SobrePage.css";
import { sobreColetivo } from "../data/coletivo";

/**
 * Página "Sobre o Coletivo": conteúdo histórico real, agora em fonte
 * única de verdade (src/data/coletivo.js), compartilhada com a Home.
 */
const SobrePage = () => {
  return (
    <main id="conteudo-principal" className="sobre-container">
      <header className="page-header container">
        <p className="eyebrow">Coletivo Literário Kalúnia</p>
        <h1 className="page-title">Sobre o Coletivo Kalúnia</h1>
      </header>

      <article className="sobre-content container">
        <h2 className="sobre-subtitulo">{sobreColetivo.tituloSecao}</h2>
        {sobreColetivo.paragrafos.map((paragrafo, index) => (
          <p className="sobre-texto" key={index}>
            {paragrafo}
          </p>
        ))}
        <footer className="sobre-assinatura">
          {sobreColetivo.assinatura.map((linha, index) => (
            <p key={index}>{linha}</p>
          ))}
        </footer>
      </article>
    </main>
  );
};

export default SobrePage;