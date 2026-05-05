import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getDb } from '@/lib/db';
import { getSession } from '@/lib/session';

export async function POST(req: NextRequest) {
  const { username, email, password } = await req.json();

  if (!username || !email || !password) {
    return NextResponse.json({ error: 'Please fill in all fields.' }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 });
  }

  const sql = getDb();
  const existing = await sql`
    SELECT id FROM users WHERE username = ${username} OR email = ${email} LIMIT 1
  `;
  if (existing.length > 0) {
    return NextResponse.json({ error: 'Username or email is already taken.' }, { status: 409 });
  }

  const hash = await bcrypt.hash(password, 10);
  const rows = await sql`
    INSERT INTO users (username, email, password) VALUES (${username}, ${email}, ${hash})
    RETURNING id, username
  `;
  const user = rows[0];

  const session = await getSession();
  session.userId = user.id;
  session.username = user.username;
  await session.save();

  return NextResponse.json({ ok: true });
}
