# AroMi AI Agent – Adaptive Health & Wellness Coach

## Overview

AroMi AI Agent is an AI-powered wellness assistant that provides personalized workout plans, nutrition guidance, and fitness coaching using Large Language Models.

The system dynamically adapts recommendations based on user profile information and progress tracking.

---

## Features

- AI Workout Generator
- AI Meal Planner
- AI Fitness Coach
- Exercise Video Finder
- User Profile Memory
- Progress Tracking
- Adaptive AI Agent
- Tool-based AI decision system

---

## Tech Stack

Frontend: React (Vite)  
Backend: FastAPI  
AI Model: Groq LLM  
Database: SQLite  

---

## Architecture

User → React Frontend → FastAPI Backend → AI Agent → Tool Selection → Response

---

## API Endpoints

POST /generate-workout  
POST /generate-meal-plan  
POST /ai-coach  
POST /exercise-video  
POST /save-profile  
POST /save-progress  
POST /agent  

---

## Running the Project

### Backend
cd backend
pip install -r requirements.txt
uvicorn main:app --reload


### Frontend
cd frontend
npm install
npm run dev


Open:

http://localhost:5173

## Future Improvements

- AI habit tracking
- wearable integration
- smarter adaptive training plans
- improving web site front and backend for better UI/UX
- mobile application

## Demo

![AroMi AI Agent Demo](aromi-ai.png)
