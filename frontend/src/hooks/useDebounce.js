import { useState, useEffect } from 'react';

/**
 * Custom hook untuk menunda (debounce) pembaruan nilai input pencarian/filter
 * sehingga proses filtering tidak dieksekusi pada setiap ketikan keyboard.
 */
export function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
