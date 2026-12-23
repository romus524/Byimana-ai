
import { useState } from 'react'
import { predictOLevel } from '../services/api'

const initialForm = {
  class_level: 'S3',
  age: 16,
  gender: 'Male',
  s1_average: 75,
  s2_average: 78,
  s3_average: 80,
  mathematics_score: 85,
  english_score: 75,
  physics_score: 82,
  chemistry_score: 80,
  biology_score: 78,
  geography_score: 70,
  history_score: 72,
  computer_science_score: 88,
  mock_exam_score: 80,
  attendance_rate: 90,
  homework_completion_rate: 85,
  study_hours_per_week: 15,
  learning_resources_access: 'High',
  teacher_support: 'Medium',
  parent_support: 'High',
  career_interest: 'Computing and Technology',
}

function PathwayRecommendations() {
  const [form, setForm] = useState(initialForm)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function updateField(event) {
    const { name, value } = event.target

    const numericFields = [
      'age',
      's1_average',
      's2_average',
      's3_average',
      'mathematics_score',
      'english_score',
      'physics_score',
      'chemistry_score',
      'biology_score',
      'geography_score',
      'history_score',
      'computer_science_score',
      'mock_exam_score',
      'attendance_rate',
      'homework_completion_rate',
      'study_hours_per_week',
    ]

    setForm(previous => ({
      ...previous,
      [name]: numericFields.includes(name) ? Number(value) : value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setResult(null)

    try {
      const prediction = await predictOLevel(form)
      setResult(prediction)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function formatLabel(value) {
    return value
      .replaceAll('_', ' ')
      .replace(/\b\w/g, letter => letter.toUpperCase())
  }

  const numericFields = [
    'age',
    's1_average',
    's2_average',
    's3_average',
    'mathematics_score',
    'english_score',
    'physics_score',
    'chemistry_score',
    'biology_score',
    'geography_score',
    'history_score',
    'computer_science_score',
    'mock_exam_score',
    'attendance_rate',
    'homework_completion_rate',
    'study_hours_per_week',
  ]

  const selectFields = {
    gender: ['Male', 'Female'],
    learning_resources_access: ['Low', 'Medium', 'High'],
    teacher_support: ['Low', 'Medium', 'High'],
    parent_support: ['Low', 'Medium', 'High'],
    career_interest: [
      'Medicine and Health',
      'Computing and Technology',
      'Business and Economics',
      'Engineering',
      'Humanities',
    ],
  }

  return (
    <div className="prediction-page">
      <div className="prediction-intro">
        <p className="eyebrow">STUDENT INTELLIGENCE / O-LEVEL</p>
        <h2>Pathway recommendations</h2>
        <p>
          Enter a student's academic profile to generate an experimental
          A-Level combination prediction.
        </p>
      </div>

      <form className="prediction-form" onSubmit={handleSubmit}>
        <div className="form-section">
          <h3>Student information</h3>
          <p>Basic student details</p>

          <div className="form-grid">
            {['class_level', 'age', 'gender'].map(field => (
              <label className="form-field" key={field}>
                <span>{formatLabel(field)}</span>

                {field === 'class_level' ? (
                  <select name={field} value={form[field]} disabled>
                    <option value="S3">S3</option>
                  </select>
                ) : field === 'gender' ? (
                  <select name={field} value={form[field]} onChange={updateField}>
                    {selectFields.gender.map(option => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="number"
                    name={field}
                    value={form[field]}
                    onChange={updateField}
                    min="13"
                    max="25"
                    required
                  />
                )}
              </label>
            ))}
          </div>
        </div>

        <div className="form-section">
          <h3>Academic performance</h3>
          <p>Enter average marks and subject scores (0–100).</p>

          <div className="form-grid">
            {numericFields
              .filter(field => field !== 'age' &&
                field !== 'study_hours_per_week')
              .map(field => (
                <label className="form-field" key={field}>
                  <span>{formatLabel(field)}</span>
                  <input
                    type="number"
                    name={field}
                    value={form[field]}
                    onChange={updateField}
                    min="0"
                    max="100"
                    step="0.1"
                    required
                  />
                </label>
              ))}
          </div>
        </div>

        <div className="form-section">
          <h3>Learning and support</h3>
          <p>Learning habits and available support</p>

          <div className="form-grid">
            {['study_hours_per_week'].map(field => (
              <label className="form-field" key={field}>
                <span>{formatLabel(field)}</span>
                <input
                  type="number"
                  name={field}
                  value={form[field]}
                  onChange={updateField}
                  min="0"
                  max="168"
                  step="0.5"
                  required
                />
              </label>
            ))}

            {Object.entries(selectFields)
              .filter(([field]) => field !== 'gender')
              .map(([field, options]) => (
                <label className="form-field" key={field}>
                  <span>{formatLabel(field)}</span>
                  <select
                    name={field}
                    value={form[field]}
                    onChange={updateField}
                  >
                    {options.map(option => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                </label>
              ))}
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" disabled={loading}>
            {loading ? 'Generating prediction...' : 'Generate recommendation →'}
          </button>
        </div>
      </form>

      {error && (
        <div className="prediction-error">
          <strong>Prediction failed</strong>
          <p>{error}</p>
        </div>
      )}

      {result && (
        <section className="prediction-result">
          <p className="eyebrow">MODEL OUTPUT</p>
          <h3>Predicted combination</h3>
          <div className="predicted-combination">
            {result.predicted_combination}
          </div>

          <p>{result.notice}</p>

          <h4>Class probability distribution</h4>

          {Object.entries(result.class_probabilities)
            .sort((a, b) => b[1] - a[1])
            .map(([combination, probability]) => (
              <div className="probability-row" key={combination}>
                <div>
                  <span>{combination}</span>
                  <strong>{(probability * 100).toFixed(1)}%</strong>
                </div>
                <div className="probability-track">
                  <div
                    className="probability-fill"
                    style={{ width: `${probability * 100}%` }}
                  />
                </div>
              </div>
            ))}

          <p className="result-disclaimer">
            Experimental output based on synthetic training data.
            This is not an official pathway recommendation. Educators must
            review subject performance, student interests and approved
            school requirements.
          </p>
        </section>
      )}
    </div>
  )
}

export default PathwayRecommendations
