import { prisma } from '@/lib/prisma';

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const params = await context.params
  const ticketId = Number(params.id)
  if (Number.isNaN(ticketId)) {
    return new Response(JSON.stringify({ error: 'Invalid ticket ID.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await request.json();
    const data: { status?: string; assigneeId?: number | null } = {
      status: body.status ? String(body.status) : undefined,
      assigneeId: body.assigneeId === null ? null : body.assigneeId ? Number(body.assigneeId) : undefined,
    };

    const ticket = await prisma.ticket.update({
      where: { id: ticketId },
      data: {
        ...(data.status ? { status: data.status } : {}),
        assigneeId: data.assigneeId === undefined ? undefined : data.assigneeId,
      },
      include: { assignee: true },
    });

    return new Response(JSON.stringify(ticket), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Unable to update ticket.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
