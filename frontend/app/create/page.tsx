'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { quizApi } from '../../services/api';
import { QuestionType } from '../../types/quiz';

const questionSchema = z.object({
  text: z.string().min(1, 'Question text is required'),
  type: z.nativeEnum(QuestionType),
  options: z.array(z.string()).optional(),
  answer: z.union([z.string(), z.boolean(), z.array(z.string())]).optional(),
});

const quizSchema = z.object({
  title: z.string().min(1, 'Quiz title is required'),
  questions: z.array(questionSchema).min(1, 'At least one question is required'),
});

type QuizFormData = z.infer<typeof quizSchema>;

export default function CreateQuizPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const { register, control, handleSubmit, watch, setValue, formState: { errors } } = useForm<QuizFormData>({
    resolver: zodResolver(quizSchema),
    defaultValues: {
      title: '',
      questions: [{ text: '', type: QuestionType.BOOLEAN }]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'questions'
  });

  const watchedQuestions = watch('questions');

  useEffect(() => {
    watchedQuestions.forEach((question, index) => {
      if (question.type === QuestionType.CHECKBOX && (!question.options || question.options.length === 0)) {
        setValue(`questions.${index}.options`, ['']);
      }
    });
  }, [watchedQuestions, setValue]);

  const onSubmit = async (data: QuizFormData) => {
    try {
      setLoading(true);
      
      const processedQuestions = data.questions.map(question => {
        const processed = { ...question };
        
        if (question.type === QuestionType.CHECKBOX && !question.options) {
          processed.options = [];
        }
        
        if (question.type === QuestionType.BOOLEAN) {
          if (typeof question.answer === 'string') {
            processed.answer = question.answer === 'true';
          }
        }
        
        return processed;
      });

      await quizApi.createQuiz({
        ...data,
        questions: processedQuestions
      });
      
      router.push('/quizzes');
    } catch (error) {
      console.error('Error creating quiz:', error);
      alert('Failed to create quiz. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const addQuestion = () => {
    append({ text: '', type: QuestionType.BOOLEAN });
  };

  const removeQuestion = (index: number) => {
    if (fields.length > 1) {
      remove(index);
    }
  };

  const addOption = (questionIndex: number) => {
    const currentOptions = watchedQuestions[questionIndex]?.options || [];
    const newOptions = [...currentOptions, ''];
    setValue(`questions.${questionIndex}.options`, newOptions);
  };

  const removeOption = (questionIndex: number, optionIndex: number) => {
    const currentOptions = watchedQuestions[questionIndex]?.options || [];
    if (currentOptions.length > 1) {
      const newOptions = currentOptions.filter((_, i) => i !== optionIndex);
      setValue(`questions.${questionIndex}.options`, newOptions);
    }
  };

  return (
    <div className="px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Create New Quiz</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
              Quiz Title
            </label>
            <input
              {...register('title')}
              type="text"
              id="title"
              placeholder="Enter quiz title..."
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold text-gray-900">Questions</h2>
              <button
                type="button"
                onClick={addQuestion}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                Add Question
              </button>
            </div>

            {fields.map((field, questionIndex) => (
              <div key={field.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Question {questionIndex + 1}
                  </h3>
                  {fields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeQuestion(questionIndex)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  )}
                </div>


                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Question Text
                  </label>
                  <textarea
                    {...register(`questions.${questionIndex}.text`)}
                    rows={3}
                    placeholder="Enter your question..."
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  />
                  {errors.questions?.[questionIndex]?.text && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.questions[questionIndex]?.text?.message}
                    </p>
                  )}
                </div>


                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Question Type
                  </label>
                  <select
                    {...register(`questions.${questionIndex}.type`)}
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value={QuestionType.BOOLEAN}>True/False</option>
                    <option value={QuestionType.INPUT}>Text Input</option>
                    <option value={QuestionType.CHECKBOX}>Multiple Choice</option>
                  </select>
                </div>


                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Correct Answer
                  </label>
                  

                  {watchedQuestions[questionIndex]?.type === QuestionType.BOOLEAN && (
                    <div className="space-y-2">
                      <div className="flex items-center">
                        <input
                          {...register(`questions.${questionIndex}.answer`)}
                          type="radio"
                          id={`q${questionIndex}-answer-true`}
                          value="true"
                          className="mr-2"
                        />
                        <label htmlFor={`q${questionIndex}-answer-true`} className="text-gray-700">
                          True
                        </label>
                      </div>
                      <div className="flex items-center">
                        <input
                          {...register(`questions.${questionIndex}.answer`)}
                          type="radio"
                          id={`q${questionIndex}-answer-false`}
                          value="false"
                          className="mr-2"
                        />
                        <label htmlFor={`q${questionIndex}-answer-false`} className="text-gray-700">
                          False
                        </label>
                      </div>
                    </div>
                  )}


                  {watchedQuestions[questionIndex]?.type === QuestionType.INPUT && (
                    <input
                      {...register(`questions.${questionIndex}.answer`)}
                      type="text"
                      placeholder="Enter the correct answer..."
                      className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  )}


                  {watchedQuestions[questionIndex]?.type === QuestionType.CHECKBOX && 
                   watchedQuestions[questionIndex]?.options && 
                   watchedQuestions[questionIndex]?.options!.length > 0 && (
                    <Controller
                      name={`questions.${questionIndex}.answer`}
                      control={control}
                      defaultValue={[]}
                      render={({ field }) => (
                        <div className="space-y-2">
                          <p className="text-sm text-gray-600">Select the correct options:</p>
                          {watchedQuestions[questionIndex]?.options?.map((option: string, optionIndex: number) => {
                            const currentValue = Array.isArray(field.value) ? field.value : [];
                            const isChecked = currentValue.includes(option);
                            
                            return (
                              <div key={optionIndex} className="flex items-center">
                                <input
                                  type="checkbox"
                                  id={`q${questionIndex}-answer-${optionIndex}`}
                                  checked={isChecked}
                                  onChange={(e) => {
                                    const newValue = e.target.checked
                                      ? [...currentValue, option]
                                      : currentValue.filter(val => val !== option);
                                    field.onChange(newValue);
                                  }}
                                  className="mr-2"
                                />
                                <label htmlFor={`q${questionIndex}-answer-${optionIndex}`} className="text-gray-700">
                                  {option || `Option ${optionIndex + 1}`}
                                </label>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    />
                  )}
                </div>


                {watchedQuestions[questionIndex]?.type === QuestionType.CHECKBOX && (
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Answer Options
                      </label>
                      <button
                        type="button"
                        onClick={() => addOption(questionIndex)}
                        className="text-blue-600 hover:text-blue-800 text-sm"
                      >
                        + Add Option
                      </button>
                    </div>
                    
                    {(watchedQuestions[questionIndex]?.options || []).map((option, optionIndex) => (
                      <div key={optionIndex} className="flex gap-2 mb-2">
                        <input
                          {...register(`questions.${questionIndex}.options.${optionIndex}`)}
                          type="text"
                          placeholder={`Option ${optionIndex + 1}`}
                          className="flex-1 p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        />
                        {((watchedQuestions[questionIndex]?.options || []).length > 1) && (
                          <button
                            type="button"
                            onClick={() => removeOption(questionIndex, optionIndex)}
                            className="text-red-500 hover:text-red-700 px-2"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>


          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => router.push('/quizzes')}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Quiz'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
