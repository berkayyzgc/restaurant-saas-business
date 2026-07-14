import type { RestaurantTable } from '../types/table'

const API_URL = 'http://localhost:3000'

export async function getTables(): Promise<RestaurantTable[]> {
  const response = await fetch(`${API_URL}/tables`)

  if (!response.ok) {
    throw new Error('Masalar alınamadı.')
  }

  return response.json() as Promise<RestaurantTable[]>
}

export async function closeTableSession(
  tableId: number,
): Promise<void> {
  const response = await fetch(
    `${API_URL}/tables/${tableId}/close-session`,
    {
      method: 'PATCH',
    },
  )

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null)

    const message =
      errorBody?.message ?? 'Masa hesabı kapatılamadı.'

    throw new Error(
      Array.isArray(message) ? message.join(', ') : message,
    )
  }
}