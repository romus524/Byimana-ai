import { useEffect, useState } from 'react'
import { getReportsAnalytics } from '../services/api'

function format(value, decimals = 1) {
  return Number(value ?? 0).toFixed(decimals)
}

function Metric({ label, value, suffix = '%', description }) {
  return (
    <div className="academic-metric-card">
      <span className="academic-metric-label">{label}</span>
      <div className="academic-metric-value">
        {value}{suffix}
      </div>
      <span className="academic-metric-description">{description}</span>
    </div>
  )
}

function ReportBars({ data }) {
  if (!data?.length) return <p>No subject data available.</p>

  return (
    <div className="academic-bars">
      {data.map((item) => (
        <div className="academic-bar-row" key={item.subject}>
          <span className="academic-bar-label">{item.subject}</span>
          <div className="academic-bar-track">
            <div
              className="academic-bar-fill"
              style={{
                width: `${Math.min(100, Math.max(0, item.average_score))}%`
              }}
            />
          </div>
          <strong>{format(item.average_score)}%</strong>
        </div>
      ))}
    </div>
  )
}

function Distribution({ data }) {
  const bands = [
    ['below_40', 'Below 40'],
    ['40_to_49', '40–49'],
    ['50_to_59', '50–59'],
    ['60_to_69', '60–69'],
    ['70_to_79', '70–79'],
    ['80_and_above', '80+']
  ]

  const total = Object.values(data || {}).reduce(
    (sum, value) => sum + Number(value || 0), 0
  )

  return (
    <div className="academic-distribution">
      {bands.map(([key, label]) => {
        const count = Number(data?.[key] || 0)
        const percentage = total ? (count / total) * 100 : 0

        return (
          <div className="academic-distribution-row" key={key}>
            <span>{label}</span>
            <div className="academic-distribution-track">
              <div
                className="academic-distribution-fill"
                style={{ width: `${percentage}%` }}
              />
            </div>
            <strong>{count}</strong>
          </div>
        )
      })}
    </div>
  )
}

