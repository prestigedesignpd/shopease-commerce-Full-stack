import { useMemo, useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Bold,
  Calendar,
  Check,
  CheckCircle2,
  FileText,
  Headset,
  Image as ImageIcon,
  Info,
  Italic,
  Link2,
  List,
  Plus,
  Rocket,
  Save,
  Settings,
  ShieldCheck,
  Truck,
  Underline,
  UploadCloud,
  X,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { AdminToggle } from '../../components/admin/AdminToggle'
import { categoryFacetGroups } from '../../data/constants/category-filters'
import { mockCategories } from '../../data/mock/categories.mock'
import { mockProducts } from '../../data/mock/products.mock'
import { formatNaira } from '../../utils/currency'

const wizardSteps = [
  { number: 1, label: 'Basic Information' },
  { number: 2, label: 'Category Attributes' },
  { number: 3, label: 'Variants & Inventory' },
  { number: 4, label: 'Images & Publishing' },
] as const

interface ColorSwatch {
  name: string
  hex: string
}

interface ProductImageItem {
  id: string
  url: string
  color: string | null // null = shared/general image for all colors
  isPrimary: boolean
}

interface AttributeFieldConfig {
  id: string
  label: string
  required?: boolean
  kind: 'chips' | 'select' | 'multi'
  options: string[]
  isVariantOption?: boolean
}

const DEFAULT_COLORS: ColorSwatch[] = [
  { name: 'Black', hex: '#111827' },
  { name: 'White', hex: '#F3F4F6' },
  { name: 'Navy', hex: '#1E3A8A' },
  { name: 'Brown', hex: '#78350F' },
  { name: 'Red', hex: '#DC2626' },
]

function getSubcategoriesForCategory(categorySlug: string): string[] {
  const group = categoryFacetGroups.find(
    (g) => g.categorySlug === categorySlug && g.id.includes('subcategories')
  )
  if (group && group.options.length > 0) {
    return group.options.map((o) => o.label)
  }
  const uniqueFromProducts = Array.from(
    new Set(
      mockProducts
        .filter((p) => p.categorySlug === categorySlug)
        .map((p) => p.subcategory)
        .filter((s): s is string => Boolean(s))
    )
  )
  return uniqueFromProducts.length > 0 ? uniqueFromProducts : ['General']
}

function getDynamicAttributes(
  categorySlug: string,
  subcategoryLabel: string
): { supportsColor: boolean; fields: AttributeFieldConfig[] } {
  const sub = subcategoryLabel.toLowerCase()

  if (categorySlug === 'fashion-clothing') {
    if (sub.includes('sneaker') || sub.includes('shoe') || sub.includes('slipper') || sub.includes('heel') || sub.includes('sandal')) {
      return {
        supportsColor: true,
        fields: [
          { id: 'size', label: 'Shoe Size (EU)', required: true, kind: 'chips', options: ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46'], isVariantOption: true },
          { id: 'material', label: 'Upper Material', kind: 'select', options: ['Mesh', 'Leather', 'Canvas', 'Suede', 'Synthetic'] },
          { id: 'sole', label: 'Sole Type', kind: 'select', options: ['Rubber', 'EVA Foam', 'Polyurethane'] },
          { id: 'gender', label: 'Gender', kind: 'chips', options: ['Men', 'Women', 'Unisex'] },
          { id: 'features', label: 'Features', kind: 'multi', options: ['Breathable', 'Lightweight', 'Anti-slip', 'Waterproof'] },
        ],
      }
    }
    if (sub.includes('trouser') || sub.includes('pant') || sub.includes('jean')) {
      return {
        supportsColor: true,
        fields: [
          { id: 'size', label: 'Waist Size', required: true, kind: 'chips', options: ['28', '30', '32', '34', '36', '38', '40', '42'], isVariantOption: true },
          { id: 'fit', label: 'Fit Type', kind: 'select', options: ['Slim Fit', 'Regular Fit', 'Relaxed Fit', 'Straight Leg'] },
          { id: 'fabric', label: 'Fabric / Material', kind: 'select', options: ['Denim', 'Cotton', 'Chino', 'Linen', 'Polyester'] },
          { id: 'length', label: 'Length', kind: 'select', options: ['Regular', 'Long', 'Ankle / Cropped'] },
        ],
      }
    }
    if (sub.includes('bag') || sub.includes('backpack') || sub.includes('handbag') || sub.includes('tote')) {
      return {
        supportsColor: true,
        fields: [
          { id: 'size', label: 'Bag Size / Capacity', kind: 'chips', options: ['Small', 'Medium', 'Large', '25L', '35L'], isVariantOption: true },
          { id: 'material', label: 'Material', kind: 'select', options: ['PU Leather', 'Genuine Leather', 'Canvas', 'Nylon'] },
          { id: 'features', label: 'Features', kind: 'multi', options: ['Water-Resistant', 'Laptop Sleeve', 'USB Port', 'Anti-Theft'] },
        ],
      }
    }
    if (sub.includes('watch')) {
      return {
        supportsColor: true,
        fields: [
          { id: 'size', label: 'Case Size', kind: 'chips', options: ['38mm', '40mm', '42mm', '44mm'], isVariantOption: true },
          { id: 'strap', label: 'Strap Material', kind: 'select', options: ['Leather', 'Stainless Steel', 'Silicone', 'Mesh'] },
          { id: 'movement', label: 'Movement', kind: 'select', options: ['Quartz', 'Automatic', 'Smart Digital'] },
        ],
      }
    }
    // Default for Shirts, Tops, Dresses, Apparel
    return {
      supportsColor: true,
      fields: [
        { id: 'size', label: 'Clothing Size', required: true, kind: 'chips', options: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'], isVariantOption: true },
        { id: 'fabric', label: 'Fabric / Material', required: true, kind: 'select', options: ['Cotton', 'Polyester', 'Linen', 'Silk', 'Denim', 'Wool', 'Ankara'] },
        { id: 'fit', label: 'Fit Type', kind: 'select', options: ['Slim Fit', 'Regular Fit', 'Relaxed Fit', 'Oversized'] },
        { id: 'sleeve', label: 'Sleeve Length', kind: 'select', options: ['Sleeveless', 'Short Sleeve', 'Three-Quarter', 'Long Sleeve'] },
        { id: 'gender', label: 'Gender', kind: 'chips', options: ['Men', 'Women', 'Unisex', 'Kids'] },
      ],
    }
  }

  if (categorySlug === 'phones-accessories') {
    if (sub.includes('smartphone') || sub.includes('phone')) {
      return {
        supportsColor: true,
        fields: [
          { id: 'size', label: 'Storage Capacity', required: true, kind: 'chips', options: ['64GB', '128GB', '256GB', '512GB', '1TB'], isVariantOption: true },
          { id: 'ram', label: 'RAM', required: true, kind: 'chips', options: ['4GB', '6GB', '8GB', '12GB'] },
          { id: 'network', label: 'Network', kind: 'select', options: ['4G LTE', '5G', 'Dual SIM 4G', 'Dual SIM 5G'] },
          { id: 'battery', label: 'Battery Capacity', kind: 'select', options: ['3500mAh', '4500mAh', '5000mAh', '6000mAh'] },
        ],
      }
    }
    if (sub.includes('case') || sub.includes('cover')) {
      return {
        supportsColor: true,
        fields: [
          { id: 'size', label: 'Phone Model', required: true, kind: 'chips', options: ['iPhone 13', 'iPhone 14', 'iPhone 15 Pro', 'Galaxy S23', 'Galaxy S24'], isVariantOption: true },
          { id: 'caseType', label: 'Case Type', kind: 'select', options: ['Silicone', 'Shockproof', 'MagSafe', 'Leather'] },
        ],
      }
    }
    return {
      supportsColor: true,
      fields: [
        { id: 'size', label: 'Output / Capacity', kind: 'chips', options: ['20W', '33W', '65W', '10,000mAh', '20,000mAh'], isVariantOption: true },
        { id: 'connector', label: 'Connector Type', kind: 'select', options: ['USB-C', 'Lightning', 'Micro-USB', 'Wireless Qi'] },
        { id: 'warranty', label: 'Warranty', kind: 'select', options: ['No Warranty', '3 Months', '6 Months', '1 Year'] },
      ],
    }
  }

  if (categorySlug === 'electronics') {
    if (sub.includes('laptop') || sub.includes('tablet')) {
      return {
        supportsColor: true,
        fields: [
          { id: 'size', label: 'Configuration', required: true, kind: 'chips', options: ['8GB / 256GB', '16GB / 512GB', '16GB / 1TB'], isVariantOption: true },
          { id: 'screen', label: 'Screen Size', kind: 'select', options: ['8.3"', '10.9"', '13.3"', '14"', '15.6"'] },
          { id: 'warranty', label: 'Warranty', kind: 'select', options: ['6 Months', '1 Year', '2 Years'] },
        ],
      }
    }
    return {
      supportsColor: true,
      fields: [
        { id: 'size', label: 'Edition / Model', kind: 'chips', options: ['Standard', 'Pro Edition', 'Active Noise Cancelling'], isVariantOption: true },
        { id: 'connectivity', label: 'Connectivity', kind: 'multi', options: ['Bluetooth 5.3', 'Wi-Fi', 'USB-C', '3.5mm Aux', 'HDMI'] },
        { id: 'warranty', label: 'Warranty', kind: 'select', options: ['3 Months', '6 Months', '1 Year'] },
      ],
    }
  }

  if (categorySlug === 'beauty-personal-care') {
    return {
      supportsColor: false,
      fields: [
        { id: 'size', label: 'Volume / Weight', required: true, kind: 'chips', options: ['30ml', '50ml', '100ml', '200ml', '500ml'], isVariantOption: true },
        { id: 'skinType', label: 'Skin Type', kind: 'multi', options: ['All Skin Types', 'Oily', 'Dry', 'Sensitive'] },
        { id: 'scent', label: 'Scent / Shade', kind: 'select', options: ['Floral', 'Woody', 'Fresh', 'Unscented'] },
      ],
    }
  }

  if (categorySlug === 'home-living') {
    return {
      supportsColor: false,
      fields: [
        { id: 'size', label: 'Model / Capacity', kind: 'chips', options: ['Compact (1.0L)', 'Standard (1.5L)', 'Family (2.5L)', 'Large (4.0L)'], isVariantOption: true },
        { id: 'material', label: 'Material', kind: 'select', options: ['Stainless Steel', 'Wood', 'Ceramic', 'Glass', 'Plastic'] },
        { id: 'voltage', label: 'Power / Plug', kind: 'select', options: ['220V UK Plug (NG)', 'Manual / Non-Electric', 'USB Rechargeable'] },
      ],
    }
  }

  return {
    supportsColor: false,
    fields: [
      { id: 'size', label: 'Size / Option', kind: 'chips', options: ['Standard', 'Medium', 'Large'], isVariantOption: true },
      { id: 'material', label: 'Material', kind: 'select', options: ['Standard', 'Metal', 'Plastic', 'Wood', 'Fabric'] },
    ],
  }
}

export function AdminAddProductPage() {
  const { id: editProductId } = useParams()
  const existingProduct = useMemo(
    () => (editProductId ? mockProducts.find((p) => p.id === editProductId) : undefined),
    [editProductId]
  )
  const isEditing = Boolean(existingProduct)

  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1)

  const defaultCat =
    (existingProduct
      ? mockCategories.find((c) => c.slug === existingProduct.categorySlug)
      : undefined) ??
    mockCategories.find((c) => c.slug === 'fashion-clothing') ??
    mockCategories[0]
  const defaultSubs = getSubcategoriesForCategory(defaultCat.slug)

  // Step 1 fields
  const [name, setName] = useState(existingProduct?.name ?? '')
  const [categorySlug, setCategorySlug] = useState(defaultCat.slug)
  const [subcategory, setSubcategory] = useState(
    existingProduct?.subcategory ?? defaultSubs[0] ?? 'General'
  )
  const [brand, setBrand] = useState(existingProduct?.brand ?? '')
  const [customBrand, setCustomBrand] = useState('')
  const [price, setPrice] = useState(existingProduct?.price ?? 25000)

  const brandOptions = useMemo(
    () =>
      Array.from(
        new Set(mockProducts.map((p) => p.brand).filter((b): b is string => Boolean(b)))
      ).sort(),
    []
  )
  const resolvedBrand = brand === '__custom__' ? customBrand.trim() : brand
  const [source, setSource] = useState<'CHINA' | 'NIGERIA'>(existingProduct?.source ?? 'CHINA')
  const [description, setDescription] = useState(existingProduct?.subtitle ?? '')
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const [published, setPublished] = useState(
    existingProduct ? existingProduct.status !== 'Draft' : true
  )
  const [featured, setFeatured] = useState(Boolean(existingProduct?.isPopular))

  // Dynamic Step 2 attributes
  const selectedCategory =
    mockCategories.find((c) => c.slug === categorySlug) ?? mockCategories[0]
  const subcategoryOptions = useMemo(
    () => getSubcategoriesForCategory(categorySlug),
    [categorySlug]
  )
  const attributeSchema = useMemo(
    () => getDynamicAttributes(categorySlug, subcategory),
    [categorySlug, subcategory]
  )

  const [selectedPrimaryOptions, setSelectedPrimaryOptions] = useState<string[]>([])
  const [fieldValues, setFieldValues] = useState<Record<string, string | string[]>>({})
  const [availableColors, setAvailableColors] = useState<ColorSwatch[]>(DEFAULT_COLORS)
  const [selectedColorNames, setSelectedColorNames] = useState<string[]>(['Black', 'White'])
  const [customColorName, setCustomColorName] = useState('')
  const [customColorHex, setCustomColorHex] = useState('#FF6B1A')

  // Step 4 fields
  const previewImage = existingProduct?.image ?? mockProducts[0].image
  const [productImages, setProductImages] = useState<ProductImageItem[]>([
    { id: 'img-default-1', url: previewImage, color: null, isPrimary: true },
  ])
  const [activeMediaTab, setActiveMediaTab] = useState<string>('shared')
  const [imageUrlInput, setImageUrlInput] = useState('')
  const [shortDescription, setShortDescription] = useState('')
  const [metaTitle, setMetaTitle] = useState('')
  const [metaDescription, setMetaDescription] = useState('')
  const [publishStatus, setPublishStatus] = useState<'publish' | 'draft'>('publish')
  const [visibility, setVisibility] = useState<'public' | 'private' | 'password'>('public')
  const [scheduleDate, setScheduleDate] = useState('')

  const handleCategoryChange = (nextSlug: string) => {
    setCategorySlug(nextSlug)
    const nextSubs = getSubcategoriesForCategory(nextSlug)
    setSubcategory(nextSubs[0] ?? 'General')
    setSelectedPrimaryOptions([])
    setFieldValues({})
  }

  const handleSubcategoryChange = (nextSub: string) => {
    setSubcategory(nextSub)
    setSelectedPrimaryOptions([])
    setFieldValues({})
  }

  const handleAddCustomColor = () => {
    const cleanName = customColorName.trim()
    const cleanHex = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(customColorHex.trim())
      ? customColorHex.trim().toUpperCase()
      : ''
    if (!cleanName) {
      toast.error('Enter a colour name.')
      return
    }
    if (!cleanHex) {
      toast.error('Enter a valid HEX code (e.g. #FF6B1A).')
      return
    }
    if (availableColors.some((c) => c.name.toLowerCase() === cleanName.toLowerCase())) {
      toast.error(`Colour "${cleanName}" already exists.`)
      return
    }
    setAvailableColors((prev) => [...prev, { name: cleanName, hex: cleanHex }])
    setSelectedColorNames((prev) => [...prev, cleanName])
    setCustomColorName('')
    toast.success(`Added colour "${cleanName}" (${cleanHex})`)
  }

  const handleTagKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault()
      const clean = tagInput.trim().toLowerCase()
      if (!tags.includes(clean)) setTags([...tags, clean])
      setTagInput('')
    }
  }

  const resolvedMediaTab =
    activeMediaTab !== 'shared' &&
    (!attributeSchema.supportsColor || !selectedColorNames.includes(activeMediaTab))
      ? 'shared'
      : activeMediaTab

  const activeColorKey = resolvedMediaTab === 'shared' ? null : resolvedMediaTab

  const visibleMediaImages = useMemo(
    () => productImages.filter((img) => img.color === activeColorKey),
    [productImages, activeColorKey]
  )

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    if (files.length === 0) return
    const targetColor = activeColorKey
    const existingCount = productImages.filter((img) => img.color === targetColor).length
    const remaining = Math.max(0, 10 - existingCount)
    if (remaining === 0) {
      toast.error('Maximum of 10 images allowed for this group.')
      return
    }
    const newItems: ProductImageItem[] = files.slice(0, remaining).map((file, idx) => ({
      id: `img-${Date.now()}-${idx}`,
      url: URL.createObjectURL(file),
      color: targetColor,
      isPrimary: existingCount === 0 && idx === 0,
    }))
    setProductImages((prev) => [...prev, ...newItems])
    toast.success(
      `Added ${newItems.length} image(s) to ${targetColor ?? 'General / Shared'}`
    )
    e.target.value = ''
  }

  const handleAddImageUrl = () => {
    const cleanUrl = imageUrlInput.trim()
    if (!cleanUrl) {
      toast.error('Paste an image URL first.')
      return
    }
    const targetColor = activeColorKey
    const existingCount = productImages.filter((img) => img.color === targetColor).length
    if (existingCount >= 10) {
      toast.error('Maximum of 10 images allowed for this group.')
      return
    }
    const newItem: ProductImageItem = {
      id: `img-url-${Date.now()}`,
      url: cleanUrl,
      color: targetColor,
      isPrimary: existingCount === 0,
    }
    setProductImages((prev) => [...prev, newItem])
    setImageUrlInput('')
    toast.success(`Added image URL to ${targetColor ?? 'General / Shared'}`)
  }

  const setPrimaryMediaImage = (id: string, color: string | null) => {
    setProductImages((prev) =>
      prev.map((img) =>
        img.color === color ? { ...img, isPrimary: img.id === id } : img
      )
    )
  }

  const removeMediaImage = (id: string, color: string | null) => {
    setProductImages((prev) => {
      const removed = prev.find((img) => img.id === id)
      const next = prev.filter((img) => img.id !== id)
      if (removed?.isPrimary) {
        const fallbackIdx = next.findIndex((img) => img.color === color)
        if (fallbackIdx !== -1) {
          return next.map((img, i) =>
            i === fallbackIdx ? { ...img, isPrimary: true } : img
          )
        }
      }
      return next
    })
  }

  const toggleInList = (
    list: string[],
    value: string,
    setter: (next: string[]) => void
  ) => {
    setter(list.includes(value) ? list.filter((i) => i !== value) : [...list, value])
  }

  const primaryField = attributeSchema.fields.find((f) => f.isVariantOption)
  const effectivePrimaryOptions =
    selectedPrimaryOptions.length > 0
      ? selectedPrimaryOptions
      : primaryField?.options.slice(0, 2) ?? ['Standard']

  const effectiveColors = attributeSchema.supportsColor
    ? selectedColorNames.length > 0
      ? selectedColorNames
      : ['Default']
    : []

  const [variantEdits, setVariantEdits] = useState<
    Array<{ id: string; label: string; sku: string; price: number; stock: number }> | null
  >(null)

  const generatedVariantRows = useMemo(() => {
    if (effectiveColors.length === 0) {
      return effectivePrimaryOptions.map((opt) => ({
        id: `gen-${opt}`,
        label: opt,
        sku: `NEW-${opt.replace(/[^A-Za-z0-9]/g, '').slice(0, 6).toUpperCase()}`,
        price,
        stock: 10,
      }))
    }
    return effectivePrimaryOptions.flatMap((opt) =>
      effectiveColors.map((col) => ({
        id: `gen-${opt}-${col}`,
        label: `${opt} / ${col}`,
        sku: `NEW-${col.slice(0, 3).toUpperCase()}-${opt.replace(/[^A-Za-z0-9]/g, '').slice(0, 5).toUpperCase()}`,
        price,
        stock: 10,
      }))
    )
  }, [effectivePrimaryOptions, effectiveColors, price])

  const variantRows = variantEdits ?? generatedVariantRows
  const totalVariantUnits = variantRows.reduce((sum, r) => sum + (Number(r.stock) || 0), 0)

  const updateVariantRow = (
    id: string,
    field: 'label' | 'sku' | 'price' | 'stock',
    value: string | number
  ) => {
    const base = variantEdits ?? generatedVariantRows
    setVariantEdits(
      base.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    )
  }

  const addCustomVariantRow = () => {
    const base = variantEdits ?? generatedVariantRows
    const nextNum = base.length + 1
    setVariantEdits([
      ...base,
      {
        id: `custom-${Date.now()}`,
        label: `Variant ${nextNum}`,
        sku: `NEW-VAR-${String(nextNum).padStart(2, '0')}`,
        price,
        stock: 10,
      },
    ])
  }

  const deleteVariantRow = (id: string) => {
    const base = variantEdits ?? generatedVariantRows
    setVariantEdits(base.filter((r) => r.id !== id))
  }

  const regenerateVariants = () => {
    setVariantEdits(null)
    toast.success('Variants regenerated from selected attributes')
  }

  const handlePublish = () => {
    const label = name || (isEditing ? existingProduct?.name : 'New Product')
    toast.success(
      isEditing
        ? `"${label}" changes saved (UI preview)`
        : publishStatus === 'publish'
          ? `"${label}" published (UI preview)`
          : `"${label}" saved as draft (UI preview)`
    )
    navigate('/admin/products')
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/admin/products"
          className="inline-flex h-8 items-center gap-1.5 rounded-none border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-[#334155] hover:border-indigo-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Products</span>
        </Link>
        <span className="rounded-none bg-[#EFF6FF] px-3 py-1.5 text-xs font-bold text-[#1D4ED8]">
          Step {step} of 4
        </span>
      </div>

      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          {isEditing ? `Edit Product — ${existingProduct?.name}` : 'Add New Product'}
        </h1>
        <p className="text-xs text-[#64748B]">
          Select a category and subcategory to load matching attributes and generate variants.
        </p>
      </div>

      {/* 4-Step Wizard Bar */}
      <div className="rounded-none border border-[#EAECF0] bg-white px-4 py-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {wizardSteps.map((s) => {
            const done = s.number < step
            const active = s.number === step
            return (
              <button
                key={s.number}
                type="button"
                onClick={() => setStep(s.number)}
                className="flex items-center gap-2.5 text-left"
              >
                <span
                  className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-none text-xs font-extrabold ${
                    active || done
                      ? 'bg-indigo-600 text-white'
                      : 'border border-[#CBD5E1] bg-white text-[#64748B]'
                  }`}
                >
                  {done ? <Check className="h-4 w-4" strokeWidth={2.75} /> : s.number}
                </span>
                <span
                  className={`truncate text-xs font-bold ${
                    active ? 'text-indigo-600' : done ? 'text-slate-900' : 'text-[#64748B]'
                  }`}
                >
                  {s.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Main 2-Column Area */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_290px]">
        <section className="rounded-none border border-[#EAECF0] bg-white p-5 sm:p-6">
          {step === 1 && (
            <div className="space-y-4">
              <div className="border-b border-[#F1F5F9] pb-3">
                <h2 className="text-base font-extrabold text-slate-900">
                  Step 1 — Basic Information
                </h2>
                <p className="text-xs text-[#64748B]">
                  Enter the core details and choose your category &amp; subcategory.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block font-bold text-slate-900">
                    Product Name <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Men's Cotton Polo Shirt"
                    className="h-10 w-full rounded-none border border-[#CBD5E1] px-3 text-sm focus:border-indigo-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block font-bold text-slate-900">
                    Category <span className="text-[#DC2626]">*</span>
                  </label>
                  <select
                    value={categorySlug}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="h-10 w-full rounded-none border border-[#CBD5E1] bg-white px-3 text-sm"
                  >
                    {mockCategories.map((cat) => (
                      <option key={cat.id} value={cat.slug}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block font-bold text-slate-900">
                    Subcategory <span className="text-[#DC2626]">*</span>
                  </label>
                  <select
                    value={subcategory}
                    onChange={(e) => handleSubcategoryChange(e.target.value)}
                    className="h-10 w-full rounded-none border border-[#CBD5E1] bg-white px-3 text-sm"
                  >
                    {subcategoryOptions.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block font-bold text-slate-900">Brand</label>
                  <select
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="h-10 w-full rounded-none border border-[#CBD5E1] bg-white px-3 text-sm"
                  >
                    <option value="">Select Brand</option>
                    {brandOptions.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                    <option value="__custom__">+ Other / Custom Brand</option>
                  </select>
                  {brand === '__custom__' && (
                    <input
                      type="text"
                      value={customBrand}
                      onChange={(e) => setCustomBrand(e.target.value)}
                      placeholder="Enter custom brand name"
                      className="mt-2 h-9 w-full rounded-none border border-[#CBD5E1] px-3 text-xs focus:border-indigo-600 focus:outline-none"
                    />
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block font-bold text-slate-900">
                    Base Price (₦) <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value) || 0)}
                    className="h-10 w-full rounded-none border border-[#CBD5E1] px-3 text-sm font-bold"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block font-bold text-slate-900">Source</label>
                  <select
                    value={source}
                    onChange={(e) => setSource(e.target.value as 'CHINA' | 'NIGERIA')}
                    className="h-10 w-full rounded-none border border-[#CBD5E1] bg-white px-3 text-sm"
                  >
                    <option value="CHINA">China Source (7–21 days)</option>
                    <option value="NIGERIA">Nigeria Stock (1–4 days)</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block font-bold text-slate-900">
                    Description <span className="text-[#DC2626]">*</span>
                  </label>
                  <div className="overflow-hidden rounded-none border border-[#CBD5E1]">
                    <div className="flex items-center gap-3 border-b border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-[#475569]">
                      <Bold className="h-3.5 w-3.5" />
                      <Italic className="h-3.5 w-3.5" />
                      <Underline className="h-3.5 w-3.5" />
                      <List className="h-3.5 w-3.5" />
                      <Link2 className="h-3.5 w-3.5" />
                    </div>
                    <textarea
                      rows={4}
                      maxLength={2000}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe product features, material, and usage..."
                      className="w-full p-3 text-sm focus:outline-none"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block font-bold text-slate-900">Tags</label>
                  <div className="flex flex-wrap items-center gap-1.5 rounded-none border border-[#CBD5E1] p-2">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-none bg-[#EFF6FF] px-2 py-1 text-[11px] font-bold text-[#1D4ED8]"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() => setTags(tags.filter((t) => t !== tag))}
                          aria-label={`Remove tag ${tag}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={handleTagKeyDown}
                      placeholder="Add tags & press Enter..."
                      className="min-w-[140px] flex-1 px-1 text-xs focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="border-b border-[#F1F5F9] pb-3">
                <h2 className="text-base font-extrabold text-slate-900">
                  Step 2 — Category &amp; Subcategory Attributes
                </h2>
                <p className="text-xs text-[#64748B]">
                  Attributes adapt automatically to your chosen category and subcategory.
                </p>
              </div>

              <div className="flex items-start gap-2.5 rounded-none border border-[#DBEAFE] bg-[#F0F5FF] p-3.5 text-xs">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                <div>
                  <p className="font-bold text-slate-900">
                    Category: {selectedCategory.name} → Subcategory: {subcategory}
                  </p>
                  <p className="text-[#475569]">
                    Showing attributes configured for this product type.
                  </p>
                </div>
              </div>

              <div className="space-y-4 text-xs">
                {attributeSchema.fields.map((field) => (
                  <div
                    key={field.id}
                    className="grid grid-cols-1 items-start gap-2 sm:grid-cols-[180px_1fr]"
                  >
                    <p className="pt-2 font-bold text-slate-900">
                      {field.label}{' '}
                      {field.required && <span className="text-[#DC2626]">*</span>}
                    </p>

                    {field.kind === 'chips' && field.isVariantOption && (
                      <div className="flex flex-wrap gap-2">
                        {field.options.map((opt) => {
                          const active = selectedPrimaryOptions.includes(opt)
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() =>
                                toggleInList(
                                  selectedPrimaryOptions,
                                  opt,
                                  setSelectedPrimaryOptions
                                )
                              }
                              className={`h-9 min-w-[44px] rounded-none border px-3 font-bold transition-colors ${
                                active
                                  ? 'border-indigo-600 bg-indigo-600 text-white'
                                  : 'border-[#CBD5E1] bg-white text-[#334155] hover:border-indigo-600'
                              }`}
                            >
                              {opt}
                            </button>
                          )
                        })}
                      </div>
                    )}

                    {field.kind === 'chips' && !field.isVariantOption && (
                      <div className="flex flex-wrap gap-2">
                        {field.options.map((opt) => {
                          const active = fieldValues[field.id] === opt
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() =>
                                setFieldValues((prev) => ({ ...prev, [field.id]: opt }))
                              }
                              className={`h-9 rounded-none border px-4 font-bold transition-colors ${
                                active
                                  ? 'border-indigo-600 bg-[#EFF6FF] text-[#1D4ED8]'
                                  : 'border-[#CBD5E1] bg-white text-[#334155]'
                              }`}
                            >
                              {opt}
                            </button>
                          )
                        })}
                      </div>
                    )}

                    {field.kind === 'select' && (
                      <select
                        value={
                          typeof fieldValues[field.id] === 'string'
                            ? (fieldValues[field.id] as string)
                            : ''
                        }
                        onChange={(e) =>
                          setFieldValues((prev) => ({
                            ...prev,
                            [field.id]: e.target.value,
                          }))
                        }
                        className="h-10 rounded-none border border-[#CBD5E1] bg-white px-3 text-sm"
                      >
                        <option value="">Select {field.label}</option>
                        {field.options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    )}

                    {field.kind === 'multi' && (
                      <div className="flex flex-wrap gap-4 pt-2">
                        {field.options.map((opt) => {
                          const current = Array.isArray(fieldValues[field.id])
                            ? (fieldValues[field.id] as string[])
                            : []
                          const checked = current.includes(opt)
                          return (
                            <label
                              key={opt}
                              className="flex cursor-pointer items-center gap-2"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  setFieldValues((prev) => ({
                                    ...prev,
                                    [field.id]: checked
                                      ? current.filter((x) => x !== opt)
                                      : [...current, opt],
                                  }))
                                }
                                className="h-4 w-4 rounded-none accent-indigo-600"
                              />
                              <span className="font-medium text-[#334155]">{opt}</span>
                            </label>
                          )
                        })}
                      </div>
                    )}
                  </div>
                ))}

                {/* Colour Picker + Custom HEX Colour Adder */}
                {attributeSchema.supportsColor && (
                  <div className="grid grid-cols-1 items-start gap-2 border-t border-[#F1F5F9] pt-4 sm:grid-cols-[180px_1fr]">
                    <p className="pt-1 font-bold text-slate-900">
                      Colours (with HEX)
                    </p>
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-2">
                        {availableColors.map((color) => {
                          const active = selectedColorNames.includes(color.name)
                          return (
                            <button
                              key={color.name}
                              type="button"
                              onClick={() =>
                                toggleInList(
                                  selectedColorNames,
                                  color.name,
                                  setSelectedColorNames
                                )
                              }
                              className={`inline-flex h-9 items-center gap-2 rounded-none border px-3 font-semibold ${
                                active
                                  ? 'border-indigo-600 bg-[#EFF6FF] text-[#1D4ED8]'
                                  : 'border-[#CBD5E1] bg-white text-[#334155]'
                              }`}
                            >
                              <span
                                className="h-3.5 w-3.5 rounded-none border border-black/15"
                                style={{ backgroundColor: color.hex }}
                              />
                              <span>{color.name}</span>
                              <span className="font-mono text-[10px] text-[#64748B]">
                                {color.hex}
                              </span>
                            </button>
                          )
                        })}
                      </div>

                      {/* Add custom colour using Name + HEX */}
                      <div className="flex flex-wrap items-center gap-2 border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
                        <input
                          type="text"
                          value={customColorName}
                          onChange={(e) => setCustomColorName(e.target.value)}
                          placeholder="Colour name (e.g. Burnt Orange)"
                          className="h-8 min-w-[160px] flex-1 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs focus:border-indigo-600 focus:outline-none"
                        />
                        <input
                          type="color"
                          value={
                            /^#[0-9A-Fa-f]{6}$/.test(customColorHex)
                              ? customColorHex
                              : '#FF6B1A'
                          }
                          onChange={(e) => setCustomColorHex(e.target.value.toUpperCase())}
                          aria-label="Pick custom colour"
                          className="h-8 w-10 cursor-pointer rounded-none border border-[#CBD5E1] bg-white p-0.5"
                        />
                        <input
                          type="text"
                          value={customColorHex}
                          onChange={(e) => setCustomColorHex(e.target.value)}
                          placeholder="#FF6B1A"
                          maxLength={7}
                          className="h-8 w-24 rounded-none border border-[#CBD5E1] bg-white px-2 font-mono text-xs uppercase focus:border-indigo-600 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleAddCustomColor}
                          className="inline-flex h-8 items-center gap-1 rounded-none bg-indigo-600 px-3 text-[11px] font-bold text-white hover:bg-indigo-700"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add Colour</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1F5F9] pb-3">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Step 3 — Variants &amp; Inventory
                  </h2>
                  <p className="text-[#64748B]">
                    Edit each variant&apos;s name, SKU, price, and stock units directly.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={regenerateVariants}
                    className="inline-flex h-8 items-center rounded-none border border-[#CBD5E1] bg-white px-3 text-[11px] font-bold text-[#334155] hover:border-indigo-600 hover:text-indigo-600"
                  >
                    Regenerate from Attributes
                  </button>
                  <button
                    type="button"
                    onClick={addCustomVariantRow}
                    className="inline-flex h-8 items-center gap-1 rounded-none bg-indigo-600 px-3 text-[11px] font-bold text-white hover:bg-indigo-700"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Variant</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto rounded-none border border-[#CBD5E1]">
                <table className="w-full min-w-[680px] text-left">
                  <thead className="bg-slate-800 text-[11px] font-bold text-white uppercase">
                    <tr>
                      <th className="px-3 py-2.5">Variant</th>
                      <th className="px-3 py-2.5">SKU</th>
                      <th className="px-3 py-2.5">Price (₦)</th>
                      <th className="px-3 py-2.5">Stock Units</th>
                      <th className="w-14 px-3 py-2.5 text-right">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {variantRows.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-[#64748B]">
                          No variants yet. Click <strong>+ Add Variant</strong> or{' '}
                          <strong>Regenerate from Attributes</strong>.
                        </td>
                      </tr>
                    ) : (
                      variantRows.map((row, idx) => (
                        <tr
                          key={row.id}
                          className={idx % 2 === 0 ? 'bg-white' : 'bg-[#F1F5F9]'}
                        >
                          <td className="px-3 py-2">
                            <input
                              type="text"
                              value={row.label}
                              onChange={(e) =>
                                updateVariantRow(row.id, 'label', e.target.value)
                              }
                              aria-label="Variant name"
                              className="h-8 w-full min-w-[140px] rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-bold text-slate-900 focus:border-indigo-600 focus:outline-none"
                            />
                          </td>
                          <td className="px-3 py-2">
                            <input
                              type="text"
                              value={row.sku}
                              onChange={(e) =>
                                updateVariantRow(row.id, 'sku', e.target.value)
                              }
                              aria-label="Variant SKU"
                              className="h-8 w-full min-w-[120px] rounded-none border border-[#CBD5E1] bg-white px-2.5 font-mono text-xs text-[#334155] focus:border-indigo-600 focus:outline-none"
                            />
                          </td>
                          <td className="px-3 py-2">
                            <input
                              type="number"
                              min={0}
                              value={row.price}
                              onChange={(e) =>
                                updateVariantRow(
                                  row.id,
                                  'price',
                                  Math.max(0, Number(e.target.value) || 0)
                                )
                              }
                              aria-label="Variant price"
                              className="h-8 w-28 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-bold text-slate-900 focus:border-indigo-600 focus:outline-none"
                            />
                          </td>
                          <td className="px-3 py-2">
                            <input
                              type="number"
                              min={0}
                              value={row.stock}
                              onChange={(e) =>
                                updateVariantRow(
                                  row.id,
                                  'stock',
                                  Math.max(0, Number(e.target.value) || 0)
                                )
                              }
                              aria-label="Variant stock units"
                              className="h-8 w-24 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-bold text-slate-900 focus:border-indigo-600 focus:outline-none"
                            />
                          </td>
                          <td className="px-3 py-2 text-right">
                            <button
                              type="button"
                              onClick={() => deleteVariantRow(row.id)}
                              aria-label={`Remove ${row.label}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-none text-[#64748B] hover:bg-[#FEE2E2] hover:text-[#DC2626]"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <p className="text-[11px] font-semibold text-[#475569]">
                Total Variants: <strong className="text-slate-900">{variantRows.length}</strong> · Total Stock Units:{' '}
                <strong className="text-slate-900">{totalVariantUnits}</strong>
              </p>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6 text-xs">
              <div>
                <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <ImageIcon className="h-5 w-5 text-indigo-600" />
                    <div>
                      <h2 className="text-sm font-extrabold text-slate-900">
                        Product Images (General &amp; By Color)
                      </h2>
                      <p className="text-[11px] text-[#64748B]">
                        Upload shared images (size chart, packaging) once, then add photos per color so buyers see the right images when switching swatches.
                      </p>
                    </div>
                  </div>
                  <span className="border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-[10.5px] font-bold text-slate-900">
                    Total: {productImages.length} image(s)
                  </span>
                </div>

                {/* Color / Shared Tabs */}
                <div className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto border-b border-[#CBD5E1] pb-2">
                  {(() => {
                    const sharedCount = productImages.filter((img) => img.color === null).length
                    const isActive = resolvedMediaTab === 'shared'
                    return (
                      <button
                        type="button"
                        onClick={() => setActiveMediaTab('shared')}
                        className={`inline-flex shrink-0 items-center gap-2 rounded-none border px-3 py-1.5 text-[11px] font-bold ${
                          isActive
                            ? 'border-slate-800 bg-slate-800 text-white'
                            : 'border-[#CBD5E1] bg-white text-[#334155] hover:border-indigo-600'
                        }`}
                      >
                        <span>General / Shared</span>
                        <span
                          className={`px-1.5 py-0.5 text-[10px] ${
                            isActive ? 'bg-white/20 text-white' : 'bg-[#F1F5F9] text-[#475569]'
                          }`}
                        >
                          {sharedCount}
                        </span>
                      </button>
                    )
                  })()}

                  {attributeSchema.supportsColor &&
                    selectedColorNames.map((colorName) => {
                      const swatch = availableColors.find((c) => c.name === colorName)
                      const count = productImages.filter((img) => img.color === colorName).length
                      const isActive = resolvedMediaTab === colorName
                      return (
                        <button
                          key={colorName}
                          type="button"
                          onClick={() => setActiveMediaTab(colorName)}
                          className={`inline-flex shrink-0 items-center gap-2 rounded-none border px-3 py-1.5 text-[11px] font-bold ${
                            isActive
                              ? 'border-indigo-600 bg-indigo-600 text-white'
                              : 'border-[#CBD5E1] bg-white text-[#334155] hover:border-indigo-600'
                          }`}
                        >
                          <span
                            className="h-3 w-3 shrink-0 rounded-none border border-black/20"
                            style={{ backgroundColor: swatch?.hex ?? '#94A3B8' }}
                          />
                          <span>{colorName}</span>
                          <span
                            className={`px-1.5 py-0.5 text-[10px] ${
                              isActive
                                ? 'bg-white/20 text-white'
                                : count === 0
                                  ? 'bg-[#FEF3C7] text-[#B45309]'
                                  : 'bg-[#DBEAFE] text-[#1D4ED8]'
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      )
                    })}
                </div>

                {/* Active Media Group Uploader & Grid */}
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-[260px_1fr]">
                  <div className="space-y-2.5 rounded-none border-2 border-dashed border-[#BFDBFE] bg-[#F8FAFF] p-4">
                    <div className="flex flex-col items-center text-center">
                      <UploadCloud className="h-7 w-7 text-indigo-600" />
                      <p className="mt-1 font-bold text-slate-900">
                        {activeColorKey
                          ? `Upload ${activeColorKey} Images`
                          : 'Upload General / Shared Images'}
                      </p>
                      <p className="text-[10.5px] text-[#64748B]">
                        Up to 10 images ({visibleMediaImages.length}/10 used)
                      </p>
                      <p className="mt-1 text-[10px] leading-snug text-[#475569]">
                        Recommended: <strong className="text-slate-900">1000 × 1000 px</strong> (1:1 square) · JPG, PNG, or WebP · Max 2 MB · Clean light background
                      </p>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-none bg-indigo-600 px-3.5 text-[11px] font-bold text-white hover:bg-indigo-700"
                      >
                        Choose Files
                      </button>
                    </div>

                    <div className="border-t border-[#DBEAFE] pt-2.5">
                      <label className="mb-1 block text-[10.5px] font-bold text-slate-900">
                        Or add by Image URL
                      </label>
                      <div className="flex gap-1.5">
                        <input
                          type="url"
                          value={imageUrlInput}
                          onChange={(e) => setImageUrlInput(e.target.value)}
                          placeholder="https://..."
                          className="h-8 min-w-0 flex-1 rounded-none border border-[#CBD5E1] bg-white px-2 text-[11px] focus:border-indigo-600 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleAddImageUrl}
                          className="h-8 shrink-0 rounded-none border border-slate-800 bg-slate-800 px-2.5 text-[10.5px] font-bold text-white hover:bg-[#1E3A8A]"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </div>

                  {visibleMediaImages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-none border border-[#CBD5E1] bg-[#F8FAFC] p-6 text-center">
                      <ImageIcon className="h-7 w-7 text-[#94A3B8]" />
                      <p className="mt-1.5 text-xs font-bold text-slate-900">
                        {activeColorKey
                          ? `No images uploaded for "${activeColorKey}" yet`
                          : 'No general/shared images uploaded yet'}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#64748B]">
                        {activeColorKey
                          ? 'The storefront will automatically fall back to the General Cover image until you upload photos for this color.'
                          : 'Add product cover, size chart, or packaging photos common to all variants.'}
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-5">
                      {visibleMediaImages.map((img, idx) => (
                        <div
                          key={img.id}
                          className={`group relative flex aspect-square flex-col items-center justify-center overflow-hidden rounded-none border bg-[#FAFAFC] p-2 ${
                            img.isPrimary ? 'border-indigo-600 ring-1 ring-[#2563EB]' : 'border-[#CBD5E1]'
                          }`}
                        >
                          {img.isPrimary && (
                            <span className="absolute top-1 left-1 z-10 rounded-none bg-indigo-600 px-1.5 py-0.5 text-[9px] font-bold text-white">
                              {activeColorKey ? 'Color Cover' : 'Main Cover'}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => removeMediaImage(img.id, img.color)}
                            aria-label="Remove image"
                            className="absolute top-1 right-1 z-10 inline-flex h-5 w-5 items-center justify-center rounded-none bg-white text-[#475569] ring-1 ring-[#CBD5E1] hover:text-[#DC2626]"
                          >
                            <X className="h-3 w-3" />
                          </button>
                          <img
                            src={img.url}
                            alt={`${activeColorKey ?? 'Product'} ${idx + 1}`}
                            className="h-full w-full object-contain"
                          />
                          {!img.isPrimary && (
                            <button
                              type="button"
                              onClick={() => setPrimaryMediaImage(img.id, img.color)}
                              className="absolute right-1 bottom-1 left-1 rounded-none bg-slate-800/90 py-1 text-[9.5px] font-bold text-white opacity-95 hover:bg-indigo-600"
                            >
                              Set as Cover
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t border-[#F1F5F9] pt-5">
                <div className="mb-3 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-indigo-600" />
                  <h2 className="text-sm font-extrabold text-slate-900">SEO &amp; Details</h2>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-bold text-slate-900">
                      Short Description
                    </label>
                    <textarea
                      rows={2}
                      maxLength={150}
                      value={shortDescription}
                      onChange={(e) => setShortDescription(e.target.value)}
                      className="w-full rounded-none border border-[#CBD5E1] p-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-bold text-slate-900">
                      Meta Title
                    </label>
                    <input
                      type="text"
                      maxLength={60}
                      value={metaTitle}
                      onChange={(e) => setMetaTitle(e.target.value)}
                      className="h-10 w-full rounded-none border border-[#CBD5E1] px-3 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block font-bold text-slate-900">
                      Meta Description
                    </label>
                    <input
                      type="text"
                      maxLength={160}
                      value={metaDescription}
                      onChange={(e) => setMetaDescription(e.target.value)}
                      className="h-10 w-full rounded-none border border-[#CBD5E1] px-3 text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-[#F1F5F9] pt-5">
                <div className="mb-3 flex items-center gap-2">
                  <Settings className="h-4 w-4 text-indigo-600" />
                  <h2 className="text-sm font-extrabold text-slate-900">
                    Publishing Options
                  </h2>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <p className="mb-2 font-bold text-slate-900">Status</p>
                    <div className="flex items-center gap-4">
                      {(['publish', 'draft'] as const).map((val) => (
                        <label key={val} className="flex cursor-pointer items-center gap-1.5">
                          <input
                            type="radio"
                            name="pub-status"
                            checked={publishStatus === val}
                            onChange={() => setPublishStatus(val)}
                            className="h-4 w-4 accent-indigo-600"
                          />
                          <span className="font-semibold capitalize">{val}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 font-bold text-slate-900">Visibility</p>
                    <select
                      value={visibility}
                      onChange={(e) =>
                        setVisibility(e.target.value as 'public' | 'private' | 'password')
                      }
                      className="h-9 w-full rounded-none border border-[#CBD5E1] bg-white px-2.5"
                    >
                      <option value="public">Public</option>
                      <option value="private">Private</option>
                      <option value="password">Password Protected</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-bold text-slate-900">
                      Schedule Date
                    </label>
                    <div className="relative">
                      <Calendar className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
                      <input
                        type="datetime-local"
                        value={scheduleDate}
                        onChange={(e) => setScheduleDate(e.target.value)}
                        className="h-9 w-full rounded-none border border-[#CBD5E1] pr-2 pl-8 text-[11px]"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-8">
                  <div className="flex items-center gap-3 font-bold text-slate-900">
                    <span>Visible on Storefront</span>
                    <AdminToggle
                      checked={published}
                      onChange={(next) => setPublished(next)}
                      toastLabel="Visible on Storefront"
                      ariaLabel="Visible on Storefront"
                    />
                  </div>
                  <div className="flex items-center gap-3 font-bold text-slate-900">
                    <span>Featured Product</span>
                    <AdminToggle
                      checked={featured}
                      onChange={(next) => setFeatured(next)}
                      toastLabel="Featured Product"
                      ariaLabel="Featured Product"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Right: Live Summary */}
        <aside className="h-fit overflow-hidden rounded-none border border-[#CBD5E1] bg-white">
          <div className="flex items-center gap-2 bg-slate-800 px-4 py-3 text-sm font-bold text-white">
            <ImageIcon className="h-4 w-4" />
            <span>Product Summary</span>
          </div>

          <div className="space-y-3 p-4">
            <div className="aspect-square overflow-hidden rounded-none border border-[#E2E8F0] bg-[#F8FAFC] p-3">
              <img
                src={
                  productImages.find((img) => img.color === activeColorKey && img.isPrimary)?.url ??
                  productImages.find((img) => img.color === null && img.isPrimary)?.url ??
                  productImages[0]?.url ??
                  previewImage
                }
                alt={name || 'Preview'}
                className="h-full w-full object-contain"
              />
            </div>

            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                {name || 'New Product'}
              </h3>
              <p className="mt-1 text-lg font-extrabold text-indigo-600">
                {formatNaira(price)}
              </p>
            </div>

            <div className="space-y-1 border-t border-[#F1F5F9] pt-3 text-xs text-[#334155]">
              <p>
                <strong>Category:</strong> {selectedCategory.name}
              </p>
              <p>
                <strong>Subcategory:</strong> {subcategory}
              </p>
              <p>
                <strong>Brand:</strong> {resolvedBrand || '—'}
              </p>
              <p>
                <strong>Source:</strong> {source === 'NIGERIA' ? 'Nigeria Stock' : 'China'}
              </p>
              <p>
                <strong>Variants:</strong> {variantRows.length} ({totalVariantUnits} units)
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 border-t border-[#F1F5F9] pt-3 text-center text-[10px] font-semibold text-[#475569]">
              <div className="flex flex-col items-center gap-1">
                <Truck className="h-4 w-4 text-indigo-600" />
                <span>Fast Ship</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <ShieldCheck className="h-4 w-4 text-[#16A34A]" />
                <span>Paystack</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Headset className="h-4 w-4 text-indigo-600" />
                <span>Support</span>
              </div>
            </div>

            {step === 4 && (
              <div className="flex items-start gap-2 rounded-none bg-[#ECFDF5] p-3 text-xs text-[#15803D]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <p className="font-bold">Ready to publish!</p>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Bottom Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-none border border-[#EAECF0] bg-white px-5 py-3">
        <div className="flex items-center gap-2">
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}
              className="inline-flex h-9 items-center gap-1.5 rounded-none border border-[#CBD5E1] px-4 text-xs font-bold text-[#334155] hover:bg-[#F8FAFC]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Previous Step</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => toast.success('Saved as draft (UI preview)')}
            className="inline-flex h-9 items-center gap-1.5 rounded-none border border-[#CBD5E1] px-4 text-xs font-bold text-[#334155] hover:bg-[#F8FAFC]"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Draft</span>
          </button>
        </div>

        {step < 4 ? (
          <button
            type="button"
            onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3 | 4)}
            className="inline-flex h-10 items-center gap-1.5 rounded-none bg-indigo-600 px-5 text-xs font-bold text-white hover:bg-indigo-700"
          >
            <span>Next Step</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handlePublish}
            className="inline-flex h-10 items-center gap-2 rounded-none bg-indigo-600 px-6 text-xs font-bold text-white hover:bg-indigo-700"
          >
            <Rocket className="h-4 w-4" />
            <span>Publish Product</span>
          </button>
        )}
      </div>
    </div>
  )
}
