const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const app = express();
app.use(bodyParser.json());

const USERS_FILE = './users.json';

// Helper to read users
function readUsers() {
    const data = fs.readFileSync(USERS_FILE, 'utf-8');
    return JSON.parse(data);
}

// Helper to write users
function writeUsers(users) {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

// Signup Door
app.post('/signup', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).send({ message: 'Username and password required' });
    }

    const users = readUsers();
    const existingUser = users.find(u => u.username === username);
    if (existingUser) {
        return res.status(400).send({ message: 'Username already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    users.push({ username, password: hashedPassword });
    writeUsers(users);

    res.send({ message: 'Signup successful!' });
});

// Login Door
app.post('/login', async (req, res) => {
    const { username, password } = req.body;

    const users = readUsers();
    const user = users.find(u => u.username === username);

    if (!user) {
        return res.status(400).send({ message: 'User not found' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        return res.status(400).send({ message: 'Incorrect password' });
    }

    res.send({ message: `Welcome, ${username}!` });
});

// Start server
const PORT = 3000;
app.listen(PORT, () => console.log(`Gatekeeper running on port ${PORT}`));
