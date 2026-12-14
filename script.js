document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'homenagem_15_anos_v1';

  // Ilustrações SVG padrão embutidas para cada Polaroid
  function createDefaultPlaceholder(number, label, bgTop, bgBottom) {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 330">
        <defs>
          <linearGradient id="g${number}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${bgTop}" />
            <stop offset="100%" stop-color="${bgBottom}" />
          </linearGradient>
        </defs>
        <rect width="300" height="330" fill="url(#g${number})" />
        <circle cx="150" cy="132" r="46" fill="rgba(255,255,255,0.55)" />
        <path d="M150 153 C122 133 116 112 132 102 C141 96 148 103 150 109 C152 103 159 96 168 102 C184 112 178 133 150 153 Z" fill="#d4728c" />
        <text x="150" y="212" text-anchor="middle" font-family="Georgia, serif" font-size="18" fill="#5c2d3d" font-style="italic">${label}</text>
        <text x="150" y="238" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#8b5a6b" letter-spacing="1">CLIQUE PARA ADICIONAR FOTO ${number}</text>
      </svg>
    `;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  const DEFAULT_DATA = {
    name: 'Minha Princesa',
    date: '15 Anos • Momento Inesquecível',
    message:
      '"Hoje você completa 15 anos, e o maior presente da minha vida é ter você ao meu lado. Que nunca falte brilho no seu olhar, motivos para sorrir e amor em cada passo seu."',
    sender: 'Seu Namorado',
    captions: ['Nosso sorriso', 'Você & Eu', '15 Primaveras', 'Pra sempre nós'],
    photos: [
      createDefaultPlaceholder(1, 'Momento Especial', '#fde8ee', '#f6d1dc'),
      createDefaultPlaceholder(2, 'Nosso Carinho', '#fdf0e6', '#f7dcc8'),
      createDefaultPlaceholder(3, '15 Primaveras', '#fce7f0', '#f3cfe0'),
      createDefaultPlaceholder(4, 'Para Sempre', '#faf0e4', '#f2dfc8')
    ]
  };

  let state = loadState();
  let activePhotoIndex = 0;

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_DATA,
          ...parsed,
          captions: Array.isArray(parsed.captions) && parsed.captions.length === 4
            ? parsed.captions
            : [...DEFAULT_DATA.captions],
          photos: Array.isArray(parsed.photos) && parsed.photos.length === 4
            ? parsed.photos
            : [...DEFAULT_DATA.photos]
        };
      }
    } catch (_) {
      // Fallback caso o armazenamento esteja indisponível
    }
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignora erro de cota caso as imagens sejam muito grandes
    }
  }

  function render() {
    document.getElementById('girlfriend-name').textContent = state.name;
    document.getElementById('date-display').textContent = state.date;
    document.getElementById('love-message').textContent = state.message;
    document.getElementById('sender-name').textContent = state.sender;

    for (let i = 0; i < 4; i++) {
      const imgEl = document.getElementById(`photo-img-${i}`);
      const capEl = document.getElementById(`photo-cap-${i}`);
      if (imgEl) imgEl.src = state.photos[i];
      if (capEl) capEl.textContent = state.captions[i];
    }
  }

  // Upload de fotos ao clicar em qualquer uma das 4 Polaroids
  const fileInput = document.getElementById('photo-file-input');

  document.querySelectorAll('.polaroid').forEach((card) => {
    card.addEventListener('click', () => {
      activePhotoIndex = Number(card.getAttribute('data-photo-index')) || 0;
      fileInput.value = '';
      fileInput.click();
    });
  });

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Redimensiona suavemente para caber bem no localStorage
        const canvas = document.createElement('canvas');
        const maxSide = 720;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width > height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        state.photos[activePhotoIndex] = canvas.toDataURL('image/jpeg', 0.86);
        saveState();
        render();
        burstParticles(14);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });

  // Partículas românticas (corações e brilhos)
  const particlesContainer = document.getElementById('particles-container');
  const SYMBOLS = ['♥', '✨', '💖', '🌸', '✦'];

  function spawnParticle(customLeft) {
    const el = document.createElement('span');
    el.className = 'floating-particle';
    el.textContent = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
    el.style.left = (customLeft !== undefined ? customLeft : Math.random() * 100) + 'vw';
    el.style.fontSize = (13 + Math.random() * 14) + 'px';
    el.style.color = Math.random() > 0.45 ? '#d4728c' : '#c59d5f';
    const duration = 3.2 + Math.random() * 2.6;
    el.style.animationDuration = duration + 's';
    particlesContainer.appendChild(el);
    setTimeout(() => el.remove(), duration * 1000);
  }

  function burstParticles(count = 22) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => spawnParticle(15 + Math.random() * 70), i * 55);
    }
  }

  setInterval(() => spawnParticle(), 1400);

  document.getElementById('love-btn').addEventListener('click', () => {
    burstParticles(26);
  });

  // Modal de Edição
  const editModal = document.getElementById('edit-modal');
  const editForm = document.getElementById('edit-form');

  document.getElementById('edit-btn').addEventListener('click', () => {
    document.getElementById('input-name').value = state.name;
    document.getElementById('input-date').value = state.date;
    document.getElementById('input-message').value = state.message;
    document.getElementById('input-sender').value = state.sender;
    for (let i = 0; i < 4; i++) {
      document.getElementById(`input-cap-${i}`).value = state.captions[i];
    }
    editModal.classList.remove('hidden');
  });

  document.getElementById('close-modal-btn').addEventListener('click', () => {
    editModal.classList.add('hidden');
  });

  editModal.addEventListener('click', (e) => {
    if (e.target === editModal) editModal.classList.add('hidden');
  });

  editForm.addEventListener('submit', (e) => {
    e.preventDefault();
    state.name = document.getElementById('input-name').value.trim() || DEFAULT_DATA.name;
    state.date = document.getElementById('input-date').value.trim() || DEFAULT_DATA.date;
    state.message = document.getElementById('input-message').value.trim() || DEFAULT_DATA.message;
    state.sender = document.getElementById('input-sender').value.trim() || DEFAULT_DATA.sender;

    for (let i = 0; i < 4; i++) {
      const val = document.getElementById(`input-cap-${i}`).value.trim();
      state.captions[i] = val || DEFAULT_DATA.captions[i];
    }

    saveState();
    render();
    editModal.classList.add('hidden');
    burstParticles(16);
  });

  document.getElementById('reset-btn').addEventListener('click', () => {
    state = JSON.parse(JSON.stringify(DEFAULT_DATA));
    saveState();
    render();
    editModal.classList.add('hidden');
  });

  // Melodia suave de caixinha de música (Web Audio API)
  let audioCtx = null;
  let melodyTimer = null;
  let isPlaying = false;
  let noteStep = 0;

  const NOTES = [
    523.25, 659.25, 783.99, 1046.5, 987.77, 783.99,
    659.25, 587.33, 698.46, 880.0, 783.99, 659.25
  ];

  function playMusicBoxNote(freq) {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.075, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + 1.2);
  }

  const musicBtn = document.getElementById('music-btn');
  const musicLabel = document.getElementById('music-label');
  const iconOff = document.getElementById('music-icon-off');
  const iconOn = document.getElementById('music-icon-on');

  musicBtn.addEventListener('click', () => {
    isPlaying = !isPlaying;
    if (isPlaying) {
      musicBtn.classList.add('active');
      musicLabel.textContent = 'Tocando';
      iconOff.classList.add('hidden');
      iconOn.classList.remove('hidden');

      playMusicBoxNote(NOTES[noteStep % NOTES.length]);
      noteStep++;
      melodyTimer = setInterval(() => {
        playMusicBoxNote(NOTES[noteStep % NOTES.length]);
        noteStep++;
      }, 620);
    } else {
      musicBtn.classList.remove('active');
      musicLabel.textContent = 'Melodia';
      iconOff.classList.remove('hidden');
      iconOn.classList.add('hidden');
      clearInterval(melodyTimer);
    }
  });

  render();
});