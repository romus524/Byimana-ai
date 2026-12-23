import { useEffect, useState } from 'react'
import { checkAPIHealth } from '../services/api'

export default function SystemSettings() {
  const [school, setSchool] = useState({
    name: 'École des Sciences de Byimana',
    academicYear: '2026',
    location: 'Ruhango, Southern Province, Rwanda'
  })

  const [preferences, setPreferences] = useState({
    notifications: true,
    academicAlerts: true,
    compactView: false
  })

  const [apiStatus, setApiStatus] = useState('Checking...')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    checkAPIHealth()
      .then(() => setApiStatus('Connected'))
      .catch(() => setApiStatus('Disconnected'))
  }, [])

  function updateSchool(field, value) {
    setSchool(previous => ({ ...previous, [field]: value }))
    setSaved(false)
  }

  function updatePreference(field) {
    setPreferences(previous => ({
      ...previous,
      [field]: !previous[field]
    }))
    setSaved(false)
  }

  function saveSettings() {
    try {
      localStorage.setItem('byimana_school_settings', JSON.stringify(school))
      localStorage.setItem('byimana_preferences', JSON.stringify(preferences))
      setSaved(true)
    } catch {
      setSaved(false)
    }
  }

  useEffect(() => {
    try {
      const storedSchool = localStorage.getItem('byimana_school_settings')
      const storedPreferences = localStorage.getItem('byimana_preferences')

      if (storedSchool) setSchool(JSON.parse(storedSchool))
      if (storedPreferences) {
        setPreferences(previous => ({
          ...previous,
          ...JSON.parse(storedPreferences)
        }))
      }
    } catch {
      // Continue with default settings if stored data is unavailable.
    }
  }, [])

  return (
    <div className="settings-page">
      <div className="settings-heading">
        <div>
          <h2>System Settings</h2>
          <p>Manage school information and application preferences.</p>
        </div>

        <button className="settings-save-button" onClick={saveSettings}>
          Save Changes
        </button>
      </div>

      {saved && (
        <div className="settings-success">
          Settings saved successfully on this browser.
        </div>
      )}

      <section className="settings-panel">
        <div className="settings-panel-heading">
          <h3>School Information</h3>
          <p>General information about the institution.</p>
        </div>

        <div className="settings-form-grid">
          <label>
            School Name
            <input
              value={school.name}
              onChange={event => updateSchool('name', event.target.value)}
            />
          </label>

          <label>
            Academic Year
            <input
              value={school.academicYear}
              onChange={event => updateSchool('academicYear', event.target.value)}
            />
          </label>

          <label className="settings-full-width">
            School Location
            <input
              value={school.location}
              onChange={event => updateSchool('location', event.target.value)}
            />
          </label>
        </div>
      </section>

      <section className="settings-panel">
        <div className="settings-panel-heading">
          <h3>Application Preferences</h3>
          <p>Customize how the application behaves.</p>
        </div>

        <div className="settings-option">
          <div>
            <strong>General Notifications</strong>
            <p>Enable application notifications.</p>
          </div>
          <input
            type="checkbox"
            checked={preferences.notifications}
            onChange={() => updatePreference('notifications')}
          />
        </div>

        <div className="settings-option">
          <div>
            <strong>Academic Alerts</strong>
            <p>Show academic monitoring notifications.</p>
          </div>
          <input
            type="checkbox"
            checked={preferences.academicAlerts}
            onChange={() => updatePreference('academicAlerts')}
          />
        </div>

        <div className="settings-option">
          <div>
            <strong>Compact View</strong>
            <p>Use a more compact interface preference.</p>
          </div>
          <input
            type="checkbox"
            checked={preferences.compactView}
            onChange={() => updatePreference('compactView')}
          />
        </div>
      </section>

      <section className="settings-panel">
        <div className="settings-panel-heading">
          <h3>System Status</h3>
          <p>Current application connection information.</p>
        </div>

        <div className="settings-status-row">
          <span>Backend API</span>
          <strong className={
            apiStatus === 'Connected' ? 'settings-online' : 'settings-offline'
          }>
            {apiStatus}
          </strong>
        </div>

        <div className="settings-status-row">
          <span>Application</span>
          <strong>BYIMANA AI</strong>
        </div>

        <div className="settings-status-row">
          <span>Version</span>
          <strong>1.0.0</strong>
        </div>

        <div className="settings-status-row">
          <span>Data Environment</span>
          <strong>Synthetic demonstration data</strong>
        </div>
      </section>

      <p className="settings-footnote">
        Settings are stored locally in this browser. They are not synchronized
        across users or devices.
      </p>
    </div>
  )
}