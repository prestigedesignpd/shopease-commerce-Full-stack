import { useMemo, useState, type FormEvent } from 'react'
import {
  CheckCircle2,
  Layers,
  LayoutGrid,
  Lightbulb,
  List,
  Palette,
  Pencil,
  Plus,
  Search,
  Settings2,
  SlidersHorizontal,
  Tag,
  Trash2,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { AdminToggle } from '../../components/admin/AdminToggle'

interface AdminAttribute {
  id: string
  name: string
  category: string
  categoryPill: string
  inputType: 'Select' | 'Colour' | 'Multi-Select' | 'Text'
  required: boolean
  isVariant: boolean
  active: boolean
  options: string[]
}

const CATEGORY_PILLS: Record<string, string> = {
  Clothes: 'bg-[#FCE7F3] text-[#BE185D]',
  Shoes: 'bg-[#DBEAFE] text-[#1D4ED8]',
  'Phone Cases': 'bg-[#F3E8FF] text-[#7C3AED]',
  Smartphones: 'bg-[#DCFCE7] text-[#15803D]',
  Electronics: 'bg-[#FFF4EC] text-[#C24405]',
  'Home & Living': 'bg-[#CCFBF1] text-[#0F766E]',
  Beauty: 'bg-[#FEF3C7] text-[#B45309]',
  Sports: 'bg-[#E0E7FF] text-[#4338CA]',
}

const initialAttributes: AdminAttribute[] = [
  // Clothes & Apparel
  { id: 'attr-c1', name: 'Clothing Size', category: 'Clothes', categoryPill: CATEGORY_PILLS.Clothes, inputType: 'Select', required: true, isVariant: true, active: true, options: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'] },
  { id: 'attr-c2', name: 'Colour', category: 'Clothes', categoryPill: CATEGORY_PILLS.Clothes, inputType: 'Colour', required: true, isVariant: true, active: true, options: ['Black', 'White', 'Navy', 'Grey', 'Beige', 'Red', 'Olive', 'Blue'] },
  { id: 'attr-c3', name: 'Fabric / Material', category: 'Clothes', categoryPill: CATEGORY_PILLS.Clothes, inputType: 'Select', required: true, isVariant: false, active: true, options: ['Cotton', 'Polyester', 'Linen', 'Denim', 'Silk', 'Wool', 'Spandex', 'Ankara'] },
  { id: 'attr-c4', name: 'Fit Type', category: 'Clothes', categoryPill: CATEGORY_PILLS.Clothes, inputType: 'Select', required: false, isVariant: false, active: true, options: ['Slim Fit', 'Regular Fit', 'Relaxed Fit', 'Oversized', 'Tailored'] },
  { id: 'attr-c5', name: 'Sleeve Length', category: 'Clothes', categoryPill: CATEGORY_PILLS.Clothes, inputType: 'Select', required: false, isVariant: false, active: true, options: ['Sleeveless', 'Short Sleeve', 'Three-Quarter', 'Long Sleeve'] },
  { id: 'attr-c6', name: 'Neckline', category: 'Clothes', categoryPill: CATEGORY_PILLS.Clothes, inputType: 'Select', required: false, isVariant: false, active: true, options: ['Crew Neck', 'V-Neck', 'Polo Collar', 'Round Neck', 'Turtleneck', 'Off-Shoulder'] },
  { id: 'attr-c7', name: 'Pattern', category: 'Clothes', categoryPill: CATEGORY_PILLS.Clothes, inputType: 'Select', required: false, isVariant: false, active: true, options: ['Solid', 'Striped', 'Checked', 'Floral', 'Graphic Print', 'Polka Dot'] },
  { id: 'attr-c8', name: 'Gender / Audience', category: 'Clothes', categoryPill: CATEGORY_PILLS.Clothes, inputType: 'Select', required: true, isVariant: false, active: true, options: ['Men', 'Women', 'Unisex', 'Kids'] },
  { id: 'attr-c9', name: 'Care Instructions', category: 'Clothes', categoryPill: CATEGORY_PILLS.Clothes, inputType: 'Multi-Select', required: false, isVariant: false, active: true, options: ['Machine Wash', 'Hand Wash Only', 'Dry Clean', 'Do Not Bleach', 'Low Iron'] },

  // Shoes
  { id: 'attr-s1', name: 'Shoe Size (EU)', category: 'Shoes', categoryPill: CATEGORY_PILLS.Shoes, inputType: 'Select', required: true, isVariant: true, active: true, options: ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46'] },
  { id: 'attr-s2', name: 'Colour', category: 'Shoes', categoryPill: CATEGORY_PILLS.Shoes, inputType: 'Colour', required: true, isVariant: true, active: true, options: ['Black', 'White', 'Brown', 'Blue', 'Red', 'Grey', 'Tan'] },
  { id: 'attr-s3', name: 'Upper Material', category: 'Shoes', categoryPill: CATEGORY_PILLS.Shoes, inputType: 'Select', required: false, isVariant: true, active: true, options: ['Leather', 'Mesh', 'Canvas', 'Suede', 'Synthetic'] },
  { id: 'attr-s4', name: 'Sole Type', category: 'Shoes', categoryPill: CATEGORY_PILLS.Shoes, inputType: 'Select', required: false, isVariant: false, active: true, options: ['Rubber', 'EVA Foam', 'Polyurethane', 'Leather Sole'] },
  { id: 'attr-s5', name: 'Closure Type', category: 'Shoes', categoryPill: CATEGORY_PILLS.Shoes, inputType: 'Select', required: false, isVariant: false, active: true, options: ['Lace-Up', 'Slip-On', 'Velcro', 'Buckle', 'Zipper'] },

  // Phone Cases
  { id: 'attr-pc1', name: 'Phone Model', category: 'Phone Cases', categoryPill: CATEGORY_PILLS['Phone Cases'], inputType: 'Select', required: true, isVariant: true, active: true, options: ['iPhone 13', 'iPhone 14', 'iPhone 15 Pro', 'iPhone 16', 'Galaxy S23', 'Galaxy S24', 'Infinix Note 30'] },
  { id: 'attr-pc2', name: 'Colour', category: 'Phone Cases', categoryPill: CATEGORY_PILLS['Phone Cases'], inputType: 'Colour', required: true, isVariant: true, active: true, options: ['Black', 'Clear', 'Blue', 'Pink', 'Green', 'Titanium'] },
  { id: 'attr-pc3', name: 'Case Type', category: 'Phone Cases', categoryPill: CATEGORY_PILLS['Phone Cases'], inputType: 'Select', required: false, isVariant: true, active: true, options: ['Silicone', 'Shockproof', 'MagSafe', 'Leather', 'Wallet Flip'] },

  // Smartphones
  { id: 'attr-sp1', name: 'Brand', category: 'Smartphones', categoryPill: CATEGORY_PILLS.Smartphones, inputType: 'Select', required: true, isVariant: false, active: true, options: ['Apple', 'Samsung', 'Oppo', 'Realme', 'Vivo', 'Infinix', 'Tecno', 'Xiaomi'] },
  { id: 'attr-sp2', name: 'RAM', category: 'Smartphones', categoryPill: CATEGORY_PILLS.Smartphones, inputType: 'Select', required: true, isVariant: true, active: true, options: ['4GB', '6GB', '8GB', '12GB', '16GB'] },
  { id: 'attr-sp3', name: 'Storage', category: 'Smartphones', categoryPill: CATEGORY_PILLS.Smartphones, inputType: 'Select', required: true, isVariant: true, active: true, options: ['64GB', '128GB', '256GB', '512GB', '1TB'] },
  { id: 'attr-sp4', name: 'Network', category: 'Smartphones', categoryPill: CATEGORY_PILLS.Smartphones, inputType: 'Select', required: false, isVariant: false, active: true, options: ['4G LTE', '5G', 'Dual SIM 4G', 'Dual SIM 5G'] },
  { id: 'attr-sp5', name: 'Battery Capacity', category: 'Smartphones', categoryPill: CATEGORY_PILLS.Smartphones, inputType: 'Text', required: false, isVariant: false, active: true, options: ['3500mAh', '4500mAh', '5000mAh', '6000mAh'] },

  // Electronics
  { id: 'attr-e1', name: 'Connectivity', category: 'Electronics', categoryPill: CATEGORY_PILLS.Electronics, inputType: 'Multi-Select', required: false, isVariant: false, active: true, options: ['Bluetooth 5.3', 'Wi-Fi', 'USB-C', 'HDMI', '3.5mm Aux', 'NFC'] },
  { id: 'attr-e2', name: 'Power / Wattage', category: 'Electronics', categoryPill: CATEGORY_PILLS.Electronics, inputType: 'Select', required: false, isVariant: false, active: true, options: ['20W', '33W', '45W', '65W', '100W', '200W'] },
  { id: 'attr-e3', name: 'Warranty', category: 'Electronics', categoryPill: CATEGORY_PILLS.Electronics, inputType: 'Select', required: false, isVariant: false, active: true, options: ['No Warranty', '3 Months', '6 Months', '1 Year', '2 Years'] },
  { id: 'attr-e4', name: 'Plug Type', category: 'Electronics', categoryPill: CATEGORY_PILLS.Electronics, inputType: 'Select', required: false, isVariant: false, active: false, options: ['UK (Type G - Nigeria)', 'EU (Type C)', 'US (Type A)', 'USB Powered'] },

  // Home & Living
  { id: 'attr-h1', name: 'Capacity / Volume', category: 'Home & Living', categoryPill: CATEGORY_PILLS['Home & Living'], inputType: 'Select', required: false, isVariant: true, active: true, options: ['1.0L', '1.5L', '2.0L', '2.5L', '4.0L', '6.0L'] },
  { id: 'attr-h2', name: 'Material', category: 'Home & Living', categoryPill: CATEGORY_PILLS['Home & Living'], inputType: 'Select', required: false, isVariant: false, active: true, options: ['Stainless Steel', 'Wood', 'Ceramic', 'Glass', 'Plastic', 'Bamboo'] },
  { id: 'attr-h3', name: 'Dimensions', category: 'Home & Living', categoryPill: CATEGORY_PILLS['Home & Living'], inputType: 'Text', required: false, isVariant: false, active: true, options: ['Compact', 'Medium', 'Large', 'Family Size'] },

  // Beauty
  { id: 'attr-b1', name: 'Volume / Weight', category: 'Beauty', categoryPill: CATEGORY_PILLS.Beauty, inputType: 'Select', required: true, isVariant: true, active: true, options: ['30ml', '50ml', '100ml', '200ml', '250ml', '500ml'] },
  { id: 'attr-b2', name: 'Skin Type', category: 'Beauty', categoryPill: CATEGORY_PILLS.Beauty, inputType: 'Multi-Select', required: false, isVariant: false, active: true, options: ['All Skin Types', 'Oily', 'Dry', 'Sensitive', 'Combination'] },
  { id: 'attr-b3', name: 'Scent / Shade', category: 'Beauty', categoryPill: CATEGORY_PILLS.Beauty, inputType: 'Text', required: false, isVariant: true, active: true, options: ['Floral', 'Woody', 'Fresh', 'Vanilla', 'Natural'] },

  // Sports
  { id: 'attr-sp01', name: 'Weight / Resistance', category: 'Sports', categoryPill: CATEGORY_PILLS.Sports, inputType: 'Select', required: false, isVariant: true, active: true, options: ['2kg', '5kg', '10kg', '15kg', '20kg', 'Light', 'Medium', 'Heavy'] },
  { id: 'attr-sp02', name: 'Sport Type', category: 'Sports', categoryPill: CATEGORY_PILLS.Sports, inputType: 'Select', required: false, isVariant: false, active: true, options: ['Football', 'Basketball', 'Gym & Fitness', 'Running', 'Tennis', 'Cricket'] },
]

function StatusToggleButton({
  checked,
  onChange,
  label,
  onLabel = 'YES',
  offLabel = 'NO',
}: {
  checked: boolean
  onChange: () => void
  label: string
  onLabel?: string
  offLabel?: string
}) {
  return (
    <AdminToggle
      checked={checked}
      onChange={() => onChange()}
      ariaLabel={label}
      onLabel={onLabel}
      offLabel={offLabel}
    />
  )
}

export function AdminAttributesPage() {
  const [attributes, setAttributes] = useState<AdminAttribute[]>(initialAttributes)
  const [activeCategory, setActiveCategory] = useState('All')
  const [inputTypeFilter, setInputTypeFilter] = useState('All')
  const [requiredFilter, setRequiredFilter] = useState<'all' | 'yes' | 'no'>('all')
  const [variantFilter, setVariantFilter] = useState<'all' | 'yes' | 'no'>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table')

  // Add/Edit Modal State
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formName, setFormName] = useState('')
  const [formCategory, setFormCategory] = useState('Clothes')
  const [formInputType, setFormInputType] = useState<AdminAttribute['inputType']>('Select')
  const [formOptions, setFormOptions] = useState('')
  const [formColorName, setFormColorName] = useState('')
  const [formColorHex, setFormColorHex] = useState('#2563EB')
  const [formRequired, setFormRequired] = useState(true)
  const [formVariant, setFormVariant] = useState(true)

  const sidebarCategories = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const a of attributes) {
      counts[a.category] = (counts[a.category] ?? 0) + 1
    }
    return [
      { name: 'All', count: attributes.length },
      ...Object.entries(counts).map(([name, count]) => ({ name, count })),
    ]
  }, [attributes])

  const filtered = useMemo(() => {
    return attributes.filter((a) => {
      if (activeCategory !== 'All' && a.category !== activeCategory) return false
      if (inputTypeFilter !== 'All' && a.inputType !== inputTypeFilter) return false
      if (requiredFilter === 'yes' && !a.required) return false
      if (requiredFilter === 'no' && a.required) return false
      if (variantFilter === 'yes' && !a.isVariant) return false
      if (variantFilter === 'no' && a.isVariant) return false
      if (statusFilter === 'active' && !a.active) return false
      if (statusFilter === 'inactive' && a.active) return false
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase()
        return (
          a.name.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          a.inputType.toLowerCase().includes(q) ||
          a.options.some((o) => o.toLowerCase().includes(q))
        )
      }
      return true
    })
  }, [
    attributes,
    activeCategory,
    inputTypeFilter,
    requiredFilter,
    variantFilter,
    statusFilter,
    searchQuery,
  ])

  const handleResetFilters = () => {
    setActiveCategory('All')
    setInputTypeFilter('All')
    setRequiredFilter('all')
    setVariantFilter('all')
    setStatusFilter('all')
    setSearchQuery('')
  }

  const toggleField = (id: string, field: 'required' | 'isVariant' | 'active') => {
    setAttributes((prev) =>
      prev.map((a) => (a.id === id ? { ...a, [field]: !a[field] } : a))
    )
  }

  const openAddModal = () => {
    setEditingId(null)
    setFormName('')
    setFormCategory(activeCategory === 'All' ? 'Clothes' : activeCategory)
    setFormInputType('Select')
    setFormOptions('')
    setFormRequired(true)
    setFormVariant(true)
    setModalOpen(true)
  }

  const openEditModal = (attr: AdminAttribute) => {
    setEditingId(attr.id)
    setFormName(attr.name)
    setFormCategory(attr.category)
    setFormInputType(attr.inputType)
    setFormOptions(attr.options.join(', '))
    setFormRequired(attr.required)
    setFormVariant(attr.isVariant)
    setModalOpen(true)
  }

  const handleSave = (e: FormEvent) => {
    e.preventDefault()
    if (!formName.trim()) {
      toast.error('Attribute name is required.')
      return
    }
    const parsedOptions = formOptions
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    const pill = CATEGORY_PILLS[formCategory] ?? 'bg-[#E2E8F0] text-[#334155]'

    if (editingId) {
      setAttributes((prev) =>
        prev.map((a) =>
          a.id === editingId
            ? {
                ...a,
                name: formName.trim(),
                category: formCategory,
                categoryPill: pill,
                inputType: formInputType,
                required: formRequired,
                isVariant: formVariant,
                options: parsedOptions,
              }
            : a
        )
      )
      toast.success(`Updated attribute "${formName.trim()}"`)
    } else {
      const next: AdminAttribute = {
        id: `attr-${Date.now()}`,
        name: formName.trim(),
        category: formCategory,
        categoryPill: pill,
        inputType: formInputType,
        required: formRequired,
        isVariant: formVariant,
        active: true,
        options: parsedOptions,
      }
      setAttributes((prev) => [next, ...prev])
      toast.success(`Created attribute "${next.name}"`)
    }
    setModalOpen(false)
  }

  const handleDelete = (attr: AdminAttribute) => {
    setAttributes((prev) => prev.filter((a) => a.id !== attr.id))
    toast.success(`Deleted attribute "${attr.name}"`)
  }

  const totalOptions = attributes.reduce((sum, a) => sum + a.options.length, 0)

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Attributes Management
          </h1>
          <p className="text-xs text-[#64748B]">
            Configure reusable attributes for Clothes, Shoes, Electronics, Smartphones, Home, Beauty &amp; Sports.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex h-10 items-center gap-1.5 rounded-none bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          <span>Add Attribute</span>
        </button>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <Tag className="h-5 w-5 shrink-0 text-indigo-600" />
          <div>
            <p className="text-xl font-extrabold text-slate-900">{attributes.length}</p>
            <p className="text-[11px] text-[#64748B]">Total Attributes</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#16A34A]" />
          <div>
            <p className="text-xl font-extrabold text-slate-900">
              {attributes.filter((a) => a.active).length}
            </p>
            <p className="text-[11px] text-[#64748B]">Active Attributes</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <Layers className="h-5 w-5 shrink-0 text-[#7C3AED]" />
          <div>
            <p className="text-xl font-extrabold text-slate-900">
              {attributes.filter((a) => a.isVariant).length}
            </p>
            <p className="text-[11px] text-[#64748B]">Variant Attributes</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <Settings2 className="h-5 w-5 shrink-0 text-[#FF6B1A]" />
          <div>
            <p className="text-xl font-extrabold text-slate-900">{totalOptions}</p>
            <p className="text-[11px] text-[#64748B]">Total Options</p>
          </div>
        </div>
      </div>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[240px_1fr]">
        {/* Left Sidebar */}
        <aside className="space-y-4">
          <div className="rounded-none border border-[#CBD5E1] bg-white p-4">
            <h2 className="mb-3 text-sm font-extrabold text-slate-900">
              Attribute Categories
            </h2>
            <ul className="space-y-1 text-xs">
              {sidebarCategories.map((cat) => {
                const active = activeCategory === cat.name
                return (
                  <li key={cat.name}>
                    <button
                      type="button"
                      onClick={() => setActiveCategory(cat.name)}
                      className={`flex w-full items-center justify-between rounded-none border px-3 py-2 font-semibold transition-colors ${
                        active
                          ? 'border-indigo-600 bg-[#EFF6FF] text-indigo-600'
                          : 'border-transparent text-[#334155] hover:bg-[#F1F5F9]'
                      }`}
                    >
                      <span>{cat.name === 'All' ? 'All Attributes' : cat.name}</span>
                      <span
                        className={`rounded-none px-1.5 py-0.5 text-[10px] font-bold ${
                          active ? 'bg-white text-indigo-600' : 'bg-[#F1F5F9] text-[#475569]'
                        }`}
                      >
                        {cat.count}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="rounded-none border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs">
            <p className="flex items-center gap-1.5 font-extrabold text-[#92400E]">
              <Lightbulb className="h-4 w-4 text-[#F59E0B]" />
              <span>Tip</span>
            </p>
            <p className="mt-1 leading-relaxed text-[#78350F]">
              Product variants are generated automatically when adding or editing a product using attributes marked as Variant.
            </p>
          </div>
        </aside>

        {/* Right: Attributes Table / Grid */}
        <section className="overflow-hidden rounded-none border border-[#CBD5E1] bg-white">
          {/* Search & Filters Toolbar */}
          <div className="space-y-2.5 border-b border-[#E2E8F0] p-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-[220px] flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search attribute name, category, type, or option..."
                  className="h-9 w-full rounded-none border border-[#CBD5E1] bg-[#F8FAFC] pr-3 pl-9 text-xs focus:border-indigo-600 focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex h-9 items-center gap-1.5 rounded-none border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#334155] hover:border-indigo-600 hover:text-indigo-600"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>

              <div className="flex overflow-hidden rounded-none border border-[#CBD5E1]">
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  aria-label="Table view"
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-none ${
                    viewMode === 'table' ? 'bg-indigo-600 text-white' : 'bg-white text-[#475569]'
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-none ${
                    viewMode === 'grid' ? 'bg-indigo-600 text-white' : 'bg-white text-[#475569]'
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              <select
                aria-label="Filter by category"
                value={activeCategory}
                onChange={(e) => setActiveCategory(e.target.value)}
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#1E293B]"
              >
                <option value="All">All Categories</option>
                {Object.keys(CATEGORY_PILLS).map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by input type"
                value={inputTypeFilter}
                onChange={(e) => setInputTypeFilter(e.target.value)}
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#1E293B]"
              >
                <option value="All">All Input Types</option>
                <option value="Select">Select</option>
                <option value="Multi-Select">Multi-Select</option>
                <option value="Colour">Colour</option>
                <option value="Text">Text</option>
              </select>

              <select
                aria-label="Filter by required"
                value={requiredFilter}
                onChange={(e) => setRequiredFilter(e.target.value as 'all' | 'yes' | 'no')}
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#1E293B]"
              >
                <option value="all">Required: All</option>
                <option value="yes">Required Only</option>
                <option value="no">Optional Only</option>
              </select>

              <select
                aria-label="Filter by variant"
                value={variantFilter}
                onChange={(e) => setVariantFilter(e.target.value as 'all' | 'yes' | 'no')}
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#1E293B]"
              >
                <option value="all">Variant: All</option>
                <option value="yes">Variant Attributes</option>
                <option value="no">Non-Variant</option>
              </select>

              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#1E293B]"
              >
                <option value="all">Status: All</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-sm font-bold text-slate-900">No matching attributes found</p>
              <p className="mt-1 text-xs text-[#64748B]">
                Try clearing your search or resetting filters.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 inline-flex h-9 items-center rounded-none bg-indigo-600 px-4 text-xs font-bold text-white"
              >
                Reset Filters
              </button>
            </div>
          ) : viewMode === 'table' ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#CBD5E1] bg-slate-800 text-[11px] font-bold tracking-wide text-white uppercase">
                    <th className="px-4 py-3">Attribute Name</th>
                    <th className="px-3 py-3">Category</th>
                    <th className="px-3 py-3">Input Type</th>
                    <th className="px-3 py-3">Options</th>
                    <th className="px-3 py-3">Required</th>
                    <th className="px-3 py-3">Variant</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {filtered.map((attr, idx) => (
                    <tr
                      key={attr.id}
                      className={`transition-colors hover:bg-[#DBEAFE]/55 ${
                        idx % 2 === 0 ? 'bg-white' : 'bg-[#F1F5F9]'
                      }`}
                    >
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-2 font-bold text-slate-900">
                          {attr.inputType === 'Colour' ? (
                            <Palette className="h-4 w-4 shrink-0 text-[#FF6B1A]" />
                          ) : (
                            <Tag className="h-4 w-4 shrink-0 text-indigo-600" />
                          )}
                          {attr.name}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex rounded-none px-2.5 py-0.5 text-[10.5px] font-bold ${attr.categoryPill}`}
                        >
                          {attr.category}
                        </span>
                      </td>
                      <td className="px-3 py-3 font-medium text-[#334155]">
                        {attr.inputType}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap items-center gap-1">
                          {attr.options.slice(0, 3).map((opt) => (
                            <span
                              key={opt}
                              className="rounded-none border border-[#CBD5E1] bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#334155]"
                            >
                              {opt}
                            </span>
                          ))}
                          {attr.options.length > 3 && (
                            <span className="text-[10px] font-bold text-[#64748B]">
                              +{attr.options.length - 3}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <StatusToggleButton
                          checked={attr.required}
                          onChange={() => toggleField(attr.id, 'required')}
                          label={`Toggle required for ${attr.name}`}
                          onLabel="YES"
                          offLabel="NO"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <StatusToggleButton
                          checked={attr.isVariant}
                          onChange={() => toggleField(attr.id, 'isVariant')}
                          label={`Toggle variant for ${attr.name}`}
                          onLabel="YES"
                          offLabel="NO"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <StatusToggleButton
                          checked={attr.active}
                          onChange={() => toggleField(attr.id, 'active')}
                          label={`Toggle active for ${attr.name}`}
                        />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1 text-[#475569]">
                          <button
                            type="button"
                            onClick={() => openEditModal(attr)}
                            aria-label={`Edit ${attr.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-none hover:bg-[#EFF6FF] hover:text-indigo-600"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(attr)}
                            aria-label={`Delete ${attr.name}`}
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
              {filtered.map((attr) => (
                <div
                  key={attr.id}
                  className="flex flex-col rounded-none border border-[#CBD5E1] bg-white"
                >
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2">
                    <span
                      className={`inline-flex rounded-none px-2 py-0.5 text-[10px] font-bold ${attr.categoryPill}`}
                    >
                      {attr.category}
                    </span>
                    <span className="text-[10px] font-bold text-[#475569]">
                      {attr.inputType}
                    </span>
                  </div>
                  <div className="space-y-3 p-3">
                    <p className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                      {attr.inputType === 'Colour' ? (
                        <Palette className="h-4 w-4 text-[#FF6B1A]" />
                      ) : (
                        <Tag className="h-4 w-4 text-indigo-600" />
                      )}
                      {attr.name}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {attr.options.map((opt) => (
                        <span
                          key={opt}
                          className="rounded-none border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 text-[10px] font-medium text-[#334155]"
                        >
                          {opt}
                        </span>
                      ))}
                    </div>
                    <div className="grid grid-cols-3 gap-2 border-t border-[#F1F5F9] pt-2.5 text-[10px] font-bold text-[#64748B]">
                      <div>
                        <p className="mb-1">Required</p>
                        <StatusToggleButton
                          checked={attr.required}
                          onChange={() => toggleField(attr.id, 'required')}
                          label={`Toggle required for ${attr.name}`}
                          onLabel="YES"
                          offLabel="NO"
                        />
                      </div>
                      <div>
                        <p className="mb-1">Variant</p>
                        <StatusToggleButton
                          checked={attr.isVariant}
                          onChange={() => toggleField(attr.id, 'isVariant')}
                          label={`Toggle variant for ${attr.name}`}
                          onLabel="YES"
                          offLabel="NO"
                        />
                      </div>
                      <div>
                        <p className="mb-1">Status</p>
                        <StatusToggleButton
                          checked={attr.active}
                          onChange={() => toggleField(attr.id, 'active')}
                          label={`Toggle active for ${attr.name}`}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="mt-auto grid grid-cols-2 divide-x divide-[#E2E8F0] border-t border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-bold text-[#334155]">
                    <button
                      type="button"
                      onClick={() => openEditModal(attr)}
                      className="inline-flex h-8 items-center justify-center gap-1 hover:bg-[#EFF6FF] hover:text-indigo-600"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(attr)}
                      className="inline-flex h-8 items-center justify-center gap-1 hover:bg-[#FEE2E2] hover:text-[#DC2626]"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between border-t border-[#E2E8F0] px-4 py-3 text-xs text-[#64748B]">
            <span>
              Showing <strong className="text-slate-900">{filtered.length}</strong> of{' '}
              <strong className="text-slate-900">{attributes.length}</strong> attributes
            </span>
          </div>
        </section>
      </div>

      {/* Add / Edit Attribute Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? 'Edit Attribute' : 'Add Attribute'}
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-md rounded-none border border-[#CBD5E1] bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-slate-800 px-5 py-3 text-white">
              <h2 className="text-sm font-extrabold">
                {editingId ? 'Edit Attribute' : 'Add New Attribute'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="text-white/80 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5 text-xs">
              <div>
                <label className="mb-1 block font-bold text-slate-900">
                  Attribute Name *
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Fit Type, Fabric, Storage"
                  className="h-9 w-full rounded-none border border-[#CBD5E1] px-3 focus:border-indigo-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-bold text-slate-900">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="h-9 w-full rounded-none border border-[#CBD5E1] bg-white px-2.5"
                  >
                    {Object.keys(CATEGORY_PILLS).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-bold text-slate-900">Input Type</label>
                  <select
                    value={formInputType}
                    onChange={(e) =>
                      setFormInputType(e.target.value as AdminAttribute['inputType'])
                    }
                    className="h-9 w-full rounded-none border border-[#CBD5E1] bg-white px-2.5"
                  >
                    <option value="Select">Select</option>
                    <option value="Multi-Select">Multi-Select</option>
                    <option value="Colour">Colour</option>
                    <option value="Text">Text</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-900">
                  {formInputType === 'Colour'
                    ? 'Colours (Name #HEX, comma-separated)'
                    : 'Options (comma-separated)'}
                </label>

                {formInputType === 'Colour' && (
                  <div className="mb-2 flex flex-wrap items-center gap-2 border border-[#E2E8F0] bg-[#F8FAFC] p-2">
                    <input
                      type="text"
                      value={formColorName}
                      onChange={(e) => setFormColorName(e.target.value)}
                      placeholder="Colour name"
                      className="h-8 flex-1 rounded-none border border-[#CBD5E1] bg-white px-2 text-xs"
                    />
                    <input
                      type="color"
                      value={/^#[0-9A-Fa-f]{6}$/.test(formColorHex) ? formColorHex : '#2563EB'}
                      onChange={(e) => setFormColorHex(e.target.value.toUpperCase())}
                      aria-label="Pick colour HEX"
                      className="h-8 w-9 cursor-pointer rounded-none border border-[#CBD5E1] bg-white p-0.5"
                    />
                    <input
                      type="text"
                      value={formColorHex}
                      onChange={(e) => setFormColorHex(e.target.value)}
                      maxLength={7}
                      placeholder="#2563EB"
                      className="h-8 w-20 rounded-none border border-[#CBD5E1] bg-white px-2 font-mono text-xs uppercase"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!formColorName.trim()) {
                          toast.error('Enter a colour name.')
                          return
                        }
                        const entry = `${formColorName.trim()} ${formColorHex.trim().toUpperCase()}`
                        setFormOptions((prev) => (prev.trim() ? `${prev.trim()}, ${entry}` : entry))
                        setFormColorName('')
                      }}
                      className="h-8 rounded-none bg-indigo-600 px-2.5 text-[11px] font-bold text-white hover:bg-indigo-700"
                    >
                      + Add
                    </button>
                  </div>
                )}

                <textarea
                  rows={3}
                  value={formOptions}
                  onChange={(e) => setFormOptions(e.target.value)}
                  placeholder={
                    formInputType === 'Colour'
                      ? 'Black #111827, White #FFFFFF, Navy #1E3A8A'
                      : 'Cotton, Linen, Polyester, Denim'
                  }
                  className="w-full rounded-none border border-[#CBD5E1] p-2.5 focus:border-indigo-600 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-6">
                <label className="flex cursor-pointer items-center gap-2 font-bold text-slate-900">
                  <input
                    type="checkbox"
                    checked={formRequired}
                    onChange={(e) => setFormRequired(e.target.checked)}
                    className="h-4 w-4 rounded-none accent-indigo-600"
                  />
                  <span>Required</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2 font-bold text-slate-900">
                  <input
                    type="checkbox"
                    checked={formVariant}
                    onChange={(e) => setFormVariant(e.target.checked)}
                    className="h-4 w-4 rounded-none accent-indigo-600"
                  />
                  <span>Used as Variant</span>
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-4 text-xs font-bold text-[#334155]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 rounded-none bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-700"
              >
                {editingId ? 'Save Changes' : 'Create Attribute'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
