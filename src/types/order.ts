export type OrderStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'PREPARING'
  | 'READY'
  | 'SERVED'
  | 'CANCELLED'

export interface OrderItem {
  id: number
  itemName: string
  quantity: number
  note?: string | null
}

export interface Order {
  id: number

  status: OrderStatus

  note?: string | null

  totalPrice: number

  createdAt: string

  acceptedAt?: string | null

  preparingAt?: string | null

  readyAt?: string | null

  servedAt?: string | null

  cancelledAt?: string | null

  tableSession: {
    table: {
      id: number
      name: string
    }
  }

  items: OrderItem[]
}