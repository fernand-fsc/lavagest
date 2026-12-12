import { useCallback, useEffect, useRef, useState } from 'react'
import { onDataChange } from '../services/db'

/**
 * Executa uma consulta assíncrona e a refaz automaticamente quando
 * qualquer tabela é alterada pelos repositórios.
 */
export function useQuery(fetcher, deps = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const fetcherRef = useRef(fetcher)
  fetcherRef.current = fetcher

  const run = useCallback(async () => {
    try {
      setError(null)
      setData(await fetcherRef.current())
    } catch (e) {
      setError(e)
    } finally {
      setLoading(false)
    }
  }, [])

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { run() }, deps)
  useEffect(() => onDataChange(run), [run])

  return { data, loading, error, refetch: run }
}
