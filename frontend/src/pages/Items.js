import React, { useEffect } from 'react';
import { useData } from '../state/DataContext';
import { Link } from 'react-router-dom';

// Dynamically import FixedSizeList to avoid errors if not found
let FixedSizeList;
try {
  FixedSizeList = require('react-window').FixedSizeList;
} catch (e) {
  FixedSizeList = undefined;
}

function Items() {
  const { items, total, page, limit, search, loading, fetchItems, setPage, setSearch } = useData();

  useEffect(() => {
    const controller = new AbortController();
    fetchItems(controller.signal, { page, limit, q: search }).catch(console.error);
    return () => controller.abort();
  }, [page, limit, search, fetchItems]);

  const totalPages = Math.ceil(total / limit);
  const canVirtualize = typeof FixedSizeList === 'function';

  const Row = ({ index, style }) => {
    const item = items[index];
    return (
      <li style={style} key={item.id}>
        <Link to={'/items/' + item.id}>{item.name}</Link>
      </li>
    );
  };

  return (
    <div style={{ maxWidth: 420, margin: '0 auto', padding: 24 }}>
      <form
        onSubmit={e => { e.preventDefault(); setPage(1); fetchItems(undefined, { page: 1, q: search }); }}
        style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}
        aria-label="Search items"
      >
        <input
          type="search"
          value={search}
          placeholder="Search items..."
          onChange={e => setSearch(e.target.value)}
          style={{ marginRight: 8, flex: 1, padding: 8, borderRadius: 4, border: '1px solid #ccc' }}
          aria-label="Search items"
        />
        <button type="submit" style={{ padding: '8px 16px', borderRadius: 4, border: 'none', background: '#1976d2', color: '#fff' }}>Search</button>
      </form>
      {loading ? (
        <div style={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="skeleton-list" aria-busy="true" aria-label="Loading items">
            {[...Array(8)].map((_, i) => (
              <div key={i} style={{ height: 40, marginBottom: 8, background: '#eee', borderRadius: 4, animation: 'pulse 1.5s infinite' }} />
            ))}
          </div>
        </div>
      ) : items.length === 0 ? (
        <p>No items found.</p>
      ) : canVirtualize ? (
        <FixedSizeList
          height={400}
          itemCount={items.length}
          itemSize={48}
          width={400}
        >
          {Row}
        </FixedSizeList>
      ) : (
        <ul>
          {items.map(item => (
            <li key={item.id}>
              <Link to={'/items/' + item.id}>{item.name}</Link>
            </li>
          ))}
        </ul>
      )}
      <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <button onClick={() => setPage(page - 1)} disabled={page <= 1} style={{ padding: '8px 12px', borderRadius: 4, border: 'none', background: page <= 1 ? '#eee' : '#1976d2', color: page <= 1 ? '#888' : '#fff', marginRight: 8 }}>Prev</button>
        <span style={{ margin: '0 8px', minWidth: 80, textAlign: 'center' }}>Page {page} of {totalPages}</span>
        <button onClick={() => setPage(page + 1)} disabled={page >= totalPages} style={{ padding: '8px 12px', borderRadius: 4, border: 'none', background: page >= totalPages ? '#eee' : '#1976d2', color: page >= totalPages ? '#888' : '#fff', marginLeft: 8 }}>Next</button>
      </div>
      <style>{`
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.5; }
          100% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}

export default Items;