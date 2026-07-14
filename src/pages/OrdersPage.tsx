import { useCallback, useEffect, useState } from 'react'
import { io } from 'socket.io-client'
import { getOrders } from '../services/order.service'
import type { Order } from '../types/order'

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const loadOrders = useCallback(
  async (showLoading = false) => {
    try {
      if (showLoading) {
        setIsLoading(true)
      }

      setErrorMessage('')

      const data = await getOrders()
      setOrders(data)
    } catch (error) {
      console.error('Siparişler yüklenemedi:', error)

      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Siparişler yüklenemedi.',
      )
    } finally {
      if (showLoading) {
        setIsLoading(false)
      }
    }
  },
  [],
)

useEffect(() => {
  void loadOrders(true)
}, [loadOrders])

useEffect(() => {
  const socket = io('http://localhost:3000')

  const refreshOrders = () => {
    void loadOrders(false)
  }

  socket.on('connect', refreshOrders)
  socket.on('new-order', refreshOrders)
  socket.on('order-updated', refreshOrders)

  return () => {
    socket.off('connect', refreshOrders)
    socket.off('new-order', refreshOrders)
    socket.off('order-updated', refreshOrders)
    socket.disconnect()
  }
}, [loadOrders])

  function formatTime(date?: string | null) {
    if (!date) return '-'

    return new Date(date).toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  function calculateMinutes(
  start?: string | null,
  end?: string | null,
) {
  if (!start || !end) return null

  const startTime = new Date(start).getTime()
  const endTime = new Date(end).getTime()

  return Math.round((endTime - startTime) / 60000)
}

function calculateElapsedTime(start?: string | null) {
  if (!start) return null

  const startTime = new Date(start).getTime()

  return Math.round((Date.now() - startTime) / 60000)
}
  

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">SİPARİŞ YÖNETİMİ</p>

          <h2 className="page-title">
            Siparişler
          </h2>

          <p className="page-description">
            Restorandaki tüm siparişleri buradan
            takip edebilirsin.
          </p>
        </div>
      </div>

      {isLoading && (
        <div className="panel-card page-panel">
          <div className="empty-state">
            <div className="empty-icon">⏳</div>

            <h4>Siparişler yükleniyor...</h4>
          </div>
        </div>
      )}

      {!isLoading && errorMessage && (
        <div className="panel-card error-panel">
          <strong>Hata</strong>

          <p>{errorMessage}</p>
        </div>
      )}

      {!isLoading &&
        !errorMessage &&
        orders.length === 0 && (
          <div className="panel-card page-panel">
            <div className="empty-state">
              <div className="empty-icon">📋</div>

              <h4>Henüz sipariş yok.</h4>
            </div>
          </div>
        )}

      {!isLoading &&
        !errorMessage &&
        orders.length > 0 && (
          <div className="orders-grid">

            {orders.map((order) => (
  <article
    key={order.id}
    className="panel-card order-card"
  >
    <div className="order-header">
      <div>
        <p className="eyebrow">
         Sipariş #{order.id}
        </p>

        <h3>
          {order.tableSession.table.name}
        </h3>
      </div>

      <span
        className={`order-status ${order.status.toLowerCase()}`}
      >
       {
  {
    PENDING: 'Bekliyor',
    ACCEPTED: 'Kabul Edildi',
    PREPARING: 'Hazırlanıyor',
    READY: 'Hazır',
    SERVED: 'Teslim Edildi',
    CANCELLED: 'İptal Edildi',
  }[order.status]
}
      </span>
    </div>

    <div className="order-total">
      <span>Toplam Tutar</span>

      <strong>
        ₺{parseFloat(String(order.totalPrice)).toFixed(2)}
      </strong>
    </div>

    {order.note && (
      <div className="order-note">
        <strong>Sipariş Notu</strong>

        <p>{order.note}</p>
      </div>
    )}

    <div className="order-items">
      <strong>Ürünler</strong>

      {order.items.map((item) => (
        <div
          key={item.id}
          className="order-item"
        >
          <span>
            {item.quantity} × {item.itemName}
          </span>

          {item.note && (
            <small>{item.note}</small>
          )}
        </div>
      ))}
    </div>

    <div className="order-times">

      <div className="time-row">
        <span>🛎 Sipariş Alındı</span>

        <strong>
          {formatTime(order.createdAt)}
        </strong>
      </div>

      <div className="time-row">
        <span>✅ Kabul Edildi</span>

        <strong>
          {formatTime(order.acceptedAt)}
        </strong>
      </div>

      <div className="time-row">
        <span>👨‍🍳 Hazırlanmaya Başlandı</span>

        <strong>
          {formatTime(order.preparingAt)}
        </strong>
      </div>

      <div className="time-row">
        <span>🍽 Hazır Oldu</span>

        <strong>
          {formatTime(order.readyAt)}
        </strong>
      </div>

      <div className="time-row">
        <span>🚶 Teslim Edildi</span>

        <strong>
          {formatTime(order.servedAt)}
        </strong>
      </div>

    </div>

    <div className="order-duration-summary">
  <div className="duration-box">
    <span>⏱ Hazırlama Süresi</span>

    <strong>
      {order.preparingAt
        ? order.readyAt
          ? `${calculateMinutes(
              order.preparingAt,
              order.readyAt,
            )} dk`
          : `${calculateElapsedTime(
              order.preparingAt,
            )} dk`
        : '-'}
    </strong>
  </div>

  <div className="duration-box">
    <span>🚀 Toplam Geçen Süre</span>

    <strong>
      {order.servedAt
        ? `${calculateMinutes(
            order.createdAt,
            order.servedAt,
          )} dk`
        : `${calculateElapsedTime(
            order.createdAt,
          )} dk`}
    </strong>
  </div>
</div>

  </article>
))}

          </div>
        )}
    </section>
  )
}