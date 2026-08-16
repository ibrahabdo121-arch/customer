const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve static assets
app.use(express.static(__dirname));
app.use('/node_modules', express.static(path.join(__dirname, 'node_modules')));

// Persistent storage setup
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const ADMIN_EMAILS = [
  'growzino@gmail.com',
  'growzino',
  'ibrahabdo121@gmail.com',
  'ibrahabdo121',
  'ibraheamab23@gmail.com',
  'ibraimbdo11@gmail.com',
  'ibraimbdo11',
  'admin@fileflow.com'
];

function checkIsAdmin(email) {
  if (!email) return false;
  const clean = email.toLowerCase().trim();
  return ADMIN_EMAILS.some(admin => clean === admin || clean === admin.split('@')[0]);
}

const defaultDB = {
  visitors: 1,
  users: [
    {
      id: 'admin-1',
      email: 'growzino@gmail.com',
      name: 'Admin',
      role: 'admin',
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString()
    }
  ],
  analytics: {
    toolRuns: {},
    toolSuccess: {},
    toolFailure: {},
    totalRuns: 0
  },
  feedback: [],
  contacts: [],
  errors: [],
  userCVs: {},
  savedFiles: {}
};

function loadDB() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      return { ...defaultDB, ...JSON.parse(raw) };
    }
  } catch (err) {
    console.error('Error reading db.json:', err);
  }
  saveDB(defaultDB);
  return defaultDB;
}

function saveDB(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing db.json:', err);
  }
}

let db = loadDB();

// Track visitor counter
db.visitors = (db.visitors || 0) + 1;
saveDB(db);

// Helper to check admin
function isAdmin(req) {
  const email = (req.headers['x-user-email'] || req.query.email || '').toLowerCase().trim();
  return checkIsAdmin(email);
}

// API Routes

// 1. Auth / User login
app.post('/api/auth/login', (req, res) => {
  const { email, name, provider } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  const cleanEmail = email.toLowerCase().trim();
  const isAdminUser = checkIsAdmin(cleanEmail);
  
  let user = db.users.find(u => u.email.toLowerCase() === cleanEmail);
  if (!user) {
    user = {
      id: 'u-' + Date.now(),
      email: cleanEmail,
      name: name || cleanEmail.split('@')[0],
      provider: provider || 'email',
      role: isAdminUser ? 'admin' : 'user',
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString()
    };
    db.users.push(user);
  } else {
    user.lastLogin = new Date().toISOString();
    if (isAdminUser) user.role = 'admin';
    if (name) user.name = name;
  }

  saveDB(db);
  res.json({
    success: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      lastLogin: user.lastLogin
    }
  });
});

// Also register/sync alias
app.post('/api/auth/register', (req, res) => {
  const { email, name, role } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required' });
  const cleanEmail = email.toLowerCase().trim();
  const isAdminUser = checkIsAdmin(cleanEmail);

  let user = db.users.find(u => u.email.toLowerCase() === cleanEmail);
  if (!user) {
    user = {
      id: 'u-' + Date.now(),
      email: cleanEmail,
      name: name || cleanEmail.split('@')[0],
      role: isAdminUser ? 'admin' : (role || 'user'),
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString()
    };
    db.users.push(user);
  } else {
    user.lastLogin = new Date().toISOString();
    if (name) user.name = name;
    if (isAdminUser) user.role = 'admin';
  }
  saveDB(db);
  res.json({ success: true, user });
});

// 1.1 Saved Files Storage per User
app.get('/api/user/files', (req, res) => {
  const email = (req.query.email || req.headers['x-user-email'] || '').toLowerCase().trim();
  if (!email) return res.json([]);
  if (!db.savedFiles) db.savedFiles = {};
  const userFiles = db.savedFiles[email] || [];
  res.json(userFiles);
});

app.post('/api/user/files', (req, res) => {
  const { id, email, name, size, type, dataUrl, tool, savedAt } = req.body;
  if (!email || !name) return res.status(400).json({ error: 'Email and name are required' });
  const cleanEmail = email.toLowerCase().trim();
  if (!db.savedFiles) db.savedFiles = {};
  if (!db.savedFiles[cleanEmail]) db.savedFiles[cleanEmail] = [];

  const fileId = id || ('file-' + Date.now());

  // Check if file with same ID or same name+size exists to prevent double saving
  const existingIdx = db.savedFiles[cleanEmail].findIndex(f => f.id === fileId || (f.name === name.trim() && f.size === size));

  const fileRecord = {
    id: fileId,
    name: name.trim(),
    size: size || 'Unknown',
    type: type || 'application/octet-stream',
    tool: tool || 'general',
    dataUrl: dataUrl || null,
    savedAt: savedAt || new Date().toISOString()
  };

  if (existingIdx !== -1) {
    db.savedFiles[cleanEmail][existingIdx] = fileRecord;
  } else {
    db.savedFiles[cleanEmail].unshift(fileRecord);
  }

  // Keep up to 50 recent files per user
  if (db.savedFiles[cleanEmail].length > 50) db.savedFiles[cleanEmail].pop();
  saveDB(db);
  res.json({ success: true, file: fileRecord });
});

