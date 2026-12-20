import { useEffect, useState } from 'react';

/**
 * Delays updating a value until the user stops typing for `delay` ms.
 * Prevents firing unnecessary API calls on every keystroke.
 */
export function useDebounce(value, delay = 280) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
