import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { io } from 'socket.io-client'


type ReportPeriod =
  | 'today'
  | '7d'
  | '30d'
  | 'thisMonth'
  | 'lastMonth'
  | 'custom'

const REPORT_PERIOD_OPTIONS: Array<{
  value: ReportPeriod
  label: string
}> = [
  {
    value: 'today',
    label: 'Bugün',
  },
  {
    value: '7d',
    label: 'Son 7 Gün',
  },
  {
    value: '30d',
    label: 'Son 30 Gün',
  },
  {
    value: 'thisMonth',
    label: 'Bu Ay',
  },
  {
    value: 'lastMonth',
    label: 'Geçen Ay',
  },
  {
    value: 'custom',
    label: 'Özel Tarih',
  },
]


type RevenueChartItem = {
  hour: string
  date?: string
  revenue: number
}

type ReportsData = {
 period: ReportPeriod
  startDate: string
  endDate: string
  totalRevenue: number
  completedPayments: number
  averagePaymentValue: number
  topSellingProducts: Array<{
    name: string
    quantity: number
    revenue: number
  }>
  revenueChart: RevenueChartItem[]
  paymentMethods: Array<{
    method: string
    count: number
    amount: number
    percentage: number
  }>
}

type ComparisonReportData = {
  today: {
    totalRevenue: number
    completedPayments: number
    averagePaymentValue: number
    topSellingProduct: {
      name: string
      quantity: number
      revenue: number
    } | null
  }
  yesterday: {
    totalRevenue: number
    completedPayments: number
    averagePaymentValue: number
    topSellingProduct: {
      name: string
      quantity: number
      revenue: number
    } | null
  }
  comparison: {
    revenueDifference: number
    revenueChangePercentage: number
    paymentDifference: number
  }
}

const API_URL = import.meta.env.VITE_API_URL
const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ??
  import.meta.env.VITE_API_URL

