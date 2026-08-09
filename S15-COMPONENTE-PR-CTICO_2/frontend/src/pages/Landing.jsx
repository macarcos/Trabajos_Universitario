import { Link } from 'react-router-dom';
import './Landing.css';

// Pantalla principal publica (landing)
const Landing = () => {
  return (
    <main className="landing">
      <section className="hero container">
        <span className="hero-eyebrow">Plataforma de gestion de eventos</span>
        <h1 className="hero-title">
          Organiza tus eventos <br />
          <span className="hero-accent">sin complicaciones</span>
        </h1>
        <p className="hero-lead">
          Crea, edita y controla conferencias, talleres y conciertos desde un
          solo lugar. Todo lo que necesitas para llevar tus eventos al siguiente
          nivel.
        </p>
        <div className="hero-cta">
          <Link to="/register" className="btn btn-primary">
            Comenzar gratis
          </Link>
          <Link to="/login" className="btn btn-ghost">
            Ya tengo cuenta
          </Link>
        </div>

        <div className="hero-stats">
          <div className="hero-stat">
            <div className="hero-stat-value">6</div>
            <div className="hero-stat-label">Categorias de eventos</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat-value">100%</div>
            <div className="hero-stat-label">Datos protegidos</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat-value">24/7</div>
            <div className="hero-stat-label">Acceso a tu panel</div>
          </div>
        </div>
      </section>

      <section className="features container">
        <div className="feature card">
          <span className="feature-icon">🗂️</span>
          <h3>Gestion completa</h3>
          <p>Crea y administra todos tus eventos con un CRUD sencillo y rapido.</p>
        </div>
        <div className="feature card">
          <span className="feature-icon">🔒</span>
          <h3>Seguro con JWT</h3>
          <p>Tus datos protegidos con autenticacion mediante tokens seguros.</p>
        </div>
        <div className="feature card">
          <span className="feature-icon">📊</span>
          <h3>Panel de control</h3>
          <p>Visualiza estadisticas de tus eventos en un dashboard claro.</p>
        </div>
      </section>
    </main>
  );
};

export default Landing;