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
export async function updateTableName(
  tableId: number,
  name: string,
): Promise<RestaurantTable> {
  const response = await fetch(`${API_URL}/tables/${tableId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name,
    }),
  })

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null)

    const message =
      errorBody?.message ?? 'Masa adı değiştirilemedi.'

    throw new Error(
      Array.isArray(message) ? message.join(', ') : message,
    )
  }

  return response.json() as Promise<RestaurantTable>
}

export async function createTable(
  name: string,
  restaurantId: number,
): Promise<RestaurantTable> {
  const response = await fetch(`${API_URL}/tables`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name,
      restaurantId,
    }),
  })

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null)

    const message =
      errorBody?.message ?? 'Masa eklenemedi.'

    throw new Error(
      Array.isArray(message) ? message.join(', ') : message,
    )
  }

  return response.json() as Promise<RestaurantTable>
}

export async function deleteTable(
  tableId: number,
): Promise<void> {
  const response = await fetch(
    `http://localhost:3000/tables/${tableId}`,
    {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    },
  )

  if (!response.ok) {
    const errorData = await response
      .json()
      .catch(() => null)

    throw new Error(
      errorData?.message || 'Masa silinemedi.',
    )
  }
}