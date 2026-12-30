import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  Ban,
  Calendar,
  Clock,
  Crown,
  Download,
  Eye,
  Loader2,
  Lock,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { env } from '../../config/env'
import { adminApi } from '../../services/api/admin.api'
import type { NormalizedApiError } from '../../types/api'
import { exportRowsToCsv } from '../../utils/csv'

interface AdminUserRow {
  id: string
  name: string
  email: string
  role: string
  status: 'Active' | 'Inactive'
  lastLogin: string
  createdAt: string
  permissions: string
}

const ROLE_OPTIONS: Array<{
  role: string
  apiRole: string
  badge: string
  defaultPerms: string
  color: string
}> = [
  { role: 'Super Admin', apiRole: 'super_admin', badge: 'bg-[#FEF3C7] text-[#B45309]', defaultPerms: 'Full Access', color: '#F59E0B' },
  { role: 'Manager', apiRole: 'manager', badge: 'bg-[#DBEAFE] text-[#1D4ED8]', defaultPerms: 'Catalog, Orders, Reports', color: '#2563EB' },
  { role: 'Support Staff', apiRole: 'support', badge: 'bg-[#EDE9FE] text-[#6D28D9]', defaultPerms: 'Orders, Customers, Reviews', color: '#8B5CF6' },
  { role: 'Sales Admin', apiRole: 'sales', badge: 'bg-[#DCFCE7] text-[#15803D]', defaultPerms: 'Promotions, Coupons, Orders', color: '#22C55E' },
  { role: 'Content Manager', apiRole: 'content', badge: 'bg-[#E0F2FE] text-[#0369A1]', defaultPerms: 'Banners, Catalog, Categories', color: '#0284C7' },
  { role: 'Marketing Admin', apiRole: 'marketing', badge: 'bg-[#FCE7F3] text-[#BE185D]', defaultPerms: 'Promotions, Banners, Coupons', color: '#EC4899' },
  { role: 'Operations', apiRole: 'operations', badge: 'bg-[#FFF4EC] text-[#C24405]', defaultPerms: 'Warehouses, Inventory, Shipments', color: '#F97316' },
  { role: 'Auditor', apiRole: 'auditor', badge: 'bg-[#E2E8F0] text-[#334155]', defaultPerms: 'Read-only Reports', color: '#64748B' },
]

function getRoleMeta(role: string) {
  return ROLE_OPTIONS.find((r) => r.role === role) ?? ROLE_OPTIONS[ROLE_OPTIONS.length - 1]
}

function getRoleFromApi(apiRole: string) {
  return ROLE_OPTIONS.find((r) => r.apiRole === apiRole) ?? ROLE_OPTIONS[ROLE_OPTIONS.length - 1]
}

function mapApiAdmin(raw: {
  id: string
  fullName: string
  email: string
  role: string
  isActive?: boolean
  lastLoginAt?: string | null
  createdAt?: string
}): AdminUserRow {
  const meta = getRoleFromApi(raw.role)
  return {
    id: raw.id,
    name: raw.fullName,
    email: raw.email,
    role: meta.role,
    status: raw.isActive === false ? 'Inactive' : 'Active',
    lastLogin: raw.lastLoginAt
      ? new Date(raw.lastLoginAt).toLocaleString('en-US', {
          month: 'short',
          day: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : 'Never logged in',
    createdAt: raw.createdAt
      ? new Date(raw.createdAt).toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit',
          year: 'numeric',
        })
      : '—',
    permissions: meta.defaultPerms,
  }
}