const INITIAL_REPORTS: ReportsData = {
  period: 'today',
  startDate: '',
  endDate: '',
  totalRevenue: 0,
  completedPayments: 0,
  averagePaymentValue: 0,
  topSellingProducts: [],
  revenueChart: [],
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

function getReportPeriodLabel(
  period: ReportPeriod,
) {
  const option = REPORT_PERIOD_OPTIONS.find(
    (item) => item.value === period,
  )

  return option?.label ?? 'Bugün'
}

export default function ReportsPage() {
  const [reports, setReports] =
    useState<ReportsData>(INITIAL_REPORTS)

    const [comparisonReport, setComparisonReport] =
  useState<ComparisonReportData | null>(null)

  const [isLoading, setIsLoading] =
    useState(true)

  const [errorMessage, setErrorMessage] =
    useState('')

    const [selectedPeriod, setSelectedPeriod] =
  useState<ReportPeriod>('today')

const [customStartDate, setCustomStartDate] =
  useState('')

const [customEndDate, setCustomEndDate] =
  useState('')

  const [
  appliedCustomStartDate,
  setAppliedCustomStartDate,
] = useState('')

const [
  appliedCustomEndDate,
  setAppliedCustomEndDate,
] = useState('')

  const displayedPeriod = reports.period

const selectedPeriodLabel =
  getReportPeriodLabel(displayedPeriod)

const revenueChartTitle =
  displayedPeriod === 'today'
    ? 'Saatlik Ciro'
    : 'Günlük Ciro'

const revenueChartEmptyTitle =
  displayedPeriod === 'today'
    ? 'Saatlik satış verisi yok'
    : 'Günlük satış verisi yok'

const revenueChartEmptyDescription =
  displayedPeriod === 'today'
    ? 'Bugün ödeme alındığında grafik burada oluşacak.'
    : 'Seçilen dönemde ödeme alındığında grafik burada oluşacak.'

    const applyCustomDateRange = () => {
  if (
    !customStartDate ||
    !customEndDate ||
    customStartDate > customEndDate
  ) {
    return
  }

  setAppliedCustomStartDate(
    customStartDate,
  )

  setAppliedCustomEndDate(
    customEndDate,
  )
}

 const loadReports = useCallback(async () => {
  if (
  selectedPeriod === 'custom' &&
  (
    !appliedCustomStartDate ||
    !appliedCustomEndDate
  )
) {
    setIsLoading(false)
    setErrorMessage('')
    return
  }

  try {
    setIsLoading(true)
    setErrorMessage('')

    const searchParams = new URLSearchParams({
      period: selectedPeriod,
    })

    if (selectedPeriod === 'custom') {
      searchParams.set(
  'startDate',
  appliedCustomStartDate,
)

searchParams.set(
  'endDate',
  appliedCustomEndDate,
)
    }

    const response = await fetch(
      `${API_URL}/dashboard/reports?${searchParams.toString()}`,
    )

    if (!response.ok) {
      throw new Error(
        'Rapor verileri yüklenemedi.',
      )
    }

    const data =
      (await response.json()) as ReportsData

     
    setReports(data)

const comparisonResponse = await fetch(
  `${API_URL}/dashboard/comparison`,
)

if (!comparisonResponse.ok) {
  throw new Error(
    'Karşılaştırma verileri yüklenemedi.',
  )
}

const comparisonData =
  (await comparisonResponse.json()) as ComparisonReportData

setComparisonReport(comparisonData)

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
}, [
  selectedPeriod,
  appliedCustomStartDate,
  appliedCustomEndDate,
])

const handlePeriodChange = (
  period: ReportPeriod,
) => {
  setSelectedPeriod(period)
  setErrorMessage('')

  if (period === 'custom') {
    setAppliedCustomStartDate('')
    setAppliedCustomEndDate('')
  }
}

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
     reports.revenueChart.filter(
        (item) => item.revenue > 0,
      ),
    [reports.revenueChart],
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

  const busiestHours = useMemo(
  () =>
    [...reports.revenueChart]
      .filter((item) => item.revenue > 0)
      .sort(
        (a, b) => b.revenue - a.revenue,
      )
      .slice(0, 3),
  [reports.revenueChart],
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

       <div className="reports-filter-card">
  <div className="reports-filter-field">
    <label htmlFor="report-period">
      Rapor Dönemi
    </label>

    <select
      id="report-period"
      value={selectedPeriod}
      onChange={(event) =>
        handlePeriodChange(
          event.target.value as ReportPeriod,
        )
      }
    >
      {REPORT_PERIOD_OPTIONS.map((option) => (
        <option
          key={option.value}
          value={option.value}
        >
          {option.label}
        </option>
      ))}
    </select>
  </div>

  {selectedPeriod === 'custom' && (
    <>
      <div className="reports-filter-field">
        <label htmlFor="report-start-date">
          Başlangıç Tarihi
        </label>

        <input
          id="report-start-date"
          type="date"
          value={customStartDate}
          max={customEndDate || undefined}
          onChange={(event) =>
            setCustomStartDate(
              event.target.value,
            )
          }
        />
      </div>

      <div className="reports-filter-field">
        <label htmlFor="report-end-date">
          Bitiş Tarihi
        </label>

        <input
          id="report-end-date"
          type="date"
          value={customEndDate}
          min={customStartDate || undefined}
          onChange={(event) =>
            setCustomEndDate(
              event.target.value,
            )
          }
        />
      </div>

      <button
        type="button"
        className="primary-button reports-apply-button"
        disabled={
          !customStartDate ||
          !customEndDate ||
          customStartDate > customEndDate
        }
        onClick={applyCustomDateRange}
      >
        Raporu Uygula
      </button>
    </>
  )}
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
            📅
          </div>

          <div>
            <span>Seçilen Dönem Cirosu</span>

            <strong>
              {formatCurrency(
               reports.totalRevenue,
              )}
            </strong>

            <small>
            Seçilen dönemde elde edilen toplam ciro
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
            Seçilen dönemde tamamlanan ödemeler
            </small>
          </div>
        </article>

        <article className="report-summary-card">
          <div className="report-summary-icon">
            🧾
          </div>

          <div>
            <span>Ortalama Ödeme</span>

            <strong>
              {formatCurrency(
               reports.averagePaymentValue,
              )}
            </strong>

            <small>
            Seçilen dönemdeki ödeme ortalaması
          </small>
          </div>
        </article>

<article
  className={`report-summary-card comparison-summary-card ${
    comparisonReport?.comparison.revenueDifference &&
    comparisonReport.comparison.revenueDifference < 0
      ? 'negative'
      : 'positive'
  }`}
>

  <div>
    <span>Düne Göre</span>

   <strong className="comparison-summary-value">
  {comparisonReport
    ? `${comparisonReport.comparison.revenueChangePercentage >= 0 ? '↑' : '↓'} %${Math.abs(
        comparisonReport.comparison.revenueChangePercentage,
      ).toFixed(1)}`
    : '-'}
</strong>

<small className="comparison-summary-difference">
      {comparisonReport ? (
        <>
          {comparisonReport.comparison.revenueDifference >= 0
            ? '+'
            : '-'}
          {formatCurrency(
            Math.abs(
              comparisonReport.comparison.revenueDifference,
            ),
          )}
        </>
      ) : (
        'Yükleniyor...'
      )}
    </small>

{comparisonReport && (
  <div className="comparison-summary-details">
    <span>
      Bugün:{' '}
      {formatCurrency(
        comparisonReport.today.totalRevenue,
      )}
    </span>

    <span>
      Dün:{' '}
      {formatCurrency(
        comparisonReport.yesterday.totalRevenue,
      )}
    </span>
  </div>
)}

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

              <h3>{revenueChartTitle}</h3>
            </div>
            <span className="report-period-badge">
  {selectedPeriodLabel}
</span>
          </div>
          

          {visibleHourlyRevenue.length ===
          0 ? (
            <div className="reports-empty-state">
              <span>📊</span>

              <strong>
  {revenueChartEmptyTitle}
</strong>

              <p>
  {revenueChartEmptyDescription}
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

      {comparisonReport?.today.topSellingProduct && (
  <article className="panel-card reports-panel featured-product-card">
    <div className="featured-product-icon">
      🏆
    </div>

    <div className="featured-product-content">
      <p className="eyebrow">
        GÜNÜN YILDIZI
      </p>

      <h3>
        {comparisonReport.today.topSellingProduct.name}
      </h3>

      <div className="featured-product-stats">
        <span>
          {comparisonReport.today.topSellingProduct.quantity}{' '}
          adet satıldı
        </span>

        <strong>
          {formatCurrency(
            comparisonReport.today.topSellingProduct.revenue,
          )}
        </strong>
      </div>
    </div>
  </article>
)}

<article className="panel-card reports-panel busiest-hours-card">
  <div className="panel-header">
    <div>
      <p className="eyebrow">
        YOĞUNLUK ANALİZİ
      </p>

      <h3>En Yoğun Saatler</h3>
    </div>

    <span className="report-period-badge">
      {selectedPeriodLabel}
    </span>
  </div>

  {busiestHours.length === 0 ? (
    <div className="reports-empty-state compact">
      <span>⏰</span>

      <strong>
        Yoğun saat verisi yok
      </strong>

      <p>
        Ödeme alındıkça en yoğun saatler burada görünecek.
      </p>
    </div>
  ) : (
    <div className="busiest-hours-list">
      {busiestHours.map((item, index) => (
        <div
          className="busiest-hour-item"
          key={`${item.hour}-${index}`}
        >
          <span className="busiest-hour-rank">
            {index + 1}
          </span>

          <div>
            <strong>{item.hour}</strong>
            <small>
              {formatCurrency(item.revenue)} ciro
            </small>
          </div>
        </div>
      ))}
    </div>
  )}
</article>

      <article className="panel-card reports-panel top-products-panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">
              ÜRÜN PERFORMANSI
            </p>

            <h3>En Çok Satan Ürünler</h3>
          </div>
          <span className="report-period-badge">
  {selectedPeriodLabel}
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