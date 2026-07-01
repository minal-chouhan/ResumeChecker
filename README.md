# AI Interview Preparation Platform

## Overview

AI Interview Preparation Platform is a web application that helps candidates prepare for job interviews by analyzing their resume, self-description, and target job description.

The platform uses Generative AI to identify skill gaps, evaluate job readiness, generate personalized interview questions, and create a customized preparation roadmap.

## Features

* Resume upload and analysis
* Job description analysis
* Candidate self-description evaluation
* AI-powered match score calculation
* Skill gap identification
* Technical interview question generation
* Behavioral interview question generation
* Personalized learning roadmap
* Interview preparation plan
* User authentication and authorization
* Responsive user interface

## Tech Stack

### Frontend

* React.js
* React Router
* SCSS
* Axios

### Backend

* Node.js
* Express.js

### Database

* MongoDB
* Mongoose

### AI Integration

* Google Gemini API

### Authentication

* JWT (JSON Web Tokens)
* HTTP-only Cookies

## Project Structure

```text
Frontend/
├── src/
├── components/
├── pages/
├── hooks/
└── context/

Backend/
├── controllers/
├── routes/
├── models/
├── middleware/
├── services/
└── utils/
```

## Installation

### Clone Repository

```bash
git clone https://github.com/minal-chouhan/ResumeChecker.git
cd ResumeChecker
```

### Backend Setup

```bash
cd Backend
npm install
```

Create a `.env` file:

```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
GOOGLE_GENAI_API_KEY=your_gemini_api_key
```

Start backend server:

```bash
npm run dev
```

### Frontend Setup

```bash
cd Frontend
npm install
npm run dev
```

## How It Works

1. User uploads a resume.
2. User enters a self-description.
3. User enters a target job description.
4. Gemini AI analyzes all inputs.
5. The system generates:

   * Match Score
   * Profile Summary
   * Strengths
   * Skill Gaps
   * Technical Interview Questions
   * Behavioral Interview Questions
   * Learning Roadmap
   * Preparation Plan
6. Results are displayed in an interactive dashboard.

## Future Enhancements

* Mock interview simulation
* Voice-based interview practice
* ATS score analysis
* Resume improvement suggestions
* Interview performance tracking
* Multi-role interview preparation
