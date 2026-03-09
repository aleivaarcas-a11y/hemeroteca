
import React, { useState, useEffect, useCallback } from 'react';
import * as db from '../services/db';

function useIndexedDB<T>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>, boolean] {
  const [storedValue, setStoredValue] = useState<T>(initialValue);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const loadData = async () => {
      try {
        // Try loading from IDB
        const item = await db.get<T>(key);
        
        if (item !== undefined) {
          if (isMounted) setStoredValue(item);
        } else {
          // Migration logic: Check localStorage for existing data
          if (typeof window !== 'undefined') {
            const localItem = window.localStorage.getItem(key);
            if (localItem) {
                try {
                    const parsed = JSON.parse(localItem);
                    if (isMounted) setStoredValue(parsed);
                    await db.set(key, parsed); // Save to IDB
                } catch (e) {
                    console.error(`Error parsing localStorage key "${key}":`, e);
                }
            }
          }
        }
      } catch (error) {
        console.error(`Error loading key "${key}" from IndexedDB:`, error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadData();
    return () => { isMounted = false; };
  }, [key]);

  const setValue = useCallback((value: React.SetStateAction<T>) => {
      setStoredValue((prev) => {
          const valueToStore = value instanceof Function ? (value as (prev: T) => T)(prev) : value;
          db.set(key, valueToStore).catch(err => console.error(`Error saving key "${key}" to IndexedDB:`, err));
          return valueToStore;
      });
  }, [key]);

  return [storedValue, setValue, loading];
}

export default useIndexedDB;
