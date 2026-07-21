import {
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  NavLink,
  Outlet,
  useNavigate,
} from 'react-router-dom'
import { io } from 'socket.io-client'

type NotificationKind =
  | 'WAITER_CALL'
  | 'BILL_REQUEST'
  | 'NEW_ORDER'
  | 'ORDER_READY'
  | 'PAYMENT_COMPLETED'

type DashboardNotification = {
  id: string
  kind: NotificationKind
  title: string
  message: string
  createdAt: string
  isRead: boolean
}

type ServiceRequestEvent = {
  id: number
  type: 'CALL_WAITER' | 'REQUEST_BILL'
  createdAt?: string
  tableSession?: {
    table?: {
      name?: string
    }
  }
}

type OrderEvent = {
  id: number
  status?: string
  createdAt?: string
  tableSession?: {
    table?: {
      name?: string
    }
  }
}

type PaymentEvent = {
  id: number
  completedAt?: string | null
  tableSession?: {
    table?: {
      name?: string
    }
  }
}

const SOCKET_URL = 'http://localhost:3000'
const STORAGE_KEY =
  'restaurant-os-business-notifications'

const getNavClassName = ({
  isActive,
}: {
  isActive: boolean
}) => `nav-item${isActive ? ' active' : ''}`

function getStoredNotifications():
  DashboardNotification[] {
  try {
    const storedValue =
      localStorage.getItem(STORAGE_KEY)

    if (!storedValue) {
      return []
    }

    const parsedValue = JSON.parse(
      storedValue,
    ) as DashboardNotification[]

    return Array.isArray(parsedValue)
      ? parsedValue
      : []
  } catch {
    return []
  }
}

function formatNotificationTime(date: string) {
  return new Date(date).toLocaleTimeString(
    'tr-TR',
    {
      hour: '2-digit',
      minute: '2-digit',
    },
  )
}

function getNotificationIcon(
  kind: NotificationKind,
) {
  switch (kind) {
    case 'WAITER_CALL':
      return '🔔'
    case 'BILL_REQUEST':
      return '🧾'
    case 'NEW_ORDER':
      return '📋'
    case 'ORDER_READY':
      return '🍽️'
    case 'PAYMENT_COMPLETED':
      return '💳'
    default:
      return '🔔'
  }
}

