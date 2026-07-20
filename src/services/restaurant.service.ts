const API_URL = 'http://localhost:3000'

export type RestaurantDetails = {
  id: number
  name: string
  city: string
  address?: string
}

export async function getRestaurantById(
  restaurantId: number,
): Promise<RestaurantDetails> {
  const response = await fetch(
    `${API_URL}/restaurants/public/${restaurantId}`,
  )

  if (!response.ok) {
    const errorBody = await response
      .json()
      .catch(() => null)

    throw new Error(
      errorBody?.message ??
        `Restoran bilgisi alınamadı. Kod: ${response.status}`,
    )
  }

  return response.json() as Promise<RestaurantDetails>
}