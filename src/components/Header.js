import React from "react";
import "./Header.css";

const Header = () => {
  return (
    <header className="header">
      <div className="header-content">
        <img
          src={`${process.env.PUBLIC_URL}/bannerkalunia.png`}
          alt="Logo do Coletivo Literário Kalúnia"
          className="logo"
        />
        <h1>Coletivo Literário Kalúnia</h1>
        <p className="header-kicker">literatura · cultura · Atibaia e região</p>
      </div>
    </header>
  );
};

export default Header;