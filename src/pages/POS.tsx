import { useState, useEffect } from 'react';
import { productsApi, combosApi, salesApi, eventsApi } from '../services/api';
import type { Product, Combo, CartItem, Event } from '../types';
import './POS.css';

export const POS = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [combos, setCombos] = useState<Combo[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [notes, setNotes] = useState('');
  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState<'amount' | 'percentage'>('amount');
  const [paymentMethod, setPaymentMethod] = useState<'efectivo' | 'transferencia' | 'debito' | 'credito'>('efectivo');
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [productsRes, combosRes, eventsRes] = await Promise.all([
        productsApi.getAll(),
        combosApi.getAll(),
        eventsApi.getAll(),
      ]);
      setProducts(productsRes.data.filter(p => p.status === 'active'));
      setCombos(combosRes.data.filter(c => c.status === 'active'));
      setEvents(eventsRes.data.filter(e => e.status === 'active'));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['all', ...new Set(products.map(p => p.category))];

  const addToCart = (item: Product | Combo, isCombo: boolean = false) => {
    const cartItem: CartItem = {
      id: `${Date.now()}-${Math.random()}`,
      [isCombo ? 'comboId' : 'productId']: item.id,
      name: item.name,
      price: item.price,
      quantity: 1,
    };
    setCart([...cart, cartItem]);
  };

  const updateCartItem = (id: string, updates: Partial<CartItem>) => {
    setCart(cart.map(item => item.id === id ? { ...item, ...updates } : item));
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discountAmount = discountType === 'percentage' 
    ? (subtotal * discount / 100) 
    : discount;
  const total = Math.max(0, subtotal - discountAmount);

  const handleSale = async () => {
    if (cart.length === 0) {
      alert('El carrito está vacío');
      return;
    }

    if (processing) return;
    setProcessing(true);

    try {
      const orderNumber = `ORD-${Date.now()}`;
      await salesApi.create({
        orderNumber,
        items: cart,
        subtotal,
        discount: discountAmount,
        discountType,
        total,
        paymentMethod,
        eventId: selectedEvent || undefined,
        notes: notes || undefined,
      });

      // Reset cart
      setCart([]);
      setNotes('');
      setDiscount(0);
      setSelectedEvent('');
      alert('Venta registrada exitosamente');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error al registrar la venta');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return <div className="pos-loading">Cargando...</div>;
  }

  return (
    <div className="pos-container">
      <div className="pos-header">
        <h1>Punto de Venta</h1>
        <div className="event-selector">
          <label>Evento:</label>
          <select 
            value={selectedEvent} 
            onChange={(e) => setSelectedEvent(e.target.value)}
          >
            <option value="">Sin evento</option>
            {events.map(event => (
              <option key={event.id} value={event.id}>{event.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="pos-content">
        <div className="pos-products">
          <div className="category-filter">
            {categories.map(cat => (
              <button
                key={cat}
                className={selectedCategory === cat ? 'active' : ''}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat === 'all' ? 'Todos' : cat}
              </button>
            ))}
          </div>

          <div className="products-grid">
            {products
              .filter(p => selectedCategory === 'all' || p.category === selectedCategory)
              .map(product => (
                <div key={product.id} className="product-card" onClick={() => addToCart(product)}>
                  <div className="product-name">{product.name}</div>
                  <div className="product-price">${product.price.toFixed(2)}</div>
                  <div className="product-category">{product.category}</div>
                </div>
              ))}
          </div>

          <div className="combos-section">
            <h3>Combos</h3>
            <div className="products-grid">
              {combos.map(combo => (
                <div key={combo.id} className="product-card combo-card" onClick={() => addToCart(combo, true)}>
                  <div className="product-name">{combo.name}</div>
                  <div className="product-price">${combo.price.toFixed(2)}</div>
                  <div className="combo-products">
                    {combo.products.map(p => `${p.quantity}x ${p.productName}`).join(', ')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="pos-cart">
          <h2>Carrito</h2>
          <div className="cart-items">
            {cart.length === 0 ? (
              <div className="empty-cart">El carrito está vacío</div>
            ) : (
              cart.map(item => (
                <div key={item.id} className="cart-item">
                  <div className="cart-item-info">
                    <div className="cart-item-name">{item.name}</div>
                    <div className="cart-item-price">${item.price.toFixed(2)}</div>
                  </div>
                  <div className="cart-item-controls">
                    <button onClick={() => updateCartItem(item.id, { quantity: Math.max(1, item.quantity - 1) })}>
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateCartItem(item.id, { quantity: item.quantity + 1 })}>
                      +
                    </button>
                    <button onClick={() => removeFromCart(item.id)} className="remove-btn">
                      ×
                    </button>
                  </div>
                  <div className="cart-item-total">
                    ${(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="cart-summary">
            <div className="summary-row">
              <span>Subtotal:</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="discount-section">
              <label>Descuento:</label>
              <div className="discount-controls">
                <select 
                  value={discountType} 
                  onChange={(e) => setDiscountType(e.target.value as 'amount' | 'percentage')}
                >
                  <option value="amount">Monto</option>
                  <option value="percentage">Porcentaje</option>
                </select>
                <input
                  type="number"
                  value={discount}
                  onChange={(e) => setDiscount(Number(e.target.value))}
                  min="0"
                  step={discountType === 'percentage' ? '1' : '0.01'}
                />
              </div>
            </div>
            {discountAmount > 0 && (
              <div className="summary-row discount-row">
                <span>Descuento:</span>
                <span>-${discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="summary-row total-row">
              <span>Total:</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <div className="cart-notes">
            <label>Notas del pedido:</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej: Sin cebolla, extra queso..."
              rows={3}
            />
          </div>

          <div className="payment-section">
            <label>Método de pago:</label>
            <div className="payment-methods">
              {['efectivo', 'transferencia', 'debito', 'credito'].map(method => (
                <button
                  key={method}
                  className={paymentMethod === method ? 'active' : ''}
                  onClick={() => setPaymentMethod(method as any)}
                >
                  {method.charAt(0).toUpperCase() + method.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <button 
            className="checkout-button" 
            onClick={handleSale}
            disabled={cart.length === 0 || processing}
          >
            {processing ? 'Procesando...' : `Confirmar Venta - $${total.toFixed(2)}`}
          </button>
        </div>
      </div>
    </div>
  );
};

