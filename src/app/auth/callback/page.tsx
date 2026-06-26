'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Cookies from 'js-cookie';

export default function AuthCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const token = searchParams.get('token');
    if (token) {
      Cookies.set('token', token, { expires: 1 });
      router.push('/dashboard');
    } else {
      router.push('/');
    }
  }, []);

  return (
    <main className="min-h-screen flex items-center justify-center">
      <p className="text-gray-500">Signing in...</p>
    </main>
  );
}