import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { io } from 'socket.io-client'
import { getTables } from '../services/table.service'
import type { RestaurantTable } from '../types/table'
import {
  getWeatherByCity,
  type WeatherDetails,
} from '../services/weather.service'
import { getRestaurantById } from '../services/restaurant.service'

type ServiceRequestType =
  | 'CALL_WAITER'
  | 'REQUEST_BILL'

type ServiceRequestStatus =
  | 'PENDING'
  | 'COMPLETED'
  | 'CANCELLED'

type ServiceRequest = {
  id: number
  tableSessionId: number
  type: ServiceRequestType
  status: ServiceRequestStatus
  createdAt: string
  completedAt?: string | null
  updatedAt: string
  tableSession: {
    id: number
    table: {
      id: number
      name: string
    }
    restaurant: {
      id: number
      name: string
    }
  }
}

type DashboardSummary = {
  todayRevenue: number
  activeOrders: number
  occupiedTables: number
  preparingOrders: number
}

const API_URL = 'http://localhost:3000'
const SOCKET_URL = 'http://localhost:3000'

const INITIAL_SUMMARY: DashboardSummary = {
  todayRevenue: 0,
  activeOrders: 0,
  occupiedTables: 0,
  preparingOrders: 0,
}

export default function DashboardPage() {
  const [serviceRequests, setServiceRequests] =
    useState<ServiceRequest[]>([])

  const [tables, setTables] =
    useState<RestaurantTable[]>([])

  const [summary, setSummary] =
    useState<DashboardSummary>(INITIAL_SUMMARY)

  const [isLoadingRequests, setIsLoadingRequests] =
    useState(true)

  const [serviceRequestError, setServiceRequestError] =
    useState('')

  const [completingRequestId, setCompletingRequestId] =
    useState<number | null>(null)
    const [weather, setWeather] =
  useState<WeatherDetails | null>(null)

const [isWeatherLoading, setIsWeatherLoading] =
  useState(false)

const [weatherError, setWeatherError] =
  useState<string | null>(null)

  const loadServiceRequests = useCallback(async () => {
    try {
      setServiceRequestError('')

      const response = await fetch(
        `${API_URL}/service-request/pending`,
      )

      if (!response.ok) {
        throw new Error(
          'Servis talepleri yüklenemedi.',
        )
      }

      const data =
        (await response.json()) as ServiceRequest[]

      setServiceRequests(data)
    } catch (error) {
      console.error(
        'Servis talepleri alınamadı:',
        error,
      )

      setServiceRequestError(
        error instanceof Error
          ? error.message
          : 'Servis talepleri yüklenemedi.',
      )
    } finally {
      setIsLoadingRequests(false)
    }
  }, [])

  const loadTables = useCallback(async () => {
    try {
      const tableList = await getTables()
      setTables(tableList)
    } catch (error) {
      console.error(
        'Dashboard masa bilgileri alınamadı:',
        error,
      )
    }
  }, [])

  const loadDashboardSummary =
    useCallback(async () => {
      try {
        const response = await fetch(
          `${API_URL}/dashboard/summary`,
        )

        if (!response.ok) {
          throw new Error(
            'Dashboard özeti yüklenemedi.',
          )
        }

        const data =
          (await response.json()) as DashboardSummary

        setSummary(data)
      } catch (error) {
        console.error(
          'Dashboard özeti alınamadı:',
          error,
        )
      }
    }, [])

  useEffect(() => {
    void loadServiceRequests()
    void loadTables()
    void loadDashboardSummary()
  }, [
    loadServiceRequests,
    loadTables,
    loadDashboardSummary,
  ])
  useEffect(() => {
  async function loadWeather() {
    try {
      setIsWeatherLoading(true)
      setWeatherError(null)

      const restaurant = await getRestaurantById(4)

      const data = await getWeatherByCity(
        restaurant.city,
      )

      setWeather(data)
    } catch (error) {
      console.error('Hava durumu hatası:', error)

      setWeatherError(
        error instanceof Error
          ? error.message
          : 'Hava durumu alınamadı.',
      )
    } finally {
      setIsWeatherLoading(false)
    }
  }

  // Sayfa açılınca ilk yükleme
  void loadWeather()

  // Her 5 dakikada bir güncelle
  const weatherInterval = window.setInterval(() => {
    void loadWeather()
  }, 5 * 60 * 1000)

  // Sayfadan çıkınca interval'i temizle
  return () => {
    window.clearInterval(weatherInterval)
  }
}, [])

  useEffect(() => {
    const socket = io(SOCKET_URL)
   

    socket.on(
      'service-request-created',
      (newRequest: ServiceRequest) => {
        setServiceRequests((currentRequests) => {
          const alreadyExists =
            currentRequests.some(
              (request) =>
                request.id === newRequest.id,
            )

          if (alreadyExists) {
            return currentRequests
          }

          return [
            newRequest,
            ...currentRequests,
          ]
        })
      },
    )

    socket.on(
      'service-request-updated',
      (updatedRequest: ServiceRequest) => {
        setServiceRequests((currentRequests) => {
          if (
            updatedRequest.status !== 'PENDING'
          ) {
            return currentRequests.filter(
              (request) =>
                request.id !== updatedRequest.id,
            )
          }

          return currentRequests.map(
            (request) =>
              request.id === updatedRequest.id
                ? updatedRequest
                : request,
          )
        })
      },
    )

    socket.on('connect', () => {
      void loadServiceRequests()
      void loadTables()
      void loadDashboardSummary()
    })

    socket.on('new-order', () => {
      void loadTables()
      void loadDashboardSummary()
    })

    socket.on('order-updated', () => {
      void loadTables()
      void loadDashboardSummary()
    })

    socket.on('payment-completed', () => {
      void loadTables()
      void loadDashboardSummary()
    })

    return () => {
      socket.off('service-request-created')
      socket.off('service-request-updated')
      socket.off('connect')
      socket.off('new-order')
      socket.off('order-updated')
      socket.off('payment-completed')
      socket.disconnect()
    }
  }, [
    loadServiceRequests,
    loadTables,
    loadDashboardSummary,
  ])

  const availableTableCount = useMemo(
    () =>
      tables.filter(
        (table) =>
          table.operationalStatus === 'AVAILABLE',
      ).length,
    [tables],
  )

  const occupiedTableCount = useMemo(
    () =>
      tables.filter(
        (table) =>
          table.operationalStatus !== 'AVAILABLE',
      ).length,
    [tables],
  )

  const billRequestCount = useMemo(
    () =>
      serviceRequests.filter(
        (request) =>
          request.type === 'REQUEST_BILL',
      ).length,
    [serviceRequests],
  )

  const formattedRevenue = useMemo(
    () =>
      new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency: 'TRY',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(summary.todayRevenue),
    [summary.todayRevenue],
  )

  async function completeServiceRequest(
    requestId: number,
  ) {
    try {
      setCompletingRequestId(requestId)

      const response = await fetch(
        `${API_URL}/service-request/${requestId}/complete`,
        {
          method: 'PATCH',
        },
      )

      if (!response.ok) {
        const errorBody = await response
          .json()
          .catch(() => null)

        throw new Error(
          errorBody?.message ??
            'Servis talebi tamamlanamadı.',
        )
      }

      setServiceRequests((currentRequests) =>
        currentRequests.filter(
          (request) =>
            request.id !== requestId,
        ),
      )
    } catch (error) {
      console.error(
        'Servis talebi tamamlanamadı:',
        error,
      )

      alert(
        error instanceof Error
          ? error.message
          : 'Servis talebi tamamlanamadı.',
      )
    } finally {
      setCompletingRequestId(null)
    }
  }

  function formatTime(date: string) {
    return new Date(date).toLocaleTimeString(
      'tr-TR',
      {
        hour: '2-digit',
        minute: '2-digit',
      },
    )
  }

  function getRequestTitle(
    type: ServiceRequestType,
  ) {
    return type === 'CALL_WAITER'
      ? 'Garson Çağrısı'
      : 'Hesap Talebi'
  }

  function getRequestDescription(
    type: ServiceRequestType,
  ) {
    return type === 'CALL_WAITER'
      ? 'Müşteri masasına bir görevli çağırıyor.'
      : 'Müşteri hesabını istiyor.'
  }

  return (
    <>
      <header className="topbar">
        <div>
          <p className="eyebrow">GENEL BAKIŞ</p>

          <h2>İşletme Dashboard</h2>

          <span>
            Restoranının bugünkü durumunu buradan
            takip et.
          </span>
        </div>

        <button
          type="button"
          className="primary-button"
        >
          + Yeni Sipariş
        </button>
      </header>

      <section className="weather-business-card">
  {isWeatherLoading && (
    <div className="weather-business-loading">
      Hava durumu yükleniyor...
    </div>
  )}

  {!isWeatherLoading && weatherError && (
    <div className="weather-business-error">
      ⚠️ {weatherError}
    </div>
  )}

  {!isWeatherLoading && !weatherError && weather && (
    <>
      <div className="weather-business-main">
        <div className="weather-business-icon">
          {weather.icon}
        </div>

        <div>
          <p className="eyebrow">GÜNCEL HAVA DURUMU</p>
          <h3>{weather.city}</h3>
          <strong>{Math.round(weather.temperature)}°C</strong>
          <span>{weather.description}</span>
        </div>
      </div>

      <div className="weather-business-details">
        <div>
          <span>Hissedilen</span>
          <strong>
            {Math.round(weather.apparentTemperature)}°C
          </strong>
        </div>

        <div>
          <span>Nem</span>
          <strong>{weather.humidity}%</strong>
        </div>

        <div>
          <span>Yağış</span>
          <strong>{weather.precipitation} mm</strong>
        </div>

        <div>
          <span>Rüzgar</span>
          <strong>{weather.windSpeed} km/sa</strong>
        </div>
      </div>

      <div className="weather-business-advice">
        <strong>İşletme önerisi</strong>

        <p>
          {weather.temperature >= 28
            ? 'Bugün sıcak bir gün. Soğuk içecekleri ve ferah ürünleri öne çıkarabilirsin.'
            : weather.precipitation > 0
              ? 'Yağışlı hava bekleniyor. Sıcak içecekleri ve kapalı alan hizmetini öne çıkarabilirsin.'
              : weather.temperature <= 12
                ? 'Bugün hava serin. Sıcak içecekler ve sıcak yemekler daha fazla ilgi görebilir.'
                : 'Hava koşulları dengeli. Günlük menünü normal şekilde öne çıkarabilirsin.'}
        </p>
      </div>
    </>
  )}
</section>

      <section className="stats-grid">
        <article className="stat-card">
          <div className="stat-icon">💰</div>

          <div>
            <span>Bugünkü Ciro</span>

            <strong>{formattedRevenue}</strong>

            <small>
              Tamamlanan ödemelerin toplamı
            </small>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon">🧾</div>

          <div>
            <span>Aktif Sipariş</span>

            <strong>
              {summary.activeOrders}
            </strong>

            <small>Devam eden sipariş</small>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon">🍽️</div>

          <div>
            <span>Dolu Masa</span>

            <strong>
              {summary.occupiedTables}
            </strong>

            <small>Aktif masa oturumu</small>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon">🔔</div>

          <div>
            <span>Servis Talebi</span>

            <strong>
              {serviceRequests.length}
            </strong>

            <small>Bekleyen talepler</small>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon">👨‍🍳</div>

          <div>
            <span>Mutfakta</span>

            <strong>
              {summary.preparingOrders}
            </strong>

            <small>Hazırlanan sipariş</small>
          </div>
        </article>
      </section>

      <section className="dashboard-grid">
        <article className="panel-card large-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">
                CANLI SERVİS TALEPLERİ
              </p>

              <h3>Bekleyen Talepler</h3>
            </div>

            <span className="table-count-badge">
              {serviceRequests.length} bekleyen
            </span>
          </div>

          {isLoadingRequests && (
            <div className="empty-state">
              <div className="empty-icon">
                ⏳
              </div>

              <h4>Talepler yükleniyor</h4>
            </div>
          )}

          {!isLoadingRequests &&
            serviceRequestError && (
              <div className="empty-state">
                <div className="empty-icon">
                  ⚠️
                </div>

                <h4>Talepler yüklenemedi</h4>

                <p>{serviceRequestError}</p>
              </div>
            )}

          {!isLoadingRequests &&
            !serviceRequestError &&
            serviceRequests.length === 0 && (
              <div className="empty-state">
                <div className="empty-icon">
                  🔕
                </div>

                <h4>
                  Bekleyen servis talebi yok
                </h4>

                <p>
                  Müşteri talepleri geldiğinde
                  burada anlık olarak görünecek.
                </p>
              </div>
            )}

          {!isLoadingRequests &&
            !serviceRequestError &&
            serviceRequests.length > 0 && (
              <div className="service-request-list">
                {serviceRequests.map(
                  (request) => {
                    const isBillRequest =
                      request.type ===
                      'REQUEST_BILL'

                    return (
                      <article
                        key={request.id}
                        className={`service-request-card ${
                          isBillRequest
                            ? 'bill'
                            : 'waiter'
                        }`}
                      >
                        <div className="service-request-icon">
                          {isBillRequest
                            ? '🧾'
                            : '🔔'}
                        </div>

                        <div className="service-request-content">
                          <div className="service-request-header">
                            <div>
                              <p className="eyebrow">
                                {getRequestTitle(
                                  request.type,
                                )}
                              </p>

                              <h4>
                                {request
                                  .tableSession
                                  ?.table?.name ??
                                  'Masa Bilinmiyor'}
                              </h4>
                            </div>

                            <strong>
                              {formatTime(
                                request.createdAt,
                              )}
                            </strong>
                          </div>

                          <p>
                            {getRequestDescription(
                              request.type,
                            )}
                          </p>

                          <button
                            type="button"
                            className="primary-button"
                            disabled={
                              completingRequestId ===
                              request.id
                            }
                            onClick={() =>
                              completeServiceRequest(
                                request.id,
                              )
                            }
                          >
                            {completingRequestId ===
                            request.id
                              ? 'Tamamlanıyor...'
                              : 'Talebi Tamamla'}
                          </button>
                        </div>
                      </article>
                    )
                  },
                )}
              </div>
            )}
        </article>

        <article className="panel-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">
                MASA DURUMU
              </p>

              <h3>Salon Özeti</h3>
            </div>
          </div>

          <div className="table-summary">
            <div>
              <span>Müsait</span>

              <strong>
                {availableTableCount}
              </strong>
            </div>

            <div>
              <span>Dolu</span>

              <strong>
                {occupiedTableCount}
              </strong>
            </div>

            <div>
              <span>Hesap Bekliyor</span>

              <strong>
                {billRequestCount}
              </strong>
            </div>
          </div>
        </article>
      </section>
    </>
  )
}