export default function ReportsAnalytics() {
  const [data, setData] = useState(null)
  const [level, setLevel] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadReport() {
      try {
        setLoading(true)
        setError('')
        const result = await getReportsAnalytics()
        setData(result)
      } catch (err) {
        setError(err.message || 'Unable to load reports.')
      } finally {
        setLoading(false)
      }
    }

    loadReport()
  }, [])

  function exportCSV() {
    if (!data) return

    const rows = [
      ['BYIMANA AI - REPORTS AND ANALYTICS'],
      ['Dataset', 'Synthetic demonstration data'],
      ['Education level', level === 'all' ? 'All levels' : level],
      [],
      ['OVERVIEW'],
      ['Metric', 'Value'],
      ['Overall mock average', data.overview.overall_average],
      ['O-Level mock average', data.overview.olevel_average],
      ['A-Level mock average', data.overview.alevel_average],
      ['O-Level students', data.overview.olevel_students],
      ['A-Level students', data.overview.alevel_students],
      [],
      ['CLASS PERFORMANCE'],
      ['Education level', 'Class', 'Students', 'Mock average', 'Attendance', 'Homework']
    ]

    data.class_performance
      .filter((item) => level === 'all' ||
        item.education_level.toLowerCase() === level)
      .forEach((item) => {
        rows.push([
          item.education_level,
          item.class_level,
          item.student_count,
          item.average_mock_score,
          item.average_attendance,
          item.average_homework_completion
        ])
      })

    const csv = rows.map((row) =>
      row.map((cell) =>
        `"${String(cell ?? '').replace(/"/g, '""')}"`
      ).join(',')
    ).join('\r\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'byimana-analytics-report.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return <div className="academic-state">Loading reports and analytics...</div>
  }

  if (error) {
    return (
      <div className="academic-error">
        <h3>Unable to load reports</h3>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>Try again</button>
      </div>
    )
  }

  if (!data) return null

  const olevel = level === 'all' || level === 'olevel'
  const alevel = level === 'all' || level === 'alevel'
  const classes = data.class_performance.filter((item) =>
    level === 'all' || item.education_level.toLowerCase() === level
  )

  return (
    <div className="academic-page reports-page">
      <div className="academic-page-header">
        <div>
          <h2>Reports & Analytics</h2>
          <p>School-wide academic insights and performance reporting.</p>
        </div>

        <div className="reports-controls">
          <select
            className="academic-level-select"
            value={level}
            onChange={(event) => setLevel(event.target.value)}
          >
            <option value="all">All education levels</option>
            <option value="olevel">O-Level</option>
            <option value="alevel">A-Level</option>
          </select>

          <button className="reports-export-button" onClick={exportCSV}>
            Export CSV
          </button>
        </div>
      </div>

      <div className="academic-notice">
        <strong>Demonstration data:</strong> These reports use synthetic
        student records and must not be interpreted as actual school results.
      </div>

      <section className="reports-section">
        <div className="academic-panel-heading">
          <div>
            <h3>School Performance Overview</h3>
            <p>Mock examination averages across the available records.</p>
          </div>
        </div>

        <div className="academic-metrics-grid">
          {olevel && (
            <Metric
              label="O-Level Average"
              value={format(data.overview.olevel_average, 2)}
              description={`${data.overview.olevel_students} S3 records`}
            />
          )}

          {alevel && (
            <Metric
              label="A-Level Average"
              value={format(data.overview.alevel_average, 2)}
              description={`${data.overview.alevel_students} S6 records`}
            />
          )}

          <Metric
            label="Combined Average"
            value={format(data.overview.overall_average, 2)}
            description="All education levels"
          />

          <Metric
            label="Records Analysed"
            value={(
              data.overview.olevel_students +
              data.overview.alevel_students
            ).toLocaleString()}
            suffix=""
            description="Synthetic student records"
          />
        </div>
      </section>

      {olevel && (
        <section className="academic-panel reports-section">
          <div className="academic-panel-heading">
            <div>
              <h3>O-Level Subject Analysis</h3>
              <p>Average mock subject scores.</p>
            </div>
          </div>
          <ReportBars data={data.subject_performance.olevel} />
        </section>
      )}

      {alevel && (
        <section className="academic-panel reports-section">
          <div className="academic-panel-heading">
            <div>
              <h3>A-Level Subject Analysis</h3>
              <p>Average scores across the three recorded subjects.</p>
            </div>
          </div>
          <ReportBars data={data.subject_performance.alevel} />
          <p className="academic-data-footnote">
            Subject names are not available in the demonstration dataset.
          </p>
        </section>
      )}

      <section className="academic-panel reports-section">
        <div className="academic-panel-heading">
          <div>
            <h3>Performance Distribution</h3>
            <p>Number of students in each mock examination score band.</p>
          </div>
        </div>

        <div className="reports-distribution-grid">
          {olevel && (
            <div>
              <h4>O-Level</h4>
              <Distribution data={data.performance_distribution.olevel} />
            </div>
          )}
          {alevel && (
            <div>
              <h4>A-Level</h4>
              <Distribution data={data.performance_distribution.alevel} />
            </div>
          )}
        </div>
      </section>

      <section className="academic-panel reports-section">
        <div className="academic-panel-heading">
          <div>
            <h3>Class Performance</h3>
            <p>Academic and learning indicators by class.</p>
          </div>
        </div>

        <div className="academic-table-wrapper">
          <table className="academic-table">
            <thead>
              <tr>
                <th>Level</th>
                <th>Class</th>
                <th>Students</th>
                <th>Mock Average</th>
                <th>Attendance</th>
                <th>Homework</th>
              </tr>
            </thead>
            <tbody>
              {classes.map((item) => (
                <tr key={`${item.education_level}-${item.class_level}`}>
                  <td>{item.education_level}</td>
                  <td>{item.class_level}</td>
                  <td>{item.student_count}</td>
                  <td>{format(item.average_mock_score)}%</td>
                  <td>{format(item.average_attendance)}%</td>
                  <td>{format(item.average_homework_completion)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="academic-panel reports-section">
        <div className="academic-panel-heading">
          <div>
            <h3>Learning Indicators</h3>
            <p>Attendance, homework completion and study time.</p>
          </div>
        </div>

        <div className="reports-indicators-grid">
          {olevel && (
            <div>
              <h4>O-Level</h4>
              <Metric
                label="Attendance"
                value={format(data.learning_indicators.olevel.average_attendance)}
                description="Average attendance"
              />
              <Metric
                label="Homework"
                value={format(data.learning_indicators.olevel.average_homework_completion)}
                description="Homework completion"
              />
              <Metric
                label="Study Hours"
                value={format(data.learning_indicators.olevel.average_study_hours)}
                suffix=""
                description="Average hours per week"
              />
            </div>
          )}

          {alevel && (
            <div>
              <h4>A-Level</h4>
              <Metric
                label="Attendance"
                value={format(data.learning_indicators.alevel.average_attendance)}
                description="Average attendance"
              />
              <Metric
                label="Homework"
                value={format(data.learning_indicators.alevel.average_homework_completion)}
                description="Homework completion"
              />
              <Metric
                label="Study Hours"
                value={format(data.learning_indicators.alevel.average_study_hours)}
                suffix=""
                description="Average hours per week"
              />
            </div>
          )}
        </div>
      </section>

      <p className="academic-data-footnote">{data.notice}</p>
    </div>
  )
}