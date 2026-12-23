
import { useEffect, useState } from "react";
import { getAcademicPerformance } from "../services/api";

function MetricCard({ label, value, suffix = "", description }) {
  return (
    <div className="academic-metric-card">
      <span className="academic-metric-label">{label}</span>
      <div className="academic-metric-value">
        {value}{suffix}
      </div>
      <span className="academic-metric-description">{description}</span>
    </div>
  );
}

function PerformanceBars({ data }) {
  return (
    <div className="academic-bars">
      {data.map((item) => (
        <div className="academic-bar-row" key={item.subject}>
          <span className="academic-bar-label">{item.subject}</span>
          <div className="academic-bar-track">
            <div
              className="academic-bar-fill"
              style={{ width: `${item.average_score}%` }}
            />
          </div>
          <strong>{item.average_score.toFixed(1)}%</strong>
        </div>
      ))}
    </div>
  );
}

function Distribution({ data }) {
  const labels = [
    ["below_40", "Below 40"],
    ["40_to_49", "40–49"],
    ["50_to_59", "50–59"],
    ["60_to_69", "60–69"],
    ["70_to_79", "70–79"],
    ["80_and_above", "80+"],
  ];

  const total = Object.values(data).reduce((sum, value) => sum + value, 0);

  return (
    <div className="academic-distribution">
      {labels.map(([key, label]) => {
        const count = data[key] ?? 0;
        const percentage = total ? (count / total) * 100 : 0;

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
        );
      })}
    </div>
  );
}

export default function AcademicPerformance() {
  const [data, setData] = useState(null);
  const [level, setLevel] = useState("olevel");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError("");
        const result = await getAcademicPerformance();
        setData(result);
      } catch (err) {
        setError(err.message || "Unable to load academic performance data.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="academic-state">
        Loading academic performance data...
      </div>
    );
  }

  if (error) {
    return (
      <div className="academic-error">
        <h3>Unable to load data</h3>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>
          Try again
        </button>
      </div>
    );
  }

  if (!data) return null;

  const selectedSubjects = data.subject_performance[level];
  const selectedDistribution = data.performance_distribution[level];
  const selectedIndicators = data.learning_indicators[level];

  return (
    <div className="academic-page">
      <div className="academic-page-header">
        <div>
          <h2>Academic Performance</h2>
          <p>
            Monitor academic results, subject averages and learning indicators.
          </p>
        </div>

        <select
          className="academic-level-select"
          value={level}
          onChange={(event) => setLevel(event.target.value)}
        >
          <option value="olevel">O-Level · S3</option>
          <option value="alevel">A-Level · S6</option>
        </select>
      </div>

      <div className="academic-notice">
        <strong>Demonstration data:</strong> All statistics shown here are
        generated from synthetic student records, not actual school results.
      </div>

      <div className="academic-metrics-grid">
        <MetricCard
          label="Overall Average"
          value={data.overview.overall_average.toFixed(2)}
          suffix="%"
          description="Combined O-Level and A-Level"
        />

        <MetricCard
          label="O-Level Average"
          value={data.overview.olevel_average.toFixed(2)}
          suffix="%"
          description={`${data.overview.olevel_students} S3 students`}
        />

        <MetricCard
          label="A-Level Average"
          value={data.overview.alevel_average.toFixed(2)}
          suffix="%"
          description={`${data.overview.alevel_students} S6 students`}
        />

        <MetricCard
          label="Students Analysed"
          value={(
            data.overview.olevel_students +
            data.overview.alevel_students
          ).toLocaleString()}
          description="Across both education levels"
        />
      </div>

      <div className="academic-section-grid">
        <section className="academic-panel">
          <div className="academic-panel-heading">
            <div>
              <h3>Subject Performance</h3>
              <p>Average score by subject</p>
            </div>
          </div>

          <PerformanceBars data={selectedSubjects} />
        </section>

        <section className="academic-panel">
          <div className="academic-panel-heading">
            <div>
              <h3>Performance Distribution</h3>
              <p>Number of students in each score range</p>
            </div>
          </div>

          <Distribution data={selectedDistribution} />
        </section>
      </div>

      <section className="academic-panel academic-class-panel">
        <div className="academic-panel-heading">
          <div>
            <h3>Class Performance</h3>
            <p>Academic and engagement indicators by class</p>
          </div>
        </div>

        <div className="academic-table-wrapper">
          <table className="academic-table">
            <thead>
              <tr>
                <th>Education Level</th>
                <th>Class</th>
                <th>Students</th>
                <th>Mock Average</th>
                <th>Attendance</th>
                <th>Homework</th>
              </tr>
            </thead>

            <tbody>
              {data.class_performance.map((item) => (
                <tr key={item.education_level}>
                  <td>{item.education_level}</td>
                  <td>{item.class_level}</td>
                  <td>{item.student_count}</td>
                  <td>{item.average_mock_score.toFixed(1)}%</td>
                  <td>{item.average_attendance.toFixed(1)}%</td>
                  <td>
                    {item.average_homework_completion.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="academic-panel">
        <div className="academic-panel-heading">
          <div>
            <h3>Learning Indicators</h3>
            <p>Learning engagement for the selected education level</p>
          </div>
        </div>

        <div className="academic-indicators-grid">
          <MetricCard
            label="Average Attendance"
            value={selectedIndicators.average_attendance.toFixed(1)}
            suffix="%"
            description="Student attendance rate"
          />

          <MetricCard
            label="Homework Completion"
            value={selectedIndicators.average_homework_completion.toFixed(1)}
            suffix="%"
            description="Average completion rate"
          />

          <MetricCard
            label="Study Hours"
            value={selectedIndicators.average_study_hours.toFixed(1)}
            description="Average hours per week"
          />
        </div>
      </section>

      <p className="academic-data-footnote">
        {data.notice}
      </p>
    </div>
  );
}
