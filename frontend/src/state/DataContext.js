import React, { createContext, useCallback, useContext, useState } from 'react';

const DataContext = createContext();

export function DataProvider({ children }) {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  // Fetch items with pagination and search
  const fetchItems = useCallback(async (signal, opts = {}) => {
    setLoading(true);
    const p = opts.page ?? page;
    const l = opts.limit ?? limit;
    const q = opts.q ?? search;
    const params = new URLSearchParams({ page: p, limit: l });
    if (q) params.append('q', q);
    const res = await fetch(`http://localhost:3001/api/items?${params}`, { signal });
    const json = await res.json();
    setItems(json.items);
    setTotal(json.total);
    setPage(json.page);
    setLimit(json.limit);
    setSearch(q);
    setLoading(false);
  }, [page, limit, search]);

  return (
    <DataContext.Provider value={{ items, total, page, limit, search, loading, fetchItems, setPage, setLimit, setSearch }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);