const initialAdmins: AdminUserRow[] = [
  { id: 'u1', name: 'Super Admin', email: 'admin@shopease.com', role: 'Super Admin', status: 'Active', lastLogin: 'Nov 30, 2025 · 09:24 AM', createdAt: 'Jan 15, 2025', permissions: 'Full Access' },
  { id: 'u2', name: 'Jane Manager', email: 'manager@shopease.com', role: 'Manager', status: 'Active', lastLogin: 'Nov 29, 2025 · 04:20 PM', createdAt: 'Feb 10, 2025', permissions: 'Catalog, Orders, Reports' },
  { id: 'u3', name: 'David Support', email: 'support@shopease.com', role: 'Support Staff', status: 'Active', lastLogin: 'Nov 28, 2025 · 11:15 AM', createdAt: 'Mar 04, 2025', permissions: 'Orders, Customers, Reviews' },
  { id: 'u4', name: 'Mary Sales', email: 'sales@shopease.com', role: 'Sales Admin', status: 'Active', lastLogin: 'Nov 27, 2025 · 06:32 PM', createdAt: 'Apr 12, 2025', permissions: 'Promotions, Coupons, Orders' },
  { id: 'u5', name: 'Emeka Content', email: 'content@shopease.com', role: 'Content Manager', status: 'Active', lastLogin: 'Nov 26, 2025 · 01:48 PM', createdAt: 'May 19, 2025', permissions: 'Banners, Catalog, Categories' },
  { id: 'u6', name: 'Grace Marketing', email: 'marketing@shopease.com', role: 'Marketing Admin', status: 'Active', lastLogin: 'Nov 25, 2025 · 10:12 AM', createdAt: 'Jun 08, 2025', permissions: 'Promotions, Banners, Coupons' },
  { id: 'u7', name: 'Tunde Operations', email: 'ops@shopease.com', role: 'Operations', status: 'Active', lastLogin: 'Nov 24, 2025 · 03:27 PM', createdAt: 'Jul 22, 2025', permissions: 'Warehouses, Inventory, Shipments' },
  { id: 'u8', name: 'Alex Auditor', email: 'audit@shopease.com', role: 'Auditor', status: 'Inactive', lastLogin: 'Nov 20, 2025 · 09:18 AM', createdAt: 'Aug 30, 2025', permissions: 'Read-only Audit Logs' },
]

function getInitials(name: string) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase()
}

interface AdminFormState {
  name: string
  email: string
  password: string
  role: string
  status: 'Active' | 'Inactive'
  permissions: string
}

const EMPTY_ADMIN_FORM: AdminFormState = {
  name: '',
  email: '',
  password: '',
  role: 'Support Staff',
  status: 'Active',
  permissions: 'Orders, Customers, Reviews',
}

