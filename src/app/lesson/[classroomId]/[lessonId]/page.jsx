'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Cookies from 'js-cookie';
import api from '@/lib/api';

export default function LessonPage() {
  const router = useRouter();
  const { classroomId, lessonId } = useParams();
  const [lesson, setLesson] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [allSubmissions, setAllSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [answerUrl, setAnswerUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [gradingId, setGradingId] = useState(null);
  const [tutorScore, setTutorScore] = useState('');
  const [expandedFeedback, setExpandedFeedback] = useState(null);

  useEffect(() => {
    const token = Cookies.get('token');
    if (!token) { router.push('/'); return; }
    fetchLesson();
  }, [lessonId]);

  const fetchLesson = async () => {
    try {
      const lessonRes = await api.get(`/api/classrooms/${classroomId}/lessons/${lessonId}`);
      setLesson(lessonRes.data);

      // Try to get all submissions (tutor)
      try {
        const allRes = await api.get(`/api/classrooms/${classroomId}/lessons/${lessonId}/submissions`);
        setAllSubmissions(allRes.data);
        setIsOwner(true);
      } catch {
        // Not owner, try to get own submission
        try {
          const myRes = await api.get(`/api/classrooms/${classroomId}/lessons/${lessonId}/submissions/my`);
          setSubmission(myRes.data);
        } catch {
          // No submission yet
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = async () => {
    if (!answerUrl.trim()) return;
    setSubmitting(true);
    try {
      const res = await api.post(`/api/classrooms/${classroomId}/lessons/${lessonId}/submissions`, {
        answerFileOrUrl: answerUrl,
      });
      setSubmission(res.data);
      setAnswerUrl('');
    } catch (err) {
      alert('Error submitting answer');
    } finally {
      setSubmitting(false);
    }
  };

  const gradeSubmission = async (submissionId) => {
    try {
      await api.put(`/api/classrooms/${classroomId}/lessons/${lessonId}/submissions/${submissionId}/grade?tutorScore=${tutorScore}`);
      setGradingId(null);
      setTutorScore('');
      fetchLesson();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center gap-4">
        <button onClick={() => router.push(`/classroom/${classroomId}`)} className="text-gray-500 hover:text-gray-700">
          ← Back
        </button>
        <h1 className="text-xl font-bold text-gray-800">{lesson?.title}</h1>
        <span className={`text-xs px-2 py-1 rounded-full ml-auto ${lesson?.type === 'TASK' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
          {lesson?.type}
        </span>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-8">
        {/* Lesson content */}
        <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
          <p className="text-gray-700 whitespace-pre-wrap">{lesson?.content}</p>
          {lesson?.fileOrUrl && (
            <a
              href={lesson.fileOrUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 mt-4 text-blue-600 hover:underline text-sm"
            >
              📄 Open attached document
            </a>
          )}
          {lesson?.type === 'TASK' && (
            <div className="flex gap-4 mt-4 text-sm text-gray-500">
              {lesson.dueDate && <span>Due: {new Date(lesson.dueDate).toLocaleDateString()}</span>}
              {lesson.maxScore && <span>Max score: {lesson.maxScore}</span>}
            </div>
          )}
        </div>

        {/* STUDENT: Submit answer */}
        {lesson?.type === 'TASK' && !isOwner && (
          <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
            <h3 className="font-semibold text-gray-800 mb-4">Your submission</h3>

            {submission ? (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                    submission.status === 'GRADED' ? 'bg-green-100 text-green-700' :
                    submission.status === 'AI_REVIEWED' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                    {submission.status}
                  </span>
                </div>

                {submission.answerFileOrUrl && (
                  <a href={submission.answerFileOrUrl} target="_blank" rel="noopener noreferrer"
                    className="text-blue-600 hover:underline text-sm block mb-4">
                    📄 Your document
                  </a>
                )}

                {submission.studentFeedback && (
                  <div className="bg-blue-50 rounded-lg p-4 mb-4">
                    <p className="text-sm font-medium text-blue-800 mb-2">AI Feedback</p>
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">{submission.studentFeedback}</p>
                  </div>
                )}

                <div className="flex gap-4">
                  {submission.aiScore !== undefined && (
                    <div className="text-center">
                      <p className="text-2xl font-bold text-blue-600">{submission.aiScore}</p>
                      <p className="text-xs text-gray-500">AI score / {lesson.maxScore}</p>
                    </div>
                  )}
                  {submission.tutorScore !== null && submission.tutorScore !== undefined && (
                    <div className="text-center">
                      <p className="text-2xl font-bold text-green-600">{submission.tutorScore}</p>
                      <p className="text-xs text-gray-500">Tutor score / {lesson.maxScore}</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div>
                <p className="text-sm text-gray-500 mb-3">
                  Paste a Google Doc link with your answer (make sure it's shared as "Anyone with the link")
                </p>
                <input
                  type="text"
                  placeholder="https://docs.google.com/..."
                  value={answerUrl}
                  onChange={(e) => setAnswerUrl(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3 focus:outline-none focus:border-blue-500"
                />
                <button
                  onClick={submitAnswer}
                  disabled={submitting || !answerUrl.trim()}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {submitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      AI is checking...
                    </>
                  ) : 'Submit'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* TUTOR: All submissions */}
        {isOwner && lesson?.type === 'TASK' && (
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-4">
              Student submissions ({allSubmissions.length})
            </h3>

            {allSubmissions.length === 0 ? (
              <p className="text-gray-400 text-sm">No submissions yet</p>
            ) : (
              <div className="space-y-4">
                {allSubmissions.map((sub) => (
                  <div key={sub.id} className="border border-gray-100 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">{sub.studentName}</span>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        sub.status === 'GRADED' ? 'bg-green-100 text-green-700' :
                        sub.status === 'AI_REVIEWED' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {sub.status}
                      </span>
                    </div>

                    {sub.answerFileOrUrl && (
                      <a href={sub.answerFileOrUrl} target="_blank" rel="noopener noreferrer"
                        className="text-blue-600 hover:underline text-sm block mb-2">
                        📄 View answer
                      </a>
                    )}

                    {sub.tutorFeedback && (
                      <div className="bg-blue-50 rounded p-3 mb-3">
                        <button
                        onClick={() => setExpandedFeedback(expandedFeedback === sub.id ? null : sub.id)}
                        className="w-full flex items-center justify-between text-sm font-medium text-blue-700 mb-1"
                        >
                          <span>AI Feedback</span>
                          <span>{expandedFeedback === sub.id ? '▲ Hide' : '▼ Show'}</span>
                          </button>
                          {expandedFeedback === sub.id && (
                            <p className="text-sm text-gray-600 whitespace-pre-wrap">{sub.tutorFeedback}</p>
                            )}
                            </div>
                          )}

                    <div className="flex items-center justify-between">
                      <div className="flex gap-3 text-sm">
                        {sub.aiScore !== undefined && (
                          <span className="text-blue-600">AI: {sub.aiScore}/{lesson.maxScore}</span>
                        )}
                        {sub.tutorScore !== null && sub.tutorScore !== undefined && (
                          <span className="text-green-600 font-medium">Final: {sub.tutorScore}/{lesson.maxScore}</span>
                        )}
                      </div>

                      {gradingId === sub.id ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            placeholder="Score"
                            value={tutorScore}
                            onChange={(e) => setTutorScore(e.target.value)}
                            className="w-20 border border-gray-300 rounded px-2 py-1 text-sm"
                            min={0}
                            max={lesson.maxScore}
                          />
                          <button
                            onClick={() => gradeSubmission(sub.id)}
                            className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setGradingId(null)}
                            className="text-gray-500 px-2 py-1 rounded text-sm hover:bg-gray-100"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => { setGradingId(sub.id); setTutorScore(sub.aiScore || ''); }}
                          className="text-sm text-blue-600 hover:underline"
                        >
                          Grade
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
