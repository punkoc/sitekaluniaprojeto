import React from "react";
import { NavLink } from "react-router-dom";
import "./Footer.css";

const LINKS = [
  { to: "/", label: "Página Inicial", end: true },
  { to: "/escritores", label: "Escritores/as" },
  { to: "/fotos", label: "Fotos" },
  { to: "/eventos", label: "Eventos" },
  { to: "/textos", label: "Textos do Mês" },
  { to: "/sobre", label: "Sobre o Coletivo" },
];

/**
 * Rodapé institucional: faixa vinho consistente com o masthead,
 * com logotipo, navegação secundária e créditos reais do coletivo.
 */
const Footer = () => {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-brand">
          <img
            src={`${process.env.PUBLIC_URL}/bannerkalunia.png`}
            alt="Coletivo Literário Kalúnia"
            className="footer-logo"
            loading="lazy"
          />
          <p className="footer-tagline">literatura · cultura · Atibaia e região</p>
        </div>
        <nav className="footer-nav" aria-label="Navegação do rodapé">
          <ul>
            {LINKS.map(({ to, label, end }) => (
              <li key={to}>
                <NavLink to={to} end={end}>
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <p className="footer-credits">
          Coletivo Literário Kalúnia · Atibaia — SP · © {year}
        </p>
      </div>
    </footer>
  );
};

export default Footer;