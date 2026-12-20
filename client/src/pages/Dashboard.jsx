import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import AddMenuItem from '../components/AddMenuItem';
import MenuList from '../components/MenuList'; // 👈 Importa il nuovo componente

const Dashboard = () => {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTableNumber, setNewTableNumber] = useState('');
  const [newTableSeats, setNewTableSeats] = useState(4);
  const navigate = useNavigate();
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [showListModal, setShowListModal] = useState(false); // 👈 Stato per il modale di gestione menu

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';

  // Funzione per caricare i tavoli dal backend
  const fetchTables = async () => {
    try {
      setLoading(true);
      const { data } = await API.get('/tables');
      setTables(data);
    } catch (err) {
      setError('Impossibile caricare i tavoli dal server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  // Gestione creazione nuovo tavolo
  const handleCreateTable = async (e) => {
    e.preventDefault();
    try {
      await API.post('/tables', {
        tableNumber: newTableNumber,
        seats: newTableSeats,
        status: 'libero'
      });
      setNewTableNumber('');
      setShowAddModal(false);
      fetchTables();
    } catch (err) {
      setError(err.response?.data?.error || 'Errore durante la creazione del tavolo.');
    }
  };

  // Logout rapido
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }} className="pb-5">
      {/* NAVBAR SUPERIORE */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-4 shadow-sm mb-4">
        <div className="container-fluid">
          <span className="navbar-brand fw-bold" style={{ letterSpacing: '0.5px' }}>
            🍽️ Waiter Companion <span className="text-muted small fs-6">| Sala</span>
          </span>
          <div className="d-flex align-items-center gap-2">
            
            {/* 🔒 PULSANTE AGGIUNGI PIATTO (Solo per Admin) */}
            {isAdmin && (
              <button
                onClick={() => setShowMenuModal(true)}
                className="btn text-white btn-sm rounded-pill px-3 fw-semibold shadow-sm"
                style={{ backgroundColor: '#7c3aed' }}
              >
                + Aggiungi Piatto
              </button>
            )}

            {/* 🔒 PULSANTE GESTISCI MENU / ELIMINA (Solo per Admin) */}
            {isAdmin && (
              <button
                onClick={() => setShowListModal(true)}
                className="btn btn-outline-light btn-sm rounded-pill px-3 fw-semibold shadow-sm"
              >
                📋 Gestisci Menu
              </button>
            )}

            {/* 🪑 PULSANTE AGGIUNGI TAVOLO */}
            <button 
              onClick={() => setShowAddModal(true)}
              className="btn text-white btn-sm fw-semibold rounded-pill px-3 shadow-sm"
              style={{ backgroundColor: '#7c3aed' }}
            >
              + Aggiungi Tavolo
            </button>

            <span className="text-light small ms-2">
              Utente: <strong>{user.username}</strong> ({user.role})
            </span>
            <button 
              onClick={handleLogout} 
              className="btn btn-outline-light btn-sm rounded-pill px-3"
            >
              Esci
            </button>
          </div>
        </div>
      </nav>

      {/* CONTENUTO PRINCIPALE */}
      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold text-dark mb-1">Mappa Tavoli</h2>
            <p className="text-muted small m-0">Seleziona un tavolo per gestire le comande o aprirne uno nuovo.</p>
          </div>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status"></div>
            <p className="text-muted small mt-2">Caricamento tavoli in corso...</p>
          </div>
        ) : (
          <div className="row g-4">
            {tables.map((table) => {
              const isOccupied = table.status === 'occupato';
              return (
                <div key={table._id} className="col-12 col-sm-6 col-md-4 col-lg-3">
                  <div 
                    className="card border-0 shadow-sm rounded-4 p-4 position-relative h-100 text-center"
                    style={{ 
                      cursor: 'pointer',
                      transition: 'transform 0.2s, box-shadow 0.2s',
                      borderTop: `4px solid ${isOccupied ? '#ef4444' : '#10b981'}`
                    }}
                    onClick={() => navigate(`/tables/${table._id}`)}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                  >
                    <div className="mb-3">
                      <span className={`badge rounded-pill px-3 py-1.5 ${isOccupied ? 'bg-danger-subtle text-danger' : 'bg-success-subtle text-success'}`}>
                        {isOccupied ? 'Occupato' : 'Libero'}
                      </span>
                    </div>
                    <h3 className="fw-bold text-dark mb-1">Tavolo {table.tableNumber}</h3>
                    <p className="text-muted small mb-3">Coperti: {table.seats}</p>
                    <div className="mt-auto pt-2 border-top">
                      <span className="text-primary small fw-semibold text-decoration-none">
                        Gestisci Comanda &rarr;
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* MODALE AGGIUNGI TAVOLO */}
      {showAddModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 rounded-4 p-3 shadow">
              <div className="modal-header border-0">
                <h5 className="fw-bold text-dark">Aggiungi Nuovo Tavolo</h5>
                <button type="button" className="btn-close" onClick={() => setShowAddModal(false)}></button>
              </div>
              <form onSubmit={handleCreateTable}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Numero / Nome Tavolo</label>
                    <input 
                      type="text" 
                      className="form-control bg-light border-0 py-2" 
                      placeholder="Es. 1, 12, Terrazza 1"
                      value={newTableNumber}
                      onChange={(e) => setNewTableNumber(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Numero Coperti (Posti a sedere)</label>
                    <input 
                      type="number" 
                      className="form-control bg-light border-0 py-2" 
                      value={newTableSeats}
                      onChange={(e) => setNewTableSeats(e.target.value)}
                      min="1"
                      required
                    />
                  </div>
                </div>
                <div className="modal-footer border-0">
                  <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setShowAddModal(false)}>Annulla</button>
                  <button type="submit" className="btn text-white rounded-pill px-4" style={{ backgroundColor: '#7c3aed' }}>Crea Tavolo</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODALE AGGIUNGI PIATTO AL MENU */}
      {isAdmin && showMenuModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 rounded-4 shadow">
              <div className="modal-header border-0 pb-0">
                <button type="button" className="btn-close ms-auto" onClick={() => setShowMenuModal(false)}></button>
              </div>
              <div className="modal-body pt-0">
                <AddMenuItem onDishAdded={() => setShowMenuModal(false)} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 📋 MODALE GESTIONE / ELIMINAZIONE MENU (Riservato Admin) */}
      {isAdmin && showListModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 rounded-4 shadow">
              <div className="modal-header border-0 pb-0">
                <button type="button" className="btn-close ms-auto" onClick={() => setShowListModal(false)}></button>
              </div>
              <div className="modal-body pt-0">
                <MenuList />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
