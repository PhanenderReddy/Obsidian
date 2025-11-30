import React, { useState } from 'react';
import '../styles/Calendar.css';

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedEvent, setSelectedEvent] = useState(null);
  
  // Sample economic events data
  const economicEvents = [
    {
      id: 1,
      title: 'FOMC Statement',
      time: '14:00',
      impact: 'high',
      currency: 'USD',
      actual: '1.25%',
      forecast: '1.25%',
      previous: '1.00%'
    },
    {
      id: 2,
      title: 'Non-Farm Employment Change',
      time: '12:30',
      impact: 'high',
      currency: 'USD',
      actual: '250K',
      forecast: '200K',
      previous: '194K'
    },
    {
      id: 3,
      title: 'CPI m/m',
      time: '12:30',
      impact: 'medium',
      currency: 'USD',
      actual: '0.4%',
      forecast: '0.3%',
      previous: '0.2%'
    },
    {
      id: 4,
      title: 'Retail Sales m/m',
      time: '12:30',
      impact: 'medium',
      currency: 'USD',
      forecast: '0.6%',
      previous: '0.3%'
    },
    {
      id: 5,
      title: 'Unemployment Claims',
      time: '12:30',
      impact: 'medium',
      currency: 'USD',
      forecast: '220K',
      previous: '215K'
    }
  ];

  const handleEventClick = (event) => {
    setSelectedEvent(event);
  };

  const closeModal = () => {
    setSelectedEvent(null);
  };

  const getImpactClass = (impact) => {
    switch (impact) {
      case 'high':
        return 'high-impact';
      case 'medium':
        return 'medium-impact';
      case 'low':
        return 'low-impact';
      default:
        return '';
    }
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="calendar-page">
      <div className="calendar-container">
        <div className="calendar-header">
          <h1>📅 Economic Calendar</h1>
          <div className="date-navigation">
            <button className="nav-btn">Previous</button>
            <h2>{formatDate(currentDate)}</h2>
            <button className="nav-btn">Next</button>
          </div>
          <div className="impact-legend">
            <span className="legend-item">
              <span className="impact-dot high"></span> High Impact
            </span>
            <span className="legend-item">
              <span className="impact-dot medium"></span> Medium Impact
            </span>
            <span className="legend-item">
              <span className="impact-dot low"></span> Low Impact
            </span>
          </div>
        </div>

        <div className="calendar-events">
          <div className="events-header">
            <div className="header-time">Time (EST)</div>
            <div className="header-currency">Currency</div>
            <div className="header-event">Event</div>
            <div className="header-actual">Actual</div>
            <div className="header-forecast">Forecast</div>
            <div className="header-previous">Previous</div>
          </div>
          
          <div className="events-list">
            {economicEvents.map(event => (
              <div 
                key={event.id} 
                className={`event-item ${getImpactClass(event.impact)}`}
                onClick={() => handleEventClick(event)}
              >
                <div className="event-time">{event.time}</div>
                <div className="event-currency">{event.currency}</div>
                <div className="event-title">{event.title}</div>
                <div className="event-actual">{event.actual || '-'}</div>
                <div className="event-forecast">{event.forecast || '-'}</div>
                <div className="event-previous">{event.previous || '-'}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="calendar-filters">
          <h3>Filter Events</h3>
          <div className="filter-options">
            <label>
              <input type="checkbox" defaultChecked /> High Impact
            </label>
            <label>
              <input type="checkbox" defaultChecked /> Medium Impact
            </label>
            <label>
              <input type="checkbox" defaultChecked /> Low Impact
            </label>
            <select>
              <option>All Currencies</option>
              <option>USD</option>
              <option>EUR</option>
              <option>GBP</option>
              <option>JPY</option>
            </select>
          </div>
        </div>
      </div>

      {selectedEvent && (
        <div className="event-modal">
          <div className="modal-content">
            <button className="close-modal" onClick={closeModal}>×</button>
            <h2>{selectedEvent.title}</h2>
            <div className="event-details">
              <p><strong>Time:</strong> {selectedEvent.time} EST</p>
              <p><strong>Currency:</strong> {selectedEvent.currency}</p>
              <p><strong>Impact:</strong> <span className={getImpactClass(selectedEvent.impact)}>
                {selectedEvent.impact.charAt(0).toUpperCase() + selectedEvent.impact.slice(1)} Impact
              </span></p>
              <div className="event-numbers">
                <div>
                  <h4>Actual</h4>
                  <p className={selectedEvent.actual ? 'highlight' : ''}>
                    {selectedEvent.actual || 'Not available'}
                  </p>
                </div>
                <div>
                  <h4>Forecast</h4>
                  <p>{selectedEvent.forecast || 'No forecast'}</p>
                </div>
                <div>
                  <h4>Previous</h4>
                  <p>{selectedEvent.previous || 'No previous data'}</p>
                </div>
              </div>
              <div className="event-analysis">
                <h4>Market Analysis</h4>
                <p>This is a {selectedEvent.impact} impact event that typically causes increased volatility in the {selectedEvent.currency} pairs. Traders should be cautious around the release time.</p>
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn-primary">Set Reminder</button>
              <button className="btn-secondary" onClick={closeModal}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;
