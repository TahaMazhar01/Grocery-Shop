import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Search, SlidersHorizontal, Sprout, X } from 'lucide-react';
import { useStore } from '../context';
import type { CatalogIndex } from '../types';
import { ProductCard } from '../components/ProductCard';
import { Modal } from '../components/Modal';
import { canBuy } from '../lib/catalog';

export function Shop() {
  const { getIndex, meta, favorites, recent, format } = useStore();
  const { category: routeCategory, subcategory: routeSub } = useParams();
  const [params, setParams] = useSearchParams();
  const [index, setIndex] = useState<CatalogIndex>();
  const [error, setError] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);

  const category = routeCategory || params.get('category') || '';
  const subcategory = routeSub || params.get('subcategory') || '';
  const query = params.get('q') || '';
  const sort = params.get('sort') || 'curated';
  const availability = params.get('available') === '1';
  const favoriteOnly = params.get('favorites') === '1';
  const recentOnly = params.get('again') === '1';
  const featured = params.get('featured') === '1';
  const collection = meta.collections.find(c => c.id === params.get('collection'));
  const maxPrice = params.get('max') || '';

  const categoryObject = meta.categories.find(c => c.id === category);
  const invalidCategory = !!category && !categoryObject;
  const invalidSub = !!subcategory && !categoryObject?.subcategories.some(s => s.id === subcategory);
  const [draftQuery, setDraftQuery] = useState(query);

  useEffect(() => {
    getIndex().then(setIndex).catch(e => setError(e.message));
  }, [getIndex]);

  useEffect(() => {
    setDraftQuery(query);
  }, [query]);

  function update(key: string, value: string) {
    setParams(old => {
      const p = new URLSearchParams(old);
      if (value) {
        p.set(key, value);
      } else {
        p.delete(key);
      }
      p.delete('page');
      return p;
    });
  }

  const results = useMemo(() => {
    let rows = (index?.products || []).filter(p => {
      const matchCat = !category || p.category === category;
      const matchSub = !subcategory || p.subcategory === subcategory;
      const matchQuery =
        !query ||
        query
          .toLowerCase()
          .trim()
          .split(/\s+/)
          .every(t => p.search.includes(t));
      const matchAvail = !availability || (p.variants.length ? p.variants.some(canBuy) : canBuy(p));
      const matchFav = !favoriteOnly || favorites.includes(p.id);
      const matchRecent = !recentOnly || recent.some(x => x.productId === p.id);
      const matchFeatured = !featured || p.featured;
      const matchColl = !collection || collection.productIds.includes(p.id);
      const matchPrice = !maxPrice || p.price <= Number(maxPrice);

      return (
        matchCat &&
        matchSub &&
        matchQuery &&
        matchAvail &&
        matchFav &&
        matchRecent &&
        matchFeatured &&
        matchColl &&
        matchPrice
      );
    });

    if (sort === 'price-low') {
      rows.sort((a, b) => a.price - b.price);
    } else if (sort === 'price-high') {
      rows.sort((a, b) => b.price - a.price);
    } else if (sort === 'name') {
      rows.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      rows.sort((a, b) => Number(b.featured) - Number(a.featured));
    }

    return rows;
  }, [
    index,
    category,
    subcategory,
    query,
    availability,
    favoriteOnly,
    favorites,
    recentOnly,
    recent,
    featured,
    collection,
    maxPrice,
    sort,
  ]);

  const pageCount = Math.max(1, Math.ceil(results.length / 12));
  const page = Math.max(1, Math.min(pageCount, Number(params.get('page')) || 1));
  const rows = results.slice((page - 1) * 12, page * 12);

  const title = favoriteOnly
    ? 'Your little favourites.'
    : recentOnly
      ? 'Good things, again.'
      : query
        ? `Looking for “${query}”.`
        : collection?.title || categoryObject?.name || 'Shop all';

  const filters = (
    <div className="filter-content">
      {categoryObject && (
        <div className="filter-group">
          <h3>A little more specific</h3>
          <Link to={`/category/${categoryObject.id}`} className={!subcategory ? 'selected' : ''}>
            Everything here
          </Link>
          {categoryObject.subcategories.map(s => (
            <Link
              key={s.id}
              to={`/category/${categoryObject.id}/${s.id}`}
              className={subcategory === s.id ? 'selected' : ''}
            >
              {s.name}
            </Link>
          ))}
        </div>
      )}

      <div className="filter-group">
        <h3>Make it yours</h3>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={availability}
            onChange={e => update('available', e.target.checked ? '1' : '')}
          />
          Available items
        </label>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={favoriteOnly}
            onChange={e => update('favorites', e.target.checked ? '1' : '')}
          />
          Your favourites
        </label>
        <label className="field">
          Maximum price
          <input
            type="number"
            min="0"
            step="50"
            placeholder="Any price"
            value={maxPrice}
            onChange={e => update('max', e.target.value)}
          />
        </label>
      </div>

      {recent.length > 0 && (
        <Link className="text-link" to="/shop?again=1">
          Your previous basket <ArrowRight size={15} />
        </Link>
      )}

      <div className="filter-note">
        <Sprout size={27} strokeWidth={1.2} />
        <p>
          A little inspiration
          <br />
          for whatever’s cooking.
        </p>
      </div>
    </div>
  );

  if (invalidCategory || invalidSub) {
    return (
      <div className="empty-state section-shell">
        <h1>This shelf isn’t here.</h1>
        <Link className="btn" to="/">
          Browse all groceries
        </Link>
      </div>
    );
  }

  return (
    <div className="shop-page section-shell">
      {categoryObject && (
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link to="/">Shop all</Link>
          <span>/</span>
          <span>{categoryObject.name}</span>
        </nav>
      )}

      <div className="shop-heading">
        <h1>{title}</h1>
        <p>
          {collection?.description ||
            categoryObject?.description ||
            'The everyday essentials. The little extras. All in one place.'}
        </p>
      </div>

      <div className="shop-layout">
        <aside className="shop-sidebar">{filters}</aside>

        <div className="shop-results">
          <div className="shop-toolbar">
            <form
              className="shop-search"
              onSubmit={e => {
                e.preventDefault();
                update('q', draftQuery.trim());
              }}
            >
              <Search size={18} />
              <input
                aria-label="Search this catalog"
                value={draftQuery}
                onChange={e => setDraftQuery(e.target.value)}
                placeholder="Search the shelves…"
              />
              {draftQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setDraftQuery('');
                    update('q', '');
                  }}
                >
                  <X size={17} />
                </button>
              )}
            </form>

            <button className="filter-mobile btn-secondary" onClick={() => setFilterOpen(true)}>
              <SlidersHorizontal size={17} /> Filters
            </button>

            <label className="sort-label">
              <span>Sort by</span>
              <select
                aria-label="Sort products"
                value={sort}
                onChange={e => update('sort', e.target.value)}
              >
                <option value="curated">Our picks</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="name">Name: A–Z</option>
              </select>
            </label>
          </div>

          <div className="result-summary">
            <span>
              {index ? `${results.length.toLocaleString()} good things` : 'Finding the good things…'}
            </span>
            {maxPrice && (
              <button className="filter-chip" onClick={() => update('max', '')}>
                Under {format(Number(maxPrice))}
                <X size={13} />
              </button>
            )}
            {query && (
              <button className="filter-chip" onClick={() => update('q', '')}>
                {query}
                <X size={13} />
              </button>
            )}
          </div>

          {error ? (
            <div className="notice">
              {error}
              <button
                onClick={() => {
                  setError('');
                  getIndex().then(setIndex).catch(e => setError(e.message));
                }}
              >
                Try again
              </button>
            </div>
          ) : !index ? (
            <div className="product-grid shop-product-grid">
              {Array.from({length: 6}, (_, i) => (
                <div className="product-skeleton" key={i} />
              ))}
            </div>
          ) : !rows.length ? (
            <div className="empty-state">
              <Search size={38} strokeWidth={1} />
              <h2>No good things here just yet.</h2>
              <p>
                {favoriteOnly
                  ? 'Tap the heart on a product to keep it here.'
                  : 'Try a simpler search or give your filters a little more room.'}
              </p>
              <Link className="btn" to="/">
                Explore all groceries <ArrowRight size={17} />
              </Link>
            </div>
          ) : (
            <div className="product-grid shop-product-grid">
              {rows.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          )}

          {pageCount > 1 && (
            <nav className="pagination" aria-label="Product pages">
              <button
                disabled={page === 1}
                onClick={() => {
                  setParams(p => {
                    p.set('page', String(page - 1));
                    return p;
                  });
                  window.scrollTo({ top: 200, behavior: 'instant' });
                }}
              >
                <ArrowLeft size={16} /> Previous
              </button>
              <span>
                Page {page} of {pageCount}
              </span>
              <button
                disabled={page === pageCount}
                onClick={() => {
                  setParams(p => {
                    p.set('page', String(page + 1));
                    return p;
                  });
                  window.scrollTo({ top: 200, behavior: 'instant' });
                }}
              >
                Next <ArrowRight size={16} />
              </button>
            </nav>
          )}

          <p className="catalog-date">
            Shelf update:{' '}
            {new Date(meta.updatedAt).toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </p>
        </div>
      </div>

      <Modal
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        title="Your kind of groceries"
        className="drawer"
      >
        {filters}
        <button className="btn" onClick={() => setFilterOpen(false)}>
          Show {results.length} products
        </button>
      </Modal>
    </div>
  );
}
