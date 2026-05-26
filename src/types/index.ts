// ── Roles ─────────────────────────────────────────────────────
export type UserRole = 'admin' | 'sales' | 'production_manager' | 'warehouse_keeper' | 'qc_staff'

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Quản trị hệ thống',
  sales: 'Nhân viên kinh doanh',
  production_manager: 'Quản lý sản xuất',
  warehouse_keeper: 'Thủ kho',
  qc_staff: 'Nhân viên QC',
}

// ── Order Status ───────────────────────────────────────────────
export type OrderStatus = 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'in_production' | 'completed' | 'cancelled'

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  draft:            'Nháp',
  pending_approval: 'Chờ duyệt',
  approved:         'Đã duyệt',
  rejected:         'Từ chối',
  in_production:    'Đang sản xuất',
  completed:        'Hoàn thành',
  cancelled:        'Huỷ',
}

// ── Production Order Status ────────────────────────────────────
export type ProductionOrderStatus =
  | 'draft'
  | 'pending_approval'
  | 'approved'
  | 'waiting_stock_out'
  | 'stock_out_done'
  | 'in_production'
  | 'completed'

export const PROD_ORDER_STATUS_LABELS: Record<ProductionOrderStatus, string> = {
  draft: 'Nháp',
  pending_approval: 'Chờ duyệt',
  approved: 'Chờ sản xuất',
  waiting_stock_out: 'Chờ xuất kho',
  stock_out_done: 'Đã xuất kho',
  in_production: 'Đang sản xuất',
  completed: 'Hoàn thành',
}

// ── Quality Status ─────────────────────────────────────────────
export type QualityStatus = 'pending' | 'passed' | 'failed'

export const QUALITY_STATUS_LABELS: Record<QualityStatus, string> = {
  pending: 'Chờ duyệt',
  passed: 'Đạt',
  failed: 'Không đạt',
}

// ── Norm / Purchase Status ─────────────────────────────────────
export type NormStatus = 'draft' | 'approved' | 'rejected'
export type PurchaseStatus = 'pending' | 'approved' | 'cancelled'
export type WarehouseStatus = 'pending' | 'approved'

// ── Core Entities ─────────────────────────────────────────────

export interface Profile {
  id: string
  role: UserRole
  full_name: string
  phone?: string | null
  email?: string | null
  is_active: boolean
  created_at: string
}

export interface Unit {
  id: string
  name: string
  created_at: string
}

