
import { useState, useEffect } from 'react'
import './App.css'
import AuthFlow from './components/auth/AuthFlow'
import { getCurrentUser } from './services/auth'

import PathwayRecommendations from './components/PathwayRecommendations'
import AcademicPerformance from './components/AcademicPerformance'
import PagePlaceholder from './components/PagePlaceholder'
import Students from './components/Students'
import OLevelPredictions from './components/OLevelPredictions'
import ALevelPredictions from './components/ALevelPredictions'
import StudentInterventions from './components/StudentInterventions'
import ReportsAnalytics from './components/ReportsAnalytics'
import SystemSettings from './components/SystemSettings'
import { getDashboardAnalytics } from './services/api'

const navigation = [
  {
    section: 'OVERVIEW',
    items: ['Dashboard', 'Students', 'Academic Performance']
  },
  {
    section: 'STUDENT INTELLIGENCE',
    items: [
      'Pathway Recommendations',
      'O-Level Exam Predictions',
      'A-Level Exam Predictions',
      'Student Interventions'
    ]
  },
  {
    section: 'MANAGEMENT',
    items: ['Reports & Analytics', 'System Settings']
  },
]

const pageDetails = {
  'O-Level Exam Predictions': {
    title: 'O-Level Exam Predictions',
    description: 'Explore experimental O-Level academic predictions.'
  },
  'A-Level Exam Predictions': {
    title: 'A-Level Exam Predictions',
    description: 'Explore experimental machine learning predictions for A-Level students.'
  },
  'Student Interventions': {
    title: 'Student Interventions',
    description: 'Monitor students who may benefit from additional academic support.'
  },
  'Reports & Analytics': {
    title: 'Reports & Analytics',
    description: 'Explore school performance indicators and academic insights.'
  },
  'System Settings': {
    title: 'System Settings',
    description: 'Manage application preferences and system configuration.'
  }
}

