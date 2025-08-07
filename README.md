# Quiz Builder

Full-stack quiz creation application with support for multiple question types (True/False, Text Input, Multiple Choice). Built with Next.js, Express.js, TypeScript, and SQLite.

## Quick Start

### Setup
```bash
# Backend
cd backend
npm install
cp .env.example .env
npm run db:generate
npm run db:push

# Frontend
cd ../frontend
npm install
```

### Run
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm run dev
```

### Access
- App: http://localhost:3000
- API: http://localhost:3001

## Features

- Create quizzes with Boolean, Input, and Checkbox questions
- Set correct answers and take quizzes
- View all quizzes and detailed quiz information
- Delete quizzes
- Responsive design
