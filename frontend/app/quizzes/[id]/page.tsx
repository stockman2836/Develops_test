'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { quizApi } from '../../../services/api';
import { Quiz, QuestionType } from '../../../types/quiz';

export default function QuizDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (params.id) {
      loadQuiz(parseInt(params.id as string));
    }
  }, [params.id]);

  const loadQuiz = async (id: number) => {
    try {
      setLoading(true);
      const data = await quizApi.getQuizById(id);
      setQuiz(data);
      setError(null);
    } catch (err) {
      setError('Failed to load quiz. Please try again.');
      console.error('Error loading quiz:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteQuiz = async () => {
    if (!quiz) return;
    
    if (window.confirm('Are you sure you want to delete this quiz?')) {
      try {
        await quizApi.deleteQuiz(quiz.id!);
        router.push('/quizzes');
      } catch (err) {
        console.error('Error deleting quiz:', err);
        alert('Failed to delete quiz. Please try again.');
      }
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderQuestionType = (type: QuestionType) => {
    switch (type) {
      case QuestionType.BOOLEAN:
        return <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">True/False</span>;
      case QuestionType.INPUT:
        return <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">Text Input</span>;
      case QuestionType.CHECKBOX:
        return <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs">Multiple Choice</span>;
      default:
        return <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded text-xs">Unknown</span>;
    }
  };

  const renderQuestionPreview = (question: any, index: number) => {
    const isCorrectAnswer = (value: string | boolean, answer: any) => {
      if (question.type === QuestionType.BOOLEAN) {
        return String(answer) === String(value);
      }
      return false;
    };

    const isCorrectOption = (option: string, answer: any) => {
      if (question.type === QuestionType.CHECKBOX && Array.isArray(answer)) {
        return answer.includes(option);
      }
      return false;
    };

    return (
      <div key={question.id || index} className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Question {index + 1}
          </h3>
          {renderQuestionType(question.type)}
        </div>
        
        <p className="text-gray-700 mb-4">{question.text}</p>
        

        {question.type === QuestionType.BOOLEAN && (
          <div className="space-y-2">
            <div className="flex items-center">
              <input 
                type="radio" 
                id={`q${index}-true`} 
                name={`q${index}`} 
                disabled 
                checked={isCorrectAnswer(true, question.answer)}
                className="mr-2" 
              />
              <label 
                htmlFor={`q${index}-true`} 
                className={`${isCorrectAnswer(true, question.answer) 
                  ? 'text-green-700 font-semibold' 
                  : 'text-gray-600'}`}
              >
                True {isCorrectAnswer(true, question.answer) && '✓'}
              </label>
            </div>
            <div className="flex items-center">
              <input 
                type="radio" 
                id={`q${index}-false`} 
                name={`q${index}`} 
                disabled 
                checked={isCorrectAnswer(false, question.answer)}
                className="mr-2" 
              />
              <label 
                htmlFor={`q${index}-false`} 
                className={`${isCorrectAnswer(false, question.answer) 
                  ? 'text-green-700 font-semibold' 
                  : 'text-gray-600'}`}
              >
                False {isCorrectAnswer(false, question.answer) && '✓'}
              </label>
            </div>
          </div>
        )}
        

        {question.type === QuestionType.INPUT && (
          <div className="space-y-2">
            <input
              type="text"
              placeholder="Answer here..."
              disabled
              className="w-full p-3 border border-gray-300 rounded-md bg-gray-50"
            />
            {question.answer && (
              <div className="bg-green-50 border border-green-200 rounded-md p-3">
                <p className="text-sm text-green-800">
                  <span className="font-semibold">Correct Answer:</span> {question.answer}
                </p>
              </div>
            )}
          </div>
        )}
        

        {question.type === QuestionType.CHECKBOX && question.options && (
          <div className="space-y-2">
            {question.options.map((option: string, optionIndex: number) => {
              const isCorrect = isCorrectOption(option, question.answer);
              return (
                <div key={optionIndex} className="flex items-center">
                  <input 
                    type="checkbox" 
                    id={`q${index}-opt${optionIndex}`} 
                    disabled 
                    checked={isCorrect}
                    className="mr-2" 
                  />
                  <label 
                    htmlFor={`q${index}-opt${optionIndex}`} 
                    className={`${isCorrect 
                      ? 'text-green-700 font-semibold' 
                      : 'text-gray-600'}`}
                  >
                    {option} {isCorrect && '✓'}
                  </label>
                </div>
              );
            })}
            

            {question.answer && Array.isArray(question.answer) && question.answer.length > 0 && (
              <div className="mt-3 bg-green-50 border border-green-200 rounded-md p-3">
                <p className="text-sm text-green-800">
                  <span className="font-semibold">Correct Answer(s):</span>{' '}
                  {question.answer.join(', ')}
                </p>
              </div>
            )}
          </div>
        )}
        

        {!question.answer && (
          <div className="mt-3 bg-yellow-50 border border-yellow-200 rounded-md p-3">
            <p className="text-sm text-yellow-800">
              ⚠️ No correct answer has been set for this question
            </p>
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="px-4 py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading quiz...</p>
        </div>
      </div>
    );
  }

  if (error || !quiz) {
    return (
      <div className="px-4 py-8">
        <div className="text-center">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error || 'Quiz not found'}
          </div>
          <Link
            href="/quizzes"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Back to Quizzes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-8">
      <div className="mb-6">
        <Link
          href="/quizzes"
          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          ← Back to Quizzes
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{quiz.title}</h1>
            <div className="text-sm text-gray-600 space-y-1">
              <p>{quiz.questions.length} question{quiz.questions.length !== 1 ? 's' : ''}</p>
              {quiz.createdAt && <p>Created: {formatDate(quiz.createdAt)}</p>}
            </div>
          </div>
          <div className="flex space-x-2">
            <Link
              href={`/quizzes/${quiz.id}/take`}
              className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
            >
              Take Quiz
            </Link>
            <button
              onClick={handleDeleteQuiz}
              className="text-red-500 hover:text-red-700 p-2"
              title="Delete quiz"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-2xl font-semibold text-gray-900">Questions</h2>
        {quiz.questions.map((question, index) => renderQuestionPreview(question, index))}
      </div>
    </div>
  );
}
