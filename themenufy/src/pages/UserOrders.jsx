import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './UserOrders.css';

const UserOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    fetchUserOrders();
  }, []);

  const fetchUserOrders = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/custom-orders/my-orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement des commandes:', error);
      toast.error('Impossible de charger vos commandes');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  const getStatusLabel = (status) => {
    const statusMap = {
      pending: 'En attente',
      confirmed: 'Confirmée',
      preparing: 'En préparation',
      delivered: 'Livrée',
      cancelled: 'Annulée'
    };
    return statusMap[status] || status;
  };

  const getStatusClass = (status) => {
    const statusClassMap = {
      pending: 'status-pending',
      confirmed: 'status-confirmed',
      preparing: 'status-preparing',
      delivered: 'status-delivered',
      cancelled: 'status-cancelled'
    };
    return statusClassMap[status] || '';
  };

  const viewOrderDetails = (order) => {
    setSelectedOrder(order);
  };

  const closeOrderDetails = () => {
    setSelectedOrder(null);
  };

  if (loading) {
    return <div className="loading-container">Chargement de vos commandes...</div>;
  }

  if (orders.length === 0) {
    return (
      <div className="no-orders">
        <h2>Aucune commande personnalisée</h2>
        <p>Vous n'avez pas encore de commandes personnalisées pour vos événements.</p>
        <button 
          className="create-order-button"
          onClick={() => window.location.href = '/event-customization'}
        >
          Créer une commande personnalisée
        </button>
      </div>
    );
  }

  return (
    <div className="user-orders-container">
      <h1>Mes commandes personnalisées</h1>
      
      <div className="orders-list">
        {orders.map(order => (
          <div key={order._id} className="order-card">
            <div className="order-header">
              <div className="order-info">
                <h3>Commande #{order._id.slice(-6)}</h3>
                <p className="order-date">Passée le {formatDate(order.createdAt)}</p>
              </div>
              <div className={`order-status ${getStatusClass(order.status)}`}>
                {getStatusLabel(order.status)}
              </div>
            </div>
            
            <div className="order-content">
              <div className="order-details">
                <p><strong>Type d'événement:</strong> {order.eventType}</p>
                <p><strong>Date de l'événement:</strong> {formatDate(order.eventDate)}</p>
                <p><strong>Nombre d'invités:</strong> {order.guestCount}</p>
                <p><strong>Nombre de plats:</strong> {order.dishes.length}</p>
              </div>
              
              <div className="order-price">
                <p className="total-price">{order.totalPrice.toFixed(2)}€</p>
                <button 
                  className="view-details-button"
                  onClick={() => viewOrderDetails(order)}
                >
                  Voir les détails
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {selectedOrder && (
        <div className="order-details-modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Détails de la commande #{selectedOrder._id.slice(-6)}</h2>
              <button className="close-button" onClick={closeOrderDetails}>×</button>
            </div>
            
            <div className="modal-body">
              <div className="order-info-section">
                <h3>Informations générales</h3>
                <div className="info-grid">
                  <div>
                    <p><strong>Type d'événement:</strong> {selectedOrder.eventType}</p>
                    <p><strong>Date de l'événement:</strong> {formatDate(selectedOrder.eventDate)}</p>
                    <p><strong>Nombre d'invités:</strong> {selectedOrder.guestCount}</p>
                  </div>
                  <div>
                    <p><strong>Statut:</strong> <span className={getStatusClass(selectedOrder.status)}>{getStatusLabel(selectedOrder.status)}</span></p>
                    <p><strong>Date de commande:</strong> {formatDate(selectedOrder.createdAt)}</p>
                    <p><strong>Prix total:</strong> {selectedOrder.totalPrice.toFixed(2)}€</p>
                  </div>
                </div>
                
                {selectedOrder.theme && (
                  <p><strong>Thème:</strong> {selectedOrder.theme}</p>
                )}
                
                {selectedOrder.specialRequirements && (
                  <div className="special-requirements">
                    <p><strong>Exigences particulières:</strong></p>
                    <p>{selectedOrder.specialRequirements}</p>
                  </div>
                )}
              </div>
              
              <div className="dishes-section">
                <h3>Plats personnalisés</h3>
                <div className="dishes-list">
                  {selectedOrder.dishes.map((item, index) => {
                    const dish = item.dish;
                    return (
                      <div key={index} className="dish-item">
                        <div className="dish-header">
                          <h4>{dish.name}</h4>
                          <p className="dish-quantity">Quantité: {item.quantity}</p>
                        </div>
                        
                        {item.customizations && Object.keys(item.customizations).length > 0 && (
                          <div className="customizations">
                            <p><strong>Personnalisations:</strong></p>
                            <ul>
                              {Object.entries(item.customizations).map(([option, value]) => (
                                <li key={option}>{option}: {value}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        
                        {item.specialInstructions && (
                          <div className="special-instructions">
                            <p><strong>Instructions spéciales:</strong></p>
                            <p>{item.specialInstructions}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              <button className="close-modal-button" onClick={closeOrderDetails}>Fermer</button>
              {selectedOrder.status === 'pending' && (
                <button className="cancel-order-button">Annuler la commande</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserOrders;
