import { useState, useEffect } from 'react';
import API from '../services/api';

const MenuList = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Stati per la gestione della modifica
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({ title: '', description: '', price: '', category: 'Primi' });
  const categories = ['Antipasti', 'Primi', 'Secondi', 'Contorni', 'Bevande', 'Dessert'];

  const fetchMenu = async () => {
    try {
      setLoading(true);
      const { data } = await API.get('/menu');
      setMenuItems(data);
    } catch (err) {
      setError('Errore durante il caricamento del menu.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Sei sicuro di voler eliminare questo piatto dal menu?')) return;
    try {
      setError('');
      setSuccess('');
      await API.delete(`/menu/${id}`);
      setSuccess('Piatto eliminato con successo!');
      fetchMenu();
    } catch (err) {
      setError(err.response?.data?.error || 'Errore durante l\'eliminazione del piatto.');
    }
  };

  // Apre il modale di modifica precompilando i campi
  const handleEditClick = (item) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      description: item.description || '',
      price: item.price,
      category: item.category
    });
  };

  // Invia i dati aggiornati al backend
  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setSuccess('');
      await API.put(`/menu/${editingItem._id}`, {
        ...formData,
        price: Number(formData.price)
      });
      setSuccess('Piatto aggiornato con successo!');
      setEditingItem(null); // Chiude il modale di modifica
      fetchMenu();
    } catch (err) {
      setError(err.response?.data?.error || 'Errore durante l\'aggiornamento.');
    }
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold text-dark m-0">Gestione Menu Ristorante</h4>
        <span className="badge bg-purple-subtle text-purple px-3 py-2 rounded-pill">
          Totale piatti: {menuItems.length}
        </span>
      </div>

      {error && <div className="alert alert-danger py-2 small rounded-3">{error}</div>}
      {success && <div className="alert alert-success py-2 small rounded-3">{success}</div>}

      {loading ? (
        <div className="text-center py-4">
          <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
          <span className="text-muted small ms-2">Caricamento menu...</span>
        </div>
      ) : menuItems.length === 0 ? (
        <p className="text-muted text-center py-4">Nessun piatto presente nel menu. Aggiungine uno!</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th className="py-3">Titolo</th>
                <th className="py-3">Categoria</th>
                <th className="py-3">Prezzo</th>
                <th className="py-3 text-end">Azioni</th>
              </tr>
            </thead>
            <tbody>
              {menuItems.map((item) => (
                <tr key={item._id}>
                  <td className="fw-semibold text-dark">
                    {item.title}
                    {item.description && (
                      <div className="text-muted small fw-normal text-truncate" style={{ maxWidth: '250px' }}>
                        {item.description}
                      </div>
                    )}
                  </td>
                  <td>
                    <span className="badge bg-light text-dark border px-2.5 py-1">
                      {item.category}
                    </span>
                  </td>
                  <td className="fw-bold text-success">€{Number(item.price).toFixed(2)}</td>
                  <td className="text-end">
                    <button
                      onClick={() => handleEditClick(item)}
                      className="btn btn-outline-primary btn-sm rounded-pill px-3 me-2"
                    >
                      Modifica
                    </button>
                    <button
                      onClick={() => handleDelete(item._id)}
                      className="btn btn-outline-danger btn-sm rounded-pill px-3"
                    >
                      Elimina
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* MODALE DI MODIFICA PIATTO */}
      {editingItem && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 rounded-4 shadow p-3">
              <div className="modal-header border-0 pb-0">
                <h5 className="fw-bold text-dark">Modifica Piatto</h5>
                <button type="button" className="btn-close" onClick={() => setEditingItem(null)}></button>
              </div>
              <form onSubmit={handleUpdateSubmit} className="modal-body d-flex flex-column gap-3">
                <div>
                  <label className="form-label small fw-semibold text-muted">Titolo Piatto</label>
                  <input
                    type="text"
                    className="form-control bg-light border-0"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="form-label small fw-semibold text-muted">Descrizione</label>
                  <textarea
                    className="form-control bg-light border-0"
                    rows="2"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  ></textarea>
                </div>
                <div className="row g-2">
                  <div className="col-6">
                    <label className="form-label small fw-semibold text-muted">Prezzo (€)</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-control bg-light border-0"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold text-muted">Categoria</label>
                    <select
                      className="form-select bg-light border-0"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="d-flex justify-content-end gap-2 mt-3">
                  <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setEditingItem(null)}>Annulla</button>
                  <button type="submit" className="btn text-white rounded-pill px-4" style={{ backgroundColor: '#7c3aed' }}>Salva Modifiche</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MenuList;
