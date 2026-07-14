export default function SettingsPage() {
  return (
    <section>
      <p className="eyebrow">SİSTEM AYARLARI</p>
      <h2 className="page-title">Ayarlar</h2>
      <p className="page-description">
        Restoran ve işletme ayarlarını buradan yöneteceksin.
      </p>

      <div className="panel-card page-panel">
        <div className="empty-state">
          <div className="empty-icon">⚙️</div>
          <h4>Ayarlar hazırlanıyor</h4>
          <p>İşletme bilgileri burada düzenlenecek.</p>
        </div>
      </div>
    </section>
  )
}
