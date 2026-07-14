export type TableOperationalStatus =
  | 'AVAILABLE'
  | 'OCCUPIED'
  | 'ACTIVE_ORDER'
  | 'READY'

export type TableOrderStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'PREPARING'
  | 'READY'
  | 'SERVED'
  | 'CANCELLED'

export type TableOrderPaymentStatus =
  | 'UNPAID'
  | 'PAID'

export type ActiveTableOrder = {
  id: number
  status: TableOrderStatus
  paymentStatus: TableOrderPaymentStatus
  totalPrice: string
  createdAt: string
  paidAt?: string | null
}

export type ActiveTableSession = {
  id: number
  tableId: number
  restaurantId: number
  status: 'OPEN' | 'CLOSED'
  openedAt: string
  closedAt?: string | null
  updatedAt: string
  orders: ActiveTableOrder[]
}

export type RestaurantTable = {
  id: number
  name: string
  restaurantId: number
  qrToken: string
  createdAt?: string
  updatedAt?: string
  operationalStatus: TableOperationalStatus
  activeSession: ActiveTableSession | null
}