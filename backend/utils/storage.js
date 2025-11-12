const fs = require('fs/promises');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'data');

const files = {
  users: path.join(dataDir, 'users.json'),
  passwordResets: path.join(dataDir, 'passwordResets.json'),
};

async function ensureFile(filePath, fallbackData) {
  try {
    await fs.access(filePath);
  } catch {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(fallbackData, null, 2), 'utf8');
  }
}

async function readJson(filePath, fallbackData = []) {
  await ensureFile(filePath, fallbackData);
  const contents = await fs.readFile(filePath, 'utf8');
  try {
    return JSON.parse(contents || '[]');
  } catch (error) {
    console.error(`❌ [STORAGE] Failed to parse JSON file ${filePath}:`, error);
    throw new Error(`Invalid JSON data in ${filePath}`);
  }
}

async function writeJson(filePath, data) {
  await ensureFile(filePath, Array.isArray(data) ? [] : {});
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
}

async function getUsers() {
  return readJson(files.users, []);
}

async function saveUsers(users) {
  await writeJson(files.users, users);
}

async function getPasswordResets() {
  return readJson(files.passwordResets, []);
}

async function savePasswordResets(entries) {
  await writeJson(files.passwordResets, entries);
}

module.exports = {
  getUsers,
  saveUsers,
  getPasswordResets,
  savePasswordResets,
};

