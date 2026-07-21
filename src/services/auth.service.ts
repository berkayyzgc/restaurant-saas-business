const API_URL = 'http://localhost:3000'

export type AuthUser = {
  id: number
  name: string
  email: string
}

export type AuthRestaurant = {
  id: number
  name: string
  city: string
  address?: string
  phone?: string
}

export type LoginResponse = {
  accessToken: string
  user: AuthUser
  restaurant: AuthRestaurant
}

type LoginPayload = {
  email: string
  password: string
}

const TOKEN_KEY = 'restaurant_access_token'
const USER_KEY = 'restaurant_user'
const RESTAURANT_KEY = 'restaurant_details'

export async function login(
  payload: LoginPayload,
): Promise<LoginResponse> {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  const responseBody = await response
    .json()
    .catch(() => null)

  if (!response.ok) {
    const message = Array.isArray(responseBody?.message)
      ? responseBody.message.join(', ')
      : responseBody?.message

    throw new Error(
      message ?? `Giriş yapılamadı. Kod: ${response.status}`,
    )
  }

  const data = responseBody as LoginResponse

  localStorage.setItem(TOKEN_KEY, data.accessToken)
  localStorage.setItem(USER_KEY, JSON.stringify(data.user))
  localStorage.setItem(
    RESTAURANT_KEY,
    JSON.stringify(data.restaurant),
  )

  return data
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
  localStorage.removeItem(RESTAURANT_KEY)
}

export function getAccessToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function getCurrentUser(): AuthUser | null {
  const storedUser = localStorage.getItem(USER_KEY)

  if (!storedUser) {
    return null
  }

  try {
    return JSON.parse(storedUser) as AuthUser
  } catch {
    localStorage.removeItem(USER_KEY)
    return null
  }
}

export function getCurrentRestaurant(): AuthRestaurant | null {
  const storedRestaurant =
    localStorage.getItem(RESTAURANT_KEY)

  if (!storedRestaurant) {
    return null
  }

  try {
    return JSON.parse(
      storedRestaurant,
    ) as AuthRestaurant
  } catch {
    localStorage.removeItem(RESTAURANT_KEY)
    return null
  }
}

export function getCurrentRestaurantId(): number | null {
  return getCurrentRestaurant()?.id ?? null
}

export function isAuthenticated(): boolean {
  return Boolean(
    getAccessToken() && getCurrentRestaurantId(),
  )
}