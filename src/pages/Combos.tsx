import { useState, useEffect } from 'react';
import { combosApi, productsApi } from '../services/api';
import type { Combo, Product } from '../types';
import './Combos.css';

export const Combos = () => {
  const [combos, setCombos] = useState<Combo[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingCombo, setEditingCombo] = useState<Combo | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    price: 0,
    status: 'active' as 'active' | 'inactive',
    products: [] as { productId: string; productName: string; quantity: number }[],
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [combosRes, productsRes] = await Promise.all([
        combosApi.getAll(),
        productsApi.getAll(),
      ]);
      setCombos(combosRes.data);
      setProducts(productsRes.data.filter(p => p.status === 'active'));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.products.length === 0) {
      alert('Debe agregar al menos un producto al combo');
      return;
    }
    try {
      if (editingCombo) {
        await combosApi.update(editingCombo.id, formData);
      } else {
        await combosApi.create(formData);
      }
      setShowModal(false);
      setEditingCombo(null);
      resetForm();
      loadData();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error al guardar combo');
    }
  };

  const handleEdit = (combo: Combo) => {
    setEditingCombo(combo);
    setFormData({
      name: combo.name,
      price: combo.price,
      status: combo.status,
      products: combo.products,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Está seguro de eliminar este combo?')) return;
    try {
      await combosApi.delete(id);
      loadData();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error al eliminar combo');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      price: 0,
      status: 'active',
      products: [],
    });
  };

  const addProduct = () => {
    const productId = prompt('Seleccione el ID del producto (o nombre):');
    if (!productId) return;
    
    const product = products.find(p => p.id === productId || p.name.toLowerCase().includes(productId.toLowerCase()));
    if (!product) {
      alert('Producto no encontrado');
      return;
    }

    const quantity = prompt('Cantidad:', '1');
    if (!quantity) return;

    const existingIndex = formData.products.findIndex(p => p.productId === product.id);
    if (existingIndex >= 0) {
      const updated = [...formData.products];
      updated[existingIndex].quantity += Number(quantity);
      setFormData({ ...formData, products: updated });
    } else {
      setFormData({
        ...formData,
        products: [...formData.products, {
          productId: product.id,
          productName: product.name,
          quantity: Number(quantity),
        }],
      });
    }
  };

  const removeProduct = (productId: string) => {
    setFormData({
      ...formData,
      products: formData.products.filter(p => p.productId !== productId),
    });
  };

  const updateProductQuantity = (productId: string, quantity: number) => {
    setFormData({
      ...formData,
      products: formData.products.map(p =>
        p.productId === productId ? { ...p, quantity: Math.max(1, quantity) } : p
      ),
    });
  };

  return (
    <div className="combos-page">
      <div className="page-header">
        <h1>Gestión de Combos</h1>
        <button className="btn-primary" onClick={() => { resetForm(); setEditingCombo(null); setShowModal(true); }}>
          + Nuevo Combo
        </button>
      </div>

      {loading ? (
        <div className="loading">Cargando...</div>
      ) : (
        <div className="combos-grid">
          {combos.map(combo => (
            <div key={combo.id} className="combo-card">
              <div className="combo-header">
                <h3>{combo.name}</h3>
                <span className={`status-badge ${combo.status}`}>
                  {combo.status === 'active' ? 'Activo' : 'Inactivo'}
                </span>
              </div>
              <div className="combo-price">${combo.price.toFixed(2)}</div>
              <div className="combo-products">
                <strong>Productos incluidos:</strong>
                <ul>
                  {combo.products.map((p, i) => (
                    <li key={i}>{p.quantity}x {p.productName}</li>
                  ))}
                </ul>
              </div>
              <div className="combo-actions">
                <button onClick={() => handleEdit(combo)} className="btn-edit">Editar</button>
                <button onClick={() => handleDelete(combo.id)} className="btn-delete">Eliminar</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => { setShowModal(false); resetForm(); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{editingCombo ? 'Editar Combo' : 'Nuevo Combo'}</h2>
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
                <label>Precio *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Estado</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as 'active' | 'inactive' })}
                >
                  <option value="active">Activo</option>
                  <option value="inactive">Inactivo</option>
                </select>
              </div>
              <div className="form-group">
                <label>Productos *</label>
                <button type="button" onClick={addProduct} className="btn-add-product">
                  + Agregar Producto
                </button>
                {formData.products.length > 0 && (
                  <div className="combo-products-list">
                    {formData.products.map((p) => (
                      <div key={p.productId} className="combo-product-item">
                        <span>{p.productName}</span>
                        <div className="quantity-controls">
                          <button
                            type="button"
                            onClick={() => updateProductQuantity(p.productId, p.quantity - 1)}
                          >
                            -
                          </button>
                          <span>{p.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateProductQuantity(p.productId, p.quantity + 1)}
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => removeProduct(p.productId)}
                            className="remove-btn"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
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

