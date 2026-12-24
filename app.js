const SUPABASE_URL = 'https://yrtsrqxuzharuwxioxvr.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nZhVSz4ykwxTMEU5gvTlyw_4LQsu4Pt';
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const catalog = [
  { type: 'movie', id: 27205, title: 'Inception', poster: 'https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg' },
  { type: 'movie', id: 603, title: 'The Matrix', poster: 'https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg' },
  { type: 'movie', id: 157336, title: 'Interstellar', poster: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg' },
  { type: 'tv', id: 1396, title: 'Breaking Bad', poster: 'https://image.tmdb.org/t/p/w500/ggFHVNu6YYI5L9pCfOacjizRGt.jpg' },
  { type: 'tv', id: 66732, title: 'Stranger Things', poster: 'https://image.tmdb.org/t/p/w500/49WJfeN0moxb9IPfGn8AIqMGskD.jpg' },
  { type: 'tv', id: 1399, title: 'Game of Thrones', poster: 'https://image.tmdb.org/t/p/w500/u3bZgnGQ9T01sWNhyveQz0wH0Hl.jpg' }
];

function renderCatalog(items = catalog) {
  const grid = document.getElementById('catalog');
  grid.innerHTML = items.map(item => `
    <div class="card" data-type="${item.type}" data-id="${item.id}">
      <img src="${item.poster}" alt="${item.title}">
      <h3>${item.title}</h3>
    </div>
  `).join('');

  grid.querySelectorAll('.card').forEach(card => {
    card.addEventListener('click', () => play(card.dataset.type, card.dataset.id));
  });
}

function play(type, id, season = 1, episode = 1) {
  const frame = document.getElementById('player-frame');
  const url = type === 'movie'
    ? `https://peachify.net/movie/${id}`
    : `https://peachify.net/tv/${id}/${season}/${episode}`;
  frame.src = url;
  document.getElementById('player-modal').classList.remove('hidden');
}

document.getElementById('close-player').addEventListener('click', () => {
  document.getElementById('player-modal').classList.add('hidden');
  document.getElementById('player-frame').src = '';
});

document.getElementById('search-btn').addEventListener('click', () => {
  document.getElementById('search-section').classList.toggle('hidden');
});

document.getElementById('search-input').addEventListener('input', (e) => {
  const q = e.target.value.toLowerCase();
  const filtered = catalog.filter(item => item.title.toLowerCase().includes(q));
  renderCatalog(filtered);
});

// Optional auth / watchlist (localStorage for guests, Supabase for logged-in)
let user = null;

async function initAuth() {
  const { data } = await supabase.auth.getSession();
  user = data.session?.user || null;
  updateAuthBtn();
}

function updateAuthBtn() {
  document.getElementById('auth-btn').textContent = user ? 'Déconnexion' : 'Compte';
}

document.getElementById('auth-btn').addEventListener('click', async () => {
  if (user) {
    await supabase.auth.signOut();
    user = null;
    updateAuthBtn();
  } else {
    const email = prompt('Email :');
    const password = prompt('Mot de passe :');
    if (email && password) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        const { error: signUpError } = await supabase.auth.signUp({ email, password });
        if (!signUpError) alert('Compte créé. Vérifie ton email.');
      }
      await initAuth();
    }
  }
});

renderCatalog();
initAuth();