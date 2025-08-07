import { Request, Response } from 'express';
import { QuizService } from '../services/QuizService';
import { CreateQuizDto } from '../types/quiz.types';

export class QuizController {
  private quizService: QuizService;

  constructor() {
    this.quizService = new QuizService();
  }

  createQuiz = async (req: Request, res: Response) => {
    try {
      const quizData: CreateQuizDto = req.body;
      
      if (!quizData.title || !quizData.questions || quizData.questions.length === 0) {
        return res.status(400).json({
          error: 'Title and at least one question are required'
        });
      }

      const quiz = await this.quizService.createQuiz(quizData);
      res.status(201).json(quiz);
    } catch (error) {
      console.error('Error creating quiz:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getAllQuizzes = async (req: Request, res: Response) => {
    try {
      const quizzes = await this.quizService.getAllQuizzes();
      res.json(quizzes);
    } catch (error) {
      console.error('Error fetching quizzes:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getQuizById = async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid quiz ID' });
      }

      const quiz = await this.quizService.getQuizById(id);
      
      if (!quiz) {
        return res.status(404).json({ error: 'Quiz not found' });
      }

      res.json(quiz);
    } catch (error) {
      console.error('Error fetching quiz:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  deleteQuiz = async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid quiz ID' });
      }

      const deleted = await this.quizService.deleteQuiz(id);
      
      if (!deleted) {
        return res.status(404).json({ error: 'Quiz not found' });
      }

      res.status(204).send();
    } catch (error) {
      console.error('Error deleting quiz:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}
