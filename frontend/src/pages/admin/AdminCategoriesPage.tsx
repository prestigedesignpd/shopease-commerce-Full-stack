import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import {
  Boxes,
  ChevronDown,
  ChevronRight,
  Download,
  Eye,
  FolderTree,
  Layers,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Search,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { ImageWithFallback } from '../../components/common/ImageWithFallback'
import { Pagination } from '../../components/common/Pagination'
import { env } from '../../config/env'
import { categoryFacetGroups } from '../../data/constants/category-filters'
import { mockCategories } from '../../data/mock/categories.mock'
import { mockProducts } from '../../data/mock/products.mock'
import { adminApi } from '../../services/api/admin.api'
import { productService } from '../../services/product.service'
import type { NormalizedApiError } from '../../types/api'

const PAGE_SIZE = 10

interface SubcategoryRecord {
  id: string
  name: string
  slug: string
  image: string
  productCount: number
}

interface CategoryRecord {
  id: string
  name: string
  slug: string
  image: string
  isActive: boolean
  productCount: number
  subcategories: SubcategoryRecord[]
}

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function buildInitialCategories(): CategoryRecord[] {
  const counts = productService.getCategoryCounts()

  return mockCategories.map((cat) => {
    const subGroup = categoryFacetGroups.find(
      (g) => g.categorySlug === cat.slug && g.id.includes('subcategories')
    )
    const subs: SubcategoryRecord[] = (subGroup?.options ?? []).map((opt) => {
      const matchingProducts = mockProducts.filter(
        (p) =>
          p.categorySlug === cat.slug &&
          (opt.keywords.some((kw) =>
            `${p.name} ${p.subtitle}`.toLowerCase().includes(kw.toLowerCase())
          ) ||
            (p.subcategory ?? '').toLowerCase() === opt.label.toLowerCase())
      )
      return {
        id: `${cat.slug}-${opt.value}`,
        name: opt.label,
        slug: opt.value,
        image: matchingProducts[0]?.image ?? cat.image,
        productCount: matchingProducts.length,
      }
    })

    return {
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      image: cat.image,
      isActive: cat.isActive,
      productCount: counts[cat.slug] ?? cat.productCount,
      subcategories: subs,
    }
  })
}

type SortOption = 'name-asc' | 'name-desc' | 'products-desc' | 'subs-desc'

interface ApiCategoryRow {
  id: string
  parent_id?: string | null
  name: string
  slug: string
  image_url?: string | null
  is_active?: boolean
}

function mapApiCategoriesToTree(rows: ApiCategoryRow[]): CategoryRecord[] {
  const parents = rows.filter((r) => !r.parent_id)
  return parents.map((p) => {
    const subs: SubcategoryRecord[] = rows
      .filter((child) => child.parent_id === p.id)
      .map((child) => ({
        id: child.id,
        name: child.name,
        slug: child.slug,
        image: child.image_url ?? p.image_url ?? '',
        productCount: 0,
      }))
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      image: p.image_url ?? '',
      isActive: p.is_active !== false,
      productCount: 0,
      subcategories: subs,
    }
  })
}

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryRecord[]>(
    env.isApiMode ? [] : buildInitialCategories
  )

  useEffect(() => {
    if (!env.isApiMode) return
    let active = true
    adminApi
      .listCategories()
      .then((rows) => {
        if (!active) return
        setCategories(mapApiCategoriesToTree(rows as ApiCategoryRow[]))
      })
      .catch((err) => {
        if (!active) return
        const apiErr = err as NormalizedApiError
        toast.error(apiErr.message || 'Unable to load categories from Supabase.')
      })
    return () => {
      active = false
    }
  }, [])
  const [treeSearch, setTreeSearch] = useState('')
  const [tableSearch, setTableSearch] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('name-asc')
  const [expandedSlugs, setExpandedSlugs] = useState<string[]>([
    'phones-accessories',
    'electronics',
  ])
  const [selectedSlug, setSelectedSlug] = useState<string>('all')
  const [statusTab, setStatusTab] = useState<'all' | 'active' | 'inactive'>('all')
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [bulkAction, setBulkAction] = useState('')
  const [page, setPage] = useState(1)

  // Category Modal State
  const [categoryModalOpen, setCategoryModalOpen] = useState(false)
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null)
  const [catName, setCatName] = useState('')
  const [catSlug, setCatSlug] = useState('')
  const [catImage, setCatImage] = useState('')
  const [catActive, setCatActive] = useState(true)

  // Subcategory Modal State
  const [subModalOpen, setSubModalOpen] = useState(false)
  const [subParentId, setSubParentId] = useState<string>('')
  const [editingSubId, setEditingSubId] = useState<string | null>(null)
  const [subName, setSubName] = useState('')
  const [subImage, setSubImage] = useState('')

  const totalSubcategories = useMemo(
    () => categories.reduce((sum, c) => sum + c.subcategories.length, 0),
    [categories]
  )

  const activeCount = useMemo(
    () => categories.filter((c) => c.isActive).length,
    [categories]
  )

  const toggleExpand = (slug: string) => {
    setExpandedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    )
  }

  const treeCategories = useMemo(() => {
    if (!treeSearch.trim()) return categories
    const q = treeSearch.trim().toLowerCase()
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.subcategories.some((s) => s.name.toLowerCase().includes(q))
    )
  }, [categories, treeSearch])

  const filteredCategories = useMemo(() => {
    const list = categories.filter((c) => {
      if (selectedSlug !== 'all' && c.slug !== selectedSlug) return false
      if (statusTab === 'active' && !c.isActive) return false
      if (statusTab === 'inactive' && c.isActive) return false
      if (tableSearch.trim()) {
        const q = tableSearch.trim().toLowerCase()
        const matchesCat =
          c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q)
        const matchesSub = c.subcategories.some((s) =>
          s.name.toLowerCase().includes(q)
        )
        return matchesCat || matchesSub
      }
      return true
    })

    const sorted = [...list]
    if (sortBy === 'name-asc') sorted.sort((a, b) => a.name.localeCompare(b.name))
    if (sortBy === 'name-desc') sorted.sort((a, b) => b.name.localeCompare(a.name))
    if (sortBy === 'products-desc') sorted.sort((a, b) => b.productCount - a.productCount)
    if (sortBy === 'subs-desc')
      sorted.sort((a, b) => b.subcategories.length - a.subcategories.length)
    return sorted
  }, [categories, selectedSlug, statusTab, tableSearch, sortBy])

  const totalPages = Math.max(1, Math.ceil(filteredCategories.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageItems = filteredCategories.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  )

  const allSelected =
    pageItems.length > 0 && pageItems.every((c) => selectedIds.includes(c.id))

  const toggleAll = (checked: boolean) => {
    setSelectedIds(checked ? pageItems.map((c) => c.id) : [])
  }

  const toggleOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const openAddCategoryModal = () => {
    setEditingCategoryId(null)
    setCatName('')
    setCatSlug('')
    setCatImage('')
    setCatActive(true)
    setCategoryModalOpen(true)
  }

  const openEditCategoryModal = (cat: CategoryRecord) => {
    setEditingCategoryId(cat.id)
    setCatName(cat.name)
    setCatSlug(cat.slug)
    setCatImage(cat.image)
    setCatActive(cat.isActive)
    setCategoryModalOpen(true)
  }

  const handleSaveCategory = async (e: FormEvent) => {
    e.preventDefault()
    if (!catName.trim()) {
      toast.error('Category name is required.')
      return
    }
    const finalSlug = toSlug(catSlug || catName)
    const finalImage = catImage.trim()

    try {
      if (editingCategoryId) {
        if (env.isApiMode) {
          await adminApi.updateCategory(editingCategoryId, {
            name: catName.trim(),
            slug: finalSlug,
            imageUrl: finalImage || null,
            isActive: catActive,
          })
        }
        setCategories((prev) =>
          prev.map((c) =>
            c.id === editingCategoryId
              ? {
                  ...c,
                  name: catName.trim(),
                  slug: finalSlug,
                  image: finalImage || c.image,
                  isActive: catActive,
                }
              : c
          )
        )
        toast.success(`Updated category "${catName.trim()}"`)
      } else {
        if (env.isApiMode) {
          const created = (await adminApi.createCategory({
            name: catName.trim(),
            slug: finalSlug,
            imageUrl: finalImage || null,
            isActive: catActive,
          })) as ApiCategoryRow
          setCategories((prev) => [
            {
              id: created.id,
              name: created.name,
              slug: created.slug,
              image: created.image_url ?? '',
              isActive: created.is_active !== false,
              productCount: 0,
              subcategories: [],
            },
            ...prev,
          ])
        } else {
          const newCat: CategoryRecord = {
            id: `CAT-${Date.now()}`,
            name: catName.trim(),
            slug: finalSlug,
            image: finalImage || mockCategories[0].image,
            isActive: catActive,
            productCount: 0,
            subcategories: [],
          }
          setCategories((prev) => [newCat, ...prev])
        }
        toast.success(`Created category "${catName.trim()}"`)
      }
      setCategoryModalOpen(false)
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Unable to save category.')
    }
  }

  const handleDeleteCategory = async (cat: CategoryRecord) => {
    if (!window.confirm(`Delete category "${cat.name}" from the database?`)) return
    try {
      if (env.isApiMode) {
        await adminApi.deleteCategory(cat.id)
      }
      setCategories((prev) => prev.filter((c) => c.id !== cat.id))
      setSelectedIds((prev) => prev.filter((id) => id !== cat.id))
      if (selectedSlug === cat.slug) setSelectedSlug('all')
      toast.success(`Deleted category "${cat.name}"`)
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Unable to delete category (it may have products attached).')
    }
  }

  const openAddSubModal = (parentId: string) => {
    setSubParentId(parentId)
    setEditingSubId(null)
    setSubName('')
    setSubImage('')
    setSubModalOpen(true)
  }

  const openEditSubModal = (parentId: string, sub: SubcategoryRecord) => {
    setSubParentId(parentId)
    setEditingSubId(sub.id)
    setSubName(sub.name)
    setSubImage(sub.image)
    setSubModalOpen(true)
  }

  const handleSaveSubcategory = (e: FormEvent) => {
    e.preventDefault()
    if (!subName.trim()) {
      toast.error('Subcategory name is required.')
      return
    }
    const parent = categories.find((c) => c.id === subParentId)
    if (!parent) return

    const finalImage = subImage.trim() || parent.image
    if (editingSubId) {
      setCategories((prev) =>
        prev.map((c) =>
          c.id === subParentId
            ? {
                ...c,
                subcategories: c.subcategories.map((s) =>
                  s.id === editingSubId
                    ? {
                        ...s,
                        name: subName.trim(),
                        slug: toSlug(subName),
                        image: finalImage,
                      }
                    : s
                ),
              }
            : c
        )
      )
      toast.success(`Updated subcategory "${subName.trim()}"`)
    } else {
      const newSub: SubcategoryRecord = {
        id: `${parent.slug}-${Date.now()}`,
        name: subName.trim(),
        slug: toSlug(subName),
        image: finalImage,
        productCount: 0,
      }
      setCategories((prev) =>
        prev.map((c) =>
          c.id === subParentId
            ? { ...c, subcategories: [...c.subcategories, newSub] }
            : c
        )
      )
      if (!expandedSlugs.includes(parent.slug)) {
        setExpandedSlugs((prev) => [...prev, parent.slug])
      }
      toast.success(`Added subcategory "${newSub.name}" under ${parent.name}`)
    }
    setSubModalOpen(false)
  }

  const handleBulkApply = () => {
    if (selectedIds.length === 0) {
      toast.error('Select at least one category first.')
      return
    }
    if (!bulkAction) {
      toast.error('Choose a bulk action.')
      return
    }
    if (bulkAction === 'Activate') {
      setCategories((prev) =>
        prev.map((c) => (selectedIds.includes(c.id) ? { ...c, isActive: true } : c))
      )
    } else if (bulkAction === 'Deactivate') {
      setCategories((prev) =>
        prev.map((c) => (selectedIds.includes(c.id) ? { ...c, isActive: false } : c))
      )
    } else if (bulkAction === 'Delete') {
      setCategories((prev) => prev.filter((c) => !selectedIds.includes(c.id)))
      setSelectedIds([])
    }
    toast.success(`Applied "${bulkAction}" to ${selectedIds.length} category(ies).`)
  }

  const catFileInputRef = useRef<HTMLInputElement>(null)
  const subFileInputRef = useRef<HTMLInputElement>(null)

  const handleImageFileSelect = (
    e: ChangeEvent<HTMLInputElement>,
    setter: (value: string) => void
  ) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setter(reader.result)
        toast.success(`Loaded image: ${file.name}`)
      }
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const handleExportCsv = () => {
    const escapeCsv = (value: string | number) => {
      const str = String(value)
      return `"${str.replace(/"/g, '""')}"`
    }

    const header = [
      'ID',
      'Category',
      'Slug',
      'Status',
      'Products',
      'Subcategory Count',
      'Subcategories',
    ]

    const rows = filteredCategories.map((c) => [
      escapeCsv(c.id),
      escapeCsv(c.name),
      escapeCsv(c.slug),
      escapeCsv(c.isActive ? 'Active' : 'Inactive'),
      escapeCsv(c.productCount),
      escapeCsv(c.subcategories.length),
      escapeCsv(c.subcategories.map((s) => s.name).join(' | ')),
    ])

    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `shopease-categories-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    toast.success(`Exported ${filteredCategories.length} categories to CSV`)
  }

  const activePercent =
    categories.length === 0 ? 0 : Math.round((activeCount / categories.length) * 100)

  return (
    <div className="space-y-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Categories Management
          </h1>
          <p className="text-xs text-[#64748B]">
            Organise your product categories, subcategories, images, and visibility.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex h-10 items-center gap-1.5 rounded-none border border-[#CBD5E1] bg-white px-4 text-xs font-bold text-slate-900 hover:border-indigo-600 hover:text-indigo-600"
          >
            <Download className="h-4 w-4" />
            <span>Export</span>
          </button>
          <button
            type="button"
            onClick={openAddCategoryModal}
            className="inline-flex h-10 items-center gap-1.5 rounded-none bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            <span>Add Category</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Cards (sharp edges, clean icons without background boxes) */}
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <Layers className="h-5 w-5 shrink-0 text-indigo-600" />
          <div>
            <p className="text-xl font-extrabold text-slate-900">{categories.length}</p>
            <p className="text-[11px] text-[#64748B]">Total Categories</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <Boxes className="h-5 w-5 shrink-0 text-[#16A34A]" />
          <div>
            <p className="text-xl font-extrabold text-slate-900">
              {totalSubcategories}
            </p>
            <p className="text-[11px] text-[#64748B]">Subcategories</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <Tag className="h-5 w-5 shrink-0 text-[#7C3AED]" />
          <div>
            <p className="text-xl font-extrabold text-slate-900">{mockProducts.length}</p>
            <p className="text-[11px] text-[#64748B]">Assigned Products</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <Eye className="h-5 w-5 shrink-0 text-[#FF6B1A]" />
          <div>
            <p className="text-xl font-extrabold text-slate-900">{activePercent}%</p>
            <p className="text-[11px] text-[#64748B]">Active Categories</p>
          </div>
        </div>
      </div>

      {/* Main 2-Column Area */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[300px_1fr]">
        {/* Left: Category Tree with Images */}
        <aside className="rounded-none border border-[#CBD5E1] bg-white p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-slate-900">Category Tree</h2>
            <button
              type="button"
              onClick={openAddCategoryModal}
              className="rounded-none border border-indigo-600 bg-[#EFF6FF] px-2.5 py-1 text-[11px] font-bold text-indigo-600 hover:bg-indigo-600 hover:text-white"
            >
              + Add
            </button>
          </div>

          <div className="relative mb-3">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="search"
              value={treeSearch}
              onChange={(e) => setTreeSearch(e.target.value)}
              placeholder="Search tree or subcategory..."
              className="h-9 w-full rounded-none border border-[#CBD5E1] bg-[#F8FAFC] pr-3 pl-8 text-xs focus:border-indigo-600 focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setSelectedSlug('all')}
            className={`mb-2 flex w-full items-center justify-between rounded-none border px-2.5 py-2 text-xs font-bold transition-colors ${
              selectedSlug === 'all'
                ? 'border-indigo-600 bg-[#EFF6FF] text-indigo-600'
                : 'border-transparent text-slate-900 hover:bg-[#F1F5F9]'
            }`}
          >
            <span className="flex items-center gap-2">
              <FolderTree className="h-4 w-4" />
              <span>All Categories</span>
            </span>
            <span className="rounded-none bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-900">
              {categories.length}
            </span>
          </button>

          <ul className="no-scrollbar max-h-[500px] space-y-1 overflow-y-auto text-xs">
            {treeCategories.map((cat) => {
              const expanded = expandedSlugs.includes(cat.slug)
              const isSelected = selectedSlug === cat.slug
              return (
                <li key={cat.id} className="border-b border-[#F1F5F9] pb-1 last:border-b-0">
                  <div
                    className={`flex items-center justify-between gap-1 rounded-none px-1 py-1.5 transition-colors ${
                      isSelected ? 'bg-[#EFF6FF] text-indigo-600' : 'hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleExpand(cat.slug)}
                      aria-label={`Toggle ${cat.name} subcategories`}
                      className="p-0.5 text-[#64748B]"
                    >
                      {expanded ? (
                        <ChevronDown className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedSlug(cat.slug)}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left font-bold"
                    >
                      <ImageWithFallback
                        src={cat.image}
                        alt={cat.name}
                        className="h-6 w-6 shrink-0 rounded-none border border-[#E2E8F0] bg-white object-contain p-0.5"
                      />
                      <span className="truncate">{cat.name}</span>
                    </button>

                    <span className="rounded-none bg-[#F1F5F9] px-1.5 py-0.5 text-[10px] font-bold text-[#475569]">
                      {cat.subcategories.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => openAddSubModal(cat.id)}
                      title={`Add subcategory under ${cat.name}`}
                      aria-label={`Add subcategory under ${cat.name}`}
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-none text-indigo-600 hover:bg-[#DBEAFE]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {expanded && (
                    <ul className="mt-1 ml-6 space-y-1 border-l-2 border-[#CBD5E1] pl-2.5 text-[11px] text-[#334155]">
                      {cat.subcategories.length === 0 ? (
                        <li className="py-1 text-[10.5px] text-[#94A3B8]">
                          No subcategories yet
                        </li>
                      ) : (
                        cat.subcategories.map((sub) => (
                          <li
                            key={sub.id}
                            className="group flex items-center justify-between gap-2 rounded-none px-1.5 py-1 hover:bg-[#F1F5F9]"
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <ImageWithFallback
                                src={sub.image}
                                alt={sub.name}
                                className="h-5 w-5 shrink-0 rounded-none border border-[#E2E8F0] bg-white object-contain p-0.5"
                              />
                              <span className="truncate font-medium">{sub.name}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => openEditSubModal(cat.id, sub)}
                              aria-label={`Edit ${sub.name}`}
                              className="opacity-0 transition-opacity group-hover:opacity-100 hover:text-indigo-600"
                            >
                              <Pencil className="h-3 w-3" />
                            </button>
                          </li>
                        ))
                      )}
                    </ul>
                  )}
                </li>
              )
            })}
          </ul>
        </aside>

        {/* Right: Categories Table / Grid */}
        <section className="overflow-hidden rounded-none border border-[#CBD5E1] bg-white">
          {/* Tabs, Search, Sort & View Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-4 py-3">
            <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
              {(
                [
                  { id: 'all' as const, label: 'All', count: categories.length },
                  { id: 'active' as const, label: 'Active', count: activeCount },
                  {
                    id: 'inactive' as const,
                    label: 'Inactive',
                    count: categories.length - activeCount,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setStatusTab(tab.id)
                    setPage(1)
                  }}
                  className={`relative inline-flex items-center gap-1.5 pb-1 transition-colors ${
                    statusTab === tab.id
                      ? 'text-indigo-600 after:absolute after:right-0 after:-bottom-3 after:left-0 after:h-[2px] after:bg-indigo-600'
                      : 'text-[#64748B] hover:text-slate-900'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="rounded-none bg-[#F1F5F9] px-1.5 py-0.5 text-[10px]">
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  type="search"
                  value={tableSearch}
                  onChange={(e) => {
                    setTableSearch(e.target.value)
                    setPage(1)
                  }}
                  placeholder="Filter categories..."
                  className="h-8 w-44 rounded-none border border-[#CBD5E1] bg-[#F8FAFC] pr-2 pl-8 text-xs focus:border-indigo-600 focus:bg-white focus:outline-none"
                />
              </div>

              <select
                aria-label="Sort categories"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-8 rounded-none border border-[#CBD5E1] bg-white px-2 text-xs font-semibold text-[#334155]"
              >
                <option value="name-asc">Sort: Name A–Z</option>
                <option value="name-desc">Sort: Name Z–A</option>
                <option value="products-desc">Sort: Most Products</option>
                <option value="subs-desc">Sort: Most Subcategories</option>
              </select>

              <div className="flex overflow-hidden rounded-none border border-[#CBD5E1]">
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  aria-label="List view"
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-none ${
                    viewMode === 'table' ? 'bg-indigo-600 text-white' : 'bg-white text-[#475569]'
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-none ${
                    viewMode === 'grid' ? 'bg-indigo-600 text-white' : 'bg-white text-[#475569]'
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {viewMode === 'table' ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#CBD5E1] bg-slate-800 text-[11px] font-bold tracking-wide text-white uppercase">
                    <th className="w-10 px-4 py-3">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={(e) => toggleAll(e.target.checked)}
                        aria-label="Select all categories"
                        className="h-4 w-4 rounded-none border-[#CBD5E1] accent-indigo-600"
                      />
                    </th>
                    <th className="px-3 py-3">Category</th>
                    <th className="px-3 py-3">Subcategories</th>
                    <th className="px-3 py-3">Slug</th>
                    <th className="px-3 py-3">Products</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {pageItems.map((cat, idx) => (
                    <tr
                      key={cat.id}
                      className={`transition-colors hover:bg-[#DBEAFE]/55 ${
                        idx % 2 === 0 ? 'bg-white' : 'bg-[#F1F5F9]'
                      }`}
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(cat.id)}
                          onChange={() => toggleOne(cat.id)}
                          aria-label={`Select ${cat.name}`}
                          className="h-4 w-4 rounded-none border-[#CBD5E1] accent-indigo-600"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-none border border-[#E2E8F0] bg-white p-1">
                            <ImageWithFallback
                              src={cat.image}
                              alt={cat.name}
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <span className="font-bold text-slate-900">{cat.name}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-1.5">
                          {cat.subcategories.slice(0, 3).map((sub) => (
                            <ImageWithFallback
                              key={sub.id}
                              src={sub.image}
                              alt={sub.name}
                              className="h-6 w-6 rounded-none border border-[#CBD5E1] bg-white object-contain p-0.5"
                            />
                          ))}
                          <span className="ml-1 text-[11px] font-bold text-[#475569]">
                            {cat.subcategories.length}
                          </span>
                          <button
                            type="button"
                            onClick={() => openAddSubModal(cat.id)}
                            title="Add subcategory"
                            className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-none border border-indigo-600 text-indigo-600 hover:bg-indigo-600 hover:text-white"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </td>
                      <td className="px-3 py-3 font-mono text-[11px] text-[#64748B]">
                        {cat.slug}
                      </td>
                      <td className="px-3 py-3 font-bold text-slate-900">
                        {cat.productCount}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-none px-2.5 py-0.5 text-[10.5px] font-bold ${
                            cat.isActive
                              ? 'bg-[#DCFCE7] text-[#15803D]'
                              : 'bg-[#E2E8F0] text-[#475569]'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-none ${
                              cat.isActive ? 'bg-[#16A34A]' : 'bg-[#64748B]'
                            }`}
                          />
                          {cat.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1 text-[#475569]">
                          <Link
                            to={`/categories/${cat.slug}`}
                            aria-label={`View ${cat.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-none hover:bg-[#EFF6FF] hover:text-indigo-600"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => openEditCategoryModal(cat)}
                            aria-label={`Edit ${cat.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-none hover:bg-[#EFF6FF] hover:text-indigo-600"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(cat)}
                            aria-label={`Delete ${cat.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-none hover:bg-[#FEE2E2] hover:text-[#DC2626]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 p-4 sm:grid-cols-2 lg:grid-cols-3">
              {pageItems.map((cat) => (
                <div
                  key={cat.id}
                  className="flex flex-col rounded-none border border-[#CBD5E1] bg-white"
                >
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2">
                    <span className="font-mono text-[10px] font-bold text-[#475569]">
                      {cat.slug}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-none px-2 py-0.5 text-[10px] font-bold ${
                        cat.isActive
                          ? 'bg-[#DCFCE7] text-[#15803D]'
                          : 'bg-[#E2E8F0] text-[#475569]'
                      }`}
                    >
                      {cat.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 p-3">
                    <ImageWithFallback
                      src={cat.image}
                      alt={cat.name}
                      className="h-14 w-14 shrink-0 rounded-none border border-[#E2E8F0] bg-[#F8FAFC] object-contain p-1"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold text-slate-900">
                        {cat.name}
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {cat.productCount} products · {cat.subcategories.length} subcategories
                      </p>
                    </div>
                  </div>
                  {cat.subcategories.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 border-t border-[#F1F5F9] px-3 py-2.5">
                      {cat.subcategories.slice(0, 4).map((sub) => (
                        <span
                          key={sub.id}
                          className="inline-flex items-center gap-1 rounded-none border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 text-[10px] text-[#334155]"
                        >
                          <img
                            src={sub.image}
                            alt={sub.name}
                            className="h-3.5 w-3.5 object-contain"
                          />
                          {sub.name}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="mt-auto grid grid-cols-3 divide-x divide-[#E2E8F0] border-t border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-bold text-[#334155]">
                    <button
                      type="button"
                      onClick={() => openAddSubModal(cat.id)}
                      className="inline-flex h-8 items-center justify-center gap-1 hover:bg-[#EFF6FF] hover:text-indigo-600"
                    >
                      <Plus className="h-3 w-3" /> Sub
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditCategoryModal(cat)}
                      className="inline-flex h-8 items-center justify-center gap-1 hover:bg-[#EFF6FF] hover:text-indigo-600"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat)}
                      className="inline-flex h-8 items-center justify-center gap-1 hover:bg-[#FEE2E2] hover:text-[#DC2626]"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Footer Bulk Actions & Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-none border border-[#EAECF0] bg-white px-4 py-3">
        <div className="flex items-center gap-2">
          <select
            aria-label="Bulk actions"
            value={bulkAction}
            onChange={(e) => setBulkAction(e.target.value)}
            className="h-8 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155]"
          >
            <option value="">Bulk Actions</option>
            <option value="Activate">Activate Selected</option>
            <option value="Deactivate">Deactivate Selected</option>
            <option value="Delete">Delete Selected</option>
          </select>
          <button
            type="button"
            onClick={handleBulkApply}
            className="h-8 rounded-none bg-indigo-600 px-3.5 text-xs font-bold text-white hover:bg-indigo-700"
          >
            Apply
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs text-[#64748B]">
          <span>
            Showing <strong className="text-slate-900">1–{pageItems.length}</strong> of{' '}
            <strong className="text-slate-900">{filteredCategories.length}</strong>{' '}
            categories
          </span>
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      </div>

      {/* Add / Edit Category Modal */}
      {categoryModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingCategoryId ? 'Edit Category' : 'Add Category'}
        >
          <form
            onSubmit={handleSaveCategory}
            className="w-full max-w-md rounded-none border border-[#CBD5E1] bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-slate-800 px-5 py-3 text-white">
              <h2 className="text-sm font-extrabold">
                {editingCategoryId ? 'Edit Category' : 'Add New Category'}
              </h2>
              <button
                type="button"
                onClick={() => setCategoryModalOpen(false)}
                aria-label="Close modal"
                className="text-white/80 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5 text-xs">
              <div>
                <label className="mb-1 block font-bold text-slate-900">
                  Category Name *
                </label>
                <input
                  type="text"
                  value={catName}
                  onChange={(e) => {
                    setCatName(e.target.value)
                    if (!editingCategoryId) setCatSlug(toSlug(e.target.value))
                  }}
                  placeholder="e.g. Home Appliances"
                  className="h-9 w-full rounded-none border border-[#CBD5E1] px-3 focus:border-indigo-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-900">Slug</label>
                <input
                  type="text"
                  value={catSlug}
                  onChange={(e) => setCatSlug(e.target.value)}
                  placeholder="home-appliances"
                  className="h-9 w-full rounded-none border border-[#CBD5E1] px-3 font-mono focus:border-indigo-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-900">
                  Category Image (URL or Upload)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={catImage}
                    onChange={(e) => setCatImage(e.target.value)}
                    placeholder="https://... or upload from device"
                    className="h-9 flex-1 rounded-none border border-[#CBD5E1] px-3 focus:border-indigo-600 focus:outline-none"
                  />
                  <input
                    ref={catFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageFileSelect(e, setCatImage)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => catFileInputRef.current?.click()}
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-none border border-indigo-600 bg-[#EFF6FF] px-3 text-[11px] font-bold text-indigo-600 hover:bg-indigo-600 hover:text-white"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload</span>
                  </button>
                    <div className="h-9 w-9 shrink-0 overflow-hidden rounded-none border border-[#CBD5E1] bg-[#F8FAFC] p-0.5">
                    <ImageWithFallback
                      src={catImage || mockCategories[0].image}
                      alt="Preview"
                      className="h-full w-full object-contain"
                    />
                  </div>
                </div>
                <p className="mt-1.5 text-[10.5px] text-[#64748B]">
                  Recommended: <strong className="text-slate-900">600 × 600 px</strong> (1:1 square) · Transparent PNG or WebP preferred · Max 500 KB
                </p>
              </div>

              <label className="flex cursor-pointer items-center gap-2 font-bold text-slate-900">
                <input
                  type="checkbox"
                  checked={catActive}
                  onChange={(e) => setCatActive(e.target.checked)}
                  className="h-4 w-4 rounded-none accent-indigo-600"
                />
                <span>Active (visible on storefront)</span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3">
              <button
                type="button"
                onClick={() => setCategoryModalOpen(false)}
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-4 text-xs font-bold text-[#334155]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 rounded-none bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-700"
              >
                {editingCategoryId ? 'Save Changes' : 'Create Category'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add / Edit Subcategory Modal */}
      {subModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingSubId ? 'Edit Subcategory' : 'Add Subcategory'}
        >
          <form
            onSubmit={handleSaveSubcategory}
            className="w-full max-w-md rounded-none border border-[#CBD5E1] bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-slate-800 px-5 py-3 text-white">
              <h2 className="text-sm font-extrabold">
                {editingSubId ? 'Edit Subcategory' : 'Add Subcategory'}
              </h2>
              <button
                type="button"
                onClick={() => setSubModalOpen(false)}
                aria-label="Close modal"
                className="text-white/80 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5 text-xs">
              <div>
                <label className="mb-1 block font-bold text-slate-900">
                  Parent Category
                </label>
                <select
                  value={subParentId}
                  onChange={(e) => setSubParentId(e.target.value)}
                  className="h-9 w-full rounded-none border border-[#CBD5E1] bg-white px-3 focus:border-indigo-600 focus:outline-none"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-900">
                  Subcategory Name *
                </label>
                <input
                  type="text"
                  value={subName}
                  onChange={(e) => setSubName(e.target.value)}
                  placeholder="e.g. Fast Chargers"
                  className="h-9 w-full rounded-none border border-[#CBD5E1] px-3 focus:border-indigo-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-900">
                  Subcategory Image (URL or Upload)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={subImage}
                    onChange={(e) => setSubImage(e.target.value)}
                    placeholder="https://... or upload from device"
                    className="h-9 flex-1 rounded-none border border-[#CBD5E1] px-3 focus:border-indigo-600 focus:outline-none"
                  />
                  <input
                    ref={subFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageFileSelect(e, setSubImage)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => subFileInputRef.current?.click()}
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-none border border-indigo-600 bg-[#EFF6FF] px-3 text-[11px] font-bold text-indigo-600 hover:bg-indigo-600 hover:text-white"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload</span>
                  </button>
                  <div className="h-9 w-9 shrink-0 overflow-hidden rounded-none border border-[#CBD5E1] bg-[#F8FAFC] p-0.5">
                    <ImageWithFallback
                      src={subImage || mockCategories[0].image}
                      alt="Preview"
                      className="h-full w-full object-contain"
                    />
                  </div>
                </div>
                <p className="mt-1.5 text-[10.5px] text-[#64748B]">
                  Recommended: <strong className="text-slate-900">400 × 400 px</strong> (1:1 square) · Transparent PNG or WebP preferred · Max 300 KB
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3">
              <button
                type="button"
                onClick={() => setSubModalOpen(false)}
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-4 text-xs font-bold text-[#334155]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 rounded-none bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-700"
              >
                {editingSubId ? 'Save Changes' : 'Add Subcategory'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