export default function DashboardLayout() {
    const navigate = useNavigate()
  const [notifications, setNotifications] =
    useState<DashboardNotification[]>(
      getStoredNotifications,
    )

  const [isNotificationPanelOpen,
    setIsNotificationPanelOpen] =
    useState(false)

  const [toastNotification,
    setToastNotification] =
    useState<DashboardNotification | null>(
      null,
    )

  const audioContextRef =
    useRef<AudioContext | null>(null)

  const toastTimerRef =
    useRef<number | null>(null)

  const unreadCount = notifications.filter(
    (notification) =>
      !notification.isRead,
  ).length

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(
        notifications.slice(0, 50),
      ),
    )
  }, [notifications])

  useEffect(() => {
    const unlockAudio = () => {
      if (!audioContextRef.current) {
        audioContextRef.current =
          new AudioContext()
      }

      if (
        audioContextRef.current.state ===
        'suspended'
      ) {
        void audioContextRef.current.resume()
      }
    }

    window.addEventListener(
      'pointerdown',
      unlockAudio,
      {
        once: true,
      },
    )

    return () => {
      window.removeEventListener(
        'pointerdown',
        unlockAudio,
      )
    }
  }, [])

  function playNotificationSound() {
    try {
      const AudioContextClass =
        window.AudioContext

      if (!AudioContextClass) {
        return
      }

      const audioContext =
        audioContextRef.current ??
        new AudioContextClass()

      audioContextRef.current = audioContext

      const oscillator =
        audioContext.createOscillator()

      const gainNode =
        audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(
        audioContext.destination,
      )

      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(
        880,
        audioContext.currentTime,
      )

      oscillator.frequency.exponentialRampToValueAtTime(
        1320,
        audioContext.currentTime + 0.12,
      )

      gainNode.gain.setValueAtTime(
        0.0001,
        audioContext.currentTime,
      )

      gainNode.gain.exponentialRampToValueAtTime(
        0.18,
        audioContext.currentTime + 0.02,
      )

      gainNode.gain.exponentialRampToValueAtTime(
        0.0001,
        audioContext.currentTime + 0.3,
      )

      oscillator.start()
      oscillator.stop(
        audioContext.currentTime + 0.32,
      )
    } catch (error) {
      console.warn(
        'Bildirim sesi çalınamadı:',
        error,
      )
    }
  }

  function addNotification(
    notification: DashboardNotification,
  ) {
    setNotifications(
      (currentNotifications) => {
        const alreadyExists =
          currentNotifications.some(
            (currentNotification) =>
              currentNotification.id ===
              notification.id,
          )

        if (alreadyExists) {
          return currentNotifications
        }

        return [
          notification,
          ...currentNotifications,
        ].slice(0, 50)
      },
    )

    setToastNotification(notification)
    playNotificationSound()

    if (toastTimerRef.current) {
      window.clearTimeout(
        toastTimerRef.current,
      )
    }

    toastTimerRef.current =
      window.setTimeout(() => {
        setToastNotification(null)
      }, 5000)
  }

  useEffect(() => {
    const socket = io(SOCKET_URL)

    socket.on(
      'service-request-created',
      (request: ServiceRequestEvent) => {
        const tableName =
          request.tableSession?.table?.name ??
          'Bilinmeyen masa'

        const isBillRequest =
          request.type === 'REQUEST_BILL'

        addNotification({
          id: `service-request-${request.id}`,
          kind: isBillRequest
            ? 'BILL_REQUEST'
            : 'WAITER_CALL',
          title: isBillRequest
            ? 'Hesap Talebi'
            : 'Garson Çağrısı',
          message: isBillRequest
            ? `${tableName} hesabı istiyor.`
            : `${tableName} garson çağırıyor.`,
          createdAt:
            request.createdAt ??
            new Date().toISOString(),
          isRead: false,
        })
      },
    )

    socket.on(
      'new-order',
      (order: OrderEvent) => {
        const tableName =
          order.tableSession?.table?.name ??
          'Bilinmeyen masa'

        addNotification({
          id: `new-order-${order.id}`,
          kind: 'NEW_ORDER',
          title: 'Yeni Sipariş',
          message: `${tableName} yeni bir sipariş verdi.`,
          createdAt:
            order.createdAt ??
            new Date().toISOString(),
          isRead: false,
        })
      },
    )

    socket.on(
      'order-updated',
      (order: OrderEvent) => {
        if (order.status !== 'READY') {
          return
        }

        const tableName =
          order.tableSession?.table?.name ??
          'Bilinmeyen masa'

        addNotification({
          id: `order-ready-${order.id}`,
          kind: 'ORDER_READY',
          title: 'Sipariş Hazır',
          message: `${tableName} siparişi servise hazır.`,
          createdAt:
            new Date().toISOString(),
          isRead: false,
        })
      },
    )

    socket.on(
      'payment-completed',
      (payment: PaymentEvent) => {
        const tableName =
          payment.tableSession?.table?.name ??
          'Bilinmeyen masa'

        addNotification({
          id: `payment-completed-${payment.id}`,
          kind: 'PAYMENT_COMPLETED',
          title: 'Ödeme Tamamlandı',
          message: `${tableName} ödemesini tamamladı.`,
          createdAt:
            payment.completedAt ??
            new Date().toISOString(),
          isRead: false,
        })
      },
    )

    return () => {
      socket.off(
        'service-request-created',
      )
      socket.off('new-order')
      socket.off('order-updated')
      socket.off('payment-completed')
      socket.disconnect()

      if (toastTimerRef.current) {
        window.clearTimeout(
          toastTimerRef.current,
        )
      }
    }
  }, [])

  function toggleNotificationPanel() {
    setIsNotificationPanelOpen(
      (currentValue) => !currentValue,
    )
  }

  function markAllAsRead() {
    setNotifications(
      (currentNotifications) =>
        currentNotifications.map(
          (notification) => ({
            ...notification,
            isRead: true,
          }),
        ),
    )
  }

  function clearNotifications() {
    setNotifications([])
    setIsNotificationPanelOpen(false)
  }

  function markNotificationAsRead(
    notificationId: string,
  ) {
    setNotifications(
      (currentNotifications) =>
        currentNotifications.map(
          (notification) =>
            notification.id ===
            notificationId
              ? {
                  ...notification,
                  isRead: true,
                }
              : notification,
        ),
    )
  }

  function handleLogout() {
    const confirmed = window.confirm(
      'Çıkış yapmak istediğinize emin misiniz?',
    )

    if (!confirmed) {
      return
    }

    localStorage.removeItem('accessToken')
    localStorage.removeItem('restaurant_access_token')
    localStorage.removeItem('restaurant_user')
    localStorage.removeItem('restaurant_details')
    localStorage.removeItem('user')
    localStorage.removeItem('restaurant')

    navigate('/login', {
      replace: true,
    })
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">R</div>

          <div>
            <h1>Restaurant OS</h1>
            <p>İşletme Paneli</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          <NavLink
            to="/"
            end
            className={getNavClassName}
          >
            <span>🏠</span>
            Dashboard
          </NavLink>

          <NavLink
            to="/orders"
            className={getNavClassName}
          >
            <span>📋</span>
            Siparişler
          </NavLink>

          <NavLink
            to="/tables"
            className={getNavClassName}
          >
            <span>🍽️</span>
            Masalar
          </NavLink>

          <NavLink
            to="/menu"
            className={getNavClassName}
          >
            <span>🍔</span>
            Menü
          </NavLink>

          <NavLink
  to="/reports"
  className={getNavClassName}
>
  <span>📈</span>
  Raporlar
</NavLink>

<NavLink
  to="/ai-assistant"
  className={getNavClassName}
>
  <span>✨</span>
  AI Asistan
</NavLink>

<NavLink
  to="/settings"
  className={getNavClassName}
>
  <span>⚙️</span>
  Ayarlar
</NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="restaurant-avatar">
            M
          </div>

          <div>
            <strong>Merkez Restoran</strong>
                   <div className="sidebar-footer">
          <div className="sidebar-user-info">
            <div className="restaurant-avatar">
              M
            </div>

            <div className="sidebar-user-details">
              <strong>Merkez Restoran</strong>
              <span>Yönetici</span>
            </div>
          </div>

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
          >
            <span>🚪</span>
            Çıkış Yap
          </button>
        </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <div className="global-toolbar">
          <div className="global-toolbar-spacer" />

          <div className="notification-center">
            <button
              type="button"
              className="notification-bell-button"
              aria-label="Bildirimleri aç"
              aria-expanded={
                isNotificationPanelOpen
              }
              onClick={toggleNotificationPanel}
            >
              <span>🔔</span>

              {unreadCount > 0 && (
                <strong className="notification-badge">
                  {unreadCount > 99
                    ? '99+'
                    : unreadCount}
                </strong>
              )}
            </button>

            {isNotificationPanelOpen && (
              <section className="notification-panel">
                <div className="notification-panel-header">
                  <div>
                    <p className="eyebrow">
                      BİLDİRİM MERKEZİ
                    </p>

                    <h3>Bildirimler</h3>
                  </div>

                  <button
                    type="button"
                    className="notification-close-button"
                    aria-label="Bildirimleri kapat"
                    onClick={() =>
                      setIsNotificationPanelOpen(
                        false,
                      )
                    }
                  >
                    ×
                  </button>
                </div>

                <div className="notification-panel-actions">
                  <button
                    type="button"
                    onClick={markAllAsRead}
                    disabled={unreadCount === 0}
                  >
                    Tümünü okundu yap
                  </button>

                  <button
                    type="button"
                    onClick={clearNotifications}
                    disabled={
                      notifications.length === 0
                    }
                  >
                    Temizle
                  </button>
                </div>

                {notifications.length === 0 ? (
                  <div className="notification-empty-state">
                    <span>🔕</span>
                    <strong>
                      Henüz bildirim yok
                    </strong>
                    <p>
                      Yeni olaylar burada
                      görünecek.
                    </p>
                  </div>
                ) : (
                  <div className="notification-list">
                    {notifications.map(
                      (notification) => (
                        <button
                          type="button"
                          key={notification.id}
                          className={`notification-item${
                            notification.isRead
                              ? ''
                              : ' unread'
                          }`}
                          onClick={() =>
                            markNotificationAsRead(
                              notification.id,
                            )
                          }
                        >
                          <span className="notification-item-icon">
                            {getNotificationIcon(
                              notification.kind,
                            )}
                          </span>

                          <span className="notification-item-content">
                            <strong>
                              {
                                notification.title
                              }
                            </strong>

                            <span>
                              {
                                notification.message
                              }
                            </span>

                            <small>
                              {formatNotificationTime(
                                notification.createdAt,
                              )}
                            </small>
                          </span>

                          {!notification.isRead && (
                            <span className="notification-unread-dot" />
                          )}
                        </button>
                      ),
                    )}
                  </div>
                )}
              </section>
            )}
          </div>
        </div>

        <Outlet />
      </main>

      {toastNotification && (
        <div className="notification-toast">
          <span className="notification-toast-icon">
            {getNotificationIcon(
              toastNotification.kind,
            )}
          </span>

          <div>
            <strong>
              {toastNotification.title}
            </strong>

            <p>
              {toastNotification.message}
            </p>
          </div>

          <button
            type="button"
            aria-label="Bildirimi kapat"
            onClick={() =>
              setToastNotification(null)
            }
          >
            ×
          </button>
        </div>
      )}
    </div>
  )
}