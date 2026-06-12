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

    // 10. revenueByMonth (last 6 months total)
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

    // 11. Astrologer Leaderboard & Stacked charts revenue trends
    const astrologersForLeaderboard = await db.astrologer.findMany({
      include: {
        consultations: {
          select: {
            id: true,
            amount: true,
            paid: true,
            status: true,
            type: true,
            scheduledAt: true,
          },
        },
      },
    });

    const astrologerLeaderboard = astrologersForLeaderboard.map((astro) => {
      const activeSessions = astro.consultations;
      const completedSessions = activeSessions.filter((c) => c.status === 'completed');
      const paidSessions = completedSessions.filter((c) => c.paid);
      const totalRevenue = paidSessions.reduce((sum, c) => sum + (c.amount || 0), 0);
      const totalSessions = activeSessions.length;
      const avgPerSession = totalSessions > 0 ? Math.round(totalRevenue / totalSessions) : 0;

      const completedCount = completedSessions.length;
      const cancelledCount = activeSessions.filter((c) => c.status === 'cancelled').length;
      const divisor = completedCount + cancelledCount;
      const completionRate = divisor > 0 ? Math.round((completedCount / divisor) * 100) : 100;

      // Compute Top Type
      const typeCounts: Record<string, number> = {};
      activeSessions.forEach((c) => {
        typeCounts[c.type] = (typeCounts[c.type] || 0) + 1;
      });
      let topConsultationType = '—';
      let maxTypeCount = 0;
      Object.entries(typeCounts).forEach(([type, count]) => {
        if (count > maxTypeCount) {
          maxTypeCount = count;
          topConsultationType = type;
        }
      });

      // Calculate monthly revenue breakdown
      const monthlyRevenue = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const start = new Date(d.getFullYear(), d.getMonth(), 1);
        const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);

        const monthPaidRevenue = activeSessions
          .filter(
            (c) =>
              c.status === 'completed' &&
              c.paid &&
              new Date(c.scheduledAt) >= start &&
              new Date(c.scheduledAt) <= end
          )
          .reduce((sum, c) => sum + (c.amount || 0), 0);

        monthlyRevenue.push({
          month: monthNames[d.getMonth()],
          revenue: monthPaidRevenue,
        });
      }

      return {
        id: astro.id,
        name: astro.name,
        specialization: astro.specialization,
        isActive: astro.isActive,
        totalSessions,
        totalRevenue,
        avgPerSession,
        completionRate,
        topConsultationType,
        monthlyRevenue,
      };
    });

    // 12. actionItems compilation
    // Overdue Follow-ups
    const pastFollowUps = await db.consultation.findMany({
      where: {
        followUpDate: {
          lt: now,
        },
        status: 'completed',
      },
      include: {
        client: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    const overdueFollowUps = [];
    for (const item of pastFollowUps) {
      const subsequentCount = await db.consultation.count({
        where: {
          clientId: item.clientId,
          scheduledAt: {
            gt: item.scheduledAt,
          },
          status: {
            in: ['scheduled', 'completed'],
          },
        },
      });
      if (subsequentCount === 0) {
        overdueFollowUps.push({
          clientId: item.clientId,
          clientName: item.client.name,
          followUpDate: item.followUpDate,
          lastConsultationType: item.type,
        });
      }
    }

    // Unpaid completed sessions
    const unpaidSessionsRaw = await db.consultation.findMany({
      where: {
        paid: false,
        status: 'completed',
      },
      include: {
        client: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        scheduledAt: 'desc',
      },
    });
    const unpaidSessions = unpaidSessionsRaw.map((s) => ({
      consultationId: s.id,
      clientId: s.clientId,
      clientName: s.client.name,
      type: s.type,
      amount: s.amount,
      scheduledAt: s.scheduledAt,
    }));

    // Recent cancellations (last 30 days)
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const recentCancellationsRaw = await db.consultation.findMany({
      where: {
        status: 'cancelled',
        scheduledAt: {
          gte: thirtyDaysAgo,
        },
      },
      include: {
        client: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        scheduledAt: 'desc',
      },
    });
    const recentCancellations = recentCancellationsRaw.map((s) => ({
      consultationId: s.id,
      clientId: s.clientId,
      clientName: s.client.name,
      type: s.type,
      scheduledAt: s.scheduledAt,
    }));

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
      astrologerLeaderboard,
      actionItems: {
        overdueFollowUps,
        unpaidSessions,
        recentCancellations,
      },
    });
  } catch (error: any) {
    console.error('Error fetching analytics stats:', error);
    return NextResponse.json({ error: error.message || 'Failed to fetch stats' }, { status: 500 });
  }
}
