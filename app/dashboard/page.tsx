import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { getDb } from '@/lib/db';

export default async function DashboardPage() {
  const session = await getSession();
  if (!session.userId) redirect('/login');

  const sql = getDb();
  const rows = await sql`SELECT id, username, email, created_at FROM users WHERE id = ${session.userId} LIMIT 1`;
  const user = rows[0];

  return (
    <div className="min-h-screen">
      <nav className="bg-gray-900 text-white px-6 py-4 flex justify-between items-center">
        <span className="font-semibold text-lg">HUB</span>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-300">
            Hi, <strong>{user.username}</strong>
          </span>
          <form action="/api/auth/logout" method="POST">
            <button
              type="submit"
              className="border border-white text-white text-sm px-3 py-1 rounded hover:bg-white hover:text-gray-900 transition"
            >
              Logout
            </button>
          </form>
        </div>
      </nav>

      <div className="flex items-center justify-center mt-16 px-4">
        <div className="bg-white rounded-xl shadow p-8 w-full max-w-md">
          <h2 className="text-xl font-semibold mb-4">Welcome, {user.username}!</h2>
          <hr className="mb-4" />
          <p className="text-sm text-gray-600 mb-2">
            <span className="font-medium">Email:</span> {user.email}
          </p>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Member since:</span>{' '}
            {new Date(user.created_at).toLocaleDateString()}
          </p>
        </div>
      </div>
    </div>
  );
}
