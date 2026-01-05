const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const users = require("./users");
const authenticateToken = require("./authMiddleware");

const app = express();
app.use(express.json());

const SECRET_KEY = "your_super_secret_key_12345";

app.post("/login", (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ 
      error: "Username and password are required" 
    });
  }
  
  const user = users.find(u => u.username === username);
  
  if (!user) {
    return res.status(401).json({ 
      error: "Invalid credentials" 
    });
  }
  
  const isPasswordValid = bcrypt.compareSync(password, user.password);
  
  if (!isPasswordValid) {
    return res.status(401).json({ 
      error: "Invalid credentials" 
    });
  }
  
  const token = jwt.sign(
    { 
      userId: user.id, 
      username: user.username,
      role: user.role 
    },
    SECRET_KEY,
    { expiresIn: "1h" } 
  );
  
  res.json({ 
    message: "Login successful",
    token: token,
    user: {
      id: user.id,
      username: user.username,
      role: user.role
    }
  });
});

app.get("/profile", authenticateToken, (req, res) => {
  res.json({
    message: "Profile accessed successfully",
    user: {
      userId: req.user.userId,
      username: req.user.username,
      role: req.user.role
    }
  });
});

app.get("/admin", authenticateToken, (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ 
      error: "Access denied. Admin only." 
    });
  }
  
  res.json({
    message: "Welcome to admin panel",
    data: "Sensitive admin data here"
  });
});

app.get("/", (req, res) => {
  res.json({ 
    message: "JWT Authentication API",
    endpoints: {
      login: "POST /login",
      profile: "GET /profile (protected)",
      admin: "GET /admin (admin only)"
    }
  });
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});