const handleDeleteUserFile = (req, res) => {
  const email = (req.query.email || req.headers['x-user-email'] || '').toLowerCase().trim();
  const fileId = req.params.id || req.query.fileId || req.body?.fileId;
  if (!email || !fileId) return res.status(400).json({ error: 'Email and file ID required' });
  if (!db.savedFiles || !db.savedFiles[email]) return res.json({ success: true });

  db.savedFiles[email] = db.savedFiles[email].filter(f => f.id !== fileId);
  saveDB(db);
  res.json({ success: true });
};

app.delete('/api/user/files/:id', handleDeleteUserFile);
app.delete('/api/user/files', handleDeleteUserFile);

// Update Profile Name Only
app.post('/api/user/update-name', (req, res) => {
  const { email, name } = req.body;
  if (!email || !name) {
    return res.status(400).json({ error: 'Email and name are required' });
  }

  const cleanEmail = email.toLowerCase().trim();
  let user = db.users.find(u => u.email.toLowerCase() === cleanEmail);
  if (user) {
    user.name = name.trim();
    saveDB(db);
    return res.json({ success: true, name: user.name });
  }

  // Create if doesn't exist
  user = {
    id: 'u-' + Date.now(),
    email: cleanEmail,
    name: name.trim(),
    role: (cleanEmail === 'ibraimbdo11@gmail.com' || cleanEmail === 'ibraimbdo11') ? 'admin' : 'user',
    createdAt: new Date().toISOString(),
    lastLogin: new Date().toISOString()
  };
  db.users.push(user);
  saveDB(db);
  res.json({ success: true, name: user.name });
});

// 2. Track analytics event
app.post('/api/analytics/track', (req, res) => {
  const { tool, status, processingTime, error } = req.body;
  if (!tool) {
    return res.status(400).json({ error: 'Tool name is required' });
  }

  db.analytics.totalRuns = (db.analytics.totalRuns || 0) + 1;
  db.analytics.toolRuns[tool] = (db.analytics.toolRuns[tool] || 0) + 1;

  if (status === 'success') {
    db.analytics.toolSuccess[tool] = (db.analytics.toolSuccess[tool] || 0) + 1;
  } else if (status === 'error' || status === 'failure') {
    db.analytics.toolFailure[tool] = (db.analytics.toolFailure[tool] || 0) + 1;
    if (error) {
      db.errors.unshift({
        id: 'err-' + Date.now(),
        tool,
        error: String(error),
        timestamp: new Date().toISOString()
      });
      if (db.errors.length > 100) db.errors.pop();
    }
  }

  saveDB(db);
  res.json({ success: true });
});

// 3. Get Stats
app.get('/api/analytics/stats', (req, res) => {
  let mostUsedTool = 'None';
  let maxCount = 0;
  for (const [tool, count] of Object.entries(db.analytics.toolRuns || {})) {
    if (count > maxCount) {
      maxCount = count;
      mostUsedTool = tool;
    }
  }

  let totalSuccess = 0;
  let totalFailure = 0;
  for (const count of Object.values(db.analytics.toolSuccess || {})) totalSuccess += count;
  for (const count of Object.values(db.analytics.toolFailure || {})) totalFailure += count;

  const yesFeedback = db.feedback.filter(f => f.helpful).length;
  const noFeedback = db.feedback.filter(f => !f.helpful).length;
  const totalFb = db.feedback.length;
  const feedbackRatio = totalFb > 0 ? Math.round((yesFeedback / totalFb) * 100) : 100;
  const totalRuns = db.analytics.totalRuns || 0;
  const successRate = totalRuns > 0 ? Math.round((totalSuccess / totalRuns) * 100) : 100;

  res.json({
    visitors: db.visitors || 1,
    registeredUsersCount: db.users.length,
    totalRuns,
    totalSuccess,
    totalFailure,
    successRate,
    topTool: mostUsedTool,
    mostUsedTool,
    feedbackRatio,
    feedbackPositive: yesFeedback,
    feedbackNegative: noFeedback,
    toolCounts: db.analytics.toolRuns || {},
    toolRuns: db.analytics.toolRuns || {},
    toolSuccess: db.analytics.toolSuccess || {},
    toolFailure: db.analytics.toolFailure || {},
    feedback: {
      yes: yesFeedback,
      no: noFeedback,
      total: totalFb
    }
  });
});

// 4. Feedback endpoints
app.post('/api/feedback', (req, res) => {
  const { helpful, rating, tool, toolTitle, comment, user, email } = req.body;
  const isHelpful = rating ? (rating === 'yes') : Boolean(helpful);
  const item = {
    id: 'f-' + Date.now(),
    helpful: isHelpful,
    rating: isHelpful ? 'yes' : 'no',
    tool: tool || 'general',
    toolTitle: toolTitle || tool || 'Tool',
    comment: (comment || '').trim(),
    user: user || 'Guest',
    email: email || (user && user.includes('@') ? user : 'guest@fileflow.local'),
    timestamp: new Date().toISOString(),
    createdAt: new Date().toISOString()
  };

  db.feedback.unshift(item);
  if (db.feedback.length > 300) db.feedback.pop();
  saveDB(db);

  res.json({ success: true, item });
});

app.get('/api/feedback', (req, res) => {
  const yes = db.feedback.filter(f => f.helpful).length;
  const no = db.feedback.filter(f => !f.helpful).length;
  res.json(db.feedback);
});

// 5. Contact Form endpoint
app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!email || !message) {
    return res.status(400).json({ error: 'Email and message are required' });
  }

  const newContact = {
    id: 'c-' + Date.now(),
    name: name || 'Anonymous',
    email: email.trim(),
    subject: subject || 'General Feedback',
    message: message.trim(),
    timestamp: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    status: 'new'
  };

  db.contacts.unshift(newContact);
  if (db.contacts.length > 200) db.contacts.pop();
  saveDB(db);

  res.json({ success: true, message: 'Your message has been sent successfully!' });
});

app.get('/api/contact', (req, res) => {
  res.json(db.contacts || []);
});

// 6. Error logging
app.post('/api/errors/log', (req, res) => {
  const { tool, error, details } = req.body;
  const entry = {
    id: 'err-' + Date.now(),
    tool: tool || 'general',
    error: String(error || 'Unknown error'),
    details: details || null,
    timestamp: new Date().toISOString()
  };
  db.errors.unshift(entry);
  if (db.errors.length > 100) db.errors.pop();
  saveDB(db);
  res.json({ success: true });
});

app.get('/api/errors', (req, res) => {
  res.json(db.errors || []);
});

// 7. CV Save & Load
app.post('/api/cv/save', (req, res) => {
  const { email, userId, cvData } = req.body;
  const key = (email || userId || 'default_user').toLowerCase().trim();
  if (!cvData) {
    return res.status(400).json({ error: 'CV data is required' });
  }

  db.userCVs[key] = {
    cvData,
    updatedAt: new Date().toISOString()
  };

  // Also update user record if found
  const user = db.users.find(u => u.email.toLowerCase() === key || u.id === key);
  if (user) {
    user.hasCV = true;
    user.cvUpdatedAt = new Date().toISOString();
  }

  saveDB(db);
  res.json({ success: true, updatedAt: db.userCVs[key].updatedAt });
});

app.get('/api/cv/:id', (req, res) => {
  const key = req.params.id.toLowerCase().trim();
  const data = db.userCVs[key];
  if (!data) {
    // Check if user exists by id
    const user = db.users.find(u => u.id === key);
    if (user && db.userCVs[user.email.toLowerCase()]) {
      return res.json({ found: true, cv: db.userCVs[user.email.toLowerCase()].cvData });
    }
    return res.json({ found: false });
  }
  res.json({ found: true, cv: data.cvData, ...data });
});

app.get('/api/cv/load/:email', (req, res) => {
  const cleanEmail = req.params.email.toLowerCase().trim();
  const data = db.userCVs[cleanEmail];
  if (!data) {
    return res.json({ found: false });
  }
  res.json({ found: true, cv: data.cvData, ...data });
});

// 8. Admin: Users and CVs list
app.get('/api/admin/users', (req, res) => {
  const userList = db.users.map(u => {
    const emailKey = u.email.toLowerCase();
    const cvInfo = db.userCVs[emailKey] || db.userCVs[u.id];
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      provider: u.provider || 'email',
      createdAt: u.createdAt,
      lastLogin: u.lastLogin,
      hasCV: Boolean(cvInfo),
      cvUpdatedAt: cvInfo ? cvInfo.updatedAt : null,
      cvData: cvInfo ? cvInfo.cvData : null
    };
  });

  res.json(userList);
});

// Single Page fallback for Express 5
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`FileFlow server running on http://0.0.0.0:${PORT}`);
});
