import { prisma } from '@/lib/prisma';

export async function GET() {
  const tickets = await prisma.ticket.findMany({
    orderBy: { createdAt: 'desc' },
    include: { assignee: true },
  });
  return new Response(JSON.stringify(tickets), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, description, category, priority, requester, assigneeId } = body;

    if (!title || !description) {
      return new Response(JSON.stringify({ error: 'Title and description are required.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const ticket = await prisma.ticket.create({
      data: {
        title: String(title),
        description: String(description),
        category: String(category ?? 'General'),
        priority: String(priority ?? 'MEDIUM'),
        requester: String(requester ?? 'Anonymous'),
        assigneeId: assigneeId ? Number(assigneeId) : undefined,
      },
      include: { assignee: true },
    });

    return new Response(JSON.stringify(ticket), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Unable to create ticket.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
