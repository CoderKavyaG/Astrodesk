import { NextResponse, NextRequest } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || '';
    const type = searchParams.get('type') || '';
    const clientId = searchParams.get('clientId') || '';
    const astrologerId = searchParams.get('astrologerId') || '';

    const consultations = await db.consultation.findMany({
      where: {
        status: status && status !== 'all' ? status : undefined,
        type: type && type !== 'all' ? type : undefined,
        clientId: clientId ? clientId : undefined,
        astrologerId: astrologerId && astrologerId !== 'all' ? astrologerId : undefined,
      },
      include: {
        client: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            zodiacSign: true,
          },
        },
        astrologer: {
          select: {
            id: true,
            name: true,
            specialization: true,
          },
        },
      },
      orderBy: {
        scheduledAt: 'desc',
      },
    });

    return NextResponse.json(consultations);
  } catch (error: any) {
    console.error('Error fetching consultations:', error);
    return NextResponse.json({ error: error.message || 'Failed to fetch consultations' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { clientId, astrologerId, type, scheduledAt, durationMinutes, amount, paid, sessionNotes, remedies, followUpDate } = body;

    if (!clientId || !type || !scheduledAt) {
      return NextResponse.json({ error: 'clientId, type, and scheduledAt are required fields' }, { status: 400 });
    }

    const consultation = await db.consultation.create({
      data: {
        clientId,
        astrologerId: astrologerId || null,
        type,
        scheduledAt: new Date(scheduledAt),
        durationMinutes: durationMinutes !== undefined ? Number(durationMinutes) : 60,
        amount: amount !== undefined && amount !== null ? Number(amount) : null,
        paid: paid !== undefined ? Boolean(paid) : false,
        sessionNotes: sessionNotes || null,
        remedies: remedies || null,
        followUpDate: followUpDate ? new Date(followUpDate) : null,
      },
      include: {
        client: {
          select: {
            id: true,
            name: true,
          },
        },
        astrologer: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json(consultation, { status: 201 });
  } catch (error: any) {
    console.error('Error creating consultation:', error);
    return NextResponse.json({ error: error.message || 'Failed to create consultation' }, { status: 500 });
  }
}
