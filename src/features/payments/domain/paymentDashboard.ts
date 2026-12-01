export type PaymentStatus = 'succeeded' | 'failed' | 'pending'

export type PaymentRecord = {
  reference: string
  status: PaymentStatus
  amountCents: number
  createdAt: string
}

export type PaymentDateRange = {
  from: string
  to: string
}

export type DailyPaymentVolume = {
  date: string
  amountCents: number
}

export const syntheticPayments: PaymentRecord[] = [
  {
    reference: 'pay_demo_1048',
    status: 'succeeded',
    amountCents: 248000,
    createdAt: '2026-11-27T09:18:00.000Z',
  },
  {
    reference: 'pay_demo_1047',
    status: 'pending',
    amountCents: 9800,
    createdAt: '2026-11-27T08:42:00.000Z',
  },
  {
    reference: 'pay_demo_1046',
    status: 'succeeded',
    amountCents: 7250,
    createdAt: '2026-11-26T14:10:00.000Z',
  },
  {
    reference: 'pay_demo_1045',
    status: 'failed',
    amountCents: 12000,
    createdAt: '2026-11-25T18:31:00.000Z',
  },
  {
    reference: 'pay_demo_1044',
    status: 'succeeded',
    amountCents: 45900,
    createdAt: '2026-11-24T11:05:00.000Z',
  },
  {
    reference: 'pay_demo_1043',
    status: 'pending',
    amountCents: 3900,
    createdAt: '2026-11-23T16:27:00.000Z',
  },
  {
    reference: 'pay_demo_1042',
    status: 'failed',
    amountCents: 16800,
    createdAt: '2026-11-21T10:52:00.000Z',
  },
  {
    reference: 'pay_demo_1041',
    status: 'succeeded',
    amountCents: 12500,
    createdAt: '2026-11-20T07:36:00.000Z',
  },
]

export function validatePaymentDateRange(
  range: PaymentDateRange,
): string | undefined {
  for (const date of [range.from, range.to]) {
    if (!date) {
      continue
    }

    const parsedDate = new Date(`${date}T00:00:00.000Z`)
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== date
    ) {
      return 'Enter a valid date.'
    }
  }

  if (range.from && range.to && range.from > range.to) {
    return 'End date must be on or after start date.'
  }

  return undefined
}

export function calculatePaymentDashboard(
  payments: PaymentRecord[],
  range: PaymentDateRange,
) {
  const filteredPayments = payments.filter((payment) => {
    const date = payment.createdAt.slice(0, 10)
    return (!range.from || date >= range.from) && (!range.to || date <= range.to)
  })
  const successfulCount = filteredPayments.filter(
    (payment) => payment.status === 'succeeded',
  ).length
  const failedCount = filteredPayments.filter(
    (payment) => payment.status === 'failed',
  ).length
  const pendingPayments = filteredPayments.filter(
    (payment) => payment.status === 'pending',
  )
  const dailyVolumes = new Map<string, number>()

  for (const payment of filteredPayments) {
    const date = payment.createdAt.slice(0, 10)
    dailyVolumes.set(date, (dailyVolumes.get(date) ?? 0) + payment.amountCents)
  }

  return {
    payments: filteredPayments,
    totalVolumeCents: filteredPayments.reduce(
      (total, payment) => total + payment.amountCents,
      0,
    ),
    successfulCount,
    failedCount,
    pendingCount: pendingPayments.length,
    pendingVolumeCents: pendingPayments.reduce(
      (total, payment) => total + payment.amountCents,
      0,
    ),
    successRate:
      filteredPayments.length === 0
        ? 0
        : (successfulCount / filteredPayments.length) * 100,
    dailyVolumes: [...dailyVolumes.entries()]
      .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
      .map(([date, amountCents]) => ({ date, amountCents })),
  }
}
