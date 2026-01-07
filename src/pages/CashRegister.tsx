import { useState, useEffect } from 'react';
import { cashRegisterApi } from '../services/api';
import type { CashRegister as CashRegisterType } from '../types';
import { format } from 'date-fns';
import './CashRegister.css';

export const CashRegister = () => {
  const [currentRegister, setCurrentRegister] = useState<CashRegisterType | null>(null);
  const [history, setHistory] = useState<CashRegisterType[]>([]);
  const [loading, setLoading] = useState(false);
  const [showOpenModal, setShowOpenModal] = useState(false);
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [initialAmount, setInitialAmount] = useState(0);
  const [finalAmount, setFinalAmount] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [currentRes, historyRes] = await Promise.all([
        cashRegisterApi.getCurrent().catch(() => ({ data: null })),
        cashRegisterApi.getHistory(),
      ]);
      setCurrentRegister(currentRes.data);
      setHistory(historyRes.data);
    } catch (error) {
      console.error('Error loading cash register:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = async () => {
    try {
      await cashRegisterApi.open(initialAmount);
      setShowOpenModal(false);
      setInitialAmount(0);
      loadData();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error al abrir caja');
    }
  };

  const handleClose = async () => {
    try {
      await cashRegisterApi.close(finalAmount);
      setShowCloseModal(false);
      setFinalAmount(0);
      loadData();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error al cerrar caja');
    }
  };

  if (loading) {
    return <div className="loading">Cargando...</div>;
  }

  return (
    <div className="cash-register-page">
      <div className="page-header">
        <h1>Gestión de Caja</h1>
        {!currentRegister && (
          <button className="btn-primary" onClick={() => setShowOpenModal(true)}>
            Abrir Caja
          </button>
        )}
        {currentRegister && (
          <button className="btn-danger" onClick={() => setShowCloseModal(true)}>
            Cerrar Caja
          </button>
        )}
      </div>

      {currentRegister ? (
        <div className="current-register">
          <div className="register-card">
            <h3>Caja Abierta</h3>
            <div className="register-info">
              <div className="info-item">
                <span className="info-label">Abierta el:</span>
                <span className="info-value">
                  {format(new Date(currentRegister.openedAt), 'dd/MM/yyyy HH:mm')}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Monto Inicial:</span>
                <span className="info-value">${currentRegister.initialAmount.toFixed(2)}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Estado:</span>
                <span className={`status-badge ${currentRegister.status}`}>
                  {currentRegister.status === 'open' ? 'Abierta' : 'Cerrada'}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="no-register">
          <p>No hay caja abierta. Abra una caja para comenzar a registrar ventas.</p>
        </div>
      )}

      <div className="history-section">
        <h2>Historial de Cajas</h2>
        <div className="history-table-container">
          <table className="history-table">
            <thead>
              <tr>
                <th>Fecha Apertura</th>
                <th>Fecha Cierre</th>
                <th>Monto Inicial</th>
                <th>Monto Final</th>
                <th>Esperado</th>
                <th>Diferencia</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {history.length === 0 ? (
                <tr>
                  <td colSpan={7} className="no-data">No hay historial</td>
                </tr>
              ) : (
                history.map(register => (
                  <tr key={register.id}>
                    <td>{format(new Date(register.openedAt), 'dd/MM/yyyy HH:mm')}</td>
                    <td>{register.closedAt ? format(new Date(register.closedAt), 'dd/MM/yyyy HH:mm') : '-'}</td>
                    <td>${register.initialAmount.toFixed(2)}</td>
                    <td>{register.finalAmount ? `$${register.finalAmount.toFixed(2)}` : '-'}</td>
                    <td>{register.expectedAmount ? `$${register.expectedAmount.toFixed(2)}` : '-'}</td>
                    <td className={register.difference && register.difference !== 0 ? 'difference' : ''}>
                      {register.difference !== undefined ? `$${register.difference.toFixed(2)}` : '-'}
                    </td>
                    <td>
                      <span className={`status-badge ${register.status}`}>
                        {register.status === 'open' ? 'Abierta' : 'Cerrada'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showOpenModal && (
        <div className="modal-overlay" onClick={() => setShowOpenModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Abrir Caja</h2>
            <div className="form-group">
              <label>Monto Inicial *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={initialAmount}
                onChange={(e) => setInitialAmount(Number(e.target.value))}
                required
                autoFocus
              />
            </div>
            <div className="modal-actions">
              <button type="button" onClick={() => setShowOpenModal(false)} className="btn-secondary">
                Cancelar
              </button>
              <button onClick={handleOpen} className="btn-primary">Abrir Caja</button>
            </div>
          </div>
        </div>
      )}

      {showCloseModal && (
        <div className="modal-overlay" onClick={() => setShowCloseModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Cerrar Caja</h2>
            <div className="form-group">
              <label>Monto Final en Caja *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={finalAmount}
                onChange={(e) => setFinalAmount(Number(e.target.value))}
                required
                autoFocus
              />
            </div>
            {currentRegister && (
              <div className="register-summary">
                <p><strong>Monto Inicial:</strong> ${currentRegister.initialAmount.toFixed(2)}</p>
                <p><strong>Monto Final:</strong> ${finalAmount.toFixed(2)}</p>
                <p><strong>Diferencia:</strong> ${(finalAmount - currentRegister.initialAmount).toFixed(2)}</p>
              </div>
            )}
            <div className="modal-actions">
              <button type="button" onClick={() => setShowCloseModal(false)} className="btn-secondary">
                Cancelar
              </button>
              <button onClick={handleClose} className="btn-danger">Cerrar Caja</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

