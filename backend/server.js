/* eslint-env node */
const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");
require("dotenv").config();

const app = express();

// 1. Dynamic Port: Render assigns a port via process.env.PORT
const PORT = process.env.PORT || 5000;

// 2. Middleware
app.use(cors()); // For development, this allows all origins. For production, you can restrict it.
app.use(express.json());

// 3. Health Check Route: This fixes the 404 error when visiting the base URL
app.get("/", (req, res) => {
  res.send("Server is running smoothly!");
});

// 4. Nodemailer Configuration
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true, // Use SSL/TLS
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  // Add a longer timeout for cloud environments
  connectionTimeout: 10000,
  greetingTimeout: 10000,
});

// Verify the connection on startup
transporter.verify((error) => {
  if (error) {
    console.log("Gmail Connection Error:", error);
  } else {
    console.log("Gmail is ready to send!");
  }
});

// 5. The Contact Route
app.post("/send", (req, res) => {
  const { name, email, message } = req.body;

  // Basic validation to prevent empty emails
  if (!name || !email || !message) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: "yosephkiros@outlook.com",
    replyTo: email,
    subject: `Portfolio Message from ${name}`,
    text: `From: ${name} (${email})\n\n${message}`,
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.error("Mail Send Error:", error);
      return res
        .status(500)
        .json({ error: "Failed to send email. Check server logs." });
    }
    console.log("Email sent: " + info.response);
    res.status(200).json({ message: "Success" });
  });
});

// 6. Start the Server
app.listen(PORT, () => {
  console.log(`Server is live on port ${PORT}`);
});
