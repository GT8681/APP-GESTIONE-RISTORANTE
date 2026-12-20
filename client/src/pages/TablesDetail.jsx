import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../services/api';

const TableDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [table, setTable] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [activeOrder, setActiveOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sendingToKitchen, setSendingToKitchen] = useState(false);
  const [isAddingMore, setIsAddingMore] = useState(false);
  const [showConfirmBillModal, setShowConfirmBillModal] = useState(false);
  const [closingBill, setClosingBill] = useState(false);
  const [paidModalData, setPaidModalData] = useState(null); // { tableNumber, total }
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const alreadySentToKitchen = ['in_cucina', 'pronto', 'servito'].includes(
    activeOrder?.status
  );

  const isLocked = alreadySentToKitchen && !isAddingMore;

  const fetchTableData = async () => {
    try {
      setLoading(true);
      const tableRes = await API.get(`/tables/${id}`);
      const menuRes = await API.get('/menu');

      setTable(tableRes.data.table || tableRes.data);
      setActiveOrder(tableRes.data.activeOrder || null);
      setMenuItems(menuRes.data);
      setIsAddingMore(false);
    } catch (err) {
      setError('Errore durante il caricamento dei dati del tavolo.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTableData();
  }, [id]);

  const handleEnableAddMore = () => {
    setError('');
    setSuccess('');
    setIsAddingMore(true);
  };

  const handleAddDishToOrder = async (dish) => {
    try {
      setError('');
      setSuccess('');

      if (isLocked) {
        setError('Clicca su "Aggiungi altri piatti" per integrare la comanda.');
        return;
      }

      if (!table) {
        setError('Dati del tavolo non ancora caricati.');
        return;
      }

      const itemsPayload = [
        {
          menuItem: dish._id || dish.id,
          quantity: 1,
        },
      ];

      const price = Number(dish.price || 0);

      const payload = {
        tableNumber: table.tableNumber,
        items: itemsPayload,
        totalAmount: price,
      };

      const res = await API.post('/orders', payload);
      const savedOrder = res.data?.newOrder || res.data?.order;

      setActiveOrder((prevOrder) => {
        const existingItems = prevOrder?.items || [];
        const dishId = dish._id || dish.id;

        const itemIndex = existingItems.findIndex((i) => {
          const itemDishId =
            typeof i.menuItem === 'object' && i.menuItem !== null
              ? i.menuItem._id || i.menuItem.id
              : i.menuItem;
          return String(itemDishId) === String(dishId);
        });

        let updatedItems;
        if (itemIndex > -1) {
          updatedItems = [...existingItems];
          updatedItems[itemIndex] = {
            ...updatedItems[itemIndex],
            quantity: Number(updatedItems[itemIndex].quantity || 1) + 1,
          };
        } else {
          updatedItems = [...existingItems, { menuItem: dish, quantity: 1 }];
        }

        const newTotal = updatedItems.reduce((acc, curr) => {
          const dishObj =
            typeof curr.menuItem === 'object' && curr.menuItem !== null
              ? curr.menuItem
              : {};
          const p = Number(dishObj.price || 0);
          const q = Number(curr.quantity || 1);
          return acc + p * q;
        }, 0);

        return {
          ...prevOrder,
          ...(savedOrder?._id && { _id: savedOrder._id }),
          status: savedOrder?.status || prevOrder?.status || 'in_attesa',
          items: updatedItems,
          totalAmount: Number(newTotal.toFixed(2)),
        };
      });

      setTable((prev) => (prev ? { ...prev, status: 'occupato' } : prev));
      setSuccess('Piatto aggiunto alla comanda con successo!');
    } catch (err) {
      console.error('Errore catturato:', err);
      setError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Errore durante l'aggiunta del piatto."
      );
    }
  };

  const handleUpdateQuantity = (orderItem, delta) => {
    try {
      setError('');
      setSuccess('');

      if (isLocked) {
        setError('Clicca su "Aggiungi altri piatti" per modificare le quantità.');
        return;
      }

      const dishId =
        typeof orderItem.menuItem === 'object' && orderItem.menuItem !== null
          ? orderItem.menuItem._id || orderItem.menuItem.id
          : orderItem.menuItem;

      setActiveOrder((prevOrder) => {
        if (!prevOrder || !prevOrder.items) return prevOrder;

        const updatedItems = prevOrder.items
          .map((i) => {
            const itemDishId =
              typeof i.menuItem === 'object' && i.menuItem !== null
                ? i.menuItem._id || i.menuItem.id
                : i.menuItem;

            if (String(itemDishId) === String(dishId)) {
              const newQty = Number(i.quantity || 1) + delta;
              return { ...i, quantity: newQty > 0 ? newQty : 0 };
            }
            return i;
          })
          .filter((i) => i.quantity > 0);

        const newTotal = updatedItems.reduce((acc, curr) => {
          const dishObj =
            typeof curr.menuItem === 'object' && curr.menuItem !== null
              ? curr.menuItem
              : {};
          const p = Number(dishObj.price || 0);
          const q = Number(curr.quantity || 1);
          return acc + p * q;
        }, 0);

        return {
          ...prevOrder,
          items: updatedItems,
          totalAmount: Number(newTotal.toFixed(2)),
        };
      });
    } catch (err) {
      console.error("Errore durante l'aggiornamento della quantità:", err);
      setError("Errore nell'aggiornare la quantità.");
    }
  };

  const orderTotal =
    activeOrder?.items?.reduce((acc, curr) => {
      const dishObj =
        typeof curr.menuItem === 'object' && curr.menuItem !== null
          ? curr.menuItem
          : {};
      const price = Number(dishObj.price ?? curr.price ?? 0);
      const qty = Number(curr.quantity || 1);
      return acc + price * qty;
    }, 0) ?? Number(activeOrder?.totalAmount || 0);

  const handleSendToKitchen = async () => {
    try {
      setError('');
      setSuccess('');

      if (!activeOrder || !activeOrder.items || activeOrder.items.length === 0) {
        setError('Nessun piatto presente nella comanda da inviare in cucina.');
        return;
      }

      setSendingToKitchen(true);

      const formattedItems = activeOrder.items.map((item) => ({
        menuItem:
          typeof item.menuItem === 'object' && item.menuItem !== null
            ? item.menuItem._id || item.menuItem.id
            : item.menuItem,
        quantity: Number(item.quantity || 1),
      }));

      const totalAmount = Number(orderTotal.toFixed(2));
      let orderId = activeOrder._id || activeOrder.id;

      if (!orderId) {
        const createRes = await API.post('/orders', {
          tableNumber: table?.tableNumber,
          items: formattedItems,
          totalAmount,
        });
        const createdOrder =
          createRes.data?.newOrder || createRes.data?.order || createRes.data;
        orderId = createdOrder?._id || createdOrder?.id;
      }

      if (!orderId) {
        throw new Error("Impossibile recuperare l'ID dell'ordine da inviare in cucina.");
      }

      const res = await API.patch(`/orders/${orderId}/send-kitchen`, {
        tableNumber: table?.tableNumber,
        items: formattedItems,
        totalAmount,
      });

      const updated = res.data?.updatedOrder || res.data?.order || res.data;

      setActiveOrder((prev) => ({
        ...prev,
        ...updated,
        status: updated?.status || 'in_cucina',
        totalAmount,
        items: Array.isArray(updated?.items)
          ? updated.items.map((item, idx) => ({
              ...item,
              menuItem:
                typeof item.menuItem === 'object' && item.menuItem !== null
                  ? item.menuItem
                  : prev?.items?.[idx]?.menuItem || item.menuItem,
            }))
          : prev?.items || [],
      }));

      setTable((prev) => (prev ? { ...prev, status: 'occupato' } : prev));
      setIsAddingMore(false);
      setSuccess('Comanda inviata in cucina con successo!');
    } catch (err) {
      console.error('Errore invio in cucina:', err);
      setError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          err.message ||
          "Errore durante l'invio della comanda in cucina."
      );
    } finally {
      setSendingToKitchen(false);
    }
  };

  // Apre il modale di conferma conto (niente window.confirm)
  const handleOpenCloseBillModal = () => {
    setError('');
    setShowConfirmBillModal(true);
  };

  // Conferma incasso, chiude il conto sul backend e apre il modale con spunta verde
  const handleConfirmCloseTable = async () => {
    try {
      setClosingBill(true);
      setError('');

      const paidAmount = Number(orderTotal.toFixed(2));
      await API.post(`/tables/${id}/close`);

      setShowConfirmBillModal(false);
      setActiveOrder(null);
      setTable((prev) => (prev ? { ...prev, status: 'libero' } : prev));
      setPaidModalData({
        tableNumber: table?.tableNumber,
        total: paidAmount,
      });
    } catch (err) {
      setShowConfirmBillModal(false);
      setError(err.response?.data?.error || 'Errore durante la chiusura del tavolo.');
    } finally {
      setClosingBill(false);
    }
  };

  const handleGoToDashboardAfterPayment = () => {
    setPaidModalData(null);
    navigate('/dashboard');
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status"></div>
        <p className="text-muted small mt-2">Caricamento comanda...</p>
      </div>
    );
  }

  const categories = ['Antipasti', 'Primi', 'Secondi', 'Contorni', 'Bevande', 'Dessert'];

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }} className="pb-5">
      <nav className="navbar navbar-dark bg-dark px-4 shadow-sm mb-4">
        <div className="container-fluid">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="btn btn-outline-light btn-sm rounded-pill px-3"
          >
            &larr; Torna alla Mappa
          </button>
          <span className="navbar-brand fw-bold fs-5">
            Tavolo {table?.tableNumber}{' '}
            <span className="text-muted small">({table?.seats} coperti)</span>
            {table?.status && (
              <span
                className={`badge rounded-pill ms-2 fs-6 ${
                  table.status === 'occupato' ? 'text-bg-danger' : 'text-bg-success'
                }`}
              >
                {table.status}
              </span>
            )}
          </span>
          <button
            type="button"
            onClick={handleOpenCloseBillModal}
            className="btn btn-outline-danger btn-sm rounded-pill px-3"
          >
            Chiudi Conto &amp; Libera
          </button>
        </div>
      </nav>

      <div className="container">
        {error && <div className="alert alert-danger py-2 small">{error}</div>}
        {success && <div className="alert alert-success py-2 small">{success}</div>}

        <div className="row g-4">
          {/* COLONNA SINISTRA: MENU */}
          <div className="col-12 col-lg-7">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="fw-bold text-dark m-0">Menu del Ristorante</h4>
                {isLocked && (
                  <span className="badge text-bg-secondary rounded-pill px-3 py-2">
                    Comanda bloccata
                  </span>
                )}
                {isAddingMore && (
                  <span className="badge text-bg-primary rounded-pill px-3 py-2">
                    Aggiunta piatti attiva
                  </span>
                )}
              </div>

              {categories.map((cat) => {
                const itemsInCat = menuItems.filter((item) => item.category === cat);
                if (itemsInCat.length === 0) return null;

                return (
                  <div key={cat} className="mb-4">
                    <h6 className="text-uppercase text-muted fw-bold small border-bottom pb-2 mb-3">
                      {cat}
                    </h6>
                    <div className="d-flex flex-column gap-2">
                      {itemsInCat.map((dish) => (
                        <div
                          key={dish._id}
                          className="d-flex justify-content-between align-items-center p-3 bg-light rounded-3"
                          style={{ opacity: isLocked ? 0.65 : 1 }}
                        >
                          <div>
                            <h6 className="fw-bold text-dark m-0">{dish.title}</h6>
                            <small className="text-muted">{dish.description}</small>
                            <div className="fw-semibold text-success small mt-1">
                              €{Number(dish.price).toFixed(2)}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={isLocked}
                            onClick={() => handleAddDishToOrder(dish)}
                            className="btn text-white btn-sm rounded-pill px-3 fw-semibold shadow-sm"
                            style={{
                              backgroundColor: isLocked ? '#9ca3af' : '#7c3aed',
                              cursor: isLocked ? 'not-allowed' : 'pointer',
                            }}
                          >
                            {isLocked ? 'Bloccato' : '+ Aggiungi'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* COLONNA DESTRA: COMANDA ATTIVA */}
          <div className="col-12 col-lg-5">
            <div
              className="card border-0 shadow-sm rounded-4 p-4 bg-white sticky-top"
              style={{ top: '20px' }}
            >
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="fw-bold text-dark m-0">Comanda Attiva</h4>
                {activeOrder?.status && (
                  <span
                    className={`badge rounded-pill ${
                      alreadySentToKitchen ? 'text-bg-success' : 'text-bg-warning text-dark'
                    }`}
                  >
                    {activeOrder.status}
                  </span>
                )}
              </div>

              {alreadySentToKitchen && !isAddingMore && (
                <div className="alert alert-success py-2 px-3 small rounded-3 mb-3">
                  <strong>Comanda inviata in cucina.</strong> Puoi aggiungere altri piatti
                  clicca su &ldquo;Aggiungi altri piatti&rdquo; e poi reinviare.
                </div>
              )}

              {isAddingMore && (
                <div className="alert alert-info py-2 px-3 small rounded-3 mb-3">
                  Stai aggiungendo piatti extra alla comanda: quando hai finito clicca su{' '}
                  <strong>Invia Nuova Comanda in Cucina</strong>.
                </div>
              )}

              {!activeOrder || !activeOrder.items || activeOrder.items.length === 0 ? (
                <p className="text-muted text-center py-4">
                  Nessun piatto ordinato per questo tavolo.
                </p>
              ) : (
                <>
                  <div
                    className="d-flex flex-column gap-2 mb-4"
                    style={{ maxHeight: '350px', overflowY: 'auto' }}
                  >
                    {activeOrder.items.map((orderItem, index) => {
                      const dish = orderItem.menuItem || {};
                      const dishTitle = dish.title || 'Piatto';
                      const dishPrice = Number(dish.price || 0);

                      return (
                        <div
                          key={index}
                          className="d-flex justify-content-between align-items-center border-bottom pb-2"
                        >
                          <div>
                            <span className="fw-bold text-dark">{dishTitle}</span>
                            <div className="text-muted small">
                              €{dishPrice.toFixed(2)} cad.
                            </div>
                          </div>

                          <div className="d-flex align-items-center gap-2">
                            <button
                              type="button"
                              disabled={isLocked}
                              onClick={() => handleUpdateQuantity(orderItem, -1)}
                              className="btn btn-sm btn-outline-secondary rounded-circle"
                              style={{
                                width: '26px',
                                height: '26px',
                                padding: '0',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              -
                            </button>

                            <span className="fw-bold px-1">{orderItem.quantity}</span>

                            <button
                              type="button"
                              disabled={isLocked}
                              onClick={() => handleUpdateQuantity(orderItem, +1)}
                              className="btn btn-sm btn-outline-secondary rounded-circle"
                              style={{
                                width: '26px',
                                height: '26px',
                                padding: '0',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              +
                            </button>

                            <span
                              className="fw-bold text-dark ms-2"
                              style={{ minWidth: '60px', textAlign: 'right' }}
                            >
                              €{(dishPrice * orderItem.quantity).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="d-flex justify-content-between align-items-center border-top pt-3 mb-3">
                    <span className="fw-bold text-dark fs-6">Totale Comanda</span>
                    <span className="fw-bold text-dark fs-5">
                      €{orderTotal.toFixed(2)}
                    </span>
                  </div>

                  <div className="d-flex flex-column gap-2">
                    {alreadySentToKitchen && !isAddingMore && (
                      <button
                        type="button"
                        onClick={handleEnableAddMore}
                        className="btn btn-outline-primary w-100 py-2 rounded-pill fw-semibold"
                      >
                        + Aggiungi altri piatti
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleSendToKitchen}
                      disabled={sendingToKitchen || isLocked}
                      className={`btn w-100 py-2.5 rounded-pill fw-semibold shadow-sm ${
                        isLocked ? 'btn-success' : 'btn-dark'
                      }`}
                    >
                      {sendingToKitchen
                        ? 'Invio in corso...'
                        : isLocked
                          ? 'Comanda Inviata in Cucina ✓'
                          : isAddingMore
                            ? 'Invia Nuova Comanda in Cucina'
                            : 'Invia Comanda in Cucina'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MODALE 1: CONFERMA CHIUSURA CONTO */}
      {showConfirmBillModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.55)', zIndex: 1050 }}
        >
          <div
            className="card border-0 shadow-lg rounded-4 p-4 bg-white w-100"
            style={{ maxWidth: '420px' }}
          >
            <h5 className="fw-bold text-dark mb-2">Conferma Chiusura Conto</h5>
            <p className="text-muted small mb-3">
              Stai per registrare l&apos;incasso e liberare il{' '}
              <strong>Tavolo {table?.tableNumber}</strong>.
            </p>

            <div className="bg-light rounded-3 p-3 d-flex justify-content-between align-items-center mb-4">
              <span className="fw-semibold text-dark">Totale da incassare</span>
              <span className="fw-bold text-success fs-4">
                €{orderTotal.toFixed(2)}
              </span>
            </div>

            <div className="d-flex justify-content-end gap-2">
              <button
                type="button"
                disabled={closingBill}
                onClick={() => setShowConfirmBillModal(false)}
                className="btn btn-outline-secondary rounded-pill px-4"
              >
                Annulla
              </button>
              <button
                type="button"
                disabled={closingBill}
                onClick={handleConfirmCloseTable}
                className="btn btn-success rounded-pill px-4 fw-semibold"
              >
                {closingBill ? 'Incasso in corso...' : 'Conferma Incasso'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODALE 2: CONTO INCASSATO CON SPUNTA VERDE */}
      {paidModalData && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)', zIndex: 1060 }}
        >
          <div
            className="card border-0 shadow-lg rounded-4 p-4 bg-white text-center w-100"
            style={{ maxWidth: '400px' }}
          >
            <div
              className="mx-auto mb-3 d-flex align-items-center justify-content-center rounded-circle bg-success bg-opacity-10 text-success"
              style={{ width: '72px', height: '72px', fontSize: '2.2rem' }}
            >
              ✓
            </div>

            <h4 className="fw-bold text-dark mb-1">Incassato!</h4>
            <p className="text-muted small mb-3">
              Conto del <strong>Tavolo {paidModalData.tableNumber}</strong> chiuso e
              tavolo tornato <strong>libero</strong>.
            </p>

            <div className="bg-light rounded-3 py-2 px-3 mb-4">
              <small className="text-muted d-block">Importo incassato</small>
              <span className="fw-bold text-success fs-3">
                €{Number(paidModalData.total || 0).toFixed(2)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleGoToDashboardAfterPayment}
              className="btn btn-dark w-100 py-2.5 rounded-pill fw-semibold"
            >
              Torna alla Mappa Tavoli
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TableDetail;
