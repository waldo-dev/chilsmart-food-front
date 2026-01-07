import { useState, useEffect } from 'react';
import { salesApi, eventsApi } from '../services/api';
import type { Sale, Event } from '../types';
import { format } from 'date-fns';
import './Sales.css';

export const Sales = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    eventId: '',
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    loadEvents();
    loadSales();
  }, []);

  const loadEvents = async () => {
    try {
      const response = await eventsApi.getAll();
      setEvents(response.data);
    } catch (error) {
      console.error('Error loading events:', error);
    }
  };

  const loadSales = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (filters.eventId) params.eventId = filters.eventId;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      
      const response = await salesApi.getAll(params);
      setSales(response.data);
    } catch (error) {
      console.error('Error loading sales:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSales();
  }, [filters]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters({ ...filters, [key]: value });
  };

  return (
    <div className="sales-page">
      <div className="page-header">
        <h1>Historial de Ventas</h1>
      </div>

      <div className="filters-section">
        <div className="filter-group">
          <label>Evento:</label>
          <select
            value={filters.eventId}
            onChange={(e) => handleFilterChange('eventId', e.target.value)}
          >
            <option value="">Todos</option>
            {events.map(event => (
              <option key={event.id} value={event.id}>{event.name}</option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label>Desde:</label>
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => handleFilterChange('startDate', e.target.value)}
          />
        </div>
        <div className="filter-group">
          <label>Hasta:</label>
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => handleFilterChange('endDate', e.target.value)}
          />
        </div>
        <button onClick={loadSales} className="btn-primary">Buscar</button>
      </div>

      {loading ? (
        <div className="loading">Cargando...</div>
      ) : (
        <div className="sales-table-container">
          <table className="sales-table">
            <thead>
              <tr>
                <th>N° Pedido</th>
                <th>Fecha</th>
                <th>Evento</th>
                <th>Items</th>
                <th>Subtotal</th>
                <th>Descuento</th>
                <th>Total</th>
                <th>Pago</th>
              </tr>
            </thead>
            <tbody>
              {sales.length === 0 ? (
                <tr>
                  <td colSpan={8} className="no-data">No hay ventas registradas</td>
                </tr>
              ) : (
                sales.map(sale => (
                  <tr key={sale.id}>
                    <td>{sale.orderNumber}</td>
                    <td>{format(new Date(sale.createdAt), 'dd/MM/yyyy HH:mm')}</td>
                    <td>{sale.eventName || '-'}</td>
                    <td>{sale.items.length} items</td>
                    <td>${sale.subtotal.toFixed(2)}</td>
                    <td>${sale.discount.toFixed(2)}</td>
                    <td className="total-cell">${sale.total.toFixed(2)}</td>
                    <td>
                      <span className="payment-badge">{sale.paymentMethod}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

