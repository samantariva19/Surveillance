import React, { useMemo, useRef, useState } from 'react';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '');

const people = [
  {
    id: 'P-018',
    name: 'Person #018',
    time: '00:12:34',
    location: 'North entrance',
    confidence: '98%',
    outfit: 'Dark jacket · Blue jeans',
    image:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=640&q=85',
    color: 'violet',
  },
  {
    id: 'P-042',
    name: 'Person #042',
    time: '00:18:09',
    location: 'Concourse A',
    confidence: '94%',
    outfit: 'Charcoal coat · Dark pants',
    image:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43?auto=format&fit=crop&w=640&q=85',
    color: 'amber',
  },
  {
    id: 'P-067',
    name: 'Person #067',
    time: '00:24:51',
    location: 'Platform 2',
    confidence: '91%',
    outfit: 'Navy jacket · Backpack',
    image:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=640&q=85',
    color: 'cyan',
  },
  {
    id: 'P-103',
    name: 'Person #103',
    time: '00:31:16',
    location: 'East corridor',
    confidence: '89%',
    outfit: 'Light top · Dark trousers',
    image:
      'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=640&q=85',
    color: 'rose',
  },
];

const navItems = [
  { label: 'Investigation', icon: 'scan' },
  { label: 'People analytics', icon: 'users' },
  { label: 'Cameras', icon: 'camera' },
  { label: 'Reports', icon: 'chart' },
];

