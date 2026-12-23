import { useEffect, useMemo, useState } from 'react'
import { getStudents, predictALevel } from '../services/api'

const PAGE_SIZE = 100

const FEATURES = [
  'class_level',
  'age',
  'gender',
  'a_level_combination',
  's4_average',
  's5_average',
  's6_term_average',
  'subject_1_score',
  'subject_2_score',
  'subject_3_score',
  'class_test_average',
  'midterm_exam_score',
  'mock_exam_score',
  'attendance_rate',
  'homework_completion_rate',
  'study_hours_per_week',
  'past_papers_per_month',
  'learning_resources_access',
  'teacher_support',
  'parent_support',
]

const ACADEMIC_FEATURES = [
  ['s4_average', 'Senior 4 average', '%'],
  ['s5_average', 'Senior 5 average', '%'],
  ['s6_term_average', 'Senior 6 term average', '%'],
  ['subject_1_score', 'Subject 1 score', '%'],
  ['subject_2_score', 'Subject 2 score', '%'],
  ['subject_3_score', 'Subject 3 score', '%'],
  ['class_test_average', 'Class test average', '%'],
  ['midterm_exam_score', 'Midterm examination', '%'],
  ['mock_exam_score', 'Mock examination', '%'],
]

const ENGAGEMENT_FEATURES = [
  ['attendance_rate', 'Attendance rate', '%'],
  ['homework_completion_rate', 'Homework completion', '%'],
  ['study_hours_per_week', 'Study hours per week', 'hrs'],
  ['past_papers_per_month', 'Past papers per month', ''],
]

