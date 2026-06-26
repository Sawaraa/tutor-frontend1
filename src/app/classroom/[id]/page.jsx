'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Cookies from 'js-cookie';
import api from '@/lib/api';

export default function ClassroomPage() {
  const router = useRouter();
  const { id } = useParams();
  const [classroom, setClassroom] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isOwner, setIsOwner] = useState(false); 
  const [showCreateLesson, setShowCreateLesson] = useState(false);
  const [newLesson, setNewLesson] = useState({
    title: '', content: '', type: 'MATERIAL', fileOrUrl: '', maxScore: 100, dueDate: '',
  });

  // ← НОВІ стани для edit і delete
  const [showEditModal, setShowEditModal] = useState(false);
  const [editLesson, setEditLesson] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [activeTab, setActiveTab] = useState('lessons');
  const [members, setMembers] = useState([]);

  useEffect(() => {
    const token = Cookies.get('token');
    if (!token) { router.push('/'); return; }
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [classRes, lessonsRes, membersRes] = await Promise.all([
        api.get(`/api/classrooms/${id}`),
        api.get(`/api/classrooms/${id}/lessons`),
        api.get(`/api/classrooms/${id}/members`),
      ]);
      setClassroom(classRes.data);
      setLessons(lessonsRes.data);
      setMembers(membersRes.data);

      const token = Cookies.get('token');
      const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(atob(base64));
      setIsOwner(Number(payload.sub) === Number(classRes.data.tutorId));

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createLesson = async () => {
    try {
      const payload = {
        ...newLesson,
        dueDate: newLesson.dueDate ? new Date(newLesson.dueDate).toISOString() : null,
        fileOrUrl: newLesson.fileOrUrl || null,
      };
      await api.post(`/api/classrooms/${id}/lessons`, payload);
      setShowCreateLesson(false);
      setNewLesson({ title: '', content: '', type: 'MATERIAL', fileOrUrl: '', maxScore: 100, dueDate: '' });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // ← НОВІ функції
  const openEdit = (e, lesson) => {
    e.stopPropagation(); // щоб не переходило на сторінку уроку
    setEditLesson({
      ...lesson,
      dueDate: lesson.dueDate ? lesson.dueDate.slice(0, 16) : '',
    });
    setShowEditModal(true);
  };

  const saveEdit = async () => {
    try {
      const payload = {
        ...editLesson,
        dueDate: editLesson.dueDate ? new Date(editLesson.dueDate).toISOString() : null,
        fileOrUrl: editLesson.fileOrUrl || null,
      };
      await api.put(`/api/classrooms/${id}/lessons/${editLesson.id}`, payload);
      setShowEditModal(false);
      setEditLesson(null);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteLesson = async (e, lessonId) => {
    e.stopPropagation();
    if (!confirm('Видалити урок?')) return;
    setDeletingId(lessonId);
    try {
      await api.delete(`/api/classrooms/${id}/lessons/${lessonId}`);
      fetchData();
    } catch (err) {
      console.error(err);
    } finally {
      setDeletingId(null);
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
        <button onClick={() => router.push('/dashboard')} className="text-gray-500 hover:text-gray-700">
          ← Back
        </button>
        <h1 className="text-xl font-bold text-gray-800">{classroom?.name}</h1>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-8">
        <div className="bg-blue-600 rounded-xl p-6 mb-6 text-white">
          <h2 className="text-2xl font-bold mb-1">{classroom?.name}</h2>
          <p className="opacity-80">{classroom?.tutorName}</p>
          {classroom?.description && <p className="opacity-70 text-sm mt-2">{classroom?.description}</p>}
          <p className="text-xs opacity-60 mt-3">Invite code: {classroom?.inviteCode}</p>
        </div>

        {/* Tabs */}
<div className="flex gap-2 mb-4 border-b border-gray-200">
  <button
    onClick={() => setActiveTab('lessons')}
    className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
      activeTab === 'lessons'
        ? 'border-blue-600 text-blue-600'
        : 'border-transparent text-gray-500 hover:text-gray-700'
    }`}
  >
    Lessons
  </button>
  <button
    onClick={() => setActiveTab('people')}
    className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
      activeTab === 'people'
        ? 'border-blue-600 text-blue-600'
        : 'border-transparent text-gray-500 hover:text-gray-700'
    }`}
  >
    People
  </button>
</div>

{/* Lessons tab */}
{activeTab === 'lessons' && (
  <>
    <div className="flex justify-end mb-4">
      {isOwner && (
        <button
          onClick={() => setShowCreateLesson(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm"
        >
          + Add lesson
        </button>
      )}
    </div>

    {lessons.length === 0 ? (
      <div className="text-center py-16 text-gray-400"><p>No lessons yet</p></div>
    ) : (
      <div className="space-y-3">
        {lessons.map((lesson) => (
          <div
            key={lesson.id}
            onClick={() => router.push(`/lesson/${id}/${lesson.id}`)}
            className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer border border-gray-100 flex items-center gap-4"
          >
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold ${lesson.type === 'TASK' ? 'bg-orange-400' : 'bg-blue-400'}`}>
              {lesson.type === 'TASK' ? '★' : '📄'}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-gray-800">{lesson.title}</h4>
              <p className="text-sm text-gray-500 line-clamp-1">{lesson.content}</p>
            </div>
            <span className={`text-xs px-2 py-1 rounded-full flex-shrink-0 ${lesson.type === 'TASK' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
              {lesson.type}
            </span>
            {isOwner && (
              <>
                <button onClick={(e) => openEdit(e, lesson)}
                  className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 hover:bg-gray-100 text-gray-500" title="Edit">
                  ✏️
                </button>
                <button onClick={(e) => deleteLesson(e, lesson.id)} disabled={deletingId === lesson.id}
                  className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg border border-red-200 hover:bg-red-50 text-red-500 disabled:opacity-50" title="Delete">
                  🗑️
                </button>
              </>
            )}
          </div>
        ))}
      </div>
    )}
  </>
)}

{/* People tab */}
{activeTab === 'people' && (
  <div className="space-y-2">
    {/* Owner section */}
    <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Teacher</p>
    {members.filter(m => m.role === 'OWNER').map(m => (
      <div key={m.id} className="bg-white rounded-xl p-4 border border-gray-100 flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-medium text-sm flex-shrink-0">
          {m.fullName?.charAt(0)}
        </div>
        <span className="text-gray-800 text-sm font-medium">{m.fullName}</span>
        <span className="ml-auto text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">Teacher</span>
      </div>
    ))}

    <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mt-4 mb-2">
      Students ({members.filter(m => m.role === 'STUDENT').length})
    </p>
    {members.filter(m => m.role === 'STUDENT').map(m => (
      <div key={m.id} className="bg-white rounded-xl p-4 border border-gray-100 flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-medium text-sm flex-shrink-0">
          {m.fullName?.charAt(0)}
        </div>
        <span className="text-gray-800 text-sm">{m.fullName}</span>
      </div>
    ))}

    {members.filter(m => m.role === 'STUDENT').length === 0 && (
      <div className="text-center py-10 text-gray-400 text-sm">No students yet</div>
    )}
  </div>
)}
      </div>

      {showCreateLesson && (
  <div className="fixed inset-0 bg-blue-100 bg-opacity-80 flex items-center justify-center z-50">
    <div className="bg-white rounded-xl p-6 w-full max-w-lg mx-4 max-h-screen overflow-y-auto">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">Create lesson</h3>
      <input type="text" placeholder="Title" value={newLesson.title}
        onChange={(e) => setNewLesson({ ...newLesson, title: e.target.value })}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3 focus:outline-none focus:border-blue-500 text-gray-800" />
      <textarea placeholder="Description / instructions" value={newLesson.content}
        onChange={(e) => setNewLesson({ ...newLesson, content: e.target.value })}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3 focus:outline-none focus:border-blue-500 text-gray-800" rows={3} />
      <select value={newLesson.type} onChange={(e) => setNewLesson({ ...newLesson, type: e.target.value })}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3 focus:outline-none focus:border-blue-500 text-gray-800">
        <option value="MATERIAL">Material</option>
        <option value="TASK">Task</option>
      </select>
      <input type="text" placeholder="Google Doc link (optional)" value={newLesson.fileOrUrl}
        onChange={(e) => setNewLesson({ ...newLesson, fileOrUrl: e.target.value })}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3 focus:outline-none focus:border-blue-500 text-gray-800" />
      {newLesson.type === 'TASK' && (<>
        <input type="number" placeholder="Max score" value={newLesson.maxScore}
          onChange={(e) => setNewLesson({ ...newLesson, maxScore: parseInt(e.target.value) })}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3 focus:outline-none focus:border-blue-500 text-gray-800" />
        <input type="datetime-local" value={newLesson.dueDate}
          onChange={(e) => setNewLesson({ ...newLesson, dueDate: e.target.value })}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3 focus:outline-none focus:border-blue-500 text-gray-800" />
      </>)}
      <div className="flex justify-end gap-3 mt-2">
        <button onClick={() => setShowCreateLesson(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
        <button onClick={createLesson} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Create</button>
      </div>
    </div>
  </div>
)}

{showEditModal && editLesson && (
  <div className="fixed inset-0 bg-blue-100 bg-opacity-80 flex items-center justify-center z-50">
    <div className="bg-white rounded-xl p-6 w-full max-w-lg mx-4 max-h-screen overflow-y-auto">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">Edit lesson</h3>
      <input type="text" placeholder="Title" value={editLesson.title}
        onChange={(e) => setEditLesson({ ...editLesson, title: e.target.value })}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3 focus:outline-none focus:border-blue-500 text-gray-800" />
      <textarea placeholder="Description / instructions" value={editLesson.content}
        onChange={(e) => setEditLesson({ ...editLesson, content: e.target.value })}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3 focus:outline-none focus:border-blue-500 text-gray-800" rows={3} />
      <select value={editLesson.type} onChange={(e) => setEditLesson({ ...editLesson, type: e.target.value })}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3 focus:outline-none focus:border-blue-500 text-gray-800">
        <option value="MATERIAL">Material</option>
        <option value="TASK">Task</option>
      </select>
      <input type="text" placeholder="Google Doc link (optional)" value={editLesson.fileOrUrl || ''}
        onChange={(e) => setEditLesson({ ...editLesson, fileOrUrl: e.target.value })}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3 focus:outline-none focus:border-blue-500 text-gray-800" />
      {editLesson.type === 'TASK' && (<>
        <input type="number" placeholder="Max score" value={editLesson.maxScore || 100}
          onChange={(e) => setEditLesson({ ...editLesson, maxScore: parseInt(e.target.value) })}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3 focus:outline-none focus:border-blue-500 text-gray-800" />
        <input type="datetime-local" value={editLesson.dueDate || ''}
          onChange={(e) => setEditLesson({ ...editLesson, dueDate: e.target.value })}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3 focus:outline-none focus:border-blue-500 text-gray-800" />
      </>)}
      <div className="flex justify-end gap-3 mt-2">
        <button onClick={() => { setShowEditModal(false); setEditLesson(null); }}
          className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
        <button onClick={saveEdit} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Save</button>
      </div>
    </div>
  </div>
)}
    </div>
  );
}