import React, { lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import "./App.css";
import Carousel from "./components/Carousel";
import Header from "./components/Header";
import Menu from "./components/Menu";
import Footer from "./components/Footer";
import usePageMeta from "./hooks/usePageMeta";

// Code splitting por rota: cada página abaixo vira um chunk próprio.
// A Home permanece no bundle inicial por ser a porta de entrada (LCP).
const WritersPage = lazy(() => import("./components/WritersPage"));
const TextosPage = lazy(() => import("./components/TextosPage"));
const SobrePage = lazy(() => import("./components/SobrePage"));
const EventosPage = lazy(() => import("./components/EventosPage"));
const FotosPage = lazy(() => import("./components/FotosPage"));
import writers from "./data/writers.json";
import { monthlyTexts } from "./data/monthlyTexts";
import { sobreColetivo } from "./data/coletivo";

// Página inicial — composição de revista literária digital
function Home() {
  usePageMeta(
    "Coletivo Literário Kalúnia · Literatura, cultura e eventos em Atibaia e região",
    "Site do Coletivo Literário Kalúnia: textos mensais, escritores, eventos e fotos de Atibaia e região."
  );
  const abertura = [
    "/fotomeio.jpg",
    "/foto2.jpg",
    "/foto3.jpg",
  ].map((src, index) => (
    <img
      src={`${process.env.PUBLIC_URL}${src}`}
      alt={`Registro ${index + 1} do Coletivo Literário Kalúnia`}
      className="carousel-image"
      key={src}
    />
  ));

  const eventosDestaque = Array.from({ length: 4 }, (_, i) => (
    <img
      src={`${process.env.PUBLIC_URL}/images/eventos/${i + 1}.jpg`}
      alt={`Registro de evento do Coletivo Kalúnia ${i + 1}`}
      loading="lazy"
      className="home-evento-foto"
      key={i + 1}
    />
  ));

  return (
    <main id="conteudo-principal">
      {/* Abertura editorial — composição de duas colunas em desktop:
          apresentação textual à esquerda, fotografia à direita */}
      <section className="home-hero container">
        <div className="home-hero-texto">
          <p className="eyebrow">Coletivo Literário Kalúnia · Atibaia e região</p>
          <h1 className="titulo-home" aria-label="BEM - VINDOS(AS)!">
            {/* aria-hidden: as letras espaçadas são puramente decorativas;
                o nome acessível vem do aria-label do h1, evitando que
                leitores de tela soletrarem cada letra. */}
            <span className="titulo-linha" aria-hidden="true">B E M -</span>{" "}
            <span className="titulo-linha" aria-hidden="true">V I N D O S(AS)!</span>
          </h1>
          <p className="home-tagline">
            Site do Coletivo Literário Kalúnia — literatura, cultura e
            comunidade em Atibaia e região.
          </p>
        </div>
        <div className="home-hero-foto">
          <Carousel items={abertura} />
        </div>
      </section>

      {/* Escrita em destaque */}
      <section className="home-section container" aria-labelledby="home-escritores">
        <header className="home-section-header">
          <h2 className="home-section-title" id="home-escritores">
            Escritores e escritoras
          </h2>
          <Link className="home-section-link" to="/escritores">
            Conhecer o coletivo
          </Link>
        </header>
        <ul className="home-writers">
          {writers.map((writer) => (
            <li key={writer.name}>
              <Link className="home-writer" to="/escritores">
                <img
                  src={`${process.env.PUBLIC_URL}${writer.image}`}
                  alt={`Retrato de ${writer.name}`}
                  loading="lazy"
                />
                <span className="home-writer-name">{writer.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Textos do mês */}
      <section className="home-section container" aria-labelledby="home-textos">
        <header className="home-section-header">
          <h2 className="home-section-title" id="home-textos">
            Textos do mês
          </h2>
          <Link className="home-section-link" to="/textos">
            Ler os textos
          </Link>
        </header>
        <ul className="home-months">
          {monthlyTexts.map((month) => (
            <li key={month.id}>
              <Link className="home-month" to="/textos">
                <span className="home-month-name">{month.name}</span>
                <span className="home-month-count">
                  {month.images.length} páginas
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Eventos + sobre o coletivo */}
      <div className="home-split container">
        <section className="home-section" aria-labelledby="home-eventos">
          <header className="home-section-header">
            <h2 className="home-section-title" id="home-eventos">
              Eventos
            </h2>
            <Link className="home-section-link" to="/eventos">
              Ver galeria
            </Link>
          </header>
          <div className="home-eventos">{eventosDestaque}</div>
        </section>

        <section className="home-section" aria-labelledby="home-sobre">
          <header className="home-section-header">
            <h2 className="home-section-title" id="home-sobre">
              Sobre o coletivo
            </h2>
            <Link className="home-section-link" to="/sobre">
              Ler o histórico
            </Link>
          </header>
          <p className="home-sobre-texto">{sobreColetivo.paragrafos[0]}</p>
        </section>
      </div>
    </main>
  );
}

function App() {
  return (
    <Router>
      <a className="skip-link" href="#conteudo-principal">
        Pular para o conteúdo principal
      </a>
      <div className="app-container">
        <Header />
        <Menu />
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/escritores" element={<WritersPage />} />
            <Route path="/textos" element={<TextosPage />} />
            <Route path="/sobre" element={<SobrePage />} />
            <Route path="/eventos" element={<EventosPage />} />
            <Route path="/fotos" element={<FotosPage />} />
          </Routes>
        </Suspense>
        <Footer />
      </div>
    </Router>
  );
}

export default App;