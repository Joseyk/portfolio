/* eslint-env node */
const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

transporter.verify((error) => {
  if (error) console.log("Gmail Connection Error:", error);
  else console.log("Gmail is ready to send!");
});

app.post("/send", (req, res) => {
  const { name, email, message } = req.body;

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: "yosephkiros@outlook.com",
    replyTo: email,
    subject: `Portfolio Message from ${name}`,
    text: `From: ${name} (${email})\n\n${message}`,
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) return res.status(500).json({ error: error.message });
    res.status(200).json({ message: "Success" });
  });
});

app.listen(5000, () => console.log("Server running on port 5000"));
