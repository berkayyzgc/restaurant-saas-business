export type PaymentMethod = 'CARD' | 'CASH' | 'ONLINE'

export type Payment = {
  id: number
  tableSessionId: number
  amount: string
  method: PaymentMethod
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'CANCELLED'
  keepSessionOpen: boolean
  createdAt: string
  completedAt?: string | null
}

const API_URL = 'http://localhost:3000'

async function getErrorMessage(
  response: Response,
  fallbackMessage: string,
) {
  const errorBody = await response.json().catch(() => null)
  const message = errorBody?.message ?? fallbackMessage

  return Array.isArray(message)
    ? message.join(', ')
    : String(message)
}

export async function createPayment(
  tableSessionId: number,
  method: PaymentMethod,
  keepSessionOpen: boolean,
): Promise<Payment> {
  const response = await fetch(`${API_URL}/payment`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      tableSessionId,
      method,
      keepSessionOpen,
    }),
  })

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(
        response,
        'Ödeme kaydı oluşturulamadı.',
      ),
    )
  }

  return response.json() as Promise<Payment>
}

export async function completePayment(
  paymentId: number,
): Promise<Payment> {
  const response = await fetch(
    `${API_URL}/payment/${paymentId}/complete`,
    {
      method: 'PATCH',
    },
  )

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(
        response,
        'Ödeme tamamlanamadı.',
      ),
    )
  }

  return response.json() as Promise<Payment>
}

export async function takePaymentAndCloseSession(
  tableSessionId: number,
  method: Exclude<PaymentMethod, 'ONLINE'>,
): Promise<Payment> {
  const payment = await createPayment(
    tableSessionId,
    method,
    false,
  )

  return completePayment(payment.id)
}