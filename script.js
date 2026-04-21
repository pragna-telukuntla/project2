// Common JavaScript for all pages

// Navigation functions
function loadUserPage() {
    window.location.href = 'user.html';
}

function loadAdminPage() {
    window.location.href = 'admin.html';
}

function loadLoginPage() {
    window.location.href = 'login.html';
}

function goBack() {
    window.location.href = 'index.html';
}

// Initialize page functionality
document.addEventListener('DOMContentLoaded', async function() {
    let auth = { loggedIn: false, user: null };
    try {
        const meRes = await fetch('/api/auth/me', { credentials: 'include' });
        if (meRes.ok) {
            const me = await meRes.json();
            auth.loggedIn = true;
            auth.user = me.user;
        }
    } catch (_) {}

    // Redirect if page is protected and user not logged in
    const isProtectedPage = /User Dashboard|Admin Panel/.test(document.title || '');
    if (isProtectedPage && !auth.loggedIn) {
        showNotification('Please login to continue');
        setTimeout(() => { window.location.href = 'login.html'; }, 800);
        return;
    }

    // Toggle header buttons if present
    const loginBtn = document.getElementById('loginBtn');
    const signupBtn = document.getElementById('signupBtn');
    const profileBtn = document.getElementById('profileBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    if (loginBtn && signupBtn && profileBtn && logoutBtn) {
        if (auth.loggedIn) {
            loginBtn.style.display = 'none';
            signupBtn.style.display = 'none';
            profileBtn.style.display = '';
            logoutBtn.style.display = '';
            logoutBtn.onclick = async () => {
                try {
                    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
                } catch (_) {}
                window.location.reload();
            }
        } else {
            loginBtn.style.display = '';
            signupBtn.style.display = '';
            profileBtn.style.display = 'none';
            logoutBtn.style.display = 'none';
        }
    }
    // Add floating music notes dynamically
    const backdrop = document.querySelector('.backdrop');
    if (backdrop) {
        for (let i = 0; i < 12; i++) {
            const note = document.createElement('div');
            note.classList.add('music-note');
            note.textContent = Math.random() > 0.5 ? '♪' : '♫';
            note.style.left = `${Math.random() * 100}%`;
            note.style.animationDelay = `${Math.random() * 20}s`;
            note.style.fontSize = `${Math.random() * 15 + 20}px`;
            note.style.opacity = Math.random() * 0.3 + 0.1;
            backdrop.appendChild(note);
        }
    }

    // Main page functionality
    const playBtns = document.querySelectorAll('.play-btn');
    const downloadBtns = document.querySelectorAll('.download-btn');
    
    playBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            if (!auth.loggedIn) {
                showNotification('Please login to play music.');
                return;
            }
            const category = this.closest('.category')?.querySelector('h2')?.textContent || 'Music';
            showNotification(`Now playing ${category}!`);
        });
    });
    
    downloadBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            if (!auth.loggedIn) {
                showNotification('Please login to download.');
                return;
            }
            const category = this.closest('.category')?.querySelector('h2')?.textContent || 'Music';
            showNotification(`Downloading ${category}!`);
        });
    });
    
    // Search functionality
    const searchInput = document.querySelector('.search-box input');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                if (this.value.trim() !== '') {
                    showNotification(`Searching for: ${this.value}`);
                    this.value = '';
                }
            }
        });
    }

    // Registration functionality
    const createAccountBtn = document.getElementById('create-account-btn');
    if (createAccountBtn) {
        createAccountBtn.addEventListener('click', async function () {
            const emailInput = document.getElementById('email');
            const passwordInput = document.getElementById('password');
            const email = emailInput ? emailInput.value.trim() : '';
            const password = passwordInput ? passwordInput.value : '';

            if (!email || !password) {
                showNotification('Enter email and password to create an account');
                return;
            }

            try {
                const res = await fetch('/api/auth/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({ email, password })
                });

                if (!res.ok) {
                    const data = await res.json().catch(() => ({ message: 'Registration failed' }));
                    showNotification(data.message || 'Registration failed');
                    return;
                }

                showNotification('Account created! Redirecting...');
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1200);
            } catch (err) {
                showNotification('Network error. Please try again.');
            }
        });
    }
    
    // User page functionality
    const playlistCards = document.querySelectorAll('.playlist-card .play-btn');
    playlistCards.forEach(card => {
        card.addEventListener('click', function() {
            const playlistName = this.closest('.playlist-card').querySelector('h3').textContent;
            showNotification(`Playing playlist: ${playlistName}`);
        });
    });
    
    const trackButtons = document.querySelectorAll('.play-small-btn');
    trackButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            if (!auth.loggedIn) {
                showNotification('Please login to play music.');
                return;
            }
            const trackName = this.closest('.track-item').querySelector('.track-name').textContent;
            showNotification(`Playing: ${trackName}`);
        });
    });
    
    const saveButtons = document.querySelectorAll('.save-btn, .save-settings-btn');
    saveButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            showNotification('Settings saved successfully!');
        });
    });

    // Enhance user page: add Like and Add to Library buttons and wire to API
    const userTrackItems = document.querySelectorAll('.recent-tracks .track-item');
    if (userTrackItems.length) {
        // Fetch songs to map by title
        let songs = [];
        try {
            const sres = await fetch('/api/songs', { credentials: 'include' });
            if (sres.ok) {
                const data = await sres.json();
                songs = data.songs || [];
            }
        } catch (_) {}

        userTrackItems.forEach(item => {
            const name = item.querySelector('.track-name')?.textContent?.trim();
            const match = songs.find(s => (s.title || '').toLowerCase() === (name || '').toLowerCase());
            const songId = match?._id;

            const actions = document.createElement('div');
            actions.style.display = 'flex';
            actions.style.gap = '8px';

            const likeBtn = document.createElement('button');
            likeBtn.textContent = '♥ Like';
            likeBtn.className = 'download-btn';
            likeBtn.addEventListener('click', async () => {
                if (!auth.loggedIn) { showNotification('Please login to like songs.'); return; }
                if (!songId) { showNotification('Song not found in catalog.'); return; }
                try {
                    const r = await fetch(`/api/library/like/${songId}`, { method: 'POST', credentials: 'include' });
                    showNotification(r.ok ? 'Liked song' : 'Could not like song');
                } catch (_) { showNotification('Network error'); }
            });

            const addBtn = document.createElement('button');
            addBtn.textContent = '+ Add to Library';
            addBtn.className = 'download-btn';
            addBtn.addEventListener('click', async () => {
                if (!auth.loggedIn) { showNotification('Please login to add to library.'); return; }
                if (!songId) { showNotification('Song not found in catalog.'); return; }
                try {
                    const r = await fetch(`/api/library/add/${songId}`, { method: 'POST', credentials: 'include' });
                    showNotification(r.ok ? 'Added to your library' : 'Could not add to library');
                } catch (_) { showNotification('Network error'); }
            });

            actions.appendChild(likeBtn);
            actions.appendChild(addBtn);
            item.appendChild(actions);
        });
    }
    
    // Admin page functionality
    const adminActionButtons = document.querySelectorAll('.admin-action-btn');
    adminActionButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const action = this.closest('.admin-card').querySelector('h3').textContent;
            showNotification(`${action} panel would open here!`);
        });
    });
    
    const viewUsersBtn = document.querySelector('.view-users-btn');
    if (viewUsersBtn) {
        viewUsersBtn.addEventListener('click', function() {
            showNotification('Opening user management dashboard...');
        });
    }
    
    // Login functionality
    const loginForm = document.querySelector('.login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const emailInput = document.getElementById('email');
            const passwordInput = document.getElementById('password');
            const email = emailInput ? emailInput.value.trim() : '';
            const password = passwordInput ? passwordInput.value : '';

            if (!email || !password) {
                showNotification('Please enter email and password');
                return;
            }

            try {
                const res = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({ email, password })
                });

                if (!res.ok) {
                    const data = await res.json().catch(() => ({ message: 'Login failed' }));
                    showNotification(data.message || 'Login failed');
                    return;
                }

                showNotification('Login successful! Redirecting...');
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1200);
            } catch (err) {
                showNotification('Network error. Please try again.');
            }
        });
    }
});

