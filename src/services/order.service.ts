import type { Order } from '../types/order'

const API_URL = 'http://localhost:3000'

export async function getOrders(): Promise<Order[]> {
  const response = await fetch(`${API_URL}/orders`)

  if (!response.ok) {
    throw new Error('Siparişler yüklenemedi.')
  }

  return response.json()
}