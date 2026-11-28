import {useCallback, useState} from "react";

const useFetch = (callback) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fn = useCallback(
    async (...args) => {
      setLoading(true);
      setError(null);

      try {
        const result = await callback(...args);
        setData(result);
        return result;
      } catch (fetchError) {
        setError(fetchError);
        throw fetchError;
      } finally {
        setLoading(false);
      }
    },
    [callback],
  );

  return {data, loading, error, fn};
};

export default useFetch;
