import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import API from '../services/api';

const ACTIVE_KITCHEN_STATUSES = ['in_cucina', 'pronto'];

const STATUS_BADGE = {
  in_cucina: { label: 'In Cucina', className: 'text-bg-warning text-dark' },
  pronto: { label: 'Pronto', className: 'text-bg-success' },
};

const ComandeCucina = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');

  const fetchKitchenOrders = async () => {
    try {
      setError('');
      const { data } = await API.get('/orders');
      const list = Array.isArray(data) ? data : data?.orders || [];

      const kitchenOrders = list
        .filter((order) => ACTIVE_KITCHEN_STATUSES.includes(order.status))
        .sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));

      setOrders(kitchenOrders);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          'Errore durante il caricamento delle comande in cucina.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKitchenOrders();
  }, []);

  const handleChangeStatus = async (orderId, nextStatus) => {
    try {
      setError('');
      setUpdatingId(orderId);

      const { data } = await API.patch(`/orders/${orderId}/status`, {
        status: nextStatus,
      });

      const updated = data?.updatedOrder || data?.order || { status: nextStatus };

      setOrders((prev) =>
        prev
          .map((item) =>
            item._id === orderId
              ? { ...item, ...updated, status: updated.status || nextStatus }
              : item
          )
          .filter((item) => ACTIVE_KITCHEN_STATUSES.includes(item.status))
      );
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Errore durante l'aggiornamento dello stato della comanda."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }} className="pb-5">
      <Navbar />
      <div className="container mt-4">
        <div className="p-4 p-md-5 mb-4 bg-light rounded-3 shadow-sm border-start border-danger border-5 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div>
            <h1 className="display-6 fw-bold text-danger mb-1">Schermata Cucina</h1>
            <p className="text-muted fs-6 m-0">
              Comande attive inviate dai camerieri da preparare e completare.
            </p>
          </div>
          <button
            type="button"
            onClick={fetchKitchenOrders}
            disabled={loading}
            className="btn btn-outline-dark rounded-pill px-4 fw-semibold align-self-start align-self-md-center"
          >
            {loading ? 'Aggiornamento...' : 'Aggiorna Comande'}
          </button>
        </div>

        {error && <div className="alert alert-danger py-2 small rounded-3">{error}</div>}

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-danger" role="status"></div>
            <p className="text-muted small mt-2">Caricamento comande...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
            <p className="text-muted fs-5 m-0">
              Nessuna comanda in preparazione al momento.
            </p>
          </div>
        ) : (
          <div className="row g-4">
            {orders.map((order) => {
              const badge = STATUS_BADGE[order.status] || {
                label: order.status,
                className: 'text-bg-secondary',
              };
              const isUpdating = updatingId === order._id;

              return (
                <div key={order._id} className="col-12 col-md-6 col-lg-4">
                  <div className="card border-0 shadow-sm rounded-4 h-100 bg-white d-flex flex-column">
                    <div className="card-header bg-white border-bottom pt-3 pb-2 d-flex justify-content-between align-items-center">
                      <div>
                        <span className="fw-bold fs-5 text-dark">
                          Tavolo {order.tableNumber}
                        </span>
                        {order.createdAt && (
                          <small className="text-muted d-block">
                            {new Date(order.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </small>
                        )}
                      </div>
                      <span className={`badge rounded-pill px-3 py-2 ${badge.className}`}>
                        {badge.label}
                      </span>
                    </div>

                    <div className="card-body flex-grow-1">
                      <ul className="list-group list-group-flush">
                        {(order.items || []).map((item, idx) => {
                          const title =
                            typeof item.menuItem === 'object' && item.menuItem !== null
                              ? item.menuItem.title
                              : 'Piatto';
                          return (
                            <li
                              key={item._id || idx}
                              className="list-group-item px-0 d-flex justify-content-between align-items-center"
                            >
                              <span className="fw-semibold text-dark">{title}</span>
                              <span className="badge text-bg-dark rounded-pill px-3">
                                x{item.quantity}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    <div className="card-footer bg-white border-top-0 pt-0 pb-3">
                      {order.status === 'in_cucina' && (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => handleChangeStatus(order._id, 'pronto')}
                          className="btn btn-success w-100 rounded-pill py-2 fw-semibold"
                        >
                          {isUpdating ? 'Aggiornamento...' : 'Segna Pronto ✓'}
                        </button>
                      )}

                      {order.status === 'pronto' && (
                        <div className="text-center text-success fw-semibold small py-2 bg-success bg-opacity-10 rounded-pill">
                          Pronto per il servizio al tavolo
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ComandeCucina;