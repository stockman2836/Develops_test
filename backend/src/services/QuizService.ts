import { PrismaClient } from '@prisma/client';
import { CreateQuizDto, QuizSummary, QuizDetail } from '../types/quiz.types';

export class QuizService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  async createQuiz(data: CreateQuizDto): Promise<QuizDetail> {
    const quiz = await this.prisma.quiz.create({
      data: {
        title: data.title,
        questions: {
          create: data.questions.map(question => ({
            text: question.text,
            type: question.type,
            options: question.options ? JSON.stringify(question.options) : null,
            answer: question.answer ? JSON.stringify(question.answer) : null,
          }))
        }
      },
      include: {
        questions: true
      }
    });

    return this.formatQuizDetail(quiz);
  }

  async getAllQuizzes(): Promise<QuizSummary[]> {
    const quizzes = await this.prisma.quiz.findMany({
      include: {
        _count: {
          select: { questions: true }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return quizzes.map(quiz => ({
      id: quiz.id,
      title: quiz.title,
      questionCount: quiz._count.questions,
      createdAt: quiz.createdAt
    }));
  }

  async getQuizById(id: number): Promise<QuizDetail | null> {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id },
      include: {
        questions: true
      }
    });

    if (!quiz) return null;

    return this.formatQuizDetail(quiz);
  }

  async deleteQuiz(id: number): Promise<boolean> {
    try {
      await this.prisma.quiz.delete({
        where: { id }
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  private formatQuizDetail(quiz: any): QuizDetail {
    return {
      id: quiz.id,
      title: quiz.title,
      createdAt: quiz.createdAt,
      questions: quiz.questions.map((question: any) => ({
        id: question.id,
        text: question.text,
        type: question.type,
        options: question.options ? JSON.parse(question.options) : undefined,
        answer: question.answer ? JSON.parse(question.answer) : undefined,
      }))
    };
  }
}
