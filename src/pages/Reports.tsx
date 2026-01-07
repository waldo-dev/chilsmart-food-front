import { useState, useEffect } from 'react';
import { reportsApi, eventsApi } from '../services/api';
import type { Report, Event } from '../types';
import { format } from 'date-fns';
import './Reports.css';

export const Reports = () => {
  const [report, setReport] = useState<Report | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    eventId: '',
    startDate: format(new Date(), 'yyyy-MM-dd'),
    endDate: format(new Date(), 'yyyy-MM-dd'),
  });

  useEffect(() => {
    loadEvents();
    loadReport();
  }, []);

  const loadEvents = async () => {
    try {
      const response = await eventsApi.getAll();
      setEvents(response.data);
    } catch (error) {
      console.error('Error loading events:', error);
    }
  };

  const loadReport = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (filters.eventId) params.eventId = filters.eventId;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      
      const response = await reportsApi.getReport(params);
      setReport(response.data);
    } catch (error) {
      console.error('Error loading report:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const params: any = {};
      if (filters.eventId) params.eventId = filters.eventId;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      
      const response = await reportsApi.exportExcel(params);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `reporte-${Date.now()}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error al exportar');
    }
  };

  return (
    <div className="reports-page">
      <div className="page-header">
        <h1>Reportes</h1>
        <button onClick={handleExport} className="btn-primary">Exportar Excel</button>
      </div>

      <div className="filters-section">
        <div className="filter-group">
          <label>Evento:</label>
          <select
            value={filters.eventId}
            onChange={(e) => setFilters({ ...filters, eventId: e.target.value })}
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
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
          />
        </div>
        <div className="filter-group">
          <label>Hasta:</label>
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
          />
        </div>
        <button onClick={loadReport} className="btn-primary">Generar Reporte</button>
      </div>

      {loading ? (
        <div className="loading">Cargando...</div>
      ) : report ? (
        <div className="reports-grid">
          <div className="report-card summary-card">
            <h3>Resumen General</h3>
            <div className="summary-stats">
              <div className="stat-item">
                <span className="stat-label">Total Ventas</span>
                <span className="stat-value">${report.totalSales.toFixed(2)}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Total Pedidos</span>
                <span className="stat-value">{report.totalOrders}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Ticket Promedio</span>
                <span className="stat-value">${report.averageTicket.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="report-card">
            <h3>Ventas por Día</h3>
            <div className="report-table-container">
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Total</th>
                    <th>Pedidos</th>
                  </tr>
                </thead>
                <tbody>
                  {report.salesByDay.map((item, i) => (
                    <tr key={i}>
                      <td>{format(new Date(item.date), 'dd/MM/yyyy')}</td>
                      <td>${item.total.toFixed(2)}</td>
                      <td>{item.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="report-card">
            <h3>Ventas por Evento</h3>
            <div className="report-table-container">
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Evento</th>
                    <th>Total</th>
                    <th>Pedidos</th>
                  </tr>
                </thead>
                <tbody>
                  {report.salesByEvent.map((item, i) => (
                    <tr key={i}>
                      <td>{item.eventName}</td>
                      <td>${item.total.toFixed(2)}</td>
                      <td>{item.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="report-card">
            <h3>Ventas por Producto</h3>
            <div className="report-table-container">
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Cantidad</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {report.salesByProduct.map((item, i) => (
                    <tr key={i}>
                      <td>{item.productName}</td>
                      <td>{item.quantity}</td>
                      <td>${item.total.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="report-card">
            <h3>Métodos de Pago</h3>
            <div className="report-table-container">
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Método</th>
                    <th>Total</th>
                    <th>Transacciones</th>
                  </tr>
                </thead>
                <tbody>
                  {report.salesByPaymentMethod.map((item, i) => (
                    <tr key={i}>
                      <td className="capitalize">{item.method}</td>
                      <td>${item.total.toFixed(2)}</td>
                      <td>{item.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="no-report">Seleccione filtros y genere un reporte</div>
      )}
    </div>
  );
};

