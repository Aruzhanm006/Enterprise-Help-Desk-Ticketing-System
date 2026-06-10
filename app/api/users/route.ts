import { prisma } from '@/lib/prisma';

export async function GET() {
  const existingUsers = await prisma.user.findMany({ orderBy: { name: 'asc' } });

  if (existingUsers.length > 0) {
    return new Response(JSON.stringify(existingUsers), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const defaultUsers = await prisma.user.createMany({
    data: [
      { name: 'Amina Reyes', email: 'amina@helpdesk.local', role: 'Support Lead' },
      { name: 'Evan Park', email: 'evan@helpdesk.local', role: 'Support Agent' },
      { name: 'Priya Singh', email: 'priya@helpdesk.local', role: 'Support Agent' },
    ],
  });

  const users = await prisma.user.findMany({ orderBy: { name: 'asc' } });
  return new Response(JSON.stringify(users), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}
