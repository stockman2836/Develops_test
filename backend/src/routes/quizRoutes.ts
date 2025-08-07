import express from 'express';
import { QuizController } from '../controllers/QuizController';

const router = express.Router();
const quizController = new QuizController();

router.post('/', quizController.createQuiz);
router.get('/', quizController.getAllQuizzes);
router.get('/:id', quizController.getQuizById);
router.delete('/:id', quizController.deleteQuiz);

export default router;
