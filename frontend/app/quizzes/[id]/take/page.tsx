'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { quizApi } from '../../../../services/api';
import { Quiz, QuestionType } from '../../../../types/quiz';

interface UserAnswer {
  questionId: number;
  answer: string | boolean | string[];
}

export default function TakeQuizPage() {
  const params = useParams();
  const router = useRouter();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);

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
      setUserAnswers(data.questions.map(q => ({ questionId: q.id!, answer: '' })));
      setError(null);
    } catch (err) {
      setError('Failed to load quiz. Please try again.');
      console.error('Error loading quiz:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionId: number, answer: string | boolean | string[]) => {
    setUserAnswers(prev => 
      prev.map(ua => 
        ua.questionId === questionId 
          ? { ...ua, answer }
          : ua
      )
    );
  };

  const handleCheckboxChange = (questionId: number, option: string, checked: boolean) => {
    setUserAnswers(prev => 
      prev.map(ua => {
        if (ua.questionId === questionId) {
          const currentAnswers = Array.isArray(ua.answer) ? ua.answer : [];
          const newAnswers = checked 
            ? [...currentAnswers, option]
            : currentAnswers.filter(a => a !== option);
          return { ...ua, answer: newAnswers };
        }
        return ua;
      })
    );
  };

  const calculateScore = () => {
    if (!quiz) return 0;
    
    let correct = 0;
    userAnswers.forEach((userAnswer, index) => {
      const question = quiz.questions[index];
      if (question && question.answer) {
        if (question.type === QuestionType.BOOLEAN) {
          if (userAnswer.answer === question.answer) correct++;
        } else if (question.type === QuestionType.INPUT) {
          const userText = (userAnswer.answer as string).toLowerCase().trim();
          const correctText = (question.answer as string).toLowerCase().trim();
          if (userText === correctText) correct++;
        } else if (question.type === QuestionType.CHECKBOX) {
          const userSelections = Array.isArray(userAnswer.answer) ? userAnswer.answer : [];
          const correctSelections = Array.isArray(question.answer) ? question.answer : [];
          if (JSON.stringify(userSelections.sort()) === JSON.stringify(correctSelections.sort())) {
            correct++;
          }
        }
      }
    });
    
    return correct;
  };

  const handleSubmit = () => {
    const finalScore = calculateScore();
    setScore(finalScore);
    setShowResults(true);
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < (quiz?.questions.length || 0) - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const renderQuestion = (question: any, index: number) => {
    const userAnswer = userAnswers.find(ua => ua.questionId === question.id);
    
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Question {index + 1} of {quiz?.questions.length}
            </h3>
            <div className="text-sm text-gray-500">
              {index + 1}/{quiz?.questions.length}
            </div>
          </div>
          <p className="text-gray-700 text-lg mb-6">{question.text}</p>
        </div>

        {question.type === QuestionType.BOOLEAN && (
          <div className="space-y-3">
            <div className="flex items-center">
              <input
                type="radio"
                id={`q${index}-true`}
                name={`question-${question.id}`}
                value="true"
                checked={userAnswer?.answer === true}
                onChange={() => handleAnswerChange(question.id, true)}
                className="mr-3 text-blue-600"
              />
              <label htmlFor={`q${index}-true`} className="text-gray-700 cursor-pointer">
                True
              </label>
            </div>
            <div className="flex items-center">
              <input
                type="radio"
                id={`q${index}-false`}
                name={`question-${question.id}`}
                value="false"
                checked={userAnswer?.answer === false}
                onChange={() => handleAnswerChange(question.id, false)}
                className="mr-3 text-blue-600"
              />
              <label htmlFor={`q${index}-false`} className="text-gray-700 cursor-pointer">
                False
              </label>
            </div>
          </div>
        )}

        {question.type === QuestionType.INPUT && (
          <input
            type="text"
            value={userAnswer?.answer as string || ''}
            onChange={(e) => handleAnswerChange(question.id, e.target.value)}
            placeholder="Type your answer here..."
            className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          />
        )}

        {question.type === QuestionType.CHECKBOX && question.options && (
          <div className="space-y-3">
            {question.options.map((option: string, optionIndex: number) => {
              const isChecked = Array.isArray(userAnswer?.answer) && 
                userAnswer.answer.includes(option);
              
              return (
                <div key={optionIndex} className="flex items-center">
                  <input
                    type="checkbox"
                    id={`q${index}-opt${optionIndex}`}
                    checked={isChecked}
                    onChange={(e) => handleCheckboxChange(question.id, option, e.target.checked)}
                    className="mr-3 text-blue-600"
                  />
                  <label 
                    htmlFor={`q${index}-opt${optionIndex}`} 
                    className="text-gray-700 cursor-pointer"
                  >
                    {option}
                  </label>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderResults = () => {
    if (!quiz) return null;

    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Quiz Completed!</h2>
          <div className="text-6xl mb-4">
            {score === quiz.questions.length ? '🎉' : score > quiz.questions.length / 2 ? '👍' : '📚'}
          </div>
          <p className="text-xl text-gray-700 mb-6">
            You scored <span className="font-bold text-blue-600">{score}</span> out of{' '}
            <span className="font-bold">{quiz.questions.length}</span> questions correct!
          </p>
          <p className="text-lg text-gray-600 mb-8">
            {score === quiz.questions.length 
              ? 'Perfect score! Excellent work!' 
              : score > quiz.questions.length / 2 
                ? 'Great job! You got most of them right.' 
                : 'Keep practicing! You\'ll do better next time.'}
          </p>
          
          <div className="flex justify-center space-x-4">
            <button
              onClick={() => {
                setShowResults(false);
                setCurrentQuestionIndex(0);
                setUserAnswers(quiz.questions.map(q => ({ questionId: q.id!, answer: '' })));
              }}
              className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors"
            >
              Take Again
            </button>
            <Link
              href={`/quizzes/${quiz.id}`}
              className="bg-gray-600 text-white px-6 py-3 rounded-md hover:bg-gray-700 transition-colors"
            >
              Back to Quiz Details
            </Link>
            <Link
              href="/quizzes"
              className="border border-gray-300 text-gray-700 px-6 py-3 rounded-md hover:bg-gray-50 transition-colors"
            >
              All Quizzes
            </Link>
          </div>
        </div>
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

  if (showResults) {
    return (
      <div className="px-4 py-8">
        {renderResults()}
      </div>
    );
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];

  return (
    <div className="px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link
            href={`/quizzes/${quiz.id}`}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            ← Back to Quiz Details
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Taking: {quiz.title}</h1>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentQuestionIndex + 1) / quiz.questions.length) * 100}%` }}
            />
          </div>
        </div>

        {currentQuestion && renderQuestion(currentQuestion, currentQuestionIndex)}

        <div className="flex justify-between mt-8">
          <button
            onClick={prevQuestion}
            disabled={currentQuestionIndex === 0}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>

          {currentQuestionIndex === quiz.questions.length - 1 ? (
            <button
              onClick={handleSubmit}
              className="px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
            >
              Submit Quiz
            </button>
          ) : (
            <button
              onClick={nextQuestion}
              className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Next
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
