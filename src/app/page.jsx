export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-white">
      <div className="text-center">
        <div className="mb-6">
          <h1 className="text-4xl font-bold text-blue-600 mb-2">TutorAI</h1>
          <p className="text-gray-500 text-lg">
            Online tutoring platform with AI-powered student assessment
          </p>
        </div>
        <a
          href="http://localhost:8082/oauth2/authorization/google"
          className="inline-flex items-center gap-3 bg-white border border-gray-300 text-gray-700 px-6 py-3 rounded-lg shadow hover:shadow-md transition-shadow"
        >
          <img
            src="https://www.google.com/favicon.ico"
            width={20}
            height={20}
            alt="Google"
          />
          Sign in with Google
        </a>
      </div>
    </main>
  );
}
