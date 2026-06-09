import { NextResponse } from 'next/server';
import db from '@/db';
import { applicationSchema } from '@/lib/validations';

function getStats() {
  const stats = db.prepare(`
    SELECT status, COUNT(*) as count 
    FROM applications 
    GROUP BY status
  `).all() as { status: string, count: number }[];

  const total = db.prepare(`SELECT COUNT(*) as count FROM applications`).get() as { count: number };

  const statsObj = {
    Total: total.count,
    Applied: 0,
    'Interview Scheduled': 0,
    Rejected: 0,
    'Offer Received': 0,
  };

  stats.forEach(row => {
    if (row.status in statsObj) {
      statsObj[row.status as keyof typeof statsObj] = row.count;
    }
  });

  return statsObj;
}

export async function GET() {
  try {
    const data = db.prepare('SELECT * FROM applications ORDER BY created_at DESC').all();
    const stats = getStats();
    
    return NextResponse.json({ data, stats });
  } catch (error) {
    console.error('Failed to get applications:', error);
    return NextResponse.json({ error: 'Failed to get applications' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = applicationSchema.safeParse(body);
    
    if (!validation.success) {
      const issues = validation.error.issues.map(issue => ({
        field: issue.path[0],
        message: issue.message
      }));
      return NextResponse.json({ error: 'Validation failed', issues }, { status: 400 });
    }

    const { company, role, date_applied, status, email, job_url } = validation.data;
    
    const stmt = db.prepare(`
      INSERT INTO applications (company, role, date_applied, status, email, job_url)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(company, role, date_applied, status, email, job_url || null);
    
    const data = db.prepare('SELECT * FROM applications WHERE id = ?').get(result.lastInsertRowid);
    const stats = getStats();
    
    return NextResponse.json({ data, stats }, { status: 201 });
  } catch (error) {
    console.error('Failed to create application:', error);
    return NextResponse.json({ error: 'Failed to create application' }, { status: 500 });
  }
}