export interface Customer {
  id: string
  code: string
  name: string
  address?: string | null
  phone?: string | null
  email?: string | null
  contact_name?: string | null
  tax_code?: string | null
  notes?: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Supplier {
  id: string
  code: string
  name: string
  address?: string | null
  district?: string | null
  ward?: string | null
  phone?: string | null
  email?: string | null
  contact_name?: string | null
  tax_code?: string | null
  notes?: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface ProductionTeam {
  id: string
  name: string
  stage?: string | null
  notes?: string | null
  created_at: string
}

export interface Material {
  id: string
  code: string
  name: string
  unit_id?: string | null
  supplier_id?: string | null
  specifications?: string | null
  storage_cond?: string | null
  notes?: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  unit?: Pick<Unit, 'name'> | null
  supplier?: Pick<Supplier, 'name'> | null
}

export interface Product {
  id: string
  code: string
  name: string
  unit_id?: string | null
  reg_number?: string | null
  batch_size?: number | null
  shelf_life_days?: number | null
  specifications?: string | null
  notes?: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  unit?: Pick<Unit, 'name'> | null
}

export interface SemiProduct {
  id: string
  code: string
  name: string
  unit_id?: string | null
  specifications?: string | null
  notes?: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  unit?: Pick<Unit, 'name'> | null
}

export interface PackagingMaterial {
  id: string
  code: string
  name: string
  unit_id?: string | null
  supplier_id?: string | null
  specifications?: string | null
  notes?: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  unit?: Pick<Unit, 'name'> | null
  supplier?: Pick<Supplier, 'name'> | null
}

// ── Orders ─────────────────────────────────────────────────────

export interface OrderItem {
  id: string
  order_id: string
  product_id?: string | null
  quantity: number
  unit_id?: string | null
  reg_number?: string | null
  batch_size?: number | null
  notes?: string | null
  created_at: string
  product?: Pick<Product, 'code' | 'name'> | null
  unit?: Pick<Unit, 'name'> | null
}

export interface Order {
  id: string
  order_number: string
  customer_id?: string | null
  status: OrderStatus
  delivery_date?: string | null
  notes?: string | null
  created_by: string
  approved_by?: string | null
  approved_at?: string | null
  reject_reason?: string | null
  created_at: string
  updated_at: string
  customer?: Pick<Customer, 'name' | 'code'> | null
  creator?: Pick<Profile, 'full_name'> | null
  approver?: Pick<Profile, 'full_name'> | null
  items?: OrderItem[]
}

export interface OrderHistory {
  id: string
  order_id: string
  user_id: string
  action: string
  note?: string | null
  created_at: string
  user?: Pick<Profile, 'full_name' | 'role'> | null
}

// ── Production ─────────────────────────────────────────────────

export interface ProductionNorm {
  id: string
  order_id: string
  order_item_id?: string | null
  product_id?: string | null
  status: NormStatus
  created_by: string
  approved_by?: string | null
  approved_at?: string | null
  notes?: string | null
  created_at: string
  updated_at: string
  order?: Pick<Order, 'order_number'> | null
  product?: Pick<Product, 'name' | 'code'> | null
  creator?: Pick<Profile, 'full_name'> | null
}

export interface ProductionOrder {
  id: string
  po_number: string
  norm_id?: string | null
  order_id?: string | null
  product_id?: string | null
  batch_number?: string | null
  reg_number?: string | null
  batch_size?: number | null
  tech_norm?: string | null
  production_date?: string | null
  expiry_date?: string | null
  status: ProductionOrderStatus
  created_by: string
  approved_by?: string | null
  approved_at?: string | null
  started_at?: string | null
  completed_at?: string | null
  notes?: string | null
  created_at: string
  updated_at: string
  product?: Pick<Product, 'name' | 'code'> | null
  order?: Pick<Order, 'order_number'> | null
  creator?: Pick<Profile, 'full_name'> | null
}

// ── Purchasing ─────────────────────────────────────────────────

export interface PurchaseRequestMaterial {
  id: string
  code: string
  supplier_id?: string | null
  voucher_ref?: string | null
  buyer_name?: string | null
  purchase_date?: string | null
  status: PurchaseStatus
  notes?: string | null
  created_by: string
  created_at: string
  updated_at: string
  supplier?: Pick<Supplier, 'name'> | null
  creator?: Pick<Profile, 'full_name'> | null
  items?: PurchaseRequestMaterialItem[]
}

export interface PurchaseRequestMaterialItem {
  id: string
  request_id: string
  material_id?: string | null
  quantity: number
  unit_id?: string | null
  notes?: string | null
  material?: Pick<Material, 'code' | 'name'> | null
  unit?: Pick<Unit, 'name'> | null
}

export interface PurchaseRequestPackaging {
  id: string
  code: string
  supplier_id?: string | null
  voucher_ref?: string | null
  buyer_name?: string | null
  purchase_date?: string | null
  status: PurchaseStatus
  notes?: string | null
  created_by: string
  created_at: string
  updated_at: string
  supplier?: Pick<Supplier, 'name'> | null
  creator?: Pick<Profile, 'full_name'> | null
  items?: PurchaseRequestPackagingItem[]
}

export interface PurchaseRequestPackagingItem {
  id: string
  request_id: string
  packaging_id?: string | null
  quantity: number
  unit_id?: string | null
  notes?: string | null
  packaging?: Pick<PackagingMaterial, 'code' | 'name'> | null
  unit?: Pick<Unit, 'name'> | null
}

// ── Warehouse ─────────────────────────────────────────────────

export interface MaterialStock {
  id: string
  material_id: string
  quantity: number
  updated_at: string
  material?: Pick<Material, 'code' | 'name'> & { unit?: Pick<Unit, 'name'> | null } | null
}

export interface ProductStock {
  id: string
  product_id: string
  quantity: number
  updated_at: string
  product?: Pick<Product, 'code' | 'name'> & { unit?: Pick<Unit, 'name'> | null } | null
}

// ── Quality ───────────────────────────────────────────────────

export interface QualityInspectionMaterial {
  id: string
  material_id?: string | null
  internal_batch?: string | null
  mfg_batch?: string | null
  sample_date?: string | null
  origin?: string | null
  mfg_date?: string | null
  expiry_date?: string | null
  quantity?: number | null
  unit_id?: string | null
  inspector_name?: string | null
  issue_content?: string | null
  status: QualityStatus
  created_by: string
  approved_by?: string | null
  approved_at?: string | null
  notes?: string | null
  created_at: string
  updated_at: string
  material?: Pick<Material, 'code' | 'name'> | null
  unit?: Pick<Unit, 'name'> | null
  creator?: Pick<Profile, 'full_name'> | null
}

export interface QualityInspectionProduct {
  id: string
  product_id?: string | null
  internal_batch?: string | null
  sample_date?: string | null
  mfg_date?: string | null
  expiry_date?: string | null
  test_duration?: string | null
  quantity?: number | null
  unit_id?: string | null
  prod_batch?: string | null
  sample_code?: string | null
  signer?: string | null
  production_site?: string | null
  sample_desc?: string | null
  status: QualityStatus
  conclusion?: string | null
  created_by: string
  approved_by?: string | null
  approved_at?: string | null
  created_at: string
  updated_at: string
  product?: Pick<Product, 'code' | 'name'> | null
  unit?: Pick<Unit, 'name'> | null
  creator?: Pick<Profile, 'full_name'> | null
}

export interface QualityInspectionPackaging {
  id: string
  packaging_id?: string | null
  internal_batch?: string | null
  mfg_batch?: string | null
  sample_date?: string | null
  mfg_date?: string | null
  expiry_date?: string | null
  unit_id?: string | null
  origin?: string | null
  quantity?: number | null
  inspector_name?: string | null
  qc_manager?: string | null
  issue_content?: string | null
  handling?: string | null
  status: QualityStatus
  created_by: string
  approved_by?: string | null
  approved_at?: string | null
  created_at: string
  updated_at: string
  packaging?: Pick<PackagingMaterial, 'code' | 'name'> | null
  unit?: Pick<Unit, 'name'> | null
  creator?: Pick<Profile, 'full_name'> | null
}

// ── UI Helpers ────────────────────────────────────────────────

export interface SelectOption {
  value: string
  label: string
}

export type SortDirection = 'asc' | 'desc'

export interface PaginatedResult<T> {
  data: T[]
  count: number
  page: number
  pageSize: number
}