function Dashboard({ user, onLogout }) {
  const [active, setActive] = useState('Dashboard')

  const [analytics, setAnalytics] = useState(null)
  const [analyticsLoading, setAnalyticsLoading] = useState(true)
  const [analyticsError, setAnalyticsError] = useState('')

  useEffect(() => {
    async function loadAnalytics() {
      try {
        setAnalyticsLoading(true)
        setAnalyticsError('')

        const data = await getDashboardAnalytics()
        setAnalytics(data)
      } catch (error) {
        setAnalyticsError(error.message)
      } finally {
        setAnalyticsLoading(false)
      }
    }

    loadAnalytics()
  }, [])

  const performance = analytics
    ? [
        {
          label: 'O-Level',
          value: analytics.olevel_average_mock_score
        },
        {
          label: 'A-Level',
          value: analytics.alevel_average_mock_score
        }
      ]
    : []

  const genderEntries = analytics
    ? Object.entries(analytics.gender_distribution)
    : []

  const totalGender = genderEntries.reduce(
    (total, [, count]) => total + count,
    0
  )

  function renderPage() {
    if (active === 'Dashboard') return null

    if (active === 'Students') return <Students />

    if (active === 'Academic Performance') {
      return <AcademicPerformance />
    }

    if (active === 'O-Level Exam Predictions') {
      return <OLevelPredictions />
    }

    if (active === 'A-Level Exam Predictions') {
      return <ALevelPredictions />
    }

    if (active === 'Student Interventions') {
      return <StudentInterventions />
    }

    if (active === 'Reports & Analytics') {
      return <ReportsAnalytics />
    }

    if (active === 'System Settings') {
      return <SystemSettings />
    }

    if (active === 'Pathway Recommendations') {
      return (
        <>
          <section className="welcome-row">
            <div>
              <p className="eyebrow">STUDENT INTELLIGENCE</p>
              <h1>Pathway Recommendations</h1>
              <p className="subtitle">
                Explore experimental A-Level pathway predictions for S3 students.
              </p>
            </div>
          </section>
          <PathwayRecommendations />
        </>
      )
    }

    const page = pageDetails[active]

    if (page) {
      return (
        <PagePlaceholder
          title={page.title}
          description={page.description}
        />
      )
    }

    return null
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">B</div>
          <div>
            <h2>BYIMANA</h2>
            <span>STUDENT INTELLIGENCE</span>
          </div>
        </div>

        <div className="school-label">SCHOOL WORKSPACE</div>

        <nav>
          {navigation.map(group => (
            <div className="nav-group" key={group.section}>
              <p className="nav-heading">{group.section}</p>

              {group.items.map(item => (
                <button
                  key={item}
                  className={`nav-item ${active === item ? 'active' : ''}`}
                  onClick={() => setActive(item)}
                >
                  <span className="nav-dot" />
                  {item}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="school-card">
            <div className="school-icon">ES</div>
            <div>
              <strong>École des Sciences</strong>
              <span>Byimana · Rwanda</span>
            </div>
          </div>

          <div className="user-profile">
            <div className="avatar">
              {user.full_name
                .split(' ')
                .map(part => part[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </div>

            <div className="user-info">
              <strong>{user.full_name}</strong>
              <span>
                {user.role === 'admin' ? 'Administrator' : 'School User'}
              </span>
            </div>

            <span className="more">•••</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> <strong>{active}</strong>
          </div>

          <div className="topbar-right">
            <span className="academic-year">2026 Academic Year</span>
            <button className="logout-button" onClick={onLogout}>
              Sign out
            </button>
            <button className="notification" aria-label="Notifications">
              ?<i />
            </button>
            <div className="avatar small">
              {user.full_name
                .split(' ')
                .map(part => part[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </div>
          </div>
        </header>

        <div className="page-content">
          {active !== 'Dashboard' ? (
            renderPage()
          ) : (
            <>
              <section className="welcome-row">
                <div>
                  <p className="eyebrow">SCHOOL OVERVIEW</p>
                  <h1>Welcome, {user.full_name.split(' ')[0]}.</h1>
                  <p className="subtitle">
                    Monitor student performance and make informed academic decisions.
                  </p>
                </div>

                <button className="date-button">
                  ? &nbsp; Academic overview &nbsp;?
                </button>
              </section>

              {analyticsLoading && (
                <div className="students-message">
                  Loading dashboard analytics...
                </div>
              )}

              {analyticsError && (
                <div className="students-error">{analyticsError}</div>
              )}

              {analytics && (
                <>
                  <section className="metrics-grid">
                    <article className="metric-card">
                      <div className="metric-top">
                        <span>Total Students</span>
                        <span className="metric-icon">?</span>
                      </div>
                      <strong>{analytics.total_students.toLocaleString()}</strong>
                      <p><span>Registered demonstration records</span></p>
                    </article>

                    <article className="metric-card">
                      <div className="metric-top">
                        <span>Average Performance</span>
                        <span className="metric-icon">?</span>
                      </div>
                      <strong>
                        {(
                          (analytics.olevel_average_mock_score +
                            analytics.alevel_average_mock_score) / 2
                        ).toFixed(1)}%
                      </strong>
                      <p><span>Average of both level averages</span></p>
                    </article>

                    <article className="metric-card">
                      <div className="metric-top">
                        <span>Attendance Rate</span>
                        <span className="metric-icon">?</span>
                      </div>
                      <strong>{analytics.average_attendance}%</strong>
                      <p><span>Average recorded attendance</span></p>
                    </article>

                    <article className="metric-card">
                      <div className="metric-top">
                        <span>A-Level Success Rate</span>
                        <span className="metric-icon">?</span>
                      </div>
                      <strong>
                        {analytics.alevel_exam_results.success_rate}%
                      </strong>
                      <p>
                        <span>
                          {analytics.alevel_exam_results.successful} successful records
                        </span>
                      </p>
                    </article>
                  </section>

                  <section className="content-grid">
                    <article className="panel performance-panel">
                      <div className="panel-heading">
                        <div>
                          <h3>Academic performance</h3>
                          <p>Average mock examination scores by education level</p>
                        </div>
                      </div>

                      <div className="chart">
                        <div className="chart-y">
                          <span>100%</span>
                          <span>75%</span>
                          <span>50%</span>
                          <span>25%</span>
                          <span>0%</span>
                        </div>

                        <div className="chart-area">
                          <div className="chart-lines">
                            <i /><i /><i /><i /><i />
                          </div>

                          <div className="bars">
                            {performance.map(item => (
                              <div className="bar-column" key={item.label}>
                                <div className="bar-value">{item.value}%</div>
                                <div className="bar-track">
                                  <div
                                    className="bar"
                                    style={{
                                      height: `${Math.max(0, Math.min(100, item.value || 0))}%`
                                    }}
                                  />
                                </div>
                                <span>{item.label}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="chart-foot">
                        <span><i className="legend-dot" /> Average mock score</span>
                        <span>Live API analytics · Synthetic dataset</span>
                      </div>
                    </article>

                    <article className="panel intelligence-panel">
                      <div className="panel-heading">
                        <div>
                          <h3>Student intelligence</h3>
                          <p>Machine learning services</p>
                        </div>
                        <span className="status-dot">? Active</span>
                      </div>

                      <div className="model-card">
                        <div className="model-icon">?</div>
                        <div>
                          <strong>Pathway recommendation</strong>
                          <span>O-Level combination guidance</span>
                        </div>
                        <span className="model-status">Ready</span>
                      </div>

                      <div className="model-card">
                        <div className="model-icon">?</div>
                        <div>
                          <strong>Exam success prediction</strong>
                          <span>A-Level success estimation</span>
                        </div>
                        <span className="model-status">Ready</span>
                      </div>

                      <div className="intelligence-note">
                        <strong>Responsible AI</strong>
                        <p>
                          Predictions are experimental and support educators.
                          They do not replace professional judgment or school decisions.
                        </p>
                      </div>
                    </article>
                  </section>

                  <section className="content-grid">
                    <article className="panel">
                      <div className="panel-heading">
                        <div>
                          <h3>Education level distribution</h3>
                          <p>Registered student records</p>
                        </div>
                      </div>

                      <div className="distribution-list">
                        {[
                          ['O-Level', analytics.olevel_students],
                          ['A-Level', analytics.alevel_students]
                        ].map(([label, count]) => (
                          <div key={label}>
                            <div className="distribution-item">
                              <div>
                                <strong>{label}</strong>
                                <span>{count} students</span>
                              </div>
                              <strong>
                                {(count / analytics.total_students * 100).toFixed(1)}%
                              </strong>
                            </div>
                            <div className="distribution-track">
                              <div
                                className="distribution-fill"
                                style={{
                                  width: `${count / analytics.total_students * 100}%`
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </article>

                    <article className="panel">
                      <div className="panel-heading">
                        <div>
                          <h3>Gender distribution</h3>
                          <p>Student record breakdown</p>
                        </div>
                      </div>

                      <div className="distribution-list">
                        {genderEntries.map(([gender, count]) => (
                          <div className="distribution-item" key={gender}>
                            <div>
                              <strong>{gender}</strong>
                              <span>{count} students</span>
                            </div>
                            <strong>
                              {totalGender > 0
                                ? (count / totalGender * 100).toFixed(1)
                                : 0}%
                            </strong>
                          </div>
                        ))}
                      </div>
                    </article>
                  </section>

                  <section className="panel students-panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Class distribution</h3>
                        <p>Student records grouped by education level and class</p>
                      </div>
                    </div>
                  </section>

                  <footer className="page-footer">
                    <span>
                      BYIMANA STUDENT SUCCESS & PATHWAY PREDICTION SYSTEM
                    </span>
                    <span>
                      Live API analytics · Synthetic demonstration data
                    </span>
                  </footer>
                </>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  )
}

export default function App() {
  const [user, setUser] = useState(null)
  const [checkingSession, setCheckingSession] = useState(true)

  useEffect(() => {
    let mounted = true

    async function restoreSession() {
      const token = sessionStorage.getItem('byimana_access_token')

      if (!token) {
        if (mounted) setCheckingSession(false)
        return
      }

      try {
        const result = await getCurrentUser(token)
        if (mounted) setUser(result.user)
      } catch {
        sessionStorage.removeItem('byimana_access_token')
      } finally {
        if (mounted) setCheckingSession(false)
      }
    }

    restoreSession()

    return () => {
      mounted = false
    }
  }, [])

  function handleAuthenticated(authenticatedUser, token) {
    sessionStorage.setItem('byimana_access_token', token)
    setUser(authenticatedUser)
  }

  function handleLogout() {
    sessionStorage.removeItem('byimana_access_token')
    setUser(null)
  }

  if (checkingSession) {
    return (
      <main className="auth-loading">
        <div className="loading-logo">
          <span className="logo-person logo-person-one" />
          <span className="logo-person logo-person-two" />
        </div>
        <h1>BYIMANA AI</h1>
        <p>CHECKING YOUR SESSION</p>
      </main>
    )
  }

  if (!user) {
    return <AuthFlow onAuthenticated={handleAuthenticated} />
  }

  return (
    <Dashboard
      user={user}
      onLogout={handleLogout}
    />
  )
}