function ALevelPredictions() {
  const [students, setStudents] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [search, setSearch] = useState('')
  const [loadingStudents, setLoadingStudents] = useState(true)
  const [loadingPrediction, setLoadingPrediction] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  useEffect(() => {
    let active = true

    async function loadStudents() {
      setLoadingStudents(true)
      setError('')

      try {
        const firstPage = await getStudents({
          educationLevel: 'A-Level',
          page: 1,
          pageSize: PAGE_SIZE,
        })

        const remainingPages = await Promise.all(
          Array.from(
            { length: Math.max(0, firstPage.total_pages - 1) },
            (_, index) => getStudents({
              educationLevel: 'A-Level',
              page: index + 2,
              pageSize: PAGE_SIZE,
            })
          )
        )

        const records = [
          ...(firstPage.students || []),
          ...remainingPages.flatMap(page => page.students || []),
        ]

        if (active) {
          setStudents(records)
          if (records.length > 0) setSelectedId(records[0].student_id)
        }
      } catch (err) {
        if (active) setError(err.message || 'Unable to load A-Level students.')
      } finally {
        if (active) setLoadingStudents(false)
      }
    }

    loadStudents()

    return () => {
      active = false
    }
  }, [])

  const filteredStudents = useMemo(() => {
    const term = search.trim().toLowerCase()

    if (!term) return students

    return students.filter(student =>
      String(student.student_id).toLowerCase().includes(term)
    )
  }, [students, search])

  const selectedStudent = students.find(
    student => student.student_id === selectedId
  )

  function displayValue(value, suffix = '') {
    if (value === null || value === undefined || value === '') return '—'
    const number = Number(value)

    return Number.isFinite(number)
      ? `${number.toFixed(1)}${suffix}`
      : String(value)
  }

  async function runPrediction() {
    if (!selectedStudent) {
      setError('Please select a student first.')
      return
    }

    const missing = FEATURES.filter(feature => {
      const value = selectedStudent[feature]

      if (value === null || value === undefined || value === '') return true

      if (
        ['age', 's4_average', 's5_average', 's6_term_average',
          'subject_1_score', 'subject_2_score', 'subject_3_score',
          'class_test_average', 'midterm_exam_score', 'mock_exam_score',
          'attendance_rate', 'homework_completion_rate',
          'study_hours_per_week', 'past_papers_per_month'].includes(feature)
      ) {
        return !Number.isFinite(Number(value))
      }

      return false
    })

    if (missing.length > 0) {
      setError(`Missing or invalid student data: ${missing.join(', ')}`)
      return
    }

    setLoadingPrediction(true)
    setError('')
    setResult(null)

    try {
      const studentData = Object.fromEntries(
        FEATURES.map(feature => {
          const value = selectedStudent[feature]

          const numericFeatures = [
            'age',
            's4_average',
            's5_average',
            's6_term_average',
            'subject_1_score',
            'subject_2_score',
            'subject_3_score',
            'class_test_average',
            'midterm_exam_score',
            'mock_exam_score',
            'attendance_rate',
            'homework_completion_rate',
            'study_hours_per_week',
            'past_papers_per_month',
          ]

          return [
            feature,
            numericFeatures.includes(feature) ? Number(value) : value,
          ]
        })
      )

      const prediction = await predictALevel(studentData)
      setResult(prediction)
    } catch (err) {
      setError(err.message || 'Prediction could not be completed.')
    } finally {
      setLoadingPrediction(false)
    }
  }

  const predictedClass = result
    ? String(result.predicted_class)
    : ''

  const predictedLabel =
    predictedClass === '1'
      ? 'Predicted successful'
      : 'Predicted not successful'

  return (
    <section className="prediction-page">
      <div className="welcome-row">
        <div>
          <p className="eyebrow">STUDENT INTELLIGENCE</p>
          <h1>A-Level Exam Predictions</h1>
          <p className="subtitle">
            Explore experimental national examination success predictions for S6 students.
          </p>
        </div>
        <span className="model-status">Model available</span>
      </div>

      <div className="prediction-notice">
        <strong>Experimental AI demonstration</strong>
        <p>
          This model was trained using synthetic demonstration data.
          Its outputs are not validated predictions of real examination
          results and must not determine student progression or examination decisions.
        </p>
      </div>

      <div className="panel prediction-selector">
        <div className="panel-heading">
          <div>
            <h3>Select an A-Level student</h3>
            <p>
              {loadingStudents
                ? 'Loading student records...'
                : `${students.length} demonstration records available`}
            </p>
          </div>
        </div>

        <div className="prediction-form-grid">
          <label>
            Search student ID
            <input
              type="search"
              placeholder="e.g. BYM-A-0001"
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </label>

          <label>
            Select student
            <select
              value={selectedId}
              onChange={event => {
                setSelectedId(event.target.value)
                setResult(null)
                setError('')
              }}
              disabled={loadingStudents || filteredStudents.length === 0}
            >
              {filteredStudents.length === 0 && (
                <option value="">No matching students</option>
              )}
              {filteredStudents.map(student => (
                <option key={student.student_id} value={student.student_id}>
                  {student.student_id} · {student.a_level_combination}
                </option>
              ))}
            </select>
          </label>
        </div>

        {selectedStudent && (
          <div className="prediction-student-summary">
            <div>
              <span>Student ID</span>
              <strong>{selectedStudent.student_id}</strong>
            </div>
            <div>
              <span>Class</span>
              <strong>{selectedStudent.class_level}</strong>
            </div>
            <div>
              <span>Combination</span>
              <strong>{selectedStudent.a_level_combination}</strong>
            </div>
            <div>
              <span>Age</span>
              <strong>{selectedStudent.age}</strong>
            </div>
          </div>
        )}

        <button
          className="primary-button"
          onClick={runPrediction}
          disabled={!selectedStudent || loadingStudents || loadingPrediction}
        >
          {loadingPrediction ? 'Analysing student data...' : 'Run experimental prediction'}
        </button>
      </div>

      {error && <div className="students-error">{error}</div>}

      {selectedStudent && (
        <>
          <div className="panel prediction-inputs">
            <div className="panel-heading">
              <div>
                <h3>Academic performance profile</h3>
                <p>Historical and current academic indicators.</p>
              </div>
            </div>

            <div className="prediction-subject-grid">
              {ACADEMIC_FEATURES.map(([key, label, suffix]) => (
                <div className="prediction-subject" key={key}>
                  <span>{label}</span>
                  <strong>{displayValue(selectedStudent[key], suffix)}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="panel prediction-inputs">
            <div className="panel-heading">
              <div>
                <h3>Learning and engagement indicators</h3>
                <p>Study habits and educational support information.</p>
              </div>
            </div>

            <div className="prediction-subject-grid">
              {ENGAGEMENT_FEATURES.map(([key, label, suffix]) => (
                <div className="prediction-subject" key={key}>
                  <span>{label}</span>
                  <strong>{displayValue(selectedStudent[key], suffix)}</strong>
                </div>
              ))}
            </div>

            <div className="prediction-support-grid">
              {[
                ['Learning resources', 'learning_resources_access'],
                ['Teacher support', 'teacher_support'],
                ['Parent support', 'parent_support'],
              ].map(([label, key]) => (
                <div className="prediction-subject" key={key}>
                  <span>{label}</span>
                  <strong>{selectedStudent[key] || '—'}</strong>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {result && (
        <div className="panel prediction-results">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">MODEL OUTPUT</p>
              <h3>Experimental examination prediction</h3>
              <p>Student: {selectedStudent.student_id}</p>
            </div>
          </div>

          <div className="prediction-winner">
            <span>Predicted outcome</span>
            <strong className="prediction-outcome">
              {predictedLabel}
            </strong>
            <p>
              This is an experimental classification, not a guarantee
              of the student's actual examination result.
            </p>
          </div>

          <h3>Model class probabilities</h3>

          <div className="prediction-probabilities">
            {Object.entries(result.class_probabilities || {})
              .sort((a, b) => Number(b[1]) - Number(a[1]))
              .map(([label, probability]) => (
                <div className="probability-row" key={label}>
                  <div className="probability-label">
                    <strong>
                      {label === '1' ? 'Successful class' : 'Unsuccessful class'}
                    </strong>
                    <span>{(Number(probability) * 100).toFixed(1)}%</span>
                  </div>
                  <div className="probability-track">
                    <div
                      className="probability-fill"
                      style={{
                        width: `${Math.max(0, Math.min(100, Number(probability) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
          </div>

          <p className="prediction-result-notice">
            {result.notice}
          </p>
        </div>
      )}

      <p className="prediction-disclaimer">
        BYIMANA Student Intelligence · Synthetic demonstration data ·
        Experimental machine learning
      </p>
    </section>
  )
}

export default ALevelPredictions