function Icon({ name, size = 16 }) {
  const paths = {
    scan: <><path d="M4 7V5a1 1 0 0 1 1-1h2M17 4h2a1 1 0 0 1 1 1v2M20 17v2a1 1 0 0 1-1 1h-2M7 20H5a1 1 0 0 1-1-1v-2" /><rect x="7" y="7" width="10" height="10" rx="2" /><path d="M10 12h4M12 10v4" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    camera: <><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="12" cy="12" r="3" /><path d="m7 5 1-2h8l1 2" /></>,
    chart: <><path d="M3 3v18h18" /><path d="m19 9-5 5-4-4-5 5" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    upload: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m17 8-5-5-5 5M12 3v12" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    play: <path d="m9 6 10 6-10 6z" />,
    pause: <><path d="M8 5h3v14H8zM15 5h3v14h-3z" /></>,
    volume: <><path d="m11 5-6 4H2v6h3l6 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" /></>,
    more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    filter: <><path d="M4 7h16M7 12h10M10 17h4" /><circle cx="8" cy="7" r="1" /><circle cx="15" cy="12" r="1" /></>,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /></>,
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function Brand() {
  return (
    <div className="brand">
      <div className="brand-mark"><span /><span /><span /></div>
      <span>vigil<span className="brand-period">.</span></span>
    </div>
  );
}

function Sidebar({ active, setActive }) {
  return (
    <aside className="sidebar">
      <Brand />
      <div className="workspace-switch">
        <div className="workspace-avatar">S</div>
        <div className="workspace-copy"><strong>Security team</strong><span>Workspace</span></div>
        <span className="switch-caret">⌄</span>
      </div>
      <div className="nav-label">WORKSPACE</div>
      <nav className="side-nav" aria-label="Main navigation">
        {navItems.map((item) => (
          <button
            className={`nav-item ${active === item.label ? 'active' : ''}`}
            key={item.label}
            onClick={() => setActive(item.label)}
          >
            <Icon name={item.icon} size={16} /><span>{item.label}</span>
            {item.label === 'People analytics' && <span className="nav-count">12</span>}
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="storage-card">
          <div className="storage-title"><span>Storage</span><span>68%</span></div>
          <div className="storage-track"><i /></div>
          <span className="storage-note">6.8 GB of 10 GB used</span>
        </div>
        <button className="profile-button">
          <div className="user-avatar">JD</div>
          <div className="workspace-copy"><strong>Jordan Davis</strong><span>Administrator</span></div>
          <Icon name="more" size={16} />
        </button>
      </div>
    </aside>
  );
}

function Header({ onUpload, active }) {
  return (
    <header className="topbar">
      <div className="breadcrumbs">
        <span>Workspace</span><Icon name="chevron" size={13} /><span>{active}</span>
      </div>
      <div className="topbar-actions">
        <div className="system-status"><span className="status-dot" />All systems operational</div>
        <button className="button button-primary header-upload" onClick={onUpload}>
          <Icon name="upload" size={14} /> Upload footage
        </button>
        <button className="icon-button notification-button" aria-label="Notifications">
          <Icon name="bell" size={16} /><i />
        </button>
      </div>
    </header>
  );
}

function Metric({ label, value, detail, icon, change }) {
  return (
    <div className="metric-card">
      <div className="metric-top"><span>{label}</span><span className="metric-icon"><Icon name={icon} size={14} /></span></div>
      <div className="metric-value">{value}</div>
      <div className="metric-foot"><span>{detail}</span>{change && <span className="metric-change">{change}</span>}</div>
    </div>
  );
}

function Scene({ compact = false }) {
  return (
    <div className={`scene ${compact ? 'scene-compact' : ''}`}>
      <div className="scene-sky" />
      <div className="scene-building building-left" />
      <div className="scene-building building-right" />
      <div className="scene-ground" />
      <div className="scene-road-line line-one" />
      <div className="scene-road-line line-two" />
      <div className="scene-person scene-person-one"><span /></div>
      <div className="scene-person scene-person-two"><span /></div>
      <div className="scene-person scene-person-three"><span /></div>
      <div className="detection-box detect-one"><span>Person · 98%</span></div>
      <div className="detection-box detect-two"><span>Person · 94%</span></div>
      <div className="detection-box detect-three"><span>Person · 91%</span></div>
      <div className="scene-camera-label"><span className="live-dot" /> CAM 04 · NORTH ENTRANCE</div>
      <div className="scene-time">14:32:08</div>
    </div>
  );
}

function PersonCard({ person, selected, onSelect }) {
  return (
    <button className={`person-card ${selected ? 'selected' : ''}`} onClick={() => onSelect(person.id)}>
      <div className="person-image-wrap">
        <img src={person.image} alt="" className="person-image" />
        <span className={`person-chip ${person.color}`}>{person.confidence}</span>
        <span className="person-id">{person.id}</span>
      </div>
      <div className="person-card-info">
        <div className="person-card-heading"><strong>{person.name}</strong><span>{person.time}</span></div>
        <div className="person-location"><span className="tiny-location" />{person.location}</div>
        <div className="person-outfit">{person.outfit}</div>
      </div>
    </button>
  );
}

function UploadModal({ onClose, onProcessed }) {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [camera, setCamera] = useState('North entrance · Camera 04');
  const [quality, setQuality] = useState(78);
  const [processing, setProcessing] = useState(false);

  const handleFiles = (files) => {
    if (files?.[0]) setFile(files[0]);
  };

  const submit = async () => {
    if (!file) return;
    setProcessing(true);
    try {
      const form = new FormData();
      form.append('file', file);
      const response = await fetch(
        `${API_URL}/api/videos/upload?confidence=${quality / 100}&camera=${encodeURIComponent(camera)}`,
        { method: 'POST', body: form },
      );
      if (!response.ok) throw new Error((await response.json()).detail || 'Upload failed');
      const uploaded = await response.json();

      let job;
      do {
        await new Promise((resolve) => window.setTimeout(resolve, 1000));
        const statusResponse = await fetch(`${API_URL}/api/jobs/${uploaded.job_id}`);
        if (!statusResponse.ok) throw new Error('Could not read processing status');
        job = await statusResponse.json();
      } while (job.status === 'queued' || job.status === 'processing');

      if (job.status !== 'complete') throw new Error(job.error || 'Processing failed');
      onProcessed(job);
      onClose();
    } catch (error) {
      window.alert(error.message || 'Upload failed');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="upload-modal" role="dialog" aria-modal="true" aria-labelledby="upload-title">
        <div className="modal-heading">
          <div className="modal-icon"><Icon name="upload" size={18} /></div>
          <div><h2 id="upload-title">Upload &amp; AI processing</h2><p>Add footage and configure your analysis.</p></div>
          <button className="icon-button modal-close" onClick={onClose} aria-label="Close upload dialog"><Icon name="close" size={17} /></button>
        </div>
        <button
          className={`drop-zone ${file ? 'has-file' : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            handleFiles(event.dataTransfer.files);
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept="video/*"
            onChange={(event) => handleFiles(event.target.files)}
            hidden
          />
          <span className="drop-icon"><Icon name={file ? 'check' : 'upload'} size={18} /></span>
          <strong>{file ? file.name : 'Drop a video here or browse files'}</strong>
          <span>{file ? `${(file.size / (1024 * 1024)).toFixed(1)} MB · Ready to process` : 'MP4, MOV or AVI · up to 2 GB'}</span>
        </button>
        <div className="form-field">
          <label htmlFor="camera-select">Camera / source</label>
          <select id="camera-select" value={camera} onChange={(event) => setCamera(event.target.value)}>
            <option>North entrance · Camera 04</option>
            <option>Main concourse · Camera 02</option>
            <option>Parking lot · Camera 07</option>
            <option>Upload as a new camera</option>
          </select>
        </div>
        <div className="processing-settings">
          <div className="setting-title"><span>AI configuration</span><span className="settings-badge">Recommended</span></div>
          <div className="setting-row"><div><strong>Person detection</strong><span>Identify people and appearances</span></div><div className="toggle on"><i /></div></div>
          <div className="setting-row"><div><strong>Face matching</strong><span>Find appearances across cameras</span></div><div className="toggle on"><i /></div></div>
          <div className="quality-control">
            <div className="quality-label"><span>Detection confidence</span><strong>{quality}%</strong></div>
            <input aria-label="Detection confidence" type="range" min="50" max="99" value={quality} onChange={(event) => setQuality(event.target.value)} />
            <div className="range-labels"><span>More detections</span><span>Higher accuracy</span></div>
          </div>
        </div>
        <div className="modal-footer">
          <span className="secure-note"><span className="secure-dot" />Your footage is encrypted</span>
          <div><button className="button button-quiet" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={!file || processing} onClick={submit}>{processing ? 'Starting…' : 'Start processing'}<Icon name="chevron" size={14} /></button></div>
        </div>
      </section>
    </div>
  );
}

function App() {
  const [activeNav, setActiveNav] = useState('Investigation');
  const [modalOpen, setModalOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedPerson, setSelectedPerson] = useState('P-018');
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeFilter, setTimeFilter] = useState('All footage');
  const [showAllPeople, setShowAllPeople] = useState(false);
  const [notice, setNotice] = useState('');
  const [currentJob, setCurrentJob] = useState(null);

  const visiblePeople = useMemo(() => {
    const filtered = people.filter((person) =>
      `${person.name} ${person.id} ${person.location} ${person.outfit}`.toLowerCase().includes(query.toLowerCase()),
    );
    return showAllPeople ? filtered : filtered.slice(0, 3);
  }, [query, showAllPeople]);

  const selectPerson = (id) => {
    setSelectedPerson(id);
    setNotice(`${id} selected in the investigation`);
    window.setTimeout(() => setNotice(''), 2400);
  };

  return (
    <div className="app-shell">
      <Sidebar active={activeNav} setActive={setActiveNav} />
      <main className="main-area">
        <Header onUpload={() => setModalOpen(true)} active={activeNav} />
        <div className="page-content">
          <section className="page-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-mark" />VIDEO INTELLIGENCE PLATFORM</div>
              <h1>Video Investigation <span>&amp;</span> Human Search</h1>
              <p>Search, investigate, and understand activity across your camera network.</p>
            </div>
            <div className="heading-actions">
              <button className="button button-quiet export-button" onClick={() => setNotice('Investigation report is ready to export')}><Icon name="chart" size={14} /> Export report</button>
              <button className="button button-primary" onClick={() => setModalOpen(true)}><Icon name="upload" size={14} /> Upload footage</button>
            </div>
          </section>
          <section className="metrics-grid" aria-label="Investigation overview">
            <Metric label="People detected" value={currentJob?.summary?.total_detections ?? '142'} detail={currentJob ? 'In processed footage' : 'Across all cameras'} icon="users" />
            <Metric label="Unique appearances" value={currentJob?.summary?.unique_tracks ?? '289'} detail={currentJob ? 'OCSort tracks' : 'In this investigation'} icon="scan" />
            <Metric label="Average dwell time" value="02m 45s" detail="Across monitored zones" icon="clock" />
            <Metric label="Footage analyzed" value="18m 30s" detail="of 24m 12s total" icon="camera" />
          </section>
          <div className="section-title-row">
            <div><h2>Investigation workspace</h2><span className="section-subtitle">Review footage and explore detected people</span></div>
            <div className="workspace-tools">
              <div className="search-field"><Icon name="search" size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search people, locations…" aria-label="Search people or locations" /><kbd>⌘ K</kbd></div>
              <button className="button button-outline filter-button" onClick={() => setTimeFilter(timeFilter === 'All footage' ? 'Last 30 min' : 'All footage')}><Icon name="filter" size={14} />{timeFilter}</button>
            </div>
          </div>
          <section className="workspace-grid">
            <div className="panel footage-panel">
              <div className="panel-header">
                <div><div className="panel-title">Footage review <span className="live-pill"><i />LIVE ANALYSIS</span></div><div className="panel-subtitle">North entrance · Camera 04</div></div>
                <button className="icon-button" aria-label="More footage actions"><Icon name="more" size={17} /></button>
              </div>
              <div className="video-frame">
                {currentJob?.status === 'complete' ? (
                  <video
                    className="processed-video"
                    src={`${API_URL}${currentJob.video_url}`}
                    controls
                    playsInline
                    aria-label="Processed annotated footage"
                  />
                ) : <Scene />}
              </div>
              <div className="video-controls">
                <div className="playback-row">
                  <button className="play-button" aria-label={isPlaying ? 'Pause video' : 'Play video'} onClick={() => setIsPlaying(!isPlaying)}><Icon name={isPlaying ? 'pause' : 'play'} size={16} /></button>
                  <span className="video-time">{isPlaying ? '00:12:35' : '00:12:34'} <span>/ 00:24:12</span></span>
                  <div className="control-spacer" />
                  <span className="playback-speed">1×</span>
                  <button className="icon-button sound-button" aria-label="Volume"><Icon name="volume" size={16} /></button>
                  <button className="icon-button" aria-label="Video options"><Icon name="more" size={17} /></button>
                </div>
                <div className="timeline">
                  <div className="timeline-track"><i /><span className="timeline-marker" /><span className="timeline-marker marker-two" /></div>
                  <div className="timeline-ticks"><span>00:00</span><span>00:06</span><span>00:12</span><span>00:18</span><span>00:24</span></div>
                </div>
                <div className="video-meta-row"><span><span className="meta-dot" />3 people detected in this frame</span><span>May 24, 2024 · 2:32 PM</span></div>
              </div>
              <div className="camera-strip">
                <div className="strip-title"><span>CAMERA TIMELINE</span><button onClick={() => setNotice('Showing all available cameras')}>View all cameras <Icon name="chevron" size={12} /></button></div>
                <div className="camera-items">
                  <button className="camera-item active"><span className="camera-thumb thumb-one"><span className="live-dot" /></span><span><strong>North entrance</strong><small>CAM 04 · 2:32 PM</small></span><i className="camera-active-dot" /></button>
                  <button className="camera-item" onClick={() => setNotice('Camera 02 selected')}><span className="camera-thumb thumb-two" /><span><strong>Main concourse</strong><small>CAM 02 · 2:28 PM</small></span></button>
                  <button className="camera-item" onClick={() => setNotice('Camera 07 selected')}><span className="camera-thumb thumb-three" /><span><strong>East corridor</strong><small>CAM 07 · 2:21 PM</small></span></button>
                </div>
              </div>
            </div>
            <div className="panel people-panel">
              <div className="panel-header people-header">
                <div><div className="panel-title">Detected people <span className="people-count">12</span></div><div className="panel-subtitle">People found in this footage</div></div>
                <button className="view-toggle" aria-label="Gallery view"><Icon name="grid" size={15} /></button>
              </div>
              <div className="people-toolbar"><span>Best matches</span><button onClick={() => setShowAllPeople(!showAllPeople)}>{showAllPeople ? 'Show less' : 'Sort: confidence'} <span>⌄</span></button></div>
              <div className="people-list">
                {visiblePeople.length ? visiblePeople.map((person) => <PersonCard key={person.id} person={person} selected={selectedPerson === person.id} onSelect={selectPerson} />) : <div className="empty-search"><Icon name="search" size={20} /><strong>No people found</strong><span>Try a different name or location.</span></div>}
              </div>
              <button className="all-people-button" onClick={() => setShowAllPeople(!showAllPeople)}>{showAllPeople ? 'Show top matches' : 'View all 12 detected people'}<Icon name="chevron" size={14} /></button>
            </div>
          </section>
          <section className="bottom-insight">
            <div className="insight-icon"><Icon name="scan" size={16} /></div>
            <div className="insight-copy"><strong>AI insight</strong><span>Person #018 appeared in 3 camera zones within 6 minutes.</span></div>
            <button onClick={() => setNotice('Cross-camera movement details opened')}>View movement <Icon name="chevron" size={13} /></button>
            <span className="insight-time">2 min ago</span>
          </section>
          <footer className="page-footer"><span>Vigil Intelligence <span className="footer-separator">·</span> Investigation ID <strong>INV-2024-0524</strong></span><span><span className="footer-live" />Processing complete <span className="footer-separator">·</span> Updated just now</span></footer>
        </div>
      </main>
      {modalOpen && (
        <UploadModal
          onClose={() => setModalOpen(false)}
          onProcessed={(job) => {
            setCurrentJob(job);
            setNotice(`CPU processing complete: ${job.summary.unique_tracks} tracks found`);
          }}
        />
      )}
      {notice && <div className="toast"><span className="toast-check"><Icon name="check" size={13} /></span>{notice}</div>}
    </div>
  );
}

export default App;
