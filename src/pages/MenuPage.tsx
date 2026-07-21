import { useEffect, useState } from 'react'
import {
  createMenuItem,
  deleteMenuItem,
  getMenuCategories,
  getMenuItems,
  updateMenuItem,
  type MenuCategory,
  type MenuItem,
} from '../services/menu.service'

export default function MenuPage() {
  const [items, setItems] = useState<MenuItem[]>([])
  const [categories, setCategories] = useState<MenuCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadMenu = async () => {
    try {
      setLoading(true)

      const [menuItems, menuCategories] = await Promise.all([
        getMenuItems(),
        getMenuCategories(),
      ])

      setItems(menuItems)
      setCategories(menuCategories)
      setError(null)
    } catch (requestError) {
      console.error(requestError)
      setError('Menü bilgileri alınamadı.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadMenu()
  }, [])

  const handleCreateItem = async () => {
    const name = window.prompt('Ürün adını yaz:')

    if (name === null) return

    const trimmedName = name.trim()

    if (!trimmedName) {
      alert('Ürün adı boş bırakılamaz.')
      return
    }

    const priceText = window.prompt('Ürün fiyatını yaz:')

    if (priceText === null) return

    const price = Number(priceText.replace(',', '.'))

    if (!Number.isFinite(price) || price <= 0) {
      alert('Geçerli bir fiyat yazmalısın.')
      return
    }

    if (categories.length === 0) {
      alert('Önce en az bir kategori oluşturulmalı.')
      return
    }

    const categoryList = categories
      .map((category) => `${category.id}: ${category.name}`)
      .join('\n')

    const categoryIdText = window.prompt(
      `Kategori ID'sini yaz:\n\n${categoryList}`,
      String(categories[0].id),
    )

    if (categoryIdText === null) return

    const categoryId = Number(categoryIdText)

    if (
      !Number.isInteger(categoryId) ||
      !categories.some((category) => category.id === categoryId)
    ) {
      alert('Geçerli bir kategori seçmelisin.')
      return
    }

    const description =
      window.prompt('Ürün açıklamasını yaz:')?.trim() || ''

    try {
      await createMenuItem({
        name: trimmedName,
        price,
        description,
        categoryId,
        restaurantId: 4,
      })

      await loadMenu()
    } catch (requestError) {
      console.error(requestError)

      alert(
        requestError instanceof Error
          ? requestError.message
          : 'Ürün eklenemedi.',
      )
    }
  }

  const handleChangePrice = async (item: MenuItem) => {
    const priceText = window.prompt(
      `${item.name} için yeni fiyatı yaz:`,
      String(item.price),
    )

    if (priceText === null) return

    const price = Number(priceText.replace(',', '.'))

    if (!Number.isFinite(price) || price <= 0) {
      alert('Geçerli bir fiyat yazmalısın.')
      return
    }

    try {
      await updateMenuItem(item.id, { price })
      await loadMenu()
    } catch (requestError) {
      console.error(requestError)

      alert(
        requestError instanceof Error
          ? requestError.message
          : 'Fiyat güncellenemedi.',
      )
    }
  }

  const handleDeleteItem = async (item: MenuItem) => {
    const confirmed = window.confirm(
      `${item.name} menüden silinsin mi?`,
    )

    if (!confirmed) return

    try {
      await deleteMenuItem(item.id)
      await loadMenu()
    } catch (requestError) {
      console.error(requestError)

      alert(
        requestError instanceof Error
          ? requestError.message
          : 'Ürün silinemedi.',
      )
    }
  }

  const getCategoryName = (categoryId: number) => {
    return (
      categories.find((category) => category.id === categoryId)?.name ||
      'Kategori bulunamadı'
    )
  }

  return (
    <section>
      <p className="eyebrow">MENÜ YÖNETİMİ</p>
      <h2 className="page-title">Menü</h2>

      <p className="page-description">
        Ürünleri, kategorileri ve fiyatları buradan yönetebilirsin.
      </p>

      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          marginBottom: '20px',
        }}
      >
        <button
          type="button"
          className="primary-button"
          onClick={handleCreateItem}
        >
          ➕ Ürün Ekle
        </button>
      </div>

      {loading && (
        <div className="panel-card page-panel">
          Menü yükleniyor...
        </div>
      )}

      {error && (
        <div className="panel-card page-panel">
          {error}
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="panel-card page-panel">
          <div className="empty-state">
            <div className="empty-icon">🍔</div>
            <h4>Henüz ürün yok</h4>
            <p>Yeni ürün eklemek için Ürün Ekle butonunu kullan.</p>
          </div>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <div
          style={{
            display: 'grid',
            gap: '16px',
          }}
        >
          {items.map((item) => (
            <div
              key={item.id}
              className="panel-card page-panel"
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '20px',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <h3 style={{ marginBottom: '8px' }}>
                    {item.name}
                  </h3>

                  <p style={{ margin: '4px 0' }}>
                    {getCategoryName(item.categoryId)}
                  </p>

                  <p style={{ margin: '4px 0', fontWeight: 700 }}>
                    {Number(item.price).toFixed(2)} ₺
                  </p>

                  {item.description && (
                    <p style={{ margin: '4px 0' }}>
                      {item.description}
                    </p>
                  )}
                </div>

                <div
                  style={{
                    display: 'flex',
                    gap: '10px',
                    flexWrap: 'wrap',
                  }}
                >
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => handleChangePrice(item)}
                  >
                    💰 Fiyat Değiştir
                  </button>

                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => handleDeleteItem(item)}
                  >
                    🗑️ Sil
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}