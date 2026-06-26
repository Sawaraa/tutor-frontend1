export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-white">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">
          TutorAI
        </h1>
        <p className="text-gray-500 mb-8">
          Online tutoring platform with AI-powered student assessment
        </p>
        <a
          href="http://localhost:8082/oauth2/authorization/google"
          className="bg-white border border-gray-300 text-gray-700 px-6 py-3 rounded-lg shadow hover:shadow-md flex items-center gap-3 mx-auto w-fit"
        >
          <img src="https://www.google.com/favicon.ico" width={20} height={20} alt="Google" />
          Sign in with Google
        </a>
      </div>
    </main>
  );
}