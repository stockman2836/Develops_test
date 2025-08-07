import Link from 'next/link';

export default function Home() {
  return (
    <div className="px-4 py-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-6">
          Welcome to Quiz Builder
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Create custom quizzes with various question types, manage your quiz collection, 
          and view detailed quiz information all in one place.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/create"
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Create New Quiz
          </Link>
          <Link
            href="/quizzes"
            className="inline-flex items-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            View All Quizzes
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="bg-blue-100 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Multiple Question Types
              </h3>
              <p className="text-gray-600">
                Support for Boolean (True/False), Input (Text), and Checkbox (Multiple Choice) questions.
              </p>
            </div>
          </div>
          
          <div className="text-center">
            <div className="bg-green-100 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Easy Management
              </h3>
              <p className="text-gray-600">
                View all your quizzes in a clean dashboard and manage them with simple actions.
              </p>
            </div>
          </div>
          
          <div className="text-center">
            <div className="bg-purple-100 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Detailed Views
              </h3>
              <p className="text-gray-600">
                View complete quiz details including all questions and their structure.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
