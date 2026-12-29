const API_BASE_URL = 'http://localhost:5000';

// --- Helper Functions ---
function updateFileName(inputId, labelId) {
  const input = document.getElementById(inputId);
  const label = document.getElementById(labelId);
  const fileName = input.files.length > 0 ? input.files[0].name : 'No file chosen';
  label.textContent = fileName;
}

function showResult(elementId, text) {
  const el = document.getElementById(elementId);
  el.textContent = text;
  el.style.display = 'block';
}

// --- Authentication ---
async function checkAuth() {
  try {
    const response = await fetch(`${API_BASE_URL}/me`, { credentials: 'include' });
    if (response.ok) {
      const data = await response.json();
      updateUserInfo(data.user);
      showPage('dashboard');
    } else {
      const options = await response.json();
      document.getElementById('google').style.display = options.google ? 'inline-flex' : 'none';
      document.getElementById('demo').style.display = options.demo ? 'inline-flex' : 'none';
      document.getElementById('setup').hidden = options.google || options.demo;
      showPage('landing-page');
    }
  } catch (error) {
    console.error('Auth check failed:', error);
    showPage('landing-page');
  }
}

async function startDemo() {
  const response = await fetch(API_BASE_URL + '/auth/demo', {method: 'POST', credentials: 'include'});
  if (!response.ok) return alert('Local demo unavailable.');
  await checkAuth();
}

function signInWithGoogle() {
  window.location.href = `${API_BASE_URL}/auth/google`;
}

async function signOut() {
  await fetch(`${API_BASE_URL}/auth/logout`, { method: 'POST', credentials: 'include' });
  window.location.reload();
  showPage('landing-page');
}

function updateUserInfo(user) {
  const userInfoDiv = document.getElementById('user-info');
  if (user) {
    if (!user.picture) {
      userInfoDiv.textContent = user.given_name;
      return;
    }
    userInfoDiv.innerHTML = `
      <img src="${user.picture}" alt="${user.name}" style="width: 32px; height: 32px; border-radius: 50%;">
      <span>Welcome, ${user.given_name}</span>
    `;
  } else {
    userInfoDiv.textContent = 'Not signed in';
  }
}

// --- Page Navigation ---
function showPage(pageId) {
  document.querySelectorAll('.page').forEach(page => {
    page.classList.remove('active');
  });
  document.getElementById(pageId).classList.add('active');
}

function openTool(toolName) {
  document.querySelectorAll('.tool-page').forEach(page => {
    page.classList.remove('active');
  });
  const toolPage = document.getElementById(`${toolName}-page`);
  if (toolPage) {
    toolPage.classList.add('active');
    toolPage.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

// --- API Calls ---
async function handleUpload(tool) {
  const fileInput = document.getElementById(`${tool}-file`);
  if (fileInput.files.length === 0) {
    alert('Please select a PDF file first.');
    return;
  }

  const formData = new FormData();
  formData.append('file', fileInput.files[0]);

  try {
    const response = await fetch(`${API_BASE_URL}/api/upload-pdf`, {
      method: 'POST',
      body: formData,
      credentials: 'include',
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Upload failed');
    alert('PDF uploaded successfully! You can now use the AI tools.');
  } catch (error) {
    console.error('Upload error:', error);
    alert(`Error: ${error.message}`);
  }
}

async function handleChat() {
  const question = document.getElementById('chatbot-question').value;
  if (!question) {
    alert('Please enter a question.');
    return;
  }
  showResult('chatbot-result', 'AI is thinking...');

  try {
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
      credentials: 'include',
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to get answer');
    showResult('chatbot-result', data.answer);
  } catch (error) {
    showResult('chatbot-result', `Error: ${error.message}`);
  }
}

async function handleSummarize() {
  showResult('summarizer-result', 'Summarizing...');
  try {
    const response = await fetch(`${API_BASE_URL}/api/summarize`, {
      method: 'POST',
      credentials: 'include',
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to summarize');
    showResult('summarizer-result', data.summary);
  } catch (error) {
    showResult('summarizer-result', `Error: ${error.message}`);
  }
}

async function handleQuiz() {
  const num_questions = document.getElementById('quiz-count').value;
  showResult('quiz-result', `Generating ${num_questions} quiz questions...`);

  try {
    const response = await fetch(`${API_BASE_URL}/api/generate-quiz`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ num_questions }),
      credentials: 'include',
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to generate quiz');
    
    let quizContent = '';
    if (data.quiz) {
      data.quiz.forEach((q, i) => {
        quizContent += `${i + 1}. ${q.question}\n`;
        q.options.forEach((opt, j) => {
          quizContent += `   ${String.fromCharCode(97 + j)}) ${opt}\n`;
        });
        quizContent += `\nAnswer: ${q.options[q.correct_answer_index]}\n\n`;
      });
    } else {
      quizContent = data.quiz_text;
    }
    showResult('quiz-result', quizContent);
  } catch (error) {
    showResult('quiz-result', `Error: ${error.message}`);
  }
}

async function handleFlashcards() {
  const num_cards = document.getElementById('flashcards-count').value;
  showResult('flashcards-result', `Generating ${num_cards} flashcards...`);

  try {
    const response = await fetch(`${API_BASE_URL}/api/generate-flashcards`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ num_cards }),
      credentials: 'include',
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to generate flashcards');

    let flashcardContent = '';
    if (data.flashcards) {
      data.flashcards.forEach((card, i) => {
        flashcardContent += `Card ${i + 1}:\nFront: ${card.front}\nBack: ${card.back}\n\n`;
      });
    } else {
      flashcardContent = data.flashcards_text;
    }
    showResult('flashcards-result', flashcardContent);
  } catch (error) {
    showResult('flashcards-result', `Error: ${error.message}`);
  }
}

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
  // Check if we've been redirected from OAuth
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.has('dashboard')) {
    window.history.replaceState({}, document.title, "/"); // Clean URL
    checkAuth();
  } else {
    checkAuth();
  }
});