export function AdminUsersPage() {
  const [admins, setAdmins] = useState<AdminUserRow[]>(env.isApiMode ? [] : initialAdmins)
  const [selectedId, setSelectedId] = useState(env.isApiMode ? '' : initialAdmins[0].id)
  const [isLoading, setIsLoading] = useState(env.isApiMode)
  const [isSaving, setIsSaving] = useState(false)
  const [roleFilter, setRoleFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sortBy, setSortBy] = useState<'default' | 'name' | 'role'>('default')
  const [searchQuery, setSearchQuery] = useState('')

  // CRUD modals
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formState, setFormState] = useState<AdminFormState>(EMPTY_ADMIN_FORM)
  const [roleModalUser, setRoleModalUser] = useState<AdminUserRow | null>(null)
  const [nextRole, setNextRole] = useState('Manager')
  const [passwordModalUser, setPasswordModalUser] = useState<AdminUserRow | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<AdminUserRow | null>(null)

  useEffect(() => {
    if (!env.isApiMode) return
    let active = true
    setIsLoading(true)
    adminApi
      .listAdminUsers()
      .then((rows) => {
        if (!active) return
        const mapped = (rows as Array<Parameters<typeof mapApiAdmin>[0]>).map(mapApiAdmin)
        setAdmins(mapped)
        if (mapped[0]) setSelectedId(mapped[0].id)
      })
      .catch((err) => {
        if (!active) return
        const apiErr = err as NormalizedApiError
        toast.error(apiErr.message || 'Unable to load admin users (Super Admin access required).')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const filtered = useMemo(() => {
    const list = admins.filter((u) => {
      if (roleFilter !== 'All' && u.role !== roleFilter) return false
      if (statusFilter !== 'All' && u.status !== statusFilter) return false
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase()
        return (
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.role.toLowerCase().includes(q) ||
          u.permissions.toLowerCase().includes(q)
        )
      }
      return true
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name)
      if (sortBy === 'role') return a.role.localeCompare(b.role)
      return 0
    })
  }, [admins, roleFilter, statusFilter, sortBy, searchQuery])

  const selected = admins.find((u) => u.id === selectedId) ?? admins[0]

  const roleChartData = useMemo(() => {
    const counts = new Map<string, number>()
    for (const user of admins) {
      counts.set(user.role, (counts.get(user.role) ?? 0) + 1)
    }
    return ROLE_OPTIONS.map((r) => ({
      role: r.role.split(' ')[0],
      fullRole: r.role,
      count: counts.get(r.role) ?? 0,
      color: r.color,
    })).filter((entry) => entry.count > 0)
  }, [admins])

  const openCreateModal = () => {
    setEditingId(null)
    setFormState(EMPTY_ADMIN_FORM)
    setModalMode('create')
  }

  const openEditModal = (user: AdminUserRow) => {
    setEditingId(user.id)
    setFormState({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      status: user.status,
      permissions: user.permissions,
    })
    setModalMode('edit')
  }

  const handleModalSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!formState.name.trim() || !formState.email.trim()) {
      toast.error('Name and email are required.')
      return
    }
    if (modalMode === 'create' && env.isApiMode && formState.password.length < 8) {
      toast.error('Initial password must be at least 8 characters.')
      return
    }

    setIsSaving(true)
    try {
      if (modalMode === 'edit' && editingId) {
        if (env.isApiMode) {
          const meta = getRoleMeta(formState.role)
          const updated = (await adminApi.updateAdminUserRole(editingId, {
            role: meta.apiRole,
            isActive: formState.status === 'Active',
          })) as Parameters<typeof mapApiAdmin>[0]
          const mapped = mapApiAdmin({ ...updated, isActive: formState.status === 'Active' })
          setAdmins((prev) => prev.map((u) => (u.id === editingId ? mapped : u)))
        } else {
          setAdmins((prev) =>
            prev.map((u) =>
              u.id === editingId
                ? {
                    ...u,
                    name: formState.name.trim(),
                    email: formState.email.trim().toLowerCase(),
                    role: formState.role,
                    status: formState.status,
                    permissions:
                      formState.permissions.trim() || getRoleMeta(formState.role).defaultPerms,
                  }
                : u
            )
          )
        }
        toast.success(`Updated admin "${formState.name.trim()}".`)
      } else {
        if (env.isApiMode) {
          const meta = getRoleMeta(formState.role)
          const created = (await adminApi.createAdminUser({
            fullName: formState.name.trim(),
            email: formState.email.trim().toLowerCase(),
            password: formState.password,
            role: meta.apiRole,
          })) as Parameters<typeof mapApiAdmin>[0]
          const mapped = mapApiAdmin(created)
          setAdmins((prev) => [mapped, ...prev])
          setSelectedId(mapped.id)
          toast.success(`Created admin user "${mapped.name}".`)
        } else {
          const today = new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: '2-digit',
            year: 'numeric',
          })
          const created: AdminUserRow = {
            id: `u-${Date.now()}`,
            name: formState.name.trim(),
            email: formState.email.trim().toLowerCase(),
            role: formState.role,
            status: formState.status,
            lastLogin: 'Never logged in',
            createdAt: today,
            permissions: formState.permissions.trim() || getRoleMeta(formState.role).defaultPerms,
          }
          setAdmins((prev) => [created, ...prev])
          setSelectedId(created.id)
          toast.success(`Created admin user "${created.name}".`)
        }
      }
      setModalMode(null)
      setEditingId(null)
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Unable to save admin user.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleRoleUpdate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!roleModalUser) return
    const meta = getRoleMeta(nextRole)
    setIsSaving(true)
    try {
      if (env.isApiMode) {
        await adminApi.updateAdminUserRole(roleModalUser.id, { role: meta.apiRole })
      }
      setAdmins((prev) =>
        prev.map((u) =>
          u.id === roleModalUser.id
            ? { ...u, role: nextRole, permissions: meta.defaultPerms }
            : u
        )
      )
      toast.success(`Changed ${roleModalUser.name}'s role to ${nextRole}.`)
      setRoleModalUser(null)
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Failed to update admin role.')
    } finally {
      setIsSaving(false)
    }
  }

  const handlePasswordSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!passwordModalUser) return
    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters.')
      return
    }
    if (newPassword !== confirmNewPassword) {
      toast.error('Passwords do not match.')
      return
    }
    setIsSaving(true)
    try {
      if (env.isApiMode) {
        await adminApi.updateAdminUserPassword(passwordModalUser.id, newPassword)
      }
      toast.success(`Password updated for ${passwordModalUser.name}.`)
      setPasswordModalUser(null)
      setNewPassword('')
      setConfirmNewPassword('')
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Failed to update password.')
    } finally {
      setIsSaving(false)
    }
  }

  const toggleStatus = async (id: string) => {
    const target = admins.find((u) => u.id === id)
    if (!target) return
    const nextStatus: 'Active' | 'Inactive' = target.status === 'Active' ? 'Inactive' : 'Active'
    setIsSaving(true)
    try {
      if (env.isApiMode) {
        const meta = getRoleMeta(target.role)
        await adminApi.updateAdminUserRole(id, {
          role: meta.apiRole,
          isActive: nextStatus === 'Active',
        })
      }
      setAdmins((prev) =>
        prev.map((u) => (u.id === id ? { ...u, status: nextStatus } : u))
      )
      toast.success(`${target.name} is now ${nextStatus}.`)
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Failed to update admin status.')
    } finally {
      setIsSaving(false)
    }
  }

  const confirmDelete = async (user: AdminUserRow) => {
    setIsSaving(true)
    try {
      if (env.isApiMode) {
        await adminApi.deleteAdminUser(user.id)
      }
      const next = admins.filter((u) => u.id !== user.id)
      setAdmins(next)
      if (selectedId === user.id) setSelectedId(next[0]?.id ?? '')
      setDeleteTarget(null)
      toast.success(`Removed admin "${user.name}".`)
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Failed to delete admin user.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleExportCsv = () => {
    exportRowsToCsv(
      'shopease-admin-users.csv',
      ['ID', 'Name', 'Email', 'Role', 'Status', 'Permissions', 'Last Login', 'Created At'],
      filtered.map((u) => [
        u.id,
        u.name,
        u.email,
        u.role,
        u.status,
        u.permissions,
        u.lastLogin,
        u.createdAt,
      ])
    )
    toast.success(`Exported ${filtered.length} admin user(s) to CSV.`)
  }

  const clearFilters = () => {
    setRoleFilter('All')
    setStatusFilter('All')
    setSortBy('default')
    setSearchQuery('')
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Users className="h-7 w-7 text-indigo-600" />
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Admin Users Management
            </h1>
            <p className="text-xs text-[#64748B]">
              {isLoading ? 'Loading administrator accounts...' : 'Manage administrator accounts, roles and permissions.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex h-10 items-center gap-1.5 rounded-none border border-[#CBD5E1] bg-white px-4 text-xs font-bold text-slate-900 hover:border-indigo-600"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex h-10 items-center gap-1.5 rounded-none bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            <span>Add Admin User</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Cards (no icon backgrounds) */}
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <div className="flex items-center gap-3 rounded-none border border-[#CBD5E1] bg-white p-4">
          <Users className="h-6 w-6 shrink-0 text-indigo-600" />
          <div>
            <p className="text-[11px] font-semibold text-[#64748B]">Total Admins</p>
            <p className="text-xl font-extrabold text-slate-900">{admins.length}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-none border border-[#CBD5E1] bg-white p-4">
          <UserCheck className="h-6 w-6 shrink-0 text-[#7C3AED]" />
          <div>
            <p className="text-[11px] font-semibold text-[#64748B]">Active Admins</p>
            <p className="text-xl font-extrabold text-slate-900">
              {admins.filter((a) => a.status === 'Active').length}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-none border border-[#CBD5E1] bg-white p-4">
          <ShieldCheck className="h-6 w-6 shrink-0 text-[#16A34A]" />
          <div>
            <p className="text-[11px] font-semibold text-[#64748B]">Super Admins</p>
            <p className="text-xl font-extrabold text-slate-900">
              {admins.filter((a) => a.role === 'Super Admin').length}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-none border border-[#CBD5E1] bg-white p-4">
          <Clock className="h-6 w-6 shrink-0 text-[#F59E0B]" />
          <div>
            <p className="text-[11px] font-semibold text-[#64748B]">Inactive</p>
            <p className="text-xl font-extrabold text-slate-900">
              {admins.filter((a) => a.status === 'Inactive').length}
            </p>
          </div>
        </div>
      </div>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_280px]">
        <div className="space-y-4">
          {/* Table */}
          <section className="overflow-hidden rounded-none border border-[#CBD5E1] bg-white">
            <div className="flex flex-wrap items-center gap-2 border-b border-[#CBD5E1] p-3">
              <div className="relative min-w-[180px] flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, email, role, or permissions..."
                  className="h-9 w-full rounded-none border border-[#CBD5E1] bg-[#F8FAFC] pr-3 pl-9 text-xs focus:border-indigo-600 focus:bg-white focus:outline-none"
                />
              </div>
              <select
                aria-label="Filter by role"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155]"
              >
                <option value="All">All Roles</option>
                {ROLE_OPTIONS.map((opt) => (
                  <option key={opt.role} value={opt.role}>
                    {opt.role}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155]"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
              <select
                aria-label="Sort admin users"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'default' | 'name' | 'role')}
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155]"
              >
                <option value="default">Sort: Default</option>
                <option value="name">Name A–Z</option>
                <option value="role">Role A–Z</option>
              </select>
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex h-9 items-center gap-1 rounded-none border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#334155] hover:border-indigo-600"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#CBD5E1] bg-slate-800 text-[11px] font-bold tracking-wide text-white uppercase">
                    <th className="px-4 py-3">User</th>
                    <th className="px-3 py-3">Role</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Last Login</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#CBD5E1]">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-xs text-[#64748B]">
                        No admin users match your current filters.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((user, index) => {
                      const active = user.id === selected?.id
                      const roleMeta = getRoleMeta(user.role)
                      return (
                        <tr
                          key={user.id}
                          onClick={() => setSelectedId(user.id)}
                          className={`cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#DBEAFE]'
                              : index % 2 === 0
                                ? 'bg-white hover:bg-[#EFF6FF]'
                                : 'bg-[#F1F5F9] hover:bg-[#EFF6FF]'
                          }`}
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-none bg-slate-800 text-[11px] font-bold text-white">
                                {getInitials(user.name)}
                              </span>
                              <div>
                                <p className="font-bold text-slate-900">{user.name}</p>
                                <p className="text-[10.5px] text-[#64748B]">{user.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3">
                            <span
                              className={`inline-flex items-center gap-1 rounded-none px-2 py-0.5 text-[10.5px] font-bold ${roleMeta.badge}`}
                            >
                              {user.role === 'Super Admin' && <Crown className="h-3 w-3" />}
                              {user.role}
                            </span>
                          </td>
                          <td className="px-3 py-3">
                            <span
                              className={`inline-flex items-center gap-1 rounded-none px-2 py-0.5 text-[10.5px] font-bold ${
                                user.status === 'Active'
                                  ? 'bg-[#DCFCE7] text-[#15803D]'
                                  : 'bg-[#FEE2E2] text-[#B91C1C]'
                              }`}
                            >
                              {user.status}
                            </span>
                          </td>
                          <td className="px-3 py-3 text-[11px] text-[#475569]">
                            {user.lastLogin}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1.5 text-[#475569]">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setSelectedId(user.id)
                                }}
                                aria-label={`View ${user.name}`}
                                className="p-1 hover:text-indigo-600"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  openEditModal(user)
                                }}
                                aria-label={`Edit ${user.name}`}
                                className="p-1 hover:text-indigo-600"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setDeleteTarget(user)
                                }}
                                aria-label={`Delete ${user.name}`}
                                className="p-1 text-[#DC2626] hover:bg-[#FEF2F2]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Bottom Row: Dynamic Role Distribution + Recent Activity */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <section className="rounded-none border border-slate-300 bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-xs font-extrabold text-slate-900">Role Distribution</h2>
                  <p className="text-[10.5px] text-slate-500">Click any role bar to filter table</p>
                </div>
                <span className="bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                  {admins.length} Admins
                </span>
              </div>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={roleChartData} margin={{ top: 6, right: 6, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="role" tick={{ fontSize: 9.5, fill: '#475569' }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 9.5, fill: '#64748B' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null
                        const d = payload[0].payload as (typeof roleChartData)[number]
                        const pct = admins.length > 0 ? ((d.count / admins.length) * 100).toFixed(1) : '0.0'
                        return (
                          <div className="border border-slate-300 bg-white p-2 text-[11px] shadow-md">
                            <p className="font-extrabold text-slate-900">{d.fullRole}</p>
                            <p className="text-slate-700">
                              Users: <strong>{d.count}</strong> ({pct}%)
                            </p>
                          </div>
                        )
                      }}
                    />
                    <Bar
                      dataKey="count"
                      cursor="pointer"
                      onClick={(barData) => {
                        const row = barData?.payload as { fullRole?: string } | undefined
                        if (row?.fullRole) {
                          setRoleFilter(row.fullRole)
                        }
                      }}
                    >
                      {roleChartData.map((entry) => (
                        <Cell key={entry.fullRole} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-1.5 border-t border-slate-200 pt-2.5 text-[10.5px]">
                {roleChartData.map((entry) => {
                  const pct = admins.length > 0 ? Math.round((entry.count / admins.length) * 100) : 0
                  return (
                    <button
                      key={entry.fullRole}
                      type="button"
                      onClick={() => setRoleFilter(entry.fullRole)}
                      className="flex items-center justify-between gap-1.5 border border-slate-200 bg-slate-50 px-2 py-1 text-left hover:border-indigo-600"
                    >
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span className="h-2 w-2 shrink-0" style={{ backgroundColor: entry.color }} />
                        <span className="truncate font-semibold text-slate-800">{entry.role}</span>
                      </span>
                      <span className="shrink-0 font-bold text-slate-900">
                        {entry.count} <span className="text-[9.5px] font-normal text-slate-500">({pct}%)</span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </section>

            <section className="rounded-none border border-[#CBD5E1] bg-white p-4">
              <h2 className="mb-3 text-xs font-extrabold text-slate-900">Recent Activity</h2>
              <ul className="space-y-3 text-xs">
                <li className="flex items-center justify-between gap-2">
                  <span className="truncate font-medium text-[#1E293B]">
                    New admin added: David Support
                  </span>
                  <span className="shrink-0 text-[10.5px] text-[#64748B]">2h ago</span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span className="truncate font-medium text-[#1E293B]">
                    Role updated for Mary Sales
                  </span>
                  <span className="shrink-0 text-[10.5px] text-[#64748B]">1d ago</span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span className="truncate font-medium text-[#1E293B]">
                    Password reset for Tunde Ops
                  </span>
                  <span className="shrink-0 text-[10.5px] text-[#64748B]">2d ago</span>
                </li>
              </ul>
            </section>
          </div>
        </div>

        {/* Right: User Profile + Quick Actions */}
        {selected && (
          <aside className="space-y-4">
            <section className="overflow-hidden rounded-none border border-[#CBD5E1] bg-white">
              <div className="flex items-center gap-2 bg-slate-800 px-4 py-3 text-sm font-bold text-white">
                <UserCheck className="h-4 w-4" />
                <span>User Profile</span>
              </div>

              <div className="space-y-3 p-4 text-xs">
                <div className="flex flex-col items-center text-center">
                  <span className="inline-flex h-16 w-16 items-center justify-center rounded-none bg-slate-800 text-lg font-extrabold text-white">
                    {getInitials(selected.name)}
                  </span>
                  <p className="mt-2.5 text-sm font-extrabold text-slate-900">{selected.name}</p>
                  <p className="text-[11px] text-[#64748B]">{selected.email}</p>
                  <span
                    className={`mt-1.5 rounded-none px-2.5 py-0.5 text-[10px] font-bold ${
                      selected.status === 'Active'
                        ? 'bg-[#DCFCE7] text-[#15803D]'
                        : 'bg-[#FEE2E2] text-[#B91C1C]'
                    }`}
                  >
                    {selected.status}
                  </span>
                </div>

                <dl className="space-y-2 border-t border-[#E2E8F0] pt-3">
                  <div className="flex items-center gap-2 text-[#475569]">
                    <Crown className="h-3.5 w-3.5 text-[#F59E0B]" />
                    <dd>
                      Role: <strong className="text-slate-900">{selected.role}</strong>
                    </dd>
                  </div>
                  <div className="flex items-center gap-2 text-[#475569]">
                    <Calendar className="h-3.5 w-3.5 text-[#64748B]" />
                    <dd>Created: {selected.createdAt}</dd>
                  </div>
                  <div className="flex items-center gap-2 text-[#475569]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#16A34A]" />
                    <dd>{selected.permissions}</dd>
                  </div>
                </dl>
              </div>
            </section>

            <section className="rounded-none border border-[#CBD5E1] bg-white p-4">
              <h3 className="mb-3 text-xs font-extrabold text-slate-900">Quick Actions</h3>
              <div className="space-y-2 text-xs">
                <button
                  type="button"
                  onClick={() => openEditModal(selected)}
                  className="flex h-8 w-full items-center justify-center gap-1.5 rounded-none border border-[#CBD5E1] font-semibold text-slate-900 hover:border-indigo-600 hover:text-indigo-600"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit User</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRoleModalUser(selected)
                    setNextRole(selected.role)
                  }}
                  className="flex h-8 w-full items-center justify-center gap-1.5 rounded-none border border-[#CBD5E1] font-semibold text-slate-900 hover:border-indigo-600"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Change Role</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPasswordModalUser(selected)
                    setNewPassword('')
                    setConfirmNewPassword('')
                  }}
                  className="flex h-8 w-full items-center justify-center gap-1.5 rounded-none border border-[#CBD5E1] font-semibold text-slate-900 hover:border-indigo-600"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>Change Password</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleStatus(selected.id)}
                  className="flex h-8 w-full items-center justify-center gap-1.5 rounded-none border border-[#FECACA] font-semibold text-[#DC2626] hover:bg-[#FEF2F2]"
                >
                  <Ban className="h-3.5 w-3.5" />
                  <span>
                    {selected.status === 'Active' ? 'Deactivate Account' : 'Activate Account'}
                  </span>
                </button>
              </div>
            </section>
          </aside>
        )}
      </div>

      {/* Add / Edit Admin User Modal */}
      {modalMode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-none border border-slate-800 bg-white">
            <div className="flex items-center justify-between bg-slate-800 px-4 py-3 text-white">
              <h2 className="text-sm font-bold uppercase">
                {modalMode === 'edit' ? 'Edit Admin User' : 'Add Admin User'}
              </h2>
              <button type="button" onClick={() => setModalMode(null)} aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleModalSubmit} className="space-y-3 p-4 text-xs">
              <div>
                <label className="mb-1 block font-bold text-slate-900">Full Name *</label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState((prev) => ({ ...prev, name: e.target.value }))}
                  className="h-9 w-full rounded-none border border-[#CBD5E1] px-3"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-900">Email Address *</label>
                <input
                  type="email"
                  required
                  disabled={modalMode === 'edit' && env.isApiMode}
                  value={formState.email}
                  onChange={(e) => setFormState((prev) => ({ ...prev, email: e.target.value }))}
                  className="h-9 w-full rounded-none border border-[#CBD5E1] px-3 disabled:bg-slate-50"
                />
              </div>
              {modalMode === 'create' && (
                <div>
                  <label className="mb-1 block font-bold text-slate-900">
                    Initial Password {env.isApiMode ? '*' : '(optional in preview)'}
                  </label>
                  <input
                    type="password"
                    required={env.isApiMode}
                    minLength={8}
                    value={formState.password}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, password: e.target.value }))
                    }
                    placeholder="Minimum 8 characters"
                    className="h-9 w-full rounded-none border border-[#CBD5E1] px-3"
                  />
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-bold text-slate-900">Role</label>
                  <select
                    value={formState.role}
                    onChange={(e) => {
                      const role = e.target.value
                      setFormState((prev) => ({
                        ...prev,
                        role,
                        permissions: getRoleMeta(role).defaultPerms,
                      }))
                    }}
                    className="h-9 w-full rounded-none border border-[#CBD5E1] bg-white px-2.5"
                  >
                    {ROLE_OPTIONS.map((opt) => (
                      <option key={opt.role} value={opt.role}>
                        {opt.role}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-900">Status</label>
                  <select
                    value={formState.status}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        status: e.target.value as 'Active' | 'Inactive',
                      }))
                    }
                    className="h-9 w-full rounded-none border border-[#CBD5E1] bg-white px-2.5"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-900">Permissions Scope</label>
                <input
                  type="text"
                  value={formState.permissions}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, permissions: e.target.value }))
                  }
                  className="h-9 w-full rounded-none border border-[#CBD5E1] px-3"
                />
              </div>
              <div className="flex justify-end gap-2 border-t border-[#E2E8F0] pt-3">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="h-9 border border-[#CBD5E1] px-4 font-bold text-[#334155]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex h-9 items-center gap-1.5 bg-indigo-600 px-4 font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{modalMode === 'edit' ? 'Save Changes' : 'Add Admin'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {passwordModalUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-none border border-slate-800 bg-white">
            <div className="flex items-center justify-between bg-slate-800 px-4 py-3 text-white">
              <h2 className="text-sm font-bold uppercase">Change Password</h2>
              <button
                type="button"
                onClick={() => setPasswordModalUser(null)}
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handlePasswordSubmit} className="space-y-3 p-4 text-xs">
              <p className="text-[#475569]">
                Set a new password for{' '}
                <strong className="text-slate-900">{passwordModalUser.name}</strong> (
                {passwordModalUser.email}):
              </p>
              <div>
                <label className="mb-1 block font-bold text-slate-900">New Password *</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="h-9 w-full rounded-none border border-[#CBD5E1] px-3"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-900">Confirm Password *</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="h-9 w-full rounded-none border border-[#CBD5E1] px-3"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPasswordModalUser(null)}
                  className="h-9 border border-[#CBD5E1] px-4 font-bold text-[#334155]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex h-9 items-center gap-1.5 bg-indigo-600 px-4 font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Update Password</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Role Modal */}
      {roleModalUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-none border border-slate-800 bg-white">
            <div className="flex items-center justify-between bg-slate-800 px-4 py-3 text-white">
              <h2 className="text-sm font-bold uppercase">Change Role</h2>
              <button type="button" onClick={() => setRoleModalUser(null)} aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleRoleUpdate} className="space-y-3 p-4 text-xs">
              <p className="text-[#475569]">
                Assign a new role for <strong className="text-slate-900">{roleModalUser.name}</strong>:
              </p>
              <select
                value={nextRole}
                onChange={(e) => setNextRole(e.target.value)}
                className="h-9 w-full rounded-none border border-[#CBD5E1] bg-white px-2.5 font-semibold"
              >
                {ROLE_OPTIONS.map((opt) => (
                  <option key={opt.role} value={opt.role}>
                    {opt.role} — {opt.defaultPerms}
                  </option>
                ))}
              </select>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRoleModalUser(null)}
                  className="h-9 border border-[#CBD5E1] px-4 font-bold text-[#334155]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 bg-indigo-600 px-4 font-bold text-white hover:bg-indigo-700"
                >
                  Update Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-none border border-slate-800 bg-white p-5">
            <h2 className="text-sm font-extrabold text-slate-900">Delete Admin User</h2>
            <p className="mt-2 text-xs text-[#475569]">
              Remove <strong>{deleteTarget.name}</strong> ({deleteTarget.email}) from admin access?
            </p>
            <div className="mt-4 flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="h-9 border border-[#CBD5E1] px-4 font-bold text-[#334155]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => confirmDelete(deleteTarget)}
                className="h-9 bg-[#DC2626] px-4 font-bold text-white hover:bg-[#B91C1C]"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
