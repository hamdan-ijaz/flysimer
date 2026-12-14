import { useEffect, useState } from 'react'

// For purely client-side data (auth/me, search autocomplete) that isn't
// part of a page's getStaticProps. Page content itself should come in as
// props from getStaticProps/getServerSideProps, not through this hook -
// that's what gives Next.js real server-rendered HTML with no loading flash.
export default function useApiData(fetcher, deps = [], options = {}) {
  const { skip = false } = options
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(!skip)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (skip) {
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    setError(null)

    fetcher()
      .then((res) => {
        if (!cancelled) setData(res)
      })
      .catch((err) => {
        if (!cancelled) setError(err)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skip, ...deps])

  return { data, loading, error }
}
