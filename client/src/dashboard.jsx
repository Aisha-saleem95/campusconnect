
import { useEffect, useState } from 'react'
import './Dashboard.css'

const API_URL = 'http://localhost:5000/api'

function getSavedData(key, fallback) {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : fallback
  } catch {
    return fallback
  }
}

function getAuthHeaders() {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${localStorage.getItem('token')}`,
  }
}

function Dashboard() {
  const [student, setStudent] = useState(() =>
    getSavedData('student', null)
  )

  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [profileName, setProfileName] = useState(student?.name || '')
  const [profileEmail, setProfileEmail] = useState(student?.email || '')
  const [profileUniversity, setProfileUniversity] = useState(
    student?.university || ''
  )
  const [profileLoading, setProfileLoading] = useState(false)

  // Community posts
  const [posts, setPosts] = useState([])
  const [postText, setPostText] = useState('')
  const [editingPostId, setEditingPostId] = useState(null)

  // Events from MongoDB
  const [events, setEvents] = useState([])
  const [eventLoading, setEventLoading] = useState(false)

  // New event form
  const [eventTitle, setEventTitle] = useState('')
  const [eventDescription, setEventDescription] = useState('')
  const [eventDate, setEventDate] = useState('')
  const [eventTime, setEventTime] = useState('')
  const [eventLocation, setEventLocation] = useState('')

  // Load community posts
  async function loadPosts() {
    try {
      const response = await fetch(`${API_URL}/posts`)

      if (!response.ok) {
        throw new Error('Unable to load community posts.')
      }

      const data = await response.json()

      setPosts(
        data.map((post) => ({
          id: post._id,
          userId: post.userId,
          author: post.author,
          text: post.text,
          date: new Date(post.createdAt).toLocaleString(),
          likes: post.likes || 0,
          liked: (post.likedBy || []).some(
            (id) => String(id?._id || id) === String(student?.id)
          ),
        }))
      )
    } catch (error) {
      console.error('Posts loading error:', error)
    }
  }

  // Load events from MongoDB
  async function loadEvents() {
    try {
      setEventLoading(true)

      const response = await fetch(`${API_URL}/events`)

      if (!response.ok) {
        throw new Error('Unable to load campus events.')
      }

      const data = await response.json()
      setEvents(data)
    } catch (error) {
      console.error('Events loading error:', error)
    } finally {
      setEventLoading(false)
    }
  }

  useEffect(() => {
    loadPosts()
    loadEvents()
  }, [])

  // Create or update a community post
  async function handleCreatePost() {
    if (!postText.trim()) {
      alert('Please write something before publishing.')
      return
    }

    try {
      const isEditing = editingPostId !== null

      const response = await fetch(
        isEditing
          ? `${API_URL}/posts/${editingPostId}`
          : `${API_URL}/posts`,
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({
            text: postText.trim(),
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to save post.')
      }

      setPostText('')
      setEditingPostId(null)
      await loadPosts()
    } catch (error) {
      alert(error.message)
    }
  }

  // Edit a post
  function handleEditPost(postId) {
    const selectedPost = posts.find((post) => post.id === postId)

    if (!selectedPost) return

    setPostText(selectedPost.text)
    setEditingPostId(postId)

    document.getElementById('post-box')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }

  // Cancel post editing
  function handleCancelEdit() {
    setEditingPostId(null)
    setPostText('')
  }

  // Delete a post
  async function handleDeletePost(postId) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this post?'
    )

    if (!confirmed) return

    try {
      const response = await fetch(`${API_URL}/posts/${postId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete post.')
      }

      if (editingPostId === postId) {
        handleCancelEdit()
      }

      await loadPosts()
    } catch (error) {
      alert(error.message)
    }
  }

  // Like or unlike a post
  async function handleLikePost(postId) {
    try {
      const response = await fetch(`${API_URL}/posts/${postId}/like`, {
        method: 'PUT',
        headers: getAuthHeaders(),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to like post.')
      }

      await loadPosts()
    } catch (error) {
      alert(error.message)
    }
  }

  // Create a new event
  async function handleCreateEvent(event) {
    event.preventDefault()

    if (
      !eventTitle.trim() ||
      !eventDescription.trim() ||
      !eventDate ||
      !eventTime ||
      !eventLocation.trim()
    ) {
      alert('Please fill in all event fields.')
      return
    }

    try {
      const response = await fetch(`${API_URL}/events`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          title: eventTitle.trim(),
          description: eventDescription.trim(),
          date: eventDate,
          time: eventTime,
          location: eventLocation.trim(),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to create event.')
      }

      setEventTitle('')
      setEventDescription('')
      setEventDate('')
      setEventTime('')
      setEventLocation('')

      await loadEvents()

      alert('Event created successfully!')
    } catch (error) {
      alert(error.message)
    }
  }

  // Register for an event
  async function handleRegisterEvent(eventId) {
    try {
      const response = await fetch(
        `${API_URL}/events/${eventId}/register`,
        {
          method: 'POST',
          headers: getAuthHeaders(),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to register for event.')
      }

      await loadEvents()
      alert('Successfully registered for this event!')
    } catch (error) {
      alert(error.message)
    }
  }

  // Check whether current student is registered
  function isStudentRegistered(event) {
    return (event.registeredUsers || []).some(
      (userId) => String(userId?._id || userId) === String(student?.id)
    )
  }

  // Save profile to MongoDB
  async function handleSaveProfile() {
    if (
      !profileName.trim() ||
      !profileEmail.trim() ||
      !profileUniversity.trim()
    ) {
      alert('Please fill in all profile fields.')
      return
    }

    try {
      setProfileLoading(true)

      const response = await fetch(`${API_URL}/auth/profile`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          name: profileName.trim(),
          email: profileEmail.trim(),
          university: profileUniversity.trim(),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update profile.')
      }

      const updatedStudent = {
        ...student,
        ...data.user,
      }

      setStudent(updatedStudent)

      localStorage.setItem(
        'student',
        JSON.stringify(updatedStudent)
      )

      setProfileName(updatedStudent.name)
      setProfileEmail(updatedStudent.email)
      setProfileUniversity(updatedStudent.university)

      setIsEditingProfile(false)

      alert('Profile updated successfully!')
    } catch (error) {
      console.error('Profile update error:', error)
      alert(error.message)
    } finally {
      setProfileLoading(false)
    }
  }

  // Logout
  function handleLogout() {
    const confirmed = window.confirm(
      'Are you sure you want to log out?'
    )

    if (!confirmed) return

    localStorage.removeItem('token')
    localStorage.removeItem('student')
    window.location.reload()
  }

  return (
    <div className="dashboard">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2 className="brand">CampusConnect</h2>

        <p className="sidebar-tagline">
          Your Student Community
        </p>

        <nav>
          <a href="#home">Dashboard</a>
          <a href="#community">Community</a>
          <a href="#events">Campus Events</a>
          <a href="#resources">Resources</a>
          <a href="#profile">My Profile</a>
        </nav>

        <button
          type="button"
          className="logout-btn"
          onClick={handleLogout}
        >
          Log Out
        </button>
      </aside>

      {/* Main Dashboard */}
      <main className="dashboard-main">

        {/* Header */}
        <header className="dashboard-header" id="home">
          <div>
            <p className="eyebrow">STUDENT DASHBOARD</p>

            <h1>
              Welcome{student?.name ? `, ${student.name}` : ''}!
            </h1>

            <p>Your campus life, all in one place.</p>
          </div>

          <div className="student-avatar">
            {student?.name
              ? student.name.charAt(0).toUpperCase()
              : 'S'}
          </div>
        </header>

        {/* Welcome Card */}
        <section className="welcome-card">
          <div>
            <p className="eyebrow">
              YOUR CAMPUS. YOUR COMMUNITY.
            </p>

            <h2>Connect. Learn. Grow.</h2>

            <p>
              Meet fellow students, discover campus events,
              and explore learning resources.
            </p>
          </div>
        </section>

        {/* Dashboard Statistics */}
        <section className="stats-grid">
          <article className="stat-card">
            <h3>Community</h3>
            <p>{posts.length} Community Posts</p>
          </article>

          <article className="stat-card">
            <h3>Campus Events</h3>
            <p>{events.length} Events</p>
          </article>

          <article className="stat-card">
            <h3>My Registrations</h3>
            <p>
              {events.filter(isStudentRegistered).length} Registered Events
            </p>
          </article>
        </section>

        {/* Student Community */}
        <section className="content-section" id="community">

          <div className="section-heading">
            <div>
              <h2>Student Community</h2>
              <p>Share ideas and connect with students.</p>
            </div>
          </div>

          {/* Create Post */}
          <div className="post-create-card" id="post-box">
            <h3>
              {editingPostId !== null
                ? 'Edit Your Post'
                : 'Share with Your Community'}
            </h3>

            <textarea
              placeholder="What's on your mind?"
              value={postText}
              onChange={(event) => setPostText(event.target.value)}
              rows={4}
              maxLength={1000}
            />

            <p className="character-count">
              {postText.length}/1000 characters
            </p>

            <div className="post-form-actions">
              <button
                type="button"
                className="primary-btn"
                onClick={handleCreatePost}
              >
                {editingPostId !== null ? 'Update Post' : 'Publish Post'}
              </button>

              {editingPostId !== null && (
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={handleCancelEdit}
                >
                  Cancel
                </button>
              )}
            </div>
          </div>

          {/* Community Posts */}
          <div className="community-posts">
            <h3>Community Posts</h3>

            {posts.length === 0 ? (
              <div className="empty-state">
                <p>
                  No posts yet. Be the first to share something!
                </p>
              </div>
            ) : (
              posts.map((post) => (
                <article className="community-post" key={post.id}>
                  <div className="post-author">
                    <div className="post-avatar">
                      {post.author?.charAt(0).toUpperCase() || 'S'}
                    </div>

                    <div>
                      <h4>{post.author}</h4>
                      <small>{post.date}</small>
                    </div>
                  </div>

                  <p className="post-content">{post.text}</p>

                  <div className="post-actions">
                    <button
                      type="button"
                      className={post.liked ? 'like-btn liked' : 'like-btn'}
                      onClick={() => handleLikePost(post.id)}
                    >
                      {post.liked ? 'Liked' : 'Like'} ({post.likes || 0})
                    </button>

                    {String(post.userId?._id || post.userId) ===
                      String(student?.id) && (
                      <>
                        <button
                          type="button"
                          className="edit-btn"
                          onClick={() => handleEditPost(post.id)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete-btn"
                          onClick={() => handleDeletePost(post.id)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        </section>

        {/* Campus Events */}
        <section className="content-section" id="events">

          <div className="section-heading">
            <div>
              <h2>Campus Events</h2>
              <p>Discover events and register for activities.</p>
            </div>
          </div>

          {/* Create Event Form */}
          <div className="post-create-card">
            <h3>Create a Campus Event</h3>

            <form onSubmit={handleCreateEvent}>
              <label>Event Title</label>
              <input
                type="text"
                placeholder="Enter event title"
                value={eventTitle}
                onChange={(event) => setEventTitle(event.target.value)}
                required
              />

              <label>Description</label>
              <textarea
                placeholder="Describe your event"
                value={eventDescription}
                onChange={(event) => setEventDescription(event.target.value)}
                rows={3}
                required
              />

              <label>Event Date</label>
              <input
                type="date"
                value={eventDate}
                onChange={(event) => setEventDate(event.target.value)}
                required
              />

              <label>Event Time</label>
              <input
                type="time"
                value={eventTime}
                onChange={(event) => setEventTime(event.target.value)}
                required
              />

              <label>Location</label>
              <input
                type="text"
                placeholder="Enter event location"
                value={eventLocation}
                onChange={(event) => setEventLocation(event.target.value)}
                required
              />

              <div className="post-form-actions">
                <button type="submit" className="primary-btn">
                  Create Event
                </button>
              </div>
            </form>
          </div>

          {/* Events from Database */}
          <div className="events-grid">
            {eventLoading ? (
              <p>Loading events...</p>
            ) : events.length === 0 ? (
              <div className="empty-state">
                <p>No campus events available yet. Create the first event.</p>
              </div>
            ) : (
              events.map((event) => {
                const isRegistered = isStudentRegistered(event)

                return (
                  <article className="event-card" key={event._id}>
                    <span className="event-category">
                      Campus Event
                    </span>

                    <h3>{event.title}</h3>

                    <p className="event-description">
                      {event.description}
                    </p>

                    <div className="event-details">
                      <p>Date: {event.date}</p>
                      <p>Time: {event.time}</p>
                      <p>Location: {event.location}</p>
                      <p>
                        Registrations: {event.registeredUsers?.length || 0}
                      </p>
                    </div>

                    <button
                      type="button"
                      className={
                        isRegistered ? 'registered-btn' : 'primary-btn'
                      }
                      onClick={() => handleRegisterEvent(event._id)}
                      disabled={isRegistered}
                    >
                      {isRegistered ? 'Already Registered' : 'Register Now'}
                    </button>
                  </article>
                )
              })
            )}
          </div>
        </section>

        {/* Study Resources */}
        <section className="content-section" id="resources">

          <div className="section-heading">
            <div>
              <h2>Study Resources</h2>
              <p>
                Explore learning materials and improve your skills.
              </p>
            </div>
          </div>

          <div className="resources-grid">

            <article className="resource-card">
              <h3>Programming</h3>
              <p>
                Learn programming fundamentals and coding skills.
              </p>
              <span className="resource-label">
                Beginner Friendly
              </span>
              <a
                href="https://www.freecodecamp.org/learn/"
                target="_blank"
                rel="noreferrer"
              >
                Open Resource
              </a>
            </article>

            <article className="resource-card">
              <h3>Data Science</h3>
              <p>
                Explore data analysis and machine learning tutorials.
              </p>
              <span className="resource-label">
                Online Learning
              </span>
              <a
                href="https://www.kaggle.com/learn"
                target="_blank"
                rel="noreferrer"
              >
                Open Resource
              </a>
            </article>

            <article className="resource-card">
              <h3>Study Notes</h3>
              <p>
                Explore educational tutorials and academic references.
              </p>
              <span className="resource-label">
                Study Material
              </span>
              <a
                href="https://www.w3schools.com/"
                target="_blank"
                rel="noreferrer"
              >
                Open Resource
              </a>
            </article>

            <article className="resource-card">
              <h3>Web Development</h3>
              <p>
                Learn HTML, CSS and JavaScript development.
              </p>
              <span className="resource-label">
                Web Tutorials
              </span>
              <a
                href="https://developer.mozilla.org/en-US/docs/Learn_web_development"
                target="_blank"
                rel="noreferrer"
              >
                Open Resource
              </a>
            </article>

          </div>
        </section>

        {/* My Profile */}
        <section className="content-section" id="profile">

          <div className="section-heading">
            <div>
              <h2>My Profile</h2>
              <p>Manage your student information.</p>
            </div>
          </div>

          {isEditingProfile ? (
            <form
              className="profile-edit-form"
              onSubmit={(event) => {
                event.preventDefault()
                handleSaveProfile()
              }}
            >
              <label>Full Name</label>

              <input
                type="text"
                value={profileName}
                onChange={(event) => setProfileName(event.target.value)}
                required
              />

              <label>Email Address</label>

              <input
                type="email"
                value={profileEmail}
                onChange={(event) => setProfileEmail(event.target.value)}
                required
              />

              <label>University</label>

              <input
                type="text"
                value={profileUniversity}
                onChange={(event) => setProfileUniversity(event.target.value)}
                required
              />

              <div className="post-form-actions">
                <button
                  type="submit"
                  className="primary-btn"
                  disabled={profileLoading}
                >
                  {profileLoading ? 'Saving...' : 'Save Changes'}
                </button>

                <button
                  type="button"
                  className="secondary-btn"
                  disabled={profileLoading}
                  onClick={() => {
                    setProfileName(student?.name || '')
                    setProfileEmail(student?.email || '')
                    setProfileUniversity(student?.university || '')
                    setIsEditingProfile(false)
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="profile-card">
              <div className="profile-avatar">
                {student?.name
                  ? student.name.charAt(0).toUpperCase()
                  : 'S'}
              </div>

              <div className="profile-details">
                <h3>{student?.name || 'Student Name'}</h3>

                <p>
                  <strong>Email:</strong>{' '}
                  {student?.email || 'Not available'}
                </p>

                <p>
                  <strong>University:</strong>{' '}
                  {student?.university || 'Not available'}
                </p>

                <button
                  type="button"
                  className="primary-btn"
                  onClick={() => {
                    setProfileName(student?.name || '')
                    setProfileEmail(student?.email || '')
                    setProfileUniversity(student?.university || '')
                    setIsEditingProfile(true)
                  }}
                >
                  Edit Profile
                </button>
              </div>
            </div>
          )}

        </section>

        {/* Footer */}
        <footer className="dashboard-footer">
          <p>
            © 2026 CampusConnect. Connect. Learn. Grow.
          </p>
        </footer>

      </main>
    </div>
  )
}

export default Dashboard
