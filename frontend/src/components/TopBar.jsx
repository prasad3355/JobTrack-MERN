import { useEffect, useRef, useState } from 'react';

const formatShortDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
};

export default function TopBar({
  title,
  search,
  onSearchChange,
  onAddNew,
  onOpenMobileMenu,
  upcomingInterviews = [],
  onSelectInterview,
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const searchInputRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === 'Escape' && notifOpen) {
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [notifOpen]);

  useEffect(() => {
    if (!notifOpen) return undefined;
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [notifOpen]);

  const count = upcomingInterviews.length;

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button
          type="button"
          className="topbar__menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <div className="topbar__title-group">
          <h1 className="topbar__title">{title}</h1>
        </div>
      </div>

      <div className="topbar__right">
        <div className="topbar__search">
          <svg className="topbar__search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref={searchInputRef}
            type="search"
            aria-label="Search company, role, or location"
            placeholder="Search company, role, or location..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          <kbd className="topbar__kbd" aria-hidden="true">⌘K</kbd>
        </div>

        <div className="notif-wrapper" ref={notifRef}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label={
              count > 0
                ? `${count} upcoming interview${count === 1 ? '' : 's'}`
                : 'No upcoming interviews'
            }
            aria-expanded={notifOpen}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            {count > 0 && <span className="notif-dot" aria-hidden="true" />}
          </button>

          {notifOpen && (
            <div className="notif-popover" role="dialog" aria-label="Upcoming interviews">
              <div className="notif-popover__header">
                <span>Upcoming Interviews</span>
                <span className="notif-popover__count">{count}</span>
              </div>
              {count === 0 ? (
                <p className="notif-popover__empty">
                  No upcoming interviews scheduled yet.
                </p>
              ) : (
                <ul className="notif-popover__list">
                  {upcomingInterviews.slice(0, 6).map((job) => (
                    <li key={job._id}>
                      <button
                        type="button"
                        className="notif-item"
                        onClick={() => {
                          setNotifOpen(false);
                          onSelectInterview(job);
                        }}
                      >
                        <div className="notif-item__info">
                          <strong>{job.company}</strong>
                          <span>{job.role}</span>
                        </div>
                        <span className="notif-item__date">
                          {formatShortDate(job.interviewDate)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <button type="button" className="btn-primary topbar__add-btn" onClick={onAddNew}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span>Add Job</span>
        </button>

        <div className="topbar__avatar" title="JobTrack Workspace" aria-hidden="true">
          JT
        </div>
      </div>
    </header>
  );
}
