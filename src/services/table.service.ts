import type { RestaurantTable } from '../types/table'
import {
  getAccessToken,
  getCurrentRestaurantId,
} from './auth.service'

const API_URL = 'http://localhost:3000'

function getAuthHeaders(
  includeContentType = false,
): HeadersInit {
  const token = getAccessToken()

  return {
    ...(includeContentType
      ? { 'Content-Type': 'application/json' }
      : {}),
    ...(token
      ? { Authorization: `Bearer ${token}` }
      : {}),
  }
}

async function getErrorMessage(
  response: Response,
  fallbackMessage: string,
): Promise<string> {
  const errorBody = await response.json().catch(() => null)
  const message = errorBody?.message ?? fallbackMessage

  return Array.isArray(message)
    ? message.join(', ')
    : message
}

export async function getTables(): Promise<
  RestaurantTable[]
> {
  const response = await fetch(`${API_URL}/tables`, {
    headers: getAuthHeaders(),
  })

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(
        response,
        'Masalar alınamadı.',
      ),
    )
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
      headers: getAuthHeaders(),
    },
  )

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(
        response,
        'Masa hesabı kapatılamadı.',
      ),
    )
  }
}

export async function updateTableName(
  tableId: number,
  name: string,
): Promise<RestaurantTable> {
  const response = await fetch(
    `${API_URL}/tables/${tableId}`,
    {
      method: 'PATCH',
      headers: getAuthHeaders(true),
      body: JSON.stringify({
        name,
      }),
    },
  )

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(
        response,
        'Masa adı değiştirilemedi.',
      ),
    )
  }

  return response.json() as Promise<RestaurantTable>
}

export async function createTable(
  name: string,
): Promise<RestaurantTable> {
  const restaurantId = getCurrentRestaurantId()

  if (!restaurantId) {
    throw new Error(
      'Giriş yapılan restorana ait bilgi bulunamadı.',
    )
  }

  const response = await fetch(`${API_URL}/tables`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify({
      name,
      restaurantId,
    }),
  })

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(
        response,
        'Masa eklenemedi.',
      ),
    )
  }

  return response.json() as Promise<RestaurantTable>
}

export async function deleteTable(
  tableId: number,
): Promise<void> {
  const response = await fetch(
    `${API_URL}/tables/${tableId}`,
    {
      method: 'DELETE',
      headers: getAuthHeaders(),
    },
  )

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(
        response,
        'Masa silinemedi.',
      ),
    )
  }
}