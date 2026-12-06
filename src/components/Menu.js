import React, { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import "./Menu.css";

const LINKS = [
  { to: "/", label: "Página Inicial", end: true },
  { to: "/escritores", label: "Escritores/as" },
  { to: "/fotos", label: "Fotos" },
  { to: "/eventos", label: "Eventos" },
  { to: "/textos", label: "Textos do Mês" },
  { to: "/sobre", label: "Sobre o Coletivo" },
];

/**
 * Navegação principal responsiva:
 * - Desktop (>= 900px): barra horizontal fixa (sticky).
 * - Mobile: menu recolhível com botão hambúrguer acessível
 *   (aria-expanded/aria-controls, fecha com ESC e ao navegar,
 *   devolve o foco ao botão de abertura).
 */
const Menu = () => {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);
  const location = useLocation();

  // Fecha o menu mobile sempre que a rota muda
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  // Fecha com ESC e devolve o foco ao botão
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <nav className={`menu${open ? " menu--open" : ""}`} aria-label="Navegação principal">
      <button
        type="button"
        className="menu-toggle"
        ref={buttonRef}
        aria-expanded={open}
        aria-controls="menu-principal"
        onClick={() => setOpen((value) => !value)}
      >
        <span className="menu-toggle-icon" aria-hidden="true" />
        <span>{open ? "Fechar" : "Menu"}</span>
      </button>
      <ul id="menu-principal" className="menu-list">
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