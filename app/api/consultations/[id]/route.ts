import { NextResponse, NextRequest } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const consultation = await db.consultation.findUnique({
      where: { id: params.id },
      include: {
        client: true,
      },
    });

    if (!consultation) {
      return NextResponse.json({ error: 'Consultation not found' }, { status: 404 });
    }

    return NextResponse.json(consultation);
  } catch (error: any) {
    console.error('Error fetching consultation details:', error);
    return NextResponse.json({ error: error.message || 'Failed to fetch consultation' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { status, paid, sessionNotes, remedies, followUpDate, scheduledAt, type, durationMinutes, amount } = body;

    const existingConsultation = await db.consultation.findUnique({
      where: { id: params.id },
    });

    if (!existingConsultation) {
      return NextResponse.json({ error: 'Consultation not found' }, { status: 404 });
    }

    const updatedConsultation = await db.consultation.update({
      where: { id: params.id },
      data: {
        status: status !== undefined ? status : undefined,
        paid: paid !== undefined ? Boolean(paid) : undefined,
        sessionNotes: sessionNotes !== undefined ? (sessionNotes || null) : undefined,
        remedies: remedies !== undefined ? (remedies || null) : undefined,
        followUpDate: followUpDate !== undefined ? (followUpDate ? new Date(followUpDate) : null) : undefined,
        scheduledAt: scheduledAt !== undefined ? new Date(scheduledAt) : undefined,
        type: type !== undefined ? type : undefined,
        durationMinutes: durationMinutes !== undefined ? Number(durationMinutes) : undefined,
        amount: amount !== undefined ? (amount !== null ? Number(amount) : null) : undefined,
      },
      include: {
        client: true,
      },
    });

    return NextResponse.json(updatedConsultation);
  } catch (error: any) {
    console.error('Error updating consultation:', error);
    return NextResponse.json({ error: error.message || 'Failed to update consultation' }, { status: 500 });
  }
}
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const existingConsultation = await db.consultation.findUnique({
      where: { id: params.id },
    });

    if (!existingConsultation) {
      return NextResponse.json({ error: 'Consultation not found' }, { status: 404 });
    }

    await db.consultation.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: 'Consultation deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting consultation:', error);
    return NextResponse.json({ error: error.message || 'Failed to delete consultation' }, { status: 500 });
  }
}
