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
  restaurantId: number
}

export async function getMenuItems(): Promise<MenuItem[]> {
  const response = await fetch(`${API_URL}/menu-items`)

  if (!response.ok) {
    throw new Error('Ürünler alınamadı.')
  }

  return response.json()
}

export async function createMenuItem(
  payload: CreateMenuItemPayload,
): Promise<MenuItem> {
  const response = await fetch(`${API_URL}/menu-items`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    const errorData = await response
      .json()
      .catch(() => null)

    throw new Error(
      errorData?.message || 'Ürün eklenemedi.',
    )
  }

  return response.json()
}

export type UpdateMenuItemPayload = {
  name?: string
  price?: number
  description?: string
  categoryId?: number
  isAvailable?: boolean
}

export async function updateMenuItem(
  itemId: number,
  payload: UpdateMenuItemPayload,
): Promise<MenuItem> {
  const response = await fetch(
    `${API_URL}/menu-items/${itemId}`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    },
  )

  if (!response.ok) {
    const errorData = await response
      .json()
      .catch(() => null)

    throw new Error(
      errorData?.message || 'Ürün güncellenemedi.',
    )
  }

  return response.json()
}

export async function deleteMenuItem(
  itemId: number,
): Promise<void> {
  const response = await fetch(
    `${API_URL}/menu-items/${itemId}`,
    {
      method: 'DELETE',
    },
  )

  if (!response.ok) {
    const errorData = await response
      .json()
      .catch(() => null)

    throw new Error(
      errorData?.message || 'Ürün silinemedi.',
    )
  }
}

export type MenuCategory = {
  id: number
  name: string
  restaurantId: number
}

export async function getMenuCategories(): Promise<MenuCategory[]> {
  const response = await fetch(`${API_URL}/menu-categories`)

  if (!response.ok) {
    throw new Error('Menü kategorileri alınamadı.')
  }

  return response.json()
}