import React from "react";
import "./Header.css";

/**
 * Masthead compacto: logotipo original do coletivo como elemento
 * principal (ele já contém o nome completo — o <h1> textual é
 * mantido apenas para SEO/acessibilidade, visualmente oculto).
 */
const Header = () => {
  return (
    <header className="header">
      <div className="header-content">
        <a className="header-logo-link" href="/" aria-label="Coletivo Literário Kalúnia — página inicial">
          <img
            src={`${process.env.PUBLIC_URL}/bannerkalunia.png`}
            alt=""
            className="logo"
          />
        </a>
        <h1 className="visually-hidden">Coletivo Literário Kalúnia</h1>
        <p className="header-kicker" aria-hidden="true">
          literatura · cultura · Atibaia e região
        </p>
      </div>
    </header>
  );
};

export default Header;