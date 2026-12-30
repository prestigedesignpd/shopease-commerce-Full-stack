import { useEffect, useState } from 'react'
import { RouterProvider } from 'react-router-dom'
import { Toaster } from 'sonner'
import { env } from './config/env'
import { router } from './routes'
import { catalogApi } from './services/api/catalog.api'
import {
  mapApiProductToStorefront,
  setLiveProducts,
  type ApiStorefrontProduct,
} from './services/product.service'
import { useCartStore } from './stores/cart.store'

function App() {
  const [catalogVersion, setCatalogVersion] = useState(0)

  useEffect(() => {
    if (!env.isApiMode) return
    let active = true
    catalogApi
      .listProducts({ pageSize: 100 })
      .then((res) => {
        if (!active) return
        const rows = (res?.data?.items ?? []) as ApiStorefrontProduct[]
        if (rows.length > 0) {
          const mapped = rows.map(mapApiProductToStorefront)
          setLiveProducts(mapped)
          useCartStore.getState().syncWithLiveCatalog(mapped)
          setCatalogVersion((v) => v + 1)
        }
      })
      .catch(() => {
        // Leave existing preview catalog visible if API is temporarily unreachable
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <>
      <RouterProvider key={catalogVersion} router={router} />
      <Toaster position="bottom-right" richColors />
    </>
  )
}

export default App
