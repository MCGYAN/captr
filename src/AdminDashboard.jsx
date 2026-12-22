import { useState } from 'react'
import { BrandName } from './ui'
import {
  AlertTriangle,
  BarChart3,
  Check,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  LifeBuoy,
  Users,
  UserCheck,
  WifiOff,
  History,
} from 'lucide-react'

const MENU = [
  ['overview', 'Overview', LayoutDashboard],
  ['applications', 'Leader applications', ClipboardList],
  ['groups', 'Groups', Users],
  ['officers', 'Field officers', UserCheck],
  ['users', 'Users and onboarding', BarChart3],
  ['records', 'Records to review', AlertTriangle],
  ['support', 'Support requests', LifeBuoy],
  ['training', 'Training', GraduationCap],
  ['decisions', 'Recent decisions', History],
]

const GROUPS = [
  ['Afram Plains Farmers Group', 'Joseph Owusu', 'Afram Plains', 120, 'Active', 'Completed'],
  ['Nkoranza Maize Growers', 'Ama Serwaa', 'Nkoranza', 86, 'Active', 'Completed'],
  ['Techiman Market Traders', 'Kofi Mensah', 'Techiman', 54, 'Active', 'In progress'],
  ['Ejura Cassava Growers', 'Yaa Asantewaa', 'Ejura', 31, 'Needs support', 'Not started'],
]

const OFFICERS = [
  ['Kwame', 'Afram Plains', 4, 'On schedule'],
  ['Abena', 'Nkoranza', 3, 'On schedule'],
  ['Kojo', 'Ejura', 2, 'Needs support'],
]

function statusLabel(status) {
  return {
    waiting: 'Waiting for review',
    approved: 'Approved',
    rejected: 'Not approved',
    more: 'More information requested',
  }[status] || status
}

function statusClass(status) {
  if (status === 'approved') return 'saved'
  if (status === 'rejected') return 'owed'
  return 'wait'
}

function Bar({ label, value, max }) {
  return (
    <div className="admin-bar-row">
      <div className="admin-bar-label">
        <span>{label}</span>
        <strong>{value.toLocaleString('en-GH')}</strong>
      </div>
      <div className="admin-bar-track" aria-hidden="true">
        <div className="admin-bar-fill" style={{ width: `${Math.max(4, (value / max) * 100)}%` }} />
      </div>
    </div>
  )
}

