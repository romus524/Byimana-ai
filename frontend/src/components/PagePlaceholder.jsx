
function PagePlaceholder({ title, description }) {
  return (
    <section className="page-placeholder">
      <div className="page-placeholder-icon">✦</div>

      <h2>{title}</h2>

      <p>
        {description ||
          `The ${title} section is being prepared.`}
      </p>
    </section>
  )
}

export default PagePlaceholder
