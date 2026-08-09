import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { eventService } from '../services/eventService.js';
import { useAuth } from '../context/AuthContext.jsx';
import './Dashboard.css';

// Panel de control con estadisticas de los eventos del usuario
const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await eventService.getStats();
        setStats(data);
      } catch (err) {
        setError('No se pudieron cargar las estadisticas');
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  const cards = stats
    ? [
        { label: 'Eventos totales', value: stats.total, color: 'var(--primary)' },
        { label: 'Programados', value: stats.programados, color: 'var(--accent)' },
        { label: 'Finalizados', value: stats.finalizados, color: 'var(--text-muted)' },
        { label: 'Aforo total', value: stats.aforoTotal, color: 'var(--success)' },
      ]
    : [];

  return (
    <main className="dashboard container">
      <header className="dashboard-head">
        <div>
          <h1>Hola, {user?.name} 👋</h1>
          <p>Este es el resumen de tus eventos</p>
        </div>
        <Link to="/events" className="btn btn-primary">
          Ir a mis eventos
        </Link>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p className="loading-text">Cargando estadisticas...</p>
      ) : (
        <section className="stats-grid">
          {cards.map((c) => (
            <div key={c.label} className="stat-card card">
              <span className="stat-value" style={{ color: c.color }}>
                {c.value}
              </span>
              <span className="stat-label">{c.label}</span>
            </div>
          ))}
        </section>
      )}
    </main>
  );
};

export default Dashboard;
