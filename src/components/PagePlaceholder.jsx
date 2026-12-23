
function PagePlaceholder({ title, description }) {
  return (
    <section className="panel" style={{ padding: '32px' }}>
      <p className="eyebrow">BYIMANA STUDENT INTELLIGENCE</p>
      <h2>{title}</h2>
      <p className="subtitle">{description}</p>

      <div style={{
        marginTop: '28px',
        padding: '24px',
        borderRadius: '12px',
        background: '#EAF0F8',
        color: '#405C7C'
      }}>
        <strong>Page workspace</strong>
        <p>
          This section is being prepared. Its dedicated
          functionality will be added next.
        </p>
      </div>
    </section>
  )
}

export default PagePlaceholder
