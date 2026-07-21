import {
  getAccessToken,
  getCurrentRestaurantId,
} from './auth.service'

const API_URL = 'http://localhost:3000'

export type MenuItem = {
  id: number
  name: string
  price: number
  description?: string | null
  isAvailable: boolean
  categoryId: number
  restaurantId: number
}

export type CreateMenuItemPayload = {
  name: string
  price: number
  description?: string
  categoryId: number
}

export type UpdateMenuItemPayload = {
  name?: string
  price?: number
  description?: string
  categoryId?: number
  isAvailable?: boolean
}

export type MenuCategory = {
  id: number
  name: string
  restaurantId: number
}

function getRestaurantId(): number {
  const restaurantId = getCurrentRestaurantId()

  if (!restaurantId) {
    throw new Error(
      'Giriş yapılan restorana ait bilgi bulunamadı.',
    )
  }

  return restaurantId
}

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

export async function getMenuItems(): Promise<MenuItem[]> {
  const restaurantId = getRestaurantId()

  const response = await fetch(
    `${API_URL}/menu/items/restaurant/${restaurantId}`,
    {
      headers: getAuthHeaders(),
    },
  )

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(
        response,
        'Ürünler alınamadı.',
      ),
    )
  }

  return response.json() as Promise<MenuItem[]>
}

export async function createMenuItem(
  payload: CreateMenuItemPayload,
): Promise<MenuItem> {
  const restaurantId = getRestaurantId()

  const response = await fetch(`${API_URL}/menu/items`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify({
      ...payload,
      restaurantId,
    }),
  })

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(
        response,
        'Ürün eklenemedi.',
      ),
    )
  }

  return response.json() as Promise<MenuItem>
}

export async function updateMenuItem(
  itemId: number,
  payload: UpdateMenuItemPayload,
): Promise<MenuItem> {
  const response = await fetch(
    `${API_URL}/menu/items/${itemId}`,
    {
      method: 'PATCH',
      headers: getAuthHeaders(true),
      body: JSON.stringify(payload),
    },
  )

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(
        response,
        'Ürün güncellenemedi.',
      ),
    )
  }

  return response.json() as Promise<MenuItem>
}

export async function deleteMenuItem(
  itemId: number,
): Promise<void> {
  const response = await fetch(
    `${API_URL}/menu/items/${itemId}`,
    {
      method: 'DELETE',
      headers: getAuthHeaders(),
    },
  )

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(
        response,
        'Ürün silinemedi.',
      ),
    )
  }
}

export async function getMenuCategories(): Promise<
  MenuCategory[]
> {
  const restaurantId = getRestaurantId()

  const response = await fetch(
    `${API_URL}/menu/categories/restaurant/${restaurantId}`,
    {
      headers: getAuthHeaders(),
    },
  )

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(
        response,
        'Menü kategorileri alınamadı.',
      ),
    )
  }

  return response.json() as Promise<MenuCategory[]>
}