import { useState, useEffect } from 'react';
import { eventsApi } from '../services/api';
import type { Event } from '../types';
import { format } from 'date-fns';
import './Events.css';

export const Events = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    date: '',
    location: '',
    responsible: '',
    status: 'active' as 'active' | 'closed',
  });

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const response = await eventsApi.getAll();
      setEvents(response.data);
    } catch (error) {
      console.error('Error loading events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingEvent) {
        await eventsApi.update(editingEvent.id, formData);
      } else {
        await eventsApi.create(formData);
      }
      setShowModal(false);
      setEditingEvent(null);
      resetForm();
      loadEvents();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error al guardar evento');
    }
  };

  const handleEdit = (event: Event) => {
    setEditingEvent(event);
    setFormData({
      name: event.name,
      date: event.date.split('T')[0],
      location: event.location || '',
      responsible: event.responsible || '',
      status: event.status,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Está seguro de eliminar este evento?')) return;
    try {
      await eventsApi.delete(id);
      loadEvents();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error al eliminar evento');
    }
  };

  const handleExport = async (id: string) => {
    try {
      const response = await eventsApi.exportExcel(id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `evento-${id}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error al exportar');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      date: '',
      location: '',
      responsible: '',
      status: 'active',
    });
  };

  return (
    <div className="events-page">
      <div className="page-header">
        <h1>Gestión de Eventos</h1>
        <button className="btn-primary" onClick={() => { resetForm(); setEditingEvent(null); setShowModal(true); }}>
          + Nuevo Evento
        </button>
      </div>

      {loading ? (
        <div className="loading">Cargando...</div>
      ) : (
        <div className="events-grid">
          {events.map(event => (
            <div key={event.id} className="event-card">
              <div className="event-header">
                <h3>{event.name}</h3>
                <span className={`status-badge ${event.status}`}>
                  {event.status === 'active' ? 'Activo' : 'Cerrado'}
                </span>
              </div>
              <div className="event-details">
                <div className="event-detail">
                  <strong>Fecha:</strong> {format(new Date(event.date), 'dd/MM/yyyy')}
                </div>
                {event.location && (
                  <div className="event-detail">
                    <strong>Lugar:</strong> {event.location}
                  </div>
                )}
                {event.responsible && (
                  <div className="event-detail">
                    <strong>Responsable:</strong> {event.responsible}
                  </div>
                )}
              </div>
              <div className="event-actions">
                <button onClick={() => handleEdit(event)} className="btn-edit">Editar</button>
                <button onClick={() => handleExport(event.id)} className="btn-export">Exportar</button>
                <button onClick={() => handleDelete(event.id)} className="btn-delete">Eliminar</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => { setShowModal(false); resetForm(); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{editingEvent ? 'Editar Evento' : 'Nuevo Evento'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Nombre *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Fecha *</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Lugar</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Responsable</label>
                <input
                  type="text"
                  value={formData.responsible}
                  onChange={(e) => setFormData({ ...formData, responsible: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Estado</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as 'active' | 'closed' })}
                >
                  <option value="active">Activo</option>
                  <option value="closed">Cerrado</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => { setShowModal(false); resetForm(); }} className="btn-secondary">
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

