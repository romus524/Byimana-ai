import { useEffect, useMemo, useState } from 'react'
import { getStudents } from '../services/api'

const PAGE_SIZE = 100

function getStudentIndicators(student) {
  const average = student.education_level === 'O-Level'
    ? Number(student.s3_average)
    : Number(student.s6_term_average)

  const mock = Number(student.mock_exam_score)
  const attendance = Number(student.attendance_rate)
  const homework = Number(student.homework_completion_rate)

  const concerns = []

  if (Number.isFinite(average) && average < 50) {
    concerns.push({
      type: 'Academic performance',
      detail: `Current average: ${average.toFixed(1)}%`,
      action: 'Arrange subject-focused academic support.'
    })
  }

  if (Number.isFinite(mock) && mock < 50) {
    concerns.push({
      type: 'Mock examination',
      detail: `Mock score: ${mock.toFixed(1)}%`,
      action: 'Develop a structured examination preparation plan.'
    })
  }

  if (Number.isFinite(attendance) && attendance < 85) {
    concerns.push({
      type: 'Attendance',
      detail: `Attendance: ${attendance.toFixed(1)}%`,
      action: 'Review attendance records and follow up appropriately.'
    })
  }

  if (Number.isFinite(homework) && homework < 70) {
    concerns.push({
      type: 'Homework completion',
      detail: `Completion: ${homework.toFixed(1)}%`,
      action: 'Create a manageable homework and progress-monitoring plan.'
    })
  }

  return { average, mock, attendance, homework, concerns }
}