// Notification system
function showNotification(message) {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <div class="notification-content">
            <span>${message}</span>
        </div>
    `;
    
    // Add notification styles
    const style = document.createElement('style');
    style.textContent = `
        .notification {
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #8ba68b 0%, #6d8c6d 100%);
            color: white;
            padding: 15px 25px;
            border-radius: 10px;
            box-shadow: 0 8px 25px rgba(139, 166, 139, 0.4);
            z-index: 1000;
            animation: slideIn 0.3s ease;
            backdrop-filter: blur(10px);
        }
        
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        .notification-content {
            display: flex;
            align-items: center;
            gap: 10px;
        }
    `;
    
    document.head.appendChild(style);
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            notification.remove();
            style.remove();
        }, 300);
    }, 3000);
}

// Add slideOut animation
const slideOutStyle = document.createElement('style');
slideOutStyle.textContent = `
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(slideOutStyle);
const favsList = document.getElementById("favs-list");

// Example liked songs (you can modify or fetch these from an API)
const likedSongs = [
  { id: 1, title: "Shape of You", artist: "Ed Sheeran" },
  { id: 2, title: "Blinding Lights", artist: "The Weeknd" },
  { id: 3, title: "Levitating", artist: "Dua Lipa" }
];

// Render liked songs
function renderFavs() {
  favsList.innerHTML = ""; // Clear current list
  likedSongs.forEach(song => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span class="song-title">${song.title}</span> - <span>${song.artist}</span>
      <button class="remove-btn" onclick="removeSong(${song.id})">Remove</button>
    `;
    favsList.appendChild(li);
  });
}

// Remove a song from the liked list
function removeSong(id) {
  const index = likedSongs.findIndex(song => song.id === id);
  if (index > -1) {
    likedSongs.splice(index, 1);
    renderFavs(); // Re-render the list
  }
}

// Initial render
renderFavs();
// All available songs (sample data)
const allSongs = [
  { id: 4, title: "Save Your Tears", artist: "The Weeknd" },
  { id: 5, title: "Peaches", artist: "Justin Bieber" },
  { id: 6, title: "As It Was", artist: "Harry Styles" }
];

// User's personal library
const userLibrary = [];

// Render all songs with "Add to Library" button
function renderAllSongs() {
  const allSongsList = document.getElementById("all-songs-list");
  allSongsList.innerHTML = "";
  allSongs.forEach(song => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span class="song-title">${song.title}</span> - <span>${song.artist}</span>
      <button class="add-btn" onclick="addToLibrary(${song.id})">Add to Library</button>
    `;
    allSongsList.appendChild(li);
  });
}

// Add song to user library
function addToLibrary(id) {
  const song = allSongs.find(s => s.id === id);
  if (song && !userLibrary.find(s => s.id === id)) {
    userLibrary.push(song);
    renderLibrary();
  }
}

// Render user's library
function renderLibrary() {
  const libraryList = document.getElementById("library-list");
  libraryList.innerHTML = "";
  userLibrary.forEach(song => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span class="song-title">${song.title}</span> - <span>${song.artist}</span>
    `;
    libraryList.appendChild(li);
  });
}

// Initialize
renderAllSongs();
renderLibrary();

