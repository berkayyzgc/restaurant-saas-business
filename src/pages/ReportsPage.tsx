import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { io } from 'socket.io-client'

type TopSellingProduct = {
  name: string
  quantity: number
  revenue: number
}

type HourlyRevenue = {
  hour: string
  revenue: number
}

type PaymentMethodReport = {
  method: string
  count: number
  amount: number
  percentage: number
}

type DashboardReports = {
  todayRevenue: number
  last7DaysRevenue: number
  completedPayments: number
  averageOrderValue: number
  topSellingProducts: TopSellingProduct[]
  hourlyRevenue: HourlyRevenue[]
  paymentMethods: PaymentMethodReport[]
}

const API_URL = 'http://localhost:3000'
const SOCKET_URL = 'http://localhost:3000'

const INITIAL_REPORTS: DashboardReports = {
  todayRevenue: 0,
  last7DaysRevenue: 0,
  completedPayments: 0,
  averageOrderValue: 0,
  topSellingProducts: [],
  hourlyRevenue: [],
  paymentMethods: [],
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

function getPaymentMethodLabel(method: string) {
  switch (method) {
    case 'CARD':
      return 'Kart'
    case 'CASH':
      return 'Nakit'
    case 'ONLINE':
      return 'Online'
    default:
      return method
  }
}

function getPaymentMethodIcon(method: string) {
  switch (method) {
    case 'CARD':
      return '💳'
    case 'CASH':
      return '💵'
    case 'ONLINE':
      return '📱'
    default:
      return '💰'
  }
}

export default function ReportsPage() {
  const [reports, setReports] =
    useState<DashboardReports>(INITIAL_REPORTS)

  const [isLoading, setIsLoading] =
    useState(true)

  const [errorMessage, setErrorMessage] =
    useState('')

  const loadReports = useCallback(async () => {
    try {
      setErrorMessage('')

      const response = await fetch(
        `${API_URL}/dashboard/reports`,
      )

      if (!response.ok) {
        throw new Error(
          'Rapor verileri yüklenemedi.',
        )
      }

      const data =
        (await response.json()) as DashboardReports

      setReports(data)
    } catch (error) {
      console.error(
        'Raporlar alınamadı:',
        error,
      )

      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Rapor verileri yüklenemedi.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadReports()
  }, [loadReports])

  useEffect(() => {
    const socket = io(SOCKET_URL)

    socket.on('connect', () => {
      void loadReports()
    })

    socket.on('new-order', () => {
      void loadReports()
    })

    socket.on('order-updated', () => {
      void loadReports()
    })

    socket.on('payment-completed', () => {
      void loadReports()
    })

    return () => {
      socket.off('connect')
      socket.off('new-order')
      socket.off('order-updated')
      socket.off('payment-completed')
      socket.disconnect()
    }
  }, [loadReports])

  const visibleHourlyRevenue = useMemo(
    () =>
      reports.hourlyRevenue.filter(
        (item) => item.revenue > 0,
      ),
    [reports.hourlyRevenue],
  )

  const maximumHourlyRevenue = useMemo(
    () =>
      Math.max(
        ...visibleHourlyRevenue.map(
          (item) => item.revenue,
        ),
        1,
      ),
    [visibleHourlyRevenue],
  )

  const maximumProductQuantity = useMemo(
    () =>
      Math.max(
        ...reports.topSellingProducts.map(
          (product) => product.quantity,
        ),
        1,
      ),
    [reports.topSellingProducts],
  )

  if (isLoading) {
    return (
      <section>
        <p className="eyebrow">
          PERFORMANS ANALİZİ
        </p>

        <h2 className="page-title">
          Raporlar
        </h2>

        <div className="panel-card page-panel">
          <div className="empty-state">
            <div className="empty-icon">⏳</div>
            <h4>Raporlar yükleniyor</h4>
            <p>
              Satış ve ödeme verileri
              hazırlanıyor.
            </p>
          </div>
        </div>
      </section>
    )
  }

  if (errorMessage) {
    return (
      <section>
        <p className="eyebrow">
          PERFORMANS ANALİZİ
        </p>

        <h2 className="page-title">
          Raporlar
        </h2>

        <div className="panel-card page-panel">
          <div className="empty-state">
            <div className="empty-icon">⚠️</div>
            <h4>Raporlar yüklenemedi</h4>
            <p>{errorMessage}</p>

            <button
              type="button"
              className="primary-button"
              onClick={() => {
                setIsLoading(true)
                void loadReports()
              }}
            >
              Tekrar Dene
            </button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section>
      <header className="reports-page-header">
        <div>
          <p className="eyebrow">
            PERFORMANS ANALİZİ
          </p>

          <h2 className="page-title">
            Raporlar
          </h2>

          <p className="page-description">
            Satış, ürün ve ödeme
            performansını gerçek verilerle
            incele.
          </p>
        </div>

        <button
          type="button"
          className="secondary-button"
          onClick={() => void loadReports()}
        >
          ↻ Verileri Yenile
        </button>
      </header>

      <div className="reports-summary-grid">
        <article className="report-summary-card">
          <div className="report-summary-icon">
            💰
          </div>

          <div>
            <span>Bugünkü Ciro</span>

            <strong>
              {formatCurrency(
                reports.todayRevenue,
              )}
            </strong>

            <small>
              Bugün tamamlanan satışlar
            </small>
          </div>
        </article>

        <article className="report-summary-card">
          <div className="report-summary-icon">
            📅
          </div>

          <div>
            <span>Son 7 Gün Cirosu</span>

            <strong>
              {formatCurrency(
                reports.last7DaysRevenue,
              )}
            </strong>

            <small>
              Son yedi günlük toplam
            </small>
          </div>
        </article>

        <article className="report-summary-card">
          <div className="report-summary-icon">
            ✅
          </div>

          <div>
            <span>Tamamlanan Ödeme</span>

            <strong>
              {reports.completedPayments}
            </strong>

            <small>
              Bugün alınan ödemeler
            </small>
          </div>
        </article>

        <article className="report-summary-card">
          <div className="report-summary-icon">
            🧾
          </div>

          <div>
            <span>Ortalama Sipariş</span>

            <strong>
              {formatCurrency(
                reports.averageOrderValue,
              )}
            </strong>

            <small>
              Bugünkü sipariş ortalaması
            </small>
          </div>
        </article>
      </div>

      <div className="reports-content-grid">
        <article className="panel-card reports-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">
                SATIŞ DAĞILIMI
              </p>

              <h3>Saatlik Ciro</h3>
            </div>

            <span className="report-period-badge">
              Bugün
            </span>
          </div>

          {visibleHourlyRevenue.length ===
          0 ? (
            <div className="reports-empty-state">
              <span>📊</span>

              <strong>
                Saatlik satış verisi yok
              </strong>

              <p>
                Bugün ödeme alındığında grafik
                burada oluşacak.
              </p>
            </div>
          ) : (
            <div className="hourly-chart">
              {visibleHourlyRevenue.map(
                (item) => {
                  const heightPercentage =
                    Math.max(
                      (item.revenue /
                        maximumHourlyRevenue) *
                        100,
                      8,
                    )

                  return (
                    <div
                      className="hourly-chart-column"
                      key={item.hour}
                    >
                      <div className="hourly-chart-value">
                        {formatCurrency(
                          item.revenue,
                        )}
                      </div>

                      <div className="hourly-chart-track">
                        <div
                          className="hourly-chart-bar"
                          style={{
                            height: `${heightPercentage}%`,
                          }}
                        />
                      </div>

                      <strong>{item.hour}</strong>
                    </div>
                  )
                },
              )}
            </div>
          )}
        </article>

        <article className="panel-card reports-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">
                ÖDEME ANALİZİ
              </p>

              <h3>Ödeme Yöntemleri</h3>
            </div>
          </div>

          {reports.paymentMethods.length ===
          0 ? (
            <div className="reports-empty-state compact">
              <span>💳</span>

              <strong>
                Ödeme verisi yok
              </strong>

              <p>
                Tamamlanan ödemeler burada
                gösterilecek.
              </p>
            </div>
          ) : (
            <div className="payment-method-list">
              {reports.paymentMethods.map(
                (paymentMethod) => (
                  <div
                    className="payment-method-item"
                    key={paymentMethod.method}
                  >
                    <div className="payment-method-top">
                      <div>
                        <span className="payment-method-icon">
                          {getPaymentMethodIcon(
                            paymentMethod.method,
                          )}
                        </span>

                        <div>
                          <strong>
                            {getPaymentMethodLabel(
                              paymentMethod.method,
                            )}
                          </strong>

                          <small>
                            {paymentMethod.count}{' '}
                            ödeme
                          </small>
                        </div>
                      </div>

                      <strong>
                        %
                        {paymentMethod.percentage.toLocaleString(
                          'tr-TR',
                        )}
                      </strong>
                    </div>

                    <div className="payment-method-progress">
                      <div
                        style={{
                          width: `${paymentMethod.percentage}%`,
                        }}
                      />
                    </div>

                    <span className="payment-method-amount">
                      {formatCurrency(
                        paymentMethod.amount,
                      )}
                    </span>
                  </div>
                ),
              )}
            </div>
          )}
        </article>
      </div>

      <article className="panel-card reports-panel top-products-panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">
              ÜRÜN PERFORMANSI
            </p>

            <h3>En Çok Satan Ürünler</h3>
          </div>

          <span className="report-period-badge">
            Son 7 gün
          </span>
        </div>

        {reports.topSellingProducts.length ===
        0 ? (
          <div className="reports-empty-state">
            <span>🍽️</span>

            <strong>
              Satılan ürün bulunmuyor
            </strong>

            <p>
              Tamamlanan siparişler burada
              sıralanacak.
            </p>
          </div>
        ) : (
          <div className="top-products-list">
            {reports.topSellingProducts.map(
              (product, index) => {
                const progressPercentage =
                  (product.quantity /
                    maximumProductQuantity) *
                  100

                return (
                  <div
                    className="top-product-item"
                    key={product.name}
                  >
                    <span className="top-product-rank">
                      {index + 1}
                    </span>

                    <div className="top-product-main">
                      <div className="top-product-heading">
                        <div>
                          <strong>
                            {product.name}
                          </strong>

                          <span>
                            {product.quantity} adet
                            satıldı
                          </span>
                        </div>

                        <strong>
                          {formatCurrency(
                            product.revenue,
                          )}
                        </strong>
                      </div>

                      <div className="top-product-progress">
                        <div
                          style={{
                            width: `${progressPercentage}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )
              },
            )}
          </div>
        )}
      </article>
    </section>
  )
}