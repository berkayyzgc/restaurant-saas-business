import {
  useCallback,
  useEffect,
  useState,
} from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import { io } from 'socket.io-client'
import {
  closeTableSession,
  createTable,
  deleteTable,
  getTables,
  updateTableName,
} from '../services/table.service'
import { takePaymentAndCloseSession } from '../services/payment.service'
import type { PaymentMethod } from '../services/payment.service'
import type { RestaurantTable } from '../types/table'

const SOCKET_URL = 'http://localhost:3000'

export default function TablesPage() {
  const [tables, setTables] = useState<RestaurantTable[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [selectedTable, setSelectedTable] =
    useState<RestaurantTable | null>(null)
  const [closingTableId, setClosingTableId] =
    useState<number | null>(null)

  const loadTables = useCallback(
    async (showLoading = false) => {
      try {
        if (showLoading) {
          setIsLoading(true)
        }

        setErrorMessage('')

        const tableList = await getTables()
        setTables(tableList)
      } catch (error) {
        console.error('Masalar yüklenemedi:', error)

        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Masalar yüklenirken bir hata oluştu.',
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
    void loadTables(true)
  }, [loadTables])

  useEffect(() => {
    const socket = io(SOCKET_URL)

    const refreshTables = () => {
      void loadTables(false)
    }

    socket.on('connect', refreshTables)
    socket.on('new-order', refreshTables)
    socket.on('order-updated', refreshTables)
    socket.on('payment-completed', refreshTables)
    socket.on('table-updated', refreshTables)

    return () => {
  socket.off('connect', refreshTables)
  socket.off('new-order', refreshTables)
  socket.off('order-updated', refreshTables)
  socket.off('table-updated', refreshTables)
  socket.off('payment-completed', refreshTables)
  socket.on('table-updated', refreshTables)
  socket.disconnect()
}
  }, [loadTables])

 const CUSTOMER_APP_URL =
  import.meta.env.VITE_CUSTOMER_APP_URL

const getCustomerMenuUrl = (table: RestaurantTable) =>
  `${CUSTOMER_APP_URL}/qr/${table.qrToken}`

  const openQrModal = (table: RestaurantTable) => {
    setSelectedTable(table)
  }

  const closeQrModal = () => {
    setSelectedTable(null)
  }

  const printQrCode = (table: RestaurantTable) => {
    setSelectedTable(table)

    window.setTimeout(() => {
      window.print()
    }, 100)
  }
  
  const handleRenameTable = async (
  table: RestaurantTable,
) => {
  const newName = window.prompt(
    'Yeni masa adını yaz:',
    table.name,
  )

  if (newName === null) {
    return
  }


  const trimmedName = newName.trim()

  if (!trimmedName) {
    alert('Masa adı boş bırakılamaz.')
    return
  }

  try {
    await updateTableName(table.id, trimmedName)
    await loadTables(false)
  } catch (error) {
    console.error('Masa adı değiştirilemedi:', error)

    alert(
      error instanceof Error
        ? error.message
        : 'Masa adı değiştirilemedi.',
    )
  }
}

const handleCreateTable = async () => {
  const tableName = window.prompt(
    'Yeni masa adını yaz:',
    `Masa ${tables.length + 1}`,
  )

  if (tableName === null) {
    return
  }

  const trimmedName = tableName.trim()

  if (!trimmedName) {
    alert('Masa adı boş bırakılamaz.')
    return
  }

  try {
    await createTable(trimmedName)
    await loadTables(false)
  } catch (error) {
    console.error('Masa oluşturulamadı:', error)

    alert(
      error instanceof Error
        ? error.message
        : 'Masa oluşturulamadı.',
    )
  }
}

const handleDeleteTable = async (
  table: RestaurantTable,
) => {
  const confirmed = window.confirm(
    `${table.name} silinsin mi? Bu işlem geri alınamaz.`,
  )

  if (!confirmed) {
    return
  }

  try {
    await deleteTable(table.id)
    await loadTables(false)
  } catch (error) {
    console.error('Masa silinemedi:', error)

    alert(
      error instanceof Error
        ? error.message
        : 'Masa silinemedi.',
    )
  }
}

  const hasUnpaidOrders = (table: RestaurantTable) => {
    return (
      table.activeSession?.orders.some(
        (order) =>
          order.paymentStatus === 'UNPAID' &&
          order.status !== 'CANCELLED',
      ) ?? false
    )
  }

  const handleCloseAccount = async (
    table: RestaurantTable,
  ) => {
    if (!table.activeSession) {
      alert('Bu masa için açık oturum bulunmuyor.')
      return
    }

    if (!hasUnpaidOrders(table)) {
      const confirmed = window.confirm(
        `${table.name} için bütün siparişler ödenmiş. Masayı kapatmak istiyor musun?`,
      )

      if (!confirmed) {
        return
      }

      try {
        setClosingTableId(table.id)

        await closeTableSession(table.id)
        await loadTables(false)
      } catch (error) {
        console.error('Masa kapatılamadı:', error)

        alert(
          error instanceof Error
            ? error.message
            : 'Masa kapatılamadı.',
        )
      } finally {
        setClosingTableId(null)
      }

      return
    }

    const selectedMethod = window.prompt(
      'Ödeme yöntemini yaz:\nCARD = Kart\nCASH = Nakit',
      'CARD',
    )

    if (selectedMethod === null) {
      return
    }

    const method = selectedMethod
      .trim()
      .toUpperCase() as PaymentMethod

    if (method !== 'CARD' && method !== 'CASH') {
      alert(
        'Ödeme yöntemi yalnızca CARD veya CASH olabilir.',
      )
      return
    }

    const methodLabel =
      method === 'CARD' ? 'kart' : 'nakit'

    const confirmed = window.confirm(
      `${table.name} için ${methodLabel} ödemesinin alındığını ve hesabın kapatılacağını onaylıyor musun?`,
    )

    if (!confirmed) {
      return
    }

    try {
      setClosingTableId(table.id)

      await takePaymentAndCloseSession(
        table.activeSession.id,
        method,
      )

      await loadTables(false)
    } catch (error) {
      console.error(
        'Ödeme işlemi tamamlanamadı:',
        error,
      )

      alert(
        error instanceof Error
          ? error.message
          : 'Ödeme işlemi tamamlanamadı.',
      )
    } finally {
      setClosingTableId(null)
    }
  }

  const getStatusLabel = (
    status: RestaurantTable['operationalStatus'],
  ) => {
    switch (status) {
      case 'AVAILABLE':
        return 'Müsait'
      case 'OCCUPIED':
        return 'Dolu'
      case 'ACTIVE_ORDER':
        return 'Sipariş Var'
      case 'READY':
        return 'Hazır'
      default:
        return 'Bilinmiyor'
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">SALON YÖNETİMİ</p>

          <h2 className="page-title">
            Masalar
          </h2>

          <p className="page-description">
            Restoranındaki masaları ve QR kodlarını
            buradan yönet.
          </p>
        </div>

        <div
  style={{
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  }}
>
  <button
    type="button"
    className="primary-button"
    onClick={handleCreateTable}
  >
    ➕ Masa Ekle
  </button>

  <div className="table-count-badge">
    Toplam {tables.length} masa
  </div>
</div>
      </div>

      {isLoading && (
        <div className="panel-card page-panel">
          <div className="empty-state">
            <div className="empty-icon">⏳</div>

            <h4>Masalar yükleniyor</h4>

            <p>
              Veritabanındaki masa bilgileri
              getiriliyor.
            </p>
          </div>
        </div>
      )}

      {!isLoading && errorMessage && (
        <div className="panel-card error-panel">
          <strong>Masalar yüklenemedi</strong>
          <p>{errorMessage}</p>
        </div>
      )}

      {!isLoading &&
        !errorMessage &&
        tables.length === 0 && (
          <div className="panel-card page-panel">
            <div className="empty-state">
              <div className="empty-icon">🍽️</div>

              <h4>Henüz masa bulunmuyor</h4>

              <p>
                Oluşturulan masalar burada
                listelenecek.
              </p>
            </div>
          </div>
        )}

      {!isLoading &&
        !errorMessage &&
        tables.length > 0 && (
          <div className="tables-grid">
            {tables.map((table) => (
              <article
                className="table-card"
                key={table.id}
              >
                <div className="table-card-header">
                  <div className="table-icon">
                    🍽️
                  </div>

                  <span
                    className={`table-status ${table.operationalStatus.toLowerCase()}`}
                  >
                    {getStatusLabel(
                      table.operationalStatus,
                    )}
                  </span>
                </div>

                <h3>
                  {table.name ||
                    `Masa ${table.id}`}
                </h3>

                <button
  type="button"
  className="secondary-button"
  onClick={() => handleRenameTable(table)}
>
  ✏️ Adı Değiştir
</button>

<button
  type="button"
  className="secondary-button"
  onClick={() => handleDeleteTable(table)}
>
  🗑️ Sil
</button>

                <div className="table-details">
                  <div>
                    <span>Masa No</span>
                    <strong>{table.id}</strong>
                  </div>

                  <div>
                    <span>QR Durumu</span>
                    <strong>Hazır</strong>
                  </div>
                </div>

                <div className="qr-token">
                  <span>QR Kod</span>

                  <div className="table-actions">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() =>
                        openQrModal(table)
                      }
                    >
                      📱 QR Gör
                    </button>

                    <button
                      type="button"
                      className="primary-button"
                      onClick={() =>
                        printQrCode(table)
                      }
                    >
                      🖨️ Yazdır
                    </button>
                  </div>
                </div>

                {table.activeSession && (
                  <button
                    type="button"
                    className="close-account-button"
                    disabled={
                      closingTableId === table.id
                    }
                    onClick={() =>
                      handleCloseAccount(table)
                    }
                  >
                    {closingTableId === table.id
                      ? 'İşlem yapılıyor...'
                      : hasUnpaidOrders(table)
                        ? '💳 Ödeme Alındı / Hesabı Kapat'
                        : '🚪 Masayı Kapat'}
                  </button>
                )}
              </article>
            ))}
          </div>
        )}

      {selectedTable && (
        <div
          className="qr-modal-backdrop"
          role="presentation"
          onClick={closeQrModal}
        >
          <div
            className="qr-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="qr-modal-title"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <button
              type="button"
              className="qr-modal-close"
              aria-label="QR penceresini kapat"
              onClick={closeQrModal}
            >
              ×
            </button>

            <div className="qr-print-area">
              <p className="eyebrow">
                MASA QR KODU
              </p>

              <h2 id="qr-modal-title">
                {selectedTable.name ||
                  `Masa ${selectedTable.id}`}
              </h2>

              <div className="qr-code-box">
                <QRCodeCanvas
                  value={getCustomerMenuUrl(
                    selectedTable,
                  )}
                  size={240}
                  level="H"
                  includeMargin
                />
              </div>

              <p className="qr-help-text">
                Sipariş vermek için telefonunun
                kamerasıyla QR kodu okut.
              </p>

              <strong className="qr-brand">
                Restaurant OS
              </strong>
            </div>

            <div className="qr-modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={closeQrModal}
              >
                Kapat
              </button>

              <button
                type="button"
                className="primary-button"
                onClick={() => window.print()}
              >
                🖨️ Yazdır
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}