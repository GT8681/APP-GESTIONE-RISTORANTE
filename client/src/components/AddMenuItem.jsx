import { useState } from 'react';
import API from '../services/api';

const AddMenuItem = ({ onDishAdded }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: 'Primi'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false); // Cambiato in booleano per gestire il popup

  const categories = ['Antipasti', 'Primi', 'Secondi', 'Contorni', 'Bevande', 'Dessert'];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      
      await API.post('/menu', {
        ...formData,
        price: Number(formData.price)
      });

      setSuccess(true); // Attiva la schermata di successo
      setFormData({
        title: '',
        description: '',
        price: '',
        category: 'Primi'
      });

      // Dopo 1.5 secondi avvisa la Dashboard di chiudere il modale
      setTimeout(() => {
        if (onDishAdded) onDishAdded();
      }, 1500);

    } catch (err) {
      setError(err.response?.data?.error || 'Errore durante l\'aggiunta del piatto.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 p-4 bg-white text-center">
      {success ? (
        /* Schermata di successo evidente con icona o grafica chiara */
        <div className="py-4">
          <div className="display-4 text-success mb-3">✅</div>
          <h4 className="fw-bold text-dark">Piatto aggiunto con successo!</h4>
          <p className="text-muted small">Il piatto è ora disponibile nel menu del ristorante.</p>
        </div>
      ) : (
        /* Form di inserimento */
        <>
          <h5 className="fw-bold text-dark mb-3 text-start">Aggiungi Nuovo Piatto al Menu</h5>

          {error && <div className="alert alert-danger py-2 small rounded-3">{error}</div>}

          <form onSubmit={handleSubmit} className="d-flex flex-column gap-3 text-start">
            <div>
              <label className="form-label small fw-semibold text-muted">Titolo Piatto</label>
              <input
                type="text"
                name="title"
                className="form-control bg-light border-0"
                placeholder="Es. Spaghetti alla Carbonara"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label className="form-label small fw-semibold text-muted">Descrizione (Ingredienti)</label>
              <textarea
                name="description"
                className="form-control bg-light border-0"
                placeholder="Es. Guanciale, uova, pecorino romano..."
                rows="2"
                value={formData.description}
                onChange={handleChange}
              ></textarea>
            </div>

            <div className="row g-2">
              <div className="col-6">
                <label className="form-label small fw-semibold text-muted">Prezzo (€)</label>
                <input
                  type="number"
                  step="0.01"
                  name="price"
                  className="form-control bg-light border-0"
                  placeholder="10.00"
                  value={formData.price}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-6">
                <label className="form-label small fw-semibold text-muted">Categoria</label>
                <select
                  name="category"
                  className="form-select bg-light border-0"
                  value={formData.category}
                  onChange={handleChange}
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn text-white py-2.5 fw-semibold rounded-pill mt-2 shadow-sm"
              style={{ backgroundColor: '#7c3aed' }}
            >
              {loading ? 'Salvataggio...' : 'Salva Piatto'}
            </button>
          </form>
        </>
      )}
    </div>
  );
};

export default AddMenuItem;
