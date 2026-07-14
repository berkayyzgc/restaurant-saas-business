export default function ReportsPage() {
  return (
    <section>
      <p className="eyebrow">PERFORMANS ANALİZİ</p>
      <h2 className="page-title">Raporlar</h2>
      <p className="page-description">
        Satış ve operasyon raporlarını buradan inceleyeceksin.
      </p>

      <div className="panel-card page-panel">
        <div className="empty-state">
          <div className="empty-icon">📈</div>
          <h4>Raporlama hazırlanıyor</h4>
          <p>Satış grafikleri ve analizler burada gösterilecek.</p>
        </div>
      </div>
    </section>
  )
}