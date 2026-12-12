import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  CheckCircle2,
  Copy,
  Download,
  MapPin,
  Minus,
  Phone,
  Plus,
  ShoppingBasket,
  Trash2,
  Truck,
  User,
} from 'lucide-react';
import { useStore } from '../context';
import { cartKey, cartTotal, generateOrderId, orderMessage, whatsappLink } from '../lib/catalog';
import { download, readLocal, writeLocal } from '../lib/files';
import type { CheckoutDetails } from '../types';
import { ProductImage } from './Image';
import { WhatsAppIcon } from './Layout';

interface CartContentProps {
  onContinue?: () => void;
}

const DEFAULT_DETAILS: CheckoutDetails = {
  name: '',
  phone: '',
  address: '',
  city: 'Karachi',
  notes: '',
  paymentMethod: 'Cash on Delivery (COD)',
};

export function CartContent({ onContinue = () => {} }: CartContentProps) {
  const { cart, setQuantity, remove, config, format, notify, rememberBasket, refreshCart } = useStore();

  const [step, setStep] = useState<'basket' | 'checkout' | 'placed'>('basket');
  const [details, setDetails] = useState<CheckoutDetails>(() =>
    readLocal<CheckoutDetails>('qm-checkout-details', DEFAULT_DETAILS)
  );
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [placedOrder, setPlacedOrder] = useState<{
    orderId: string;
    whatsappUrl: string;
    message: string;
    subtotal: number;
  } | null>(null);

  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  const totalAmount = cartTotal(cart);

  function updateField<K extends keyof CheckoutDetails>(field: K, value: CheckoutDetails[K]) {
    setDetails(prev => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  function validateCheckout(): boolean {
    const errors: Record<string, string> = {};
    if (!details.name.trim()) errors.name = 'Please enter your full name';
    if (!details.phone.trim()) {
      errors.phone = 'Please enter your phone/WhatsApp number';
    } else if (details.phone.replace(/[\s()-]/g, '').length < 10) {
      errors.phone = 'Please enter a valid 10-11 digit phone number';
    }
    if (!details.address.trim()) errors.address = 'Please enter your delivery address';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleProceedToCheckout() {
    setBusy(true);
    try {
      const current = await refreshCart();
      if (!current.length) {
        notify('Your basket is empty or items became unavailable.');
        return;
      }
      setStep('checkout');
    } catch {
      notify('Unable to verify current item prices. Please check your connection.');
    } finally {
      setBusy(false);
    }
  }

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!validateCheckout()) return;

    setBusy(true);
    try {
      const current = await refreshCart();
      if (!current.length) {
        notify('Your basket is empty.');
        setStep('basket');
        return;
      }

      writeLocal('qm-checkout-details', details);

      const orderId = generateOrderId('QM');
      const preparedMessage = orderMessage(current, config.brand, config.currency, {
        ...details,
        orderId,
      });

      const url = whatsappLink(config.whatsapp, preparedMessage);

      setPlacedOrder({
        orderId,
        whatsappUrl: url || '',
        message: preparedMessage,
        subtotal: cartTotal(current),
      });

      rememberBasket();
      setStep('placed');

      if (url) {
        window.open(url, '_blank', 'noopener,noreferrer');
      } else {
        notify('WhatsApp number not configured. You can copy the order summary.');
      }
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function handleCopyMessage(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      download(text, 'queen-mart-order.txt', 'text/plain');
    }
  }

  function handleResetBasket() {
    setStep('basket');
    setPlacedOrder(null);
    onContinue();
  }

  // --- EMPTY BASKET STATE ---
  if (!cart.length && step !== 'placed') {
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <ShoppingBasket size={42} strokeWidth={1.2} />
        </div>
        <h3>A little room for good things.</h3>
        <p>Your basket is waiting for its first find.</p>
        <Link className="btn" to="/" onClick={onContinue}>
          Explore the shelves <ArrowRight size={18} />
        </Link>
      </div>
    );
  }

  // --- STEP 3: ORDER CONFIRMATION / RECEIPT ---
  if (step === 'placed' && placedOrder) {
    return (
      <div className="cart-content order-placed-screen">
        <div className="order-success-header">
          <div className="success-icon-badge">
            <CheckCircle2 size={36} color="var(--green)" />
          </div>
          <h2>Order Prepared!</h2>
          <p className="order-id-badge">Order ID: #{placedOrder.orderId}</p>
          <span className="cod-pill">
            <Banknote size={14} /> Cash on Delivery (COD)
          </span>
        </div>

        <div className="order-summary-box">
          <h3>Delivery Details</h3>
          <p>
            <strong>Name:</strong> {details.name}
          </p>
          <p>
            <strong>Phone:</strong> {details.phone}
          </p>
          <p>
            <strong>Address:</strong> {details.address}
            {details.city ? `, ${details.city}` : ''}
          </p>
          <p>
            <strong>Payment Method:</strong> Cash on Delivery (COD)
          </p>
          {details.notes && (
            <p>
              <strong>Special Instructions:</strong> {details.notes}
            </p>
          )}

          <div className="order-summary-total">
            <span>Estimated Total (Payable on Arrival):</span>
            <strong>{format(placedOrder.subtotal)}</strong>
          </div>
        </div>

        <div className="order-instructions-box">
          <Truck size={20} />
          <p>
            Send this order directly to <strong>{config.brand}</strong> on WhatsApp. We will confirm your items,
            delivery charges, and dispatch time!
          </p>
        </div>

        {placedOrder.whatsappUrl ? (
          <button
            className="btn whatsapp-order"
            onClick={() => window.open(placedOrder.whatsappUrl, '_blank', 'noopener,noreferrer')}
          >
            <WhatsAppIcon size={22} />
            Send Order on WhatsApp
          </button>
        ) : (
          <p className="notice">Store WhatsApp number is pending configuration. Please copy your order details below.</p>
        )}

        <div className="cart-utilities">
          <button
            type="button"
            className="text-link"
            onClick={() => handleCopyMessage(placedOrder.message)}
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? 'Copied to Clipboard' : 'Copy Order Details'}
          </button>
          <button
            type="button"
            className="text-link"
            onClick={() => download(placedOrder.message, `Order-${placedOrder.orderId}.txt`, 'text/plain')}
          >
            <Download size={15} /> Download Receipt
          </button>
        </div>

        <button type="button" className="btn-secondary restart-btn" onClick={handleResetBasket}>
          Continue Shopping
        </button>
      </div>
    );
  }

  // --- STEP 2: CHECKOUT & DELIVERY (COD) FORM ---
  if (step === 'checkout') {
    return (
      <div className="cart-content checkout-step">
        <button
          type="button"
          className="text-link back-to-cart-btn"
          onClick={() => setStep('basket')}
          disabled={busy}
        >
          <ArrowLeft size={16} /> Back to Basket
        </button>

        <div className="checkout-heading">
          <h2>Delivery & Payment</h2>
          <p className="small muted">Fill in your address for Cash on Delivery (COD).</p>
        </div>

        <form onSubmit={handlePlaceOrder} className="checkout-form">
          <div className="field">
            <label htmlFor="customer-name">
              <User size={14} /> Full Name <span className="req">*</span>
            </label>
            <input
              id="customer-name"
              type="text"
              placeholder="e.g. Taha Mazhar"
              value={details.name}
              onChange={e => updateField('name', e.target.value)}
              disabled={busy}
            />
            {formErrors.name && <span className="field-error">{formErrors.name}</span>}
          </div>

          <div className="field">
            <label htmlFor="customer-phone">
              <Phone size={14} /> Phone / WhatsApp Number <span className="req">*</span>
            </label>
            <input
              id="customer-phone"
              type="tel"
              placeholder="e.g. 0333 1234567"
              value={details.phone}
              onChange={e => updateField('phone', e.target.value)}
              disabled={busy}
            />
            {formErrors.phone && <span className="field-error">{formErrors.phone}</span>}
          </div>

          <div className="field">
            <label htmlFor="customer-address">
              <MapPin size={14} /> Complete Delivery Address <span className="req">*</span>
            </label>
            <textarea
              id="customer-address"
              rows={2}
              placeholder="House/Apartment #, Street, Block or Sector"
              value={details.address}
              onChange={e => updateField('address', e.target.value)}
              disabled={busy}
            />
            {formErrors.address && <span className="field-error">{formErrors.address}</span>}
          </div>

          <div className="field">
            <label htmlFor="customer-city">Area / City</label>
            <input
              id="customer-city"
              type="text"
              placeholder="e.g. Karachi"
              value={details.city}
              onChange={e => updateField('city', e.target.value)}
              disabled={busy}
            />
          </div>

          {/* Payment Method - Cash on Delivery (COD) Only */}
          <div className="payment-method-selector">
            <label className="payment-method-label">Payment Method</label>
            <div className="cod-card selected">
              <div className="cod-radio-indicator">
                <div className="cod-radio-dot" />
              </div>
              <div className="cod-icon-wrap">
                <Banknote size={24} color="var(--green)" />
              </div>
              <div className="cod-text">
                <strong>Cash on Delivery (COD)</strong>
                <p>Pay cash when your groceries arrive at your doorstep.</p>
              </div>
              <span className="cod-badge">Only Option</span>
            </div>
          </div>

          <div className="field">
            <label htmlFor="customer-notes">Special Instructions (Optional)</label>
            <textarea
              id="customer-notes"
              rows={2}
              placeholder="e.g. Ring bell twice, leave with guard, prefer smaller pack..."
              value={details.notes}
              onChange={e => updateField('notes', e.target.value)}
              disabled={busy}
            />
          </div>

          <div className="cart-summary checkout-summary">
            <span>Estimated Subtotal ({cart.reduce((sum, item) => sum + item.quantity, 0)} items)</span>
            <strong>{format(totalAmount)}</strong>
          </div>

          <p className="small muted">
            Delivery charges and loose item weight will be confirmed by the store via WhatsApp.
          </p>

          <button type="submit" className="btn whatsapp-order" disabled={busy}>
            <WhatsAppIcon size={21} />
            {busy ? 'Preparing Order…' : 'Place Order via WhatsApp (COD)'}
          </button>
        </form>
      </div>
    );
  }

  // --- STEP 1: BASKET ITEMS REVIEW ---
  const defaultMessage = orderMessage(cart, config.brand, config.currency, details.notes);
  const quickLink = whatsappLink(config.whatsapp, defaultMessage);
  const isLong = !!quickLink && quickLink.length > 1900;

  return (
    <div className="cart-content">
      <p className="cart-intro">A few good things for your kitchen.</p>

      <div className="cart-items">
        {cart.map(item => (
          <article className="cart-item" key={cartKey(item)}>
            <ProductImage src={item.image} alt={item.title} />
            <div className="cart-item-info">
              <h3>{item.title}</h3>
              <p>
                {item.unit} <span>· {format(item.price)} each</span>
              </p>
              <div className="quantity-control">
                <button
                  aria-label={`Decrease ${item.title}`}
                  onClick={() => setQuantity(cartKey(item), item.quantity - 1)}
                >
                  <Minus size={14} />
                </button>
                <span aria-label={`Quantity of ${item.title}`}>{item.quantity}</span>
                <button
                  aria-label={`Increase ${item.title}`}
                  onClick={() => setQuantity(cartKey(item), item.quantity + 1)}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
            <div className="cart-item-end">
              <strong>{format(item.price * item.quantity)}</strong>
              <button
                className="icon-btn"
                aria-label={`Remove ${item.title}`}
                onClick={() => remove(cartKey(item))}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </article>
        ))}
      </div>

      <div className="cart-summary">
        <span>Estimated subtotal</span>
        <strong>{format(totalAmount)}</strong>
      </div>

      <div className="cod-inline-banner">
        <Banknote size={18} color="var(--green)" />
        <span>Cash on Delivery (COD) available for all orders</span>
      </div>

      <p className="muted small">
        Availability, delivery charges, and final amounts are confirmed upon order placement.
      </p>

      {isLong && (
        <p className="notice">
          This is a generous basket. You can proceed to checkout or copy your complete list.
        </p>
      )}

      {/* Primary Checkout Button */}
      <button
        className="btn checkout-proceed-btn"
        onClick={handleProceedToCheckout}
        disabled={busy}
      >
        <span>Proceed to Checkout (COD)</span>
        <ArrowRight size={18} />
      </button>

      <div className="cart-utilities">
        <button
          className="text-link"
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(defaultMessage);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            } catch {
              download(defaultMessage, 'my-grocery-list.txt', 'text/plain');
            }
          }}
        >
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? 'Copied' : 'Copy list'}
        </button>
        <button
          className="text-link"
          type="button"
          onClick={() => download(defaultMessage, 'my-grocery-list.txt', 'text/plain')}
        >
          <Download size={15} /> Download list
        </button>
      </div>

      <p className="small muted cart-disclaimer">
        You can review your order and send it directly to WhatsApp with Cash on Delivery.
      </p>
    </div>
  );
}