function StudentInterventions() {
  const [students, setStudents] = useState([])
  const [search, setSearch] = useState('')
  const [level, setLevel] = useState('')
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedStudent, setSelectedStudent] = useState(null)

  useEffect(() => {
    let active = true

    async function loadAllStudents() {
      try {
        setLoading(true)
        setError('')

        const firstPage = await getStudents({
          page: 1,
          pageSize: PAGE_SIZE
        })

        let allStudents = firstPage.students || []

        for (let page = 2; page <= firstPage.total_pages; page++) {
          const result = await getStudents({
            page,
            pageSize: PAGE_SIZE
          })
          allStudents = allStudents.concat(result.students || [])
        }

        if (active) setStudents(allStudents)
      } catch (err) {
        if (active) setError(err.message || 'Unable to load intervention records.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadAllStudents()

    return () => {
      active = false
    }
  }, [])

  const analysedStudents = useMemo(() => {
    return students.map(student => ({
      ...student,
      indicators: getStudentIndicators(student)
    }))
  }, [students])

  const flaggedStudents = analysedStudents.filter(
    student => student.indicators.concerns.length > 0
  )

  const filteredStudents = analysedStudents.filter(student => {
    const matchesSearch = String(student.student_id || '')
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesLevel = !level || student.education_level === level

    const matchesFilter =
      filter === 'all' ||
      (filter === 'support' && student.indicators.concerns.length > 0) ||
      (filter === 'monitor' && student.indicators.concerns.length === 0)

    return matchesSearch && matchesLevel && matchesFilter
  })

  function formatMetric(value) {
    return Number.isFinite(value) ? `${value.toFixed(1)}%` : '—'
  }

  return (
    <section className="interventions-page">
      <div className="students-heading">
        <div>
          <p className="eyebrow">STUDENT INTELLIGENCE</p>
          <h2>Student Interventions</h2>
          <p className="subtitle">
            Identify academic support opportunities and coordinate follow-up.
          </p>
        </div>

        <div className="students-total">
          <span>Records analysed</span>
          <strong>{students.length.toLocaleString()}</strong>
        </div>
      </div>

      <div className="prediction-notice">
        <strong>Demonstration analysis</strong>
        <p>
          These indicators use synthetic student records and simple illustrative
          thresholds. They are not validated risk assessments or diagnoses.
          Educators should review each student's circumstances before taking action.
        </p>
      </div>

      {error && <div className="students-error">{error}</div>}

      <div className="intervention-metrics">
        <article className="metric-card">
          <span>Students reviewed</span>
          <strong>{students.length}</strong>
          <p>Available demonstration records</p>
        </article>

        <article className="metric-card">
          <span>Support indicators</span>
          <strong>{flaggedStudents.length}</strong>
          <p>Records with one or more indicators</p>
        </article>

        <article className="metric-card">
          <span>For routine monitoring</span>
          <strong>{students.length - flaggedStudents.length}</strong>
          <p>No configured indicators detected</p>
        </article>
      </div>

      <div className="students-toolbar">
        <input
          type="search"
          placeholder="Search student ID..."
          value={search}
          onChange={event => setSearch(event.target.value)}
        />

        <select value={level} onChange={event => setLevel(event.target.value)}>
          <option value="">All education levels</option>
          <option value="O-Level">O-Level</option>
          <option value="A-Level">A-Level</option>
        </select>

        <select value={filter} onChange={event => setFilter(event.target.value)}>
          <option value="all">All students</option>
          <option value="support">Support indicators</option>
          <option value="monitor">Routine monitoring</option>
        </select>
      </div>

      <div className="students-table-card">
        <div className="students-table-header">
          <h3>Student support overview</h3>
          <span>{filteredStudents.length} records</span>
        </div>

        {loading ? (
          <div className="students-message">Analysing student records...</div>
        ) : filteredStudents.length === 0 ? (
          <div className="students-message">No matching student records found.</div>
        ) : (
          <div className="students-table-scroll">
            <table className="students-table">
              <thead>
                <tr>
                  <th>STUDENT ID</th>
                  <th>LEVEL</th>
                  <th>CLASS</th>
                  <th>AVERAGE</th>
                  <th>MOCK SCORE</th>
                  <th>INDICATORS</th>
                  <th>REVIEW</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map(student => (
                  <tr key={student.student_id}>
                    <td className="student-id">{student.student_id}</td>
                    <td>{student.education_level}</td>
                    <td>{student.class_level}</td>
                    <td>{formatMetric(student.indicators.average)}</td>
                    <td>{formatMetric(student.indicators.mock)}</td>
                    <td>
                      <span className={
                        student.indicators.concerns.length
                          ? 'intervention-status attention'
                          : 'intervention-status routine'
                      }>
                        {student.indicators.concerns.length
                          ? `${student.indicators.concerns.length} indicator(s)`
                          : 'Routine'}
                      </span>
                    </td>
                    <td>
                      <button
                        className="student-view-button"
                        onClick={() => setSelectedStudent(student)}
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedStudent && (
        <div className="student-modal-backdrop">
          <div className="student-modal intervention-modal">
            <button
              className="student-modal-close"
              onClick={() => setSelectedStudent(null)}
              aria-label="Close review"
            >
              ×
            </button>

            <p className="eyebrow">STUDENT SUPPORT REVIEW</p>
            <h2>{selectedStudent.student_id}</h2>
            <p className="subtitle">
              {selectedStudent.education_level} · {selectedStudent.class_level}
            </p>

            <div className="intervention-detail-grid">
              <div>
                <span>Academic average</span>
                <strong>{formatMetric(selectedStudent.indicators.average)}</strong>
              </div>
              <div>
                <span>Mock examination</span>
                <strong>{formatMetric(selectedStudent.indicators.mock)}</strong>
              </div>
              <div>
                <span>Attendance</span>
                <strong>{formatMetric(selectedStudent.indicators.attendance)}</strong>
              </div>
              <div>
                <span>Homework completion</span>
                <strong>{formatMetric(selectedStudent.indicators.homework)}</strong>
              </div>
            </div>

            <h3>Suggested support actions</h3>

            {selectedStudent.indicators.concerns.length === 0 ? (
              <p className="students-message">
                No configured support indicators were detected. Continue
                routine academic monitoring and review the student's progress.
              </p>
            ) : (
              <div className="intervention-actions">
                {selectedStudent.indicators.concerns.map((concern, index) => (
                  <article key={index}>
                    <strong>{concern.type}</strong>
                    <span>{concern.detail}</span>
                    <p>{concern.action}</p>
                  </article>
                ))}
              </div>
            )}

            <p className="students-disclaimer">
              Suggested actions are illustrative. A qualified educator must
              review the student's circumstances before deciding on support.
            </p>
          </div>
        </div>
      )}

      <p className="students-disclaimer">
        All records are synthetic demonstration data and do not represent
        actual students at École des Sciences Byimana.
      </p>
    </section>
  )
}

export default StudentInterventions