export default function AdminDashboard({ data, decideApplication, changeView, restart, officerChecks }) {
  const [page, setPage] = useState('overview')
  const [menuOpen, setMenuOpen] = useState(false)
  const waiting = data.leaderApplications.filter((item) => item.status === 'waiting').length
  const decided = data.leaderApplications.filter((item) => item.status !== 'waiting')
  const openSupport = 5 + data.helpRequests.length
  const title = MENU.find(([id]) => id === page)?.[1] || 'Overview'

  const openPage = (id) => {
    setPage(id)
    setMenuOpen(false)
  }

  const applicationTable = (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Group</th>
            <th>Applicant</th>
            <th>Area</th>
            <th>Contact</th>
            <th>Field officer check</th>
            <th>Status</th>
            <th>Decision</th>
          </tr>
        </thead>
        <tbody>
          {data.leaderApplications.map((item) => (
            <tr key={item.id}>
              <td><strong>{item.group}</strong></td>
              <td>{item.name}</td>
              <td>{item.area}</td>
              <td>{item.contact || '024 000 0000'}</td>
              <td>{officerChecks?.[item.id] || (item.id === 'a1' ? 'Checked by field officer' : 'Not checked yet')}</td>
              <td><span className={`tag ${statusClass(item.status)}`}>{statusLabel(item.status)}</span></td>
              <td>
                {item.status === 'waiting' || item.status === 'more' ? (
                  <div className="admin-row-actions">
                    <button type="button" className="admin-btn primary" onClick={() => decideApplication(item.id, 'approved')}>Approve</button>
                    <button type="button" className="admin-btn" onClick={() => decideApplication(item.id, 'more')}>Ask for more information</button>
                    <button type="button" className="admin-btn" onClick={() => decideApplication(item.id, 'rejected')}>Do not approve</button>
                  </div>
                ) : (
                  <span className="admin-muted">Decision recorded</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  return (
    <div className="admin-app">
      <header className="admin-topbar">
        <div className="admin-brand">
          <button type="button" className="admin-menu-toggle" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
            {menuOpen ? 'Hide menu' : 'Menu'}
          </button>
          <BrandName light />
          <span className="admin-area">Administration</span>
        </div>
        <div className="admin-top-actions">
          <span className="admin-staff">Signed in: LbH office staff</span>
          <label className="admin-view-label" htmlFor="admin-view">View as</label>
          <select id="admin-view" className="admin-view-select" value="admin" onChange={(event) => changeView(event.target.value)}>
            <option value="owner">Business owner</option>
            <option value="leader">Cooperative leader</option>
            <option value="officer">Field officer</option>
            <option value="admin">CAPTR administration</option>
          </select>
          <button type="button" className="admin-btn light" onClick={restart}>Restart demo</button>
        </div>
      </header>

      <div className="admin-body">
        <nav className={`admin-sidebar${menuOpen ? ' open' : ''}`} aria-label="Administration menu">
          {MENU.map(([id, label, Icon]) => (
            <button key={id} type="button" className="admin-menu-item" aria-current={page === id ? 'page' : undefined} onClick={() => openPage(id)}>
              <Icon size={20} aria-hidden="true" />
              <span>{label}</span>
              {id === 'applications' && waiting > 0 && <span className="admin-count" aria-label={`${waiting} waiting`}>{waiting}</span>}
              {id === 'support' && <span className="admin-count" aria-label={`${openSupport} open`}>{openSupport}</span>}
            </button>
          ))}
        </nav>

        <main className="admin-content">
          <div className="admin-page-head">
            <div>
              <h1>{title}</h1>
              <p>CAPTR programme operations for LbH staff</p>
            </div>
            <span className="admin-sample">Sample data for the demonstration</span>
          </div>

          {page === 'overview' && (
            <>
              <section className="admin-cards" aria-label="Summary">
                <button type="button" className="admin-card" onClick={() => openPage('users')}><span>People signed up</span><strong>1,248</strong></button>
                <button type="button" className="admin-card" onClick={() => openPage('users')}><span>Saved a first record</span><strong>936</strong></button>
                <button type="button" className="admin-card" onClick={() => openPage('groups')}><span>Active groups</span><strong>42</strong></button>
                <button type="button" className="admin-card" onClick={() => openPage('applications')}><span>Leader requests waiting</span><strong>{waiting}</strong></button>
              </section>

              <div className="admin-columns">
                <section className="admin-panel">
                  <h2>How people are using CAPTR</h2>
                  <Bar label="Heard about CAPTR" value={3410} max={3410} />
                  <Bar label="Signed up" value={1248} max={3410} />
                  <Bar label="Saved a first record" value={936} max={3410} />
                  <Bar label="Returned to record again" value={612} max={3410} />
                </section>
                <section className="admin-panel">
                  <h2>Where people signed up from</h2>
                  <Bar label="Invited by a group" value={540} max={540} />
                  <Bar label="Helped by a field officer" value={418} max={540} />
                  <Bar label="Invited by another user" value={176} max={540} />
                  <Bar label="Joined on their own" value={114} max={540} />
                </section>
              </div>

              <section className="admin-panel">
                <h2>Needs attention</h2>
                <div className="admin-attention">
                  <button type="button" onClick={() => openPage('applications')}>
                    <ClipboardList size={24} aria-hidden="true" />
                    <span><strong>{waiting}</strong> {waiting === 1 ? 'leader request waiting' : 'leader requests waiting'} for review</span>
                  </button>
                  <button type="button" onClick={() => openPage('records')}>
                    <AlertTriangle size={24} aria-hidden="true" />
                    <span><strong>6</strong> records with unusual amounts</span>
                  </button>
                  <button type="button" onClick={() => openPage('records')}>
                    <WifiOff size={24} aria-hidden="true" />
                    <span><strong>18</strong> shared records waiting for internet</span>
                  </button>
                  <button type="button" onClick={() => openPage('support')}>
                    <LifeBuoy size={24} aria-hidden="true" />
                    <span><strong>{openSupport}</strong> open support requests</span>
                  </button>
                  <button type="button" onClick={() => openPage('officers')}>
                    <UserCheck size={24} aria-hidden="true" />
                    <span><strong>1</strong> field team needing support</span>
                  </button>
                </div>
              </section>

              <section className="admin-panel">
                <div className="admin-panel-head">
                  <h2>Leader applications</h2>
                  <button type="button" className="admin-link" onClick={() => openPage('applications')}>See all leader applications</button>
                </div>
                {applicationTable}
              </section>
            </>
          )}

          {page === 'applications' && (
            <section className="admin-panel">
              <h2>Leader approval queue</h2>
              <p className="admin-muted">A field officer checks the group. An authorized LbH reviewer makes the decision. Only an approved leader receives the group tools.</p>
              {applicationTable}
            </section>
          )}

          {page === 'groups' && (
            <section className="admin-panel">
              <h2>Cooperatives</h2>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr><th>Group</th><th>Leader</th><th>Area</th><th>Members</th><th>Activity</th><th>Training</th></tr>
                  </thead>
                  <tbody>
                    {GROUPS.map(([name, leader, area, members, activity, training]) => (
                      <tr key={name}>
                        <td><strong>{name}</strong></td>
                        <td>{leader}</td>
                        <td>{area}</td>
                        <td>{members}</td>
                        <td><span className={`tag ${activity === 'Active' ? 'saved' : 'wait'}`}>{activity}</span></td>
                        <td>{training}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="admin-muted">Group activity is shown without members’ private sales, spending or personal balances.</p>
            </section>
          )}

          {page === 'officers' && (
            <section className="admin-panel">
              <h2>Field officer assignments</h2>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr><th>Field officer</th><th>Area</th><th>Assigned groups</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {OFFICERS.map(([name, area, groups, status]) => (
                      <tr key={name}>
                        <td><strong>{name}</strong></td>
                        <td>{area}</td>
                        <td>{groups}</td>
                        <td><span className={`tag ${status === 'On schedule' ? 'saved' : 'wait'}`}>{status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {page === 'users' && (
            <div className="admin-columns">
              <section className="admin-panel">
                <h2>Onboarding progress</h2>
                <Bar label="Heard about CAPTR" value={3410} max={3410} />
                <Bar label="Signed up" value={1248} max={3410} />
                <Bar label="Saved a first record" value={936} max={3410} />
                <Bar label="Returned to record again" value={612} max={3410} />
                <Bar label="Looked at a service or opportunity" value={97} max={3410} />
              </section>
              <section className="admin-panel">
                <h2>Where people get stuck</h2>
                <ul className="admin-list">
                  <li><span>Stopped during signup</span><strong>184</strong></li>
                  <li><span>Signed up but no first record yet</span><strong>312</strong></li>
                  <li><span>Saved a first record and did not return</span><strong>324</strong></li>
                </ul>
                <h2>Signup source</h2>
                <Bar label="Invited by a group" value={540} max={540} />
                <Bar label="Helped by a field officer" value={418} max={540} />
                <Bar label="Invited by another user" value={176} max={540} />
                <Bar label="Joined on their own" value={114} max={540} />
              </section>
            </div>
          )}

          {page === 'records' && (
            <div className="admin-columns">
              <section className="admin-panel">
                <h2>Records that need review</h2>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead><tr><th>Record</th><th>Reason</th><th>Evidence</th><th>Status</th></tr></thead>
                    <tbody>
                      <tr><td>Sale of maize</td><td>Unusual amount</td><td>Self-reported</td><td><span className="tag wait">User asked to check</span></td></tr>
                      <tr><td>Purchase of fertilizer</td><td>Possible duplicate</td><td>Digitally supported</td><td><span className="tag wait">Needs review</span></td></tr>
                      <tr><td>Sale of tomatoes</td><td>Unusual quantity</td><td>Self-reported</td><td><span className="tag wait">User asked to check</span></td></tr>
                    </tbody>
                  </table>
                </div>
                <p className="admin-muted">6 records are flagged in total. Only records that users allowed to share appear here.</p>
              </section>
              <section className="admin-panel">
                <h2>Records waiting to be sent</h2>
                <div className="admin-card static"><span>Shared records waiting for internet</span><strong>18</strong></div>
                <p className="admin-muted">These are records that users allowed to share. Private records stay on the user’s phone.</p>
              </section>
            </div>
          )}

          {page === 'support' && (
            <section className="admin-panel">
              <h2>Open support requests</h2>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>Person</th><th>Request</th><th>Assigned to</th><th>Status</th></tr></thead>
                  <tbody>
                    <tr><td>Ama Mensah</td><td>How to record a sale</td><td>Kwame</td><td><span className="tag wait">Open</span></td></tr>
                    <tr><td>Yaw Boateng</td><td>Joining a group</td><td>Kwame</td><td><span className="tag wait">Open</span></td></tr>
                    <tr><td>Akosua Frimpong</td><td>Correct a mistake in a record</td><td>Abena</td><td><span className="tag wait">Open</span></td></tr>
                    <tr><td>Kofi Asante</td><td>I forgot my PIN or lost my phone</td><td>Kojo</td><td><span className="tag wait">Open</span></td></tr>
                    <tr><td>Abena Osei</td><td>A problem with my group</td><td>Abena</td><td><span className="tag wait">Open</span></td></tr>
                    {data.helpRequests.map((item) => (
                      <tr key={item.id}><td>{data.profileDetails.fullName}</td><td>{item.topic}</td><td>Not assigned yet</td><td><span className="tag wait">Open</span></td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {page === 'training' && (
            <section className="admin-panel">
              <h2>Training progress</h2>
              <div className="admin-card static"><span>Groups that completed record keeping training</span><strong>28 of 42</strong></div>
              <Bar label="Groups completed" value={28} max={42} />
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>Group</th><th>Training</th></tr></thead>
                  <tbody>
                    {GROUPS.map(([name, , , , , training]) => (
                      <tr key={name}><td><strong>{name}</strong></td><td><span className={`tag ${training === 'Completed' ? 'saved' : 'wait'}`}>{training}</span></td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {page === 'decisions' && (
            <section className="admin-panel">
              <h2>Record of decisions</h2>
              {decided.length === 0 ? (
                <p className="admin-muted">No decisions yet. Decisions on leader applications will appear here.</p>
              ) : (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead><tr><th>Group</th><th>Applicant</th><th>Decision</th><th>Decided by</th></tr></thead>
                    <tbody>
                      {decided.map((item) => (
                        <tr key={item.id}>
                          <td><strong>{item.group}</strong></td>
                          <td>{item.name}</td>
                          <td><span className={`tag ${statusClass(item.status)}`}>{item.status === 'approved' && <Check size={14} aria-hidden="true" />}{statusLabel(item.status)}</span></td>
                          <td>LbH office staff</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  )
}
