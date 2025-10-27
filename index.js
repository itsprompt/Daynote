// Load entries from localStorage
window.onload = function() {
  const savedEntries = JSON.parse(localStorage.getItem('diaryEntries')) || [];
  savedEntries.forEach(entry => displayEntry(entry));
};

function toggleEmoji(el) {
  el.classList.toggle('selected');
}

// 🪄 Text Formatting
function formatText(command) {
  document.execCommand(command, false, null);
}

function setHeading(select) {
  const level = select.value;
  if (level) document.execCommand('formatBlock', false, level);
  select.value = ''; // reset dropdown
}

function addEntry() {
  const title = document.getElementById('title').value;
  const content = document.getElementById('content').innerHTML; // HTML content
  const selectedEmojis = Array.from(document.querySelectorAll('.emoji-selector .selected'))
                              .map(e => e.textContent);
  const imageFiles = document.getElementById('images').files;

  if (!title || !content.trim()) {
    alert('Please fill in title and content!');
    return;
  }

  const imagePromises = Array.from(imageFiles).map(file => {
    return new Promise(resolve => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });
  });

  Promise.all(imagePromises).then(images => {
    const entry = {
      title,
      content,
      emojis: selectedEmojis,
      images,
      date: new Date().toLocaleString()
    };

    const savedEntries = JSON.parse(localStorage.getItem('diaryEntries')) || [];
    savedEntries.unshift(entry);
    localStorage.setItem('diaryEntries', JSON.stringify(savedEntries));

    displayEntry(entry, true);

    document.getElementById('title').value = '';
    document.getElementById('content').innerHTML = '';
    document.getElementById('images').value = '';
    document.querySelectorAll('.emoji-selector .selected').forEach(e => e.classList.remove('selected'));
  });
}

function displayEntry(entry, prepend = false) {
  const entryDiv = document.createElement('div');
  entryDiv.className = 'diary-entry';

  const contentDiv = document.createElement('div');
  contentDiv.className = 'entry-content';
  contentDiv.innerHTML = `
    <strong>${entry.title}</strong> 
    <em style="font-size:0.9rem;color:#666">(${entry.date})</em><br>
    <div>${entry.content}</div><br>
    <em>${entry.emojis.join(' ')}</em><br><br>
    <button onclick="snapshotEntry(this)">📸 Entry Snapshot</button>
  `;

  const imagesDiv = document.createElement('div');
  imagesDiv.className = 'entry-images';
  entry.images.forEach(src => {
    const img = document.createElement('img');
    img.src = src;
    imagesDiv.appendChild(img);
  });

  entryDiv.appendChild(contentDiv);
  if (entry.images.length > 0) entryDiv.appendChild(imagesDiv);

  const container = document.getElementById('entries');
  if (prepend) container.prepend(entryDiv);
  else container.appendChild(entryDiv);
}

function clearEntries() {
  if (confirm('Are you sure you want to clear all diary entries?')) {
    localStorage.removeItem('diaryEntries');
    document.getElementById('entries').innerHTML = '';
  }
}

function snapshotEntry(btn) {
  const entryDiv = btn.closest('.diary-entry');
  html2canvas(entryDiv).then(canvas => {
    const link = document.createElement('a');
    link.download = 'diary-entry.png';
    link.href = canvas.toDataURL();
    link.click();
  });
}
