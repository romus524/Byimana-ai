import { useEffect, useState } from 'react'
import { getStudents, getStudent } from '../services/api'

function Students() {
  const [students, setStudents] = useState([])
  const [search, setSearch] = useState('')
  const [educationLevel, setEducationLevel] = useState('')
  const [classLevel, setClassLevel] = useState('')
  const [page, setPage] = useState(1)
  const [totalRecords, setTotalRecords] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [detailsLoading, setDetailsLoading] = useState(false)

  const availableClasses =
    educationLevel === 'O-Level'
      ? ['S3']
      : educationLevel === 'A-Level'
        ? ['S6']
        : ['S3', 'S6']

  useEffect(() => {
    let active = true

    async function loadStudents() {
      setLoading(true)
      setError('')

      try {
        const data = await getStudents({
          search,
          educationLevel,
          classLevel,
          page,
          pageSize: 20,
        })

        if (active) {
          setStudents(data.students || [])
          setTotalRecords(data.total_records || 0)
          setTotalPages(data.total_pages || 1)
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load student records.')
          setStudents([])
          setTotalRecords(0)
          setTotalPages(1)
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadStudents()

    return () => {
      active = false
    }
  }, [search, educationLevel, classLevel, page])

  async function openStudent(studentId) {
    setDetailsLoading(true)
    setSelectedStudent(null)
    setError('')

    try {
      const data = await getStudent(studentId)
      setSelectedStudent(data.student)
    } catch (err) {
      setError(err.message || 'Unable to load student details.')
    } finally {
      setDetailsLoading(false)
    }
  }

  function changeSearch(value) {
    setSearch(value)
    setPage(1)
  }

  function changeEducationLevel(value) {
    setEducationLevel(value)
    setClassLevel('')
    setPage(1)
  }

  function formatValue(value) {
    return value === '' || value === null || value === undefined
      ? '—'
      : value
  }

  return (
    <section className="students-page">
      <div className="students-heading">
        <div>
          <p className="eyebrow">BYIMANA STUDENT INTELLIGENCE</p>
          <h2>Students Directory</h2>
          <p className="subtitle">
            Explore and manage student academic records.
          </p>
        </div>

        <div className="students-total">
          <span>Total students</span>
          <strong>{totalRecords.toLocaleString()}</strong>
        </div>
      </div>

      <div className="students-toolbar">
        <input
          type="search"
          placeholder="Search by student ID..."
          value={search}
          onChange={(event) => changeSearch(event.target.value)}
        />

        <select
          value={educationLevel}
          onChange={(event) => changeEducationLevel(event.target.value)}
        >
          <option value="">All education levels</option>
          <option value="O-Level">O-Level</option>
          <option value="A-Level">A-Level</option>
        </select>

        <select
          value={classLevel}
          onChange={(event) => {
            setClassLevel(event.target.value)
            setPage(1)
          }}
        >
          <option value="">All classes</option>
          {availableClasses.map((level) => (
            <option key={level} value={level}>
              {level}
            </option>
          ))}
        </select>
      </div>

      {error && <div className="students-error">{error}</div>}

      <div className="students-table-card">
        <div className="students-table-header">
          <h3>Student Records</h3>
          <span>{totalRecords.toLocaleString()} records found</span>
        </div>

        {loading ? (
          <div className="students-message">
            Loading student records...
          </div>
        ) : students.length === 0 ? (
          <div className="students-message">
            No students found.
          </div>
        ) : (
          <div className="students-table-scroll">
            <table className="students-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Class</th>
                  <th>Level</th>
                  <th>Age</th>
                  <th>Gender</th>
                  <th>Academic Year</th>
                  <th>Average</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {students.map((student) => {
                  const average =
                    student.education_level === 'O-Level'
                      ? student.s3_average
                      : student.s6_term_average

                  return (
                    <tr key={student.student_id}>
                      <td className="student-id">
                        {student.student_id}
                      </td>
                      <td>{student.class_level}</td>
                      <td>
                        <span className="level-tag">
                          {student.education_level}
                        </span>
                      </td>
                      <td>{student.age}</td>
                      <td>{student.gender}</td>
                      <td>{student.academic_year}</td>
                      <td>{formatValue(average)}</td>
                      <td>
                        <button
                          className="student-view-button"
                          onClick={() => openStudent(student.student_id)}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="students-pagination">
          <span>Page {page} of {totalPages}</span>

          <div>
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
            >
              Previous
            </button>

            <button
              disabled={page >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {(detailsLoading || selectedStudent) && (
        <div className="student-modal-backdrop">
          <div className="student-modal">
            <button
              className="student-modal-close"
              onClick={() => {
                setSelectedStudent(null)
                setDetailsLoading(false)
              }}
              aria-label="Close student details"
            >
              ×
            </button>

            {detailsLoading ? (
              <p>Loading student details...</p>
            ) : (
              <>
                <p className="eyebrow">STUDENT PROFILE</p>
                <h2>{selectedStudent.student_id}</h2>

                <div className="student-detail-grid">
                  {Object.entries(selectedStudent).map(([key, value]) => (
                    <div key={key} className="student-detail-item">
                      <span>{key.replaceAll('_', ' ')}</span>
                      <strong>{formatValue(value)}</strong>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <p className="students-disclaimer">
        Demonstration records are synthetic and do not represent actual
        student records from École des Sciences Byimana.
      </p>
    </section>
  )
}

export default Students
