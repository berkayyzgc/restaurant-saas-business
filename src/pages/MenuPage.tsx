export default function MenuPage() {
  return (
    <section>
      <p className="eyebrow">MENÜ YÖNETİMİ</p>
      <h2 className="page-title">Menü</h2>
      <p className="page-description">
        Kategorileri, ürünleri ve fiyatları buradan yöneteceksin.
      </p>

      <div className="panel-card page-panel">
        <div className="empty-state">
          <div className="empty-icon">🍔</div>
          <h4>Menü yönetimi hazırlanıyor</h4>
          <p>Ürünler ve kategoriler burada listelenecek.</p>
        </div>
      </div>
    </section>
  )
}