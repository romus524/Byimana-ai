import { useEffect, useMemo, useState } from 'react'
import { getStudents, predictOLevel } from '../services/api'

const PAGE_SIZE = 100

const FEATURES = [
  'mathematics_score',
  'physics_score',
  'chemistry_score',
  'biology_score',
  'geography_score',
  'computer_science_score',
  'english_score',
  'history_score',
  's1_average',
  's2_average',
  's3_average',
  'mock_exam_score',
]

const SUBJECTS = [
  ['mathematics_score', 'Mathematics'],
  ['physics_score', 'Physics'],
  ['chemistry_score', 'Chemistry'],
  ['biology_score', 'Biology'],
  ['geography_score', 'Geography'],
  ['computer_science_score', 'Computer Science'],
  ['english_score', 'English'],
  ['history_score', 'History'],
  ['s1_average', 'Senior 1 average'],
  ['s2_average', 'Senior 2 average'],
  ['s3_average', 'Senior 3 average'],
  ['mock_exam_score', 'Mock examination'],
]

function OLevelPredictions() {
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
          educationLevel: 'O-Level',
          page: 1,
          pageSize: PAGE_SIZE,
        })

        const remainingPages = await Promise.all(
          Array.from(
            { length: Math.max(0, firstPage.total_pages - 1) },
            (_, index) => getStudents({
              educationLevel: 'O-Level',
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
        if (active) setError(err.message || 'Unable to load O-Level students.')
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

  async function runPrediction() {
    if (!selectedStudent) {
      setError('Please select a student first.')
      return
    }

    const missing = FEATURES.filter(feature => {
      const value = selectedStudent[feature]
      return value === null || value === undefined || value === ''
        || !Number.isFinite(Number(value))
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
        FEATURES.map(feature => [
          feature,
          Number(selectedStudent[feature]),
        ])
      )

      const prediction = await predictOLevel(studentData)
      setResult(prediction)
    } catch (err) {
      setError(err.message || 'Prediction could not be completed.')
    } finally {
      setLoadingPrediction(false)
    }
  }

  return (
    <section className="prediction-page">
      <div className="welcome-row">
        <div>
          <p className="eyebrow">STUDENT INTELLIGENCE</p>
          <h1>O-Level Exam Predictions</h1>
          <p className="subtitle">
            Explore experimental academic pathway recommendations for S3 students.
          </p>
        </div>
        <span className="model-status">Model available</span>
      </div>

      <div className="prediction-notice">
        <strong>Experimental AI demonstration</strong>
        <p>
          This model was trained using synthetic demonstration data.
          Its outputs are not validated predictions of real student outcomes
          and must not determine a student's educational pathway.
        </p>
      </div>

      <div className="panel prediction-selector">
        <div className="panel-heading">
          <div>
            <h3>Select an O-Level student</h3>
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
              placeholder="e.g. BYM-O-0001"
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
                  {student.student_id} · {student.class_level}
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
              <span>Age</span>
              <strong>{selectedStudent.age}</strong>
            </div>
            <div>
              <span>Gender</span>
              <strong>{selectedStudent.gender}</strong>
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
        <div className="panel prediction-inputs">
          <div className="panel-heading">
            <div>
              <h3>Academic input profile</h3>
              <p>Features automatically loaded from the selected student record.</p>
            </div>
          </div>

          <div className="prediction-subject-grid">
            {SUBJECTS.map(([key, label]) => (
              <div className="prediction-subject" key={key}>
                <span>{label}</span>
                <strong>{Number(selectedStudent[key]).toFixed(1)}%</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {result && (
        <div className="panel prediction-results">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">MODEL OUTPUT</p>
              <h3>Experimental recommendation</h3>
              <p>Student: {selectedStudent.student_id}</p>
            </div>
          </div>

          <div className="prediction-winner">
            <span>Predicted A-Level combination</span>
            <strong>{result.predicted_combination}</strong>
            <p>This is a model output, not an academic placement decision.</p>
          </div>

          <h3>Model class probabilities</h3>

          <div className="prediction-probabilities">
            {Object.entries(result.class_probabilities || {})
              .sort((a, b) => b[1] - a[1])
              .map(([label, probability]) => (
                <div className="probability-row" key={label}>
                  <div className="probability-label">
                    <strong>{label}</strong>
                    <span>{(probability * 100).toFixed(1)}%</span>
                  </div>
                  <div className="probability-track">
                    <div
                      className="probability-fill"
                      style={{ width: `${Math.max(0, Math.min(100, probability * 100))}%` }}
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

export default OLevelPredictions
