import { useMemo } from 'react';

const Stats = ({ stats, tasks = [] }) => {
  const statusColors = {
    pending: '#f59e0b',
    'in-progress': '#3b82f6',
    completed: '#10b981'
  };

  const priorityColors = {
    low: '#10b981',
    medium: '#f59e0b',
    high: '#ef4444'
  };

  const statusLabels = {
    pending: 'Pending',
    'in-progress': 'In Progress',
    completed: 'Completed'
  };

  // Generate productivity data (last 7 days)
  const productivityData = useMemo(() => {
    const days = 7;
    const data = [];
    const now = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      const dayStart = new Date(date).getTime();
      const dayEnd = dayStart + 24 * 60 * 60 * 1000;

      const completed = tasks.filter(t =>
        t.status === 'completed' &&
        t.completedAt &&
        new Date(t.completedAt).getTime() >= dayStart &&
        new Date(t.completedAt).getTime() < dayEnd
      ).length;

      const created = tasks.filter(t =>
        new Date(t.createdAt).getTime() >= dayStart &&
        new Date(t.createdAt).getTime() < dayEnd
      ).length;

      data.push({
        day: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        completed,
        created,
        net: completed - created
      });
    }
    return data;
  }, [tasks]);

  // Calculate completion rate
  const completionRate = useMemo(() => {
    const total = stats.total || 0;
    const completed = stats.byStatus?.completed || 0;
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  }, [stats]);

  // Get max value for chart scaling
  const maxChartValue = useMemo(() => {
    return Math.max(
      1,
      ...productivityData.flatMap(d => [d.completed, d.created])
    );
  }, [productivityData]);

  return (
    <div className="stats-section">
      {/* Summary Cards */}
      <div className="stats-grid">
        <div className="stat-card total">
          <span className="stat-value">{stats.total || 0}</span>
          <span className="stat-label">Total Tasks</span>
        </div>

        <div className="stat-card">
          <span className="stat-value">{stats.byStatus?.pending || 0}</span>
          <span className="stat-label" style={{ color: statusColors.pending }}>Pending</span>
        </div>

        <div className="stat-card">
          <span className="stat-value">{stats.byStatus?.['in-progress'] || 0}</span>
          <span className="stat-label" style={{ color: statusColors['in-progress'] }}>In Progress</span>
        </div>

        <div className="stat-card">
          <span className="stat-value">{stats.byStatus?.completed || 0}</span>
          <span className="stat-label" style={{ color: statusColors.completed }}>Completed</span>
        </div>

        <div className="stat-card priority">
          <span className="stat-value">{stats.byPriority?.high || 0}</span>
          <span className="stat-label" style={{ color: priorityColors.high }}>High Priority</span>
        </div>

        <div className="stat-card priority">
          <span className="stat-value">{stats.byPriority?.medium || 0}</span>
          <span className="stat-label" style={{ color: priorityColors.medium }}>Medium Priority</span>
        </div>

        <div className="stat-card priority">
          <span className="stat-value">{stats.byPriority?.low || 0}</span>
          <span className="stat-label" style={{ color: priorityColors.low }}>Low Priority</span>
        </div>

        <div className="stat-card completion">
          <span className="stat-value">{completionRate}%</span>
          <span className="stat-label">Completion Rate</span>
        </div>
      </div>

      {/* Productivity Chart */}
      <div className="chart-container">
        <h3 className="chart-title">📈 Productivity Trend (7 Days)</h3>
        <div className="chart-wrapper">
          <svg
            className="productivity-chart"
            viewBox="0 0 600 200"
            preserveAspectRatio="none"
            role="img"
            aria-label="Productivity chart showing tasks completed and created over 7 days"
          >
            <defs>
              <linearGradient id="completedGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.3"/>
                <stop offset="100%" stopColor="#10b981" stopOpacity="0"/>
              </linearGradient>
              <linearGradient id="createdGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.2"/>
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0"/>
              </linearGradient>
            </defs>

            {/* Grid lines */}
            <g className="chart-grid" stroke="#e2e8f0" strokeWidth="0.5">
              {[0, 25, 50, 75, 100].map(pct => (
                <line
                  key={pct}
                  x1="50"
                  y1={20 + (160 * (1 - pct / 100))}
                  x2="550"
                  y2={20 + (160 * (1 - pct / 100))}
                />
              ))}
            </g>

            {/* X-axis labels */}
            <g className="chart-labels" fontSize="10" fill="#64748b">
              {productivityData.map((d, i) => (
                <text
                  key={i}
                  x={50 + i * (500 / (productivityData.length - 1))}
                  y={190}
                  textAnchor="middle"
                >
                  {d.day}
                </text>
              ))}
            </g>

            {/* Completed area */}
            <path
              className="chart-area"
              d={productivityData.length > 1 ?
                `M 50 ${180}
                 ${productivityData.map((d, i) =>
                   `L ${50 + i * (500 / (productivityData.length - 1))} ${180 - (d.completed / maxChartValue) * 160}`
                 ).join(' ')}
                 L 550 180 Z`
                : 'M 50 180 L 550 180 Z'
              }
              fill="url(#completedGradient)"
            />

            {/* Created area */}
            <path
              className="chart-area"
              d={productivityData.length > 1 ?
                `M 50 ${180}
                 ${productivityData.map((d, i) =>
                   `L ${50 + i * (500 / (productivityData.length - 1))} ${180 - (d.created / maxChartValue) * 160}`
                 ).join(' ')}
                 L 550 180 Z`
                : 'M 50 180 L 550 180 Z'
              }
              fill="url(#createdGradient)"
            />

            {/* Completed line */}
            <path
              className="chart-line"
              d={productivityData.length > 1 ?
                productivityData.map((d, i) =>
                  `${i === 0 ? 'M' : 'L'} ${50 + i * (500 / (productivityData.length - 1))} ${180 - (d.completed / maxChartValue) * 160}`
                ).join(' ')
                : 'M 50 180'
              }
              stroke="#10b981"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Created line */}
            <path
              className="chart-line"
              d={productivityData.length > 1 ?
                productivityData.map((d, i) =>
                  `${i === 0 ? 'M' : 'L'} ${50 + i * (500 / (productivityData.length - 1))} ${180 - (d.created / maxChartValue) * 160}`
                ).join(' ')
                : 'M 50 180'
              }
              stroke="#3b82f6"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="5,5"
            />

            {/* Data points */}
            {productivityData.map((d, i) => (
              <g key={i}>
                <circle
                  cx={50 + i * (500 / (productivityData.length - 1))}
                  cy={180 - (d.completed / maxChartValue) * 160}
                  r="4"
                  fill="#10b981"
                  stroke="white"
                  strokeWidth="2"
                />
                <circle
                  cx={50 + i * (500 / (productivityData.length - 1))}
                  cy={180 - (d.created / maxChartValue) * 160}
                  r="4"
                  fill="#3b82f6"
                  stroke="white"
                  strokeWidth="2"
                />
              </g>
            ))}
          </svg>

          <div className="chart-legend">
            <div className="legend-item">
              <span className="legend-color" style={{ background: '#10b981' }}></span>
              <span>Completed</span>
            </div>
            <div className="legend-item">
              <span className="legend-color" style={{ background: '#3b82f6' }}></span>
              <span>Created</span>
            </div>
          </div>
        </div>
      </div>

      {/* Status Distribution Donut */}
      <div className="chart-container">
        <h3 className="chart-title">📊 Status Distribution</h3>
        <div className="donut-wrapper">
          <svg className="donut-chart" viewBox="0 0 200 200" role="img">
            {Object.entries(stats.byStatus || {}).map(([status, count], i) => {
              const total = stats.total || 1;
              const percentage = count / total;
              const startAngle = Object.entries(stats.byStatus || {}).slice(0, i).reduce(
                (sum, [, c]) => sum + (c / total) * 360, 0
              );
              const endAngle = startAngle + percentage * 360;
              const largeArc = percentage > 0.5 ? 1 : 0;
              const startX = 100 + 70 * Math.cos((startAngle - 90) * Math.PI / 180);
              const startY = 100 + 70 * Math.sin((startAngle - 90) * Math.PI / 180);
              const endX = 100 + 70 * Math.cos((endAngle - 90) * Math.PI / 180);
              const endY = 100 + 70 * Math.sin((endAngle - 90) * Math.PI / 180);

              return percentage > 0 ? (
                <path
                  key={status}
                  d={`M 100 100 L ${startX} ${startY} A 70 70 0 ${largeArc} 1 ${endX} ${endY} Z`}
                  fill={statusColors[status] || '#94a3b8'}
                  stroke="white"
                  strokeWidth="2"
                />
              ) : null;
            })}
            <circle cx="100" cy="100" r="45" fill="white" />
            <text x="100" y="95" textAnchor="middle" fontSize="24" fontWeight="bold" fill="#1e293b">
              {stats.total || 0}
            </text>
            <text x="100" y="120" textAnchor="middle" fontSize="12" fill="#64748b">
              Total Tasks
            </text>
          </svg>

          <div className="donut-legend">
            {Object.entries(stats.byStatus || {}).map(([status, count]) => (
              <div key={status} className="legend-row">
                <span className="legend-dot" style={{ background: statusColors[status] }}></span>
                <span className="legend-text">{statusLabels[status]}</span>
                <span className="legend-count">{count}</span>
                <span className="legend-pct">({Math.round(count / (stats.total || 1) * 100)}%)</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Stats;