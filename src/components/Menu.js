import React from "react";
import { NavLink } from "react-router-dom";
import "./Menu.css";

const LINKS = [
  { to: "/", label: "Página Inicial", end: true },
  { to: "/escritores", label: "Escritores/as" },
  { to: "/fotos", label: "Fotos" },
  { to: "/eventos", label: "Eventos" },
  { to: "/textos", label: "Textos do Mês" },
  { to: "/sobre", label: "Sobre o Coletivo" },
];

const Menu = () => {
  return (
    <nav className="menu" aria-label="Navegação principal">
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
  );
};

export default Menu;