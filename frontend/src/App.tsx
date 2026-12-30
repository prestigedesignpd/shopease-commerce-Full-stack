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
      .listProducts({ pageSize: 200 })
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
      <Toaster
        position="top-center"
        visibleToasts={3}
        duration={3200}
        gap={6}
        offset={12}
        mobileOffset={10}
        toastOptions={{
          unstyled: true,
          classNames: {
            toast: 'se-toast',
            success: 'se-toast-success',
            error: 'se-toast-error',
            warning: 'se-toast-warning',
            info: 'se-toast-info',
          },
        }}
      />
    </>
  )
}

export default App
