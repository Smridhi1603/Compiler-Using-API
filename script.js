const editor = document.getElementById('editor');
const consoleDiv = document.getElementById('console');
const runBtn = document.getElementById('runBtn');
const languageSelect = document.getElementById('language');

const API_URL = 'https://judge0-ce.p.rapidapi.com/submissions?base64_encoded=false&wait=false';
const RAPIDAPI_KEY = 'YOUR_RAPIDAPI_KEY'; // Get a free key from https://rapidapi.com/judge0-official/api/judge0-ce/

runBtn.onclick = function() {
  const code = editor.value;
  const language_id = languageSelect.value;

  consoleDiv.textContent = 'Compiling...';

  fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-rapidapi-host': 'judge0-ce.p.rapidapi.com',
      'x-rapidapi-key': RAPIDAPI_KEY,
    },
    body: JSON.stringify({
      source_code: code,
      language_id: Number(language_id)
    })
  })
  .then(res => res.json())
  .then(data => {
    if (data.token) {
      pollForResult(data.token);
    } else {
      consoleDiv.textContent = 'Error: ' + JSON.stringify(data);
    }
  })
  .catch(() => {
    consoleDiv.textContent = 'Network/Error connecting to Judge0';
  });
};

function pollForResult(token) {
  const checkUrl = `https://judge0-ce.p.rapidapi.com/submissions/${token}?base64_encoded=false`;
  
  const interval = setInterval(() => {
    fetch(checkUrl, {
      headers: {
        'x-rapidapi-host': 'judge0-ce.p.rapidapi.com',
        'x-rapidapi-key': RAPIDAPI_KEY,
      }
    })
    .then(res => res.json())
    .then(result => {
      if (result.status && result.status.id >= 3) {
        clearInterval(interval);

        if (result.stderr) {
          consoleDiv.textContent = 'Errors:\n' + result.stderr;
        } else {
          consoleDiv.textContent = 'Output:\n' + result.stdout;
        }
      }
    });
  }, 2000);
}
