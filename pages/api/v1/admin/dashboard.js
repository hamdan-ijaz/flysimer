import { prisma } from '../../../../lib/db.js'
import { withAdmin } from '../../../../lib/auth/withAuth.js'
import { sendError } from '../../../../lib/api/serialize.js'

export default withAdmin(async (req, res) => {
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed')

  const [ordersTotal, ordersPending, ordersFailed, revenue, blogPosts, users, unreadMessages] = await Promise.all([
    prisma.orders.count(),
    prisma.orders.count({ where: { provisioning_status: 'pending' } }),
    prisma.orders.count({ where: { provisioning_status: 'failed' } }),
    prisma.orders.aggregate({ _sum: { retail_price_cents: true }, where: { payment_status: 'paid' } }),
    prisma.blog_posts.count(),
    prisma.users.count(),
    prisma.contact_messages.count({ where: { is_read: false } }),
  ])

  res.status(200).json({
    data: {
      orders_total: ordersTotal,
      orders_pending: ordersPending,
      orders_failed: ordersFailed,
      revenue_cents: revenue._sum.retail_price_cents || 0,
      blog_posts: blogPosts,
      users,
      unread_messages: unreadMessages,
    },
  })
})
