import { NextResponse, NextRequest } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const startOf7Days = new Date(now);
    const endOf7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    // 1. totalClients
    const totalClients = await db.client.count();

    // 2. totalClientsThisMonth
    const totalClientsThisMonth = await db.client.count({
      where: {
        createdAt: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
    });

    // 3. consultationsThisMonth
    const consultationsThisMonth = await db.consultation.count({
      where: {
        scheduledAt: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
    });

    // 4. revenueThisMonth
    const revenueThisMonthAggregation = await db.consultation.aggregate({
      where: {
        status: 'completed',
        scheduledAt: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
      _sum: {
        amount: true,
      },
    });
    const revenueThisMonth = revenueThisMonthAggregation._sum.amount || 0;

    // 5. upcomingNext7Days
    const upcomingNext7Days = await db.consultation.count({
      where: {
        status: 'scheduled',
        scheduledAt: {
          gte: startOf7Days,
          lte: endOf7Days,
        },
      },
    });

    // 6. allTimeRevenue
    const allTimeRevenueAggregation = await db.consultation.aggregate({
      where: {
        status: 'completed',
      },
      _sum: {
        amount: true,
      },
    });
    const allTimeRevenue = allTimeRevenueAggregation._sum.amount || 0;

    // 7. allTimeConsultations
    const allTimeConsultations = await db.consultation.count();

    // 8. consultationsByType
    const typeGroups = await db.consultation.groupBy({
      by: ['type'],
      _count: {
        id: true,
      },
    });
    const consultationsByType = typeGroups.map((group) => ({
      type: group.type,
      count: group._count.id,
    }));

    // 9. clientsByZodiac
    const zodiacGroups = await db.client.groupBy({
      by: ['zodiacSign'],
      _count: {
        id: true,
      },
    });
    const clientsByZodiac = zodiacGroups
      .filter((g) => g.zodiacSign !== null)
      .map((group) => ({
        zodiac: group.zodiacSign as string,
        count: group._count.id,
      }));

    // 10. revenueByMonth (last 6 months)
    const revenueByMonth = [];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const start = new Date(d.getFullYear(), d.getMonth(), 1);
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);

      const agg = await db.consultation.aggregate({
        where: {
          status: 'completed',
          scheduledAt: {
            gte: start,
            lte: end,
          },
        },
        _sum: {
          amount: true,
        },
      });

      revenueByMonth.push({
        month: monthNames[d.getMonth()],
        amount: agg._sum.amount || 0,
      });
    }

    return NextResponse.json({
      totalClients,
      totalClientsThisMonth,
      consultationsThisMonth,
      revenueThisMonth,
      upcomingNext7Days,
      allTimeRevenue,
      allTimeConsultations,
      consultationsByType,
      revenueByMonth,
      clientsByZodiac,
    });
  } catch (error: any) {
    console.error('Error fetching analytics stats:', error);
    return NextResponse.json({ error: error.message || 'Failed to fetch stats' }, { status: 500 });
  }
}
