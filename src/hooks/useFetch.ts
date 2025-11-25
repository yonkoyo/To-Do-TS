import { useState, useEffect } from 'react';

interface UseFetchProps<Type extends any[]> {
  url: string;
  initialValue: Type;
}

export function useFetch<Type extends any[]>({ url, initialValue }: UseFetchProps<Type>) {
  const [items, setItems] = useState<Type>(initialValue);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(url);
        const data: Type = await response.json();
        const withLocalId = data.map((item: any) => ({
          ...item,
          localId: Date.now() + Math.random(),
        })) as Type;
        setItems(withLocalId);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Unknown error'));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [url]);

  return { items, setItems, loading, error };
}
