'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { jwtDecode } from 'jwt-decode';
import Cookies from 'js-cookie';
import api from '@/lib/api';
import Image from 'next/image';

export default function Dashboard() {
  const router = useRouter();
  const [classrooms, setClassrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [newClass, setNewClass] = useState({ name: '', description: '' });
  const [inviteCode, setInviteCode] = useState('');
  const [user, setUser] = useState(null);
  

  useEffect(() => {
    const token = Cookies.get('token');
    if (!token) {
        router.push('/');
        return;
    }
    const decoded = jwtDecode(token);
    setUser({
        name: decoded.name,
        picture: decoded.picture,
    });
    fetchClassrooms();
}, []);

  const fetchClassrooms = async () => {
    try {
      const res = await api.get('/api/classrooms/my');
      setClassrooms(res.data);

      const token = Cookies.get('token');
      const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(atob(base64));
      setCurrentUserId(Number(payload.sub));

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createClassroom = async () => {
    try {
      await api.post('/api/classrooms', newClass);
      setShowCreateModal(false);
      setNewClass({ name: '', description: '' });
      fetchClassrooms();
    } catch (err) {
      console.error(err);
    }
  };

  const joinClassroom = async () => {
    try {
      await api.post(`/api/classrooms/join/${inviteCode}`);
      setShowJoinModal(false);
      setInviteCode('');
      fetchClassrooms();
    } catch (err) {
      alert('Invalid invite code');
    }
  };

  const deleteClassroom = async (e, classroomId) => {
    e.stopPropagation();
    if (!confirm('Видалити клас?')) return;
    try {
      await api.delete(`/api/classrooms/${classroomId}`);
      fetchClassrooms();
    } catch (err) {
      console.error(err);
    }
};

  const logout = () => {
    Cookies.remove('token');
    router.push('/');
  };

  const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-red-500', 'bg-yellow-500', 'bg-pink-500'];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
        <h1 className="text-xl font-bold text-blue-600">TutorAI</h1>
        <div className="flex items-center gap-3">
          <button
          onClick={() => router.push('/calendar')}
          className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-lg hover:bg-gray-100"
          title="Calendar"
          >
            📅
</button>
          <button
            onClick={() => setShowJoinModal(true)}
            className="text-gray-600 hover:text-gray-900 px-4 py-2 rounded-lg hover:bg-gray-100"
          >
            Join class
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            + Create class
          </button>

          <div className="flex items-center gap-3">
            {user?.picture && (
              <Image
              src={user.picture}
              alt="avatar"
              width={32}
              height={32}
              className="rounded-full"
              />
              )}
              <button
              onClick={logout}
              className="text-gray-500 hover:text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-100 text-sm"
              >
                Sign out
                </button>
                </div>
        </div>
      </nav>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6">My classes</h2>

        {classrooms.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-lg mb-2">No classes yet</p>
            <p>Create a class or join one with an invite code</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {classrooms.map((classroom, index) => (
              <div
              key={classroom.id}
              onClick={() => router.push(`/classroom/${classroom.id}`)}
              className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow cursor-pointer overflow-hidden border border-gray-100 relative"
              >
                <div className={`${colors[index % colors.length]} h-24 p-4 flex items-end justify-between`}>
                  <h3 className="text-white font-semibold text-lg">{classroom.name}</h3>
                  {/* ← НОВА кнопка видалення */}
                  {currentUserId === Number(classroom.tutorId) && (
                    <button
                    onClick={(e) => deleteClassroom(e, classroom.id)}
                    className="absolute top-2 right-2 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white hover:bg-opacity-20 text-white"
                    title="Delete class"
                    >
                      🗑️
                      </button>
                    )}
                  </div>
                  <div className="p-4">
                    <p className="text-gray-500 text-sm">{classroom.tutorName}</p>
                    {classroom.description && (
                      <p className="text-gray-600 text-sm mt-1 line-clamp-2">{classroom.description}</p>
                      )}
                      <p className="text-gray-400 text-xs mt-3">Code: {classroom.inviteCode}</p>
                      </div>
                      </div>
                    ))}
                    </div>
                  )}
      </div>
      {/* Create Modal */}
      
{showCreateModal && (
  <div className="fixed inset-0 bg-blue-100 bg-opacity-80 flex items-center justify-center z-50">
    <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">Create class</h3>
      <input
        type="text"
        placeholder="Class name"
        value={newClass.name}
        onChange={(e) => setNewClass({ ...newClass, name: e.target.value })}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3 focus:outline-none focus:border-blue-500 text-gray-800"
      />
      <textarea
        placeholder="Description (optional)"
        value={newClass.description}
        onChange={(e) => setNewClass({ ...newClass, description: e.target.value })}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-4 focus:outline-none focus:border-blue-500 text-gray-800"
        rows={3}
      />
      <div className="flex justify-end gap-3">
        <button onClick={() => setShowCreateModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">
          Cancel
        </button>
        <button onClick={createClassroom} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          Create
        </button>
      </div>
    </div>
  </div>
)}

{/* Join Modal */}
{showJoinModal && (
  <div className="fixed inset-0 bg-blue-100 bg-opacity-80 flex items-center justify-center z-50">
    <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">Join class</h3>
      <input
        type="text"
        placeholder="Enter invite code"
        value={inviteCode}
        onChange={(e) => setInviteCode(e.target.value)}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-4 focus:outline-none focus:border-blue-500 text-gray-800"
      />
      <div className="flex justify-end gap-3">
        <button onClick={() => setShowJoinModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">
          Cancel
        </button>
        <button onClick={joinClassroom} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          Join
        </button>
      </div>
    </div>
  </div>
)}
    </div>
  );
}
