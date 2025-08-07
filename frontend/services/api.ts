import axios from 'axios';
import { Quiz, QuizSummary } from '../types/quiz';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const quizApi = {
  createQuiz: async (quiz: Quiz): Promise<Quiz> => {
    const response = await api.post('/quizzes', quiz);
    return response.data;
  },

  getAllQuizzes: async (): Promise<QuizSummary[]> => {
    const response = await api.get('/quizzes');
    return response.data;
  },

  getQuizById: async (id: number): Promise<Quiz> => {
    const response = await api.get(`/quizzes/${id}`);
    return response.data;
  },

  deleteQuiz: async (id: number): Promise<void> => {
    await api.delete(`/quizzes/${id}`);
  },
};
