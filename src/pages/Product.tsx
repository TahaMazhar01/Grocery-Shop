import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Heart,
  Minus,
  Plus,
  Share2,
  ShoppingBasket,
  Sprout,
} from 'lucide-react';
import { useStore } from '../context';
import type { Product as ProductType, SearchItem } from '../types';
import { ProductImage } from '../components/Image';
import { ProductCard } from '../components/ProductCard';
import { WhatsAppIcon } from '../components/Layout';
import { canBuy, optionFor, whatsappLink } from '../lib/catalog';

export function Product() {
  const { slug = '' } = useParams();
  const {
    getProduct,
    getIndex,
    config,
    meta,
    format,
    add,
    favorites,
    toggleFavorite,
    notify,
  } = useStore();

  const [p, setProduct] = useState<ProductType>();
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');
  const [variant, setVariant] = useState('');
  const [qty, setQty] = useState(1);
  const [image, setImage] = useState('');
  const [related, setRelated] = useState<SearchItem[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    let alive = true;
    setLoaded(false);
    setError('');
    setQty(1);

    getProduct(slug)
      .then(product => {
        if (!alive) return;
        setProduct(product);
        setLoaded(true);

        if (product) {
          setVariant(product.variants[0]?.id || '');
          setImage(product.image);
          document.title = `${product.title} | ${config.brand}`;
          document.querySelector('meta[name="description"]')?.setAttribute('content', product.description);

          getIndex()
            .then(d => {
              if (alive) {
                setRelated(
                  d.products.filter(x => x.category === product.category && x.id !== product.id).slice(0, 4)
                );
              }
            })
            .catch(() => {});
        }
      })
      .catch(e => {
        if (alive) {
          setError(e.message);
          setLoaded(true);
        }
      });

    return () => {
      alive = false;
    };
  }, [slug, getProduct, getIndex, config.brand]);

  if (!loaded) {
    return (
      <div className="section-shell product-page">
        <div className="detail-skeleton" />
      </div>
    );
  }

  if (!p) {
    return (
      <div className="empty-state section-shell">
        <Sprout size={45} />
        <h1>{error ? 'A little shelf trouble.' : 'This good thing has moved on.'}</h1>
        <p>{error || 'It may have been removed or is no longer part of the catalog.'}</p>
        <Link className="btn" to="/shop">
          Back to the shelves <ArrowRight size={17} />
        </Link>
      </div>
    );
  }

  const v = optionFor(p, variant || null)!;
  const available = canBuy(v);
  const category = meta.categories.find(c => c.id === p.category);
  const gallery = [p.image, ...p.images].filter(Boolean);

  const enquire = () => {
    const msg = `Hello ${config.brand}! I'd like to ask about ${p.title} — ${'label' in v ? v.label : p.unit}.\nSKU: ${v.sku}\n${location.href}`;
    const url = whatsappLink(config.whatsapp, msg);
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      navigate('/contact');
    }
  };

  return (
    <div className="section-shell product-page">
      <div className="breadcrumbs">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to={`/category/${p.category}`}>{category?.name}</Link>
        <span>/</span>
        <span>{p.title}</span>
      </div>

      <button
        className="text-link back-link"
        onClick={() => {
          if (window.history.state?.idx > 0) {
            navigate(-1);
          } else {
            navigate('/shop');
          }
        }}
      >
        <ArrowLeft size={16} /> Back to the shelves
      </button>

      <div className="product-detail">
        <div>
          <div className="detail-image">
            <ProductImage src={image || p.image} alt={p.imageAlt || p.title} eager />
            <button
              className={`favorite-button ${favorites.includes(p.id) ? 'selected' : ''}`}
              aria-label={`${favorites.includes(p.id) ? 'Remove from' : 'Save to'} favourites`}
              aria-pressed={favorites.includes(p.id)}
              onClick={() => toggleFavorite(p.id)}
            >
              <Heart size={22} />
            </button>
          </div>

          {gallery.length > 1 && (
            <div className="image-thumbnails">
              {gallery.map((src, i) => (
                <button
                  key={src}
                  className={image === src ? 'selected' : ''}
                  onClick={() => setImage(src)}
                  aria-label={`View image ${i + 1}`}
                >
                  <ProductImage src={src} alt={`${p.title}, view ${i + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="detail-copy">
          <div className="eyebrow">{category?.name}</div>
          <h1>{p.title}</h1>
          <p className="detail-description">{p.description}</p>
          <div className="detail-price">
            {format(v.price)} <span>/ {'label' in v ? v.label : p.unit}</span>
          </div>

          <p className={`availability ${available ? '' : 'unavailable'}`}>
            <span className="tiny-dot" />
            {!available
              ? 'Back another day'
              : v.availability === 'unknown'
                ? 'Ask us about availability'
                : 'Ready for your basket'}
          </p>

          {p.variants.length > 0 && (
            <fieldset className="variant-options">
              <legend>Pick your pack</legend>
              {p.variants.map(option => (
                <button
                  className={variant === option.id ? 'selected' : ''}
                  key={option.id}
                  onClick={() => {
                    setVariant(option.id);
                    setImage(option.image || p.image);
                    setQty(1);
                  }}
                  aria-pressed={variant === option.id}
                >
                  {option.label}
                  {variant === option.id && <Check size={14} />}
                </button>
              ))}
            </fieldset>
          )}

          <div className="detail-add-row">
            <div className="quantity-control">
              <button
                aria-label="Decrease quantity"
                disabled={qty <= 1}
                onClick={() => setQty(q => q - 1)}
              >
                <Minus size={16} />
              </button>
              <span>{qty}</span>
              <button
                aria-label="Increase quantity"
                disabled={qty >= (v.stock ?? 999)}
                onClick={() => setQty(q => q + 1)}
              >
                <Plus size={16} />
              </button>
            </div>
            <button className="btn" disabled={!available} onClick={() => add(p, variant || null, qty)}>
              <ShoppingBasket size={20} />{' '}
              {available ? 'Add to your basket' : 'Currently unavailable'}
            </button>
          </div>

          <button className="detail-whatsapp text-link" onClick={enquire}>
            <WhatsAppIcon size={20} /> A question about this one? <ArrowRight size={16} />
          </button>

          {p.variableWeight && (
            <p className="notice">
              Sold by weight. The displayed price is an estimate; the store confirms the final weight
              and amount.
            </p>
          )}

          <div className="detail-notes">
            <div>
              <Sprout size={22} strokeWidth={1.2} />
              <p>
                <strong>Cash on Delivery (COD) available.</strong>
                <br />
                Share your basket on WhatsApp. The store confirms availability and dispatch time.
              </p>
            </div>
            <div className="detail-sku">
              <span>SKU: {v.sku}</span>
              <button
                className="text-link"
                onClick={async () => {
                  try {
                    if (navigator.share) {
                      await navigator.share({ title: p.title, url: location.href });
                    } else {
                      await navigator.clipboard.writeText(location.href);
                      notify('Product link copied.');
                    }
                  } catch (e) {
                    if (!(e instanceof Error && e.name === 'AbortError')) {
                      notify('Copy this page’s address to share it.');
                    }
                  }
                }}
              >
                <Share2 size={15} /> Share
              </button>
            </div>
          </div>

          {p.externalUrl && (
            <a
              className="text-link"
              href={p.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              More product information <ArrowRight size={15} />
            </a>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="related-products">
          <div className="section-heading">
            <div>
              <div className="eyebrow">WHILE YOU’RE HERE</div>
              <h2>A little something alongside.</h2>
            </div>
            <Link to={`/category/${p.category}`} className="text-link">
              Keep browsing <ArrowRight size={16} />
            </Link>
          </div>
          <div className="product-grid">
            {related.map((r, i) => (
              <ProductCard key={r.id} product={r} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
