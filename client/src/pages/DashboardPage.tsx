import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { motion } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Book, Users, Repeat, AlertTriangle, IndianRupee } from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from 'recharts';

interface DashboardStats {
  totalBooks: number;
  totalMembers: number;
  activeIssuesCount: number;
  overdueIssuesCount: number;
  totalFinesCollected: number;
  totalPendingFines: number;
}

const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#6366f1'];

export const DashboardPage = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);
  const [categoryDist, setCategoryDist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await api.get('/reports/dashboard');
        setStats(res.data.stats);
        setRecentTransactions(res.data.recentTransactions);
        setCategoryDist(res.data.categoryDist);
      } catch (error) {
        console.error('Failed to fetch dashboard stats', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const statCards = [
    { title: 'Total Books', value: stats?.totalBooks || 0, icon: Book, color: 'text-primary', bg: 'bg-primary/10' },
    { title: 'Total Members', value: stats?.totalMembers || 0, icon: Users, color: 'text-secondary', bg: 'bg-secondary/10' },
    { title: 'Active Issues', value: stats?.activeIssuesCount || 0, icon: Repeat, color: 'text-accent', bg: 'bg-accent/10' },
    { title: 'Overdue Books', value: stats?.overdueIssuesCount || 0, icon: AlertTriangle, color: 'text-destructive', bg: 'bg-destructive/10' },
    { title: 'Fines Collected', value: `₹${stats?.totalFinesCollected || 0}`, icon: IndianRupee, color: 'text-success', bg: 'bg-success/10' },
  ];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
  };

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
      </div>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid gap-4 md:grid-cols-2 lg:grid-cols-5"
      >
        {statCards.map((stat, i) => (
          <motion.div key={i} variants={item}>
            <Card className="hover:shadow-lg transition-shadow border-border/50 bg-card/40 backdrop-blur-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
                <div className={`p-2 rounded-full ${stat.bg}`}>
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {/* Basic counting simulation could be added here */}
                  <motion.span 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ duration: 1 }}
                  >
                    {stat.value}
                  </motion.span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 border-border/50 bg-card/40 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Category Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
               <PieChart>
                 <Pie
                   data={categoryDist}
                   cx="50%"
                   cy="50%"
                   innerRadius={60}
                   outerRadius={100}
                   paddingAngle={5}
                   dataKey="value"
                 >
                   {categoryDist.map((entry, index) => (
                     <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                   ))}
                 </Pie>
                 <Tooltip 
                   contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}
                   itemStyle={{ color: 'hsl(var(--foreground))' }}
                 />
               </PieChart>
             </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="col-span-3 border-border/50 bg-card/40 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentTransactions.map(tx => (
                <div key={tx._id} className="flex items-center justify-between p-3 border border-border/50 rounded-lg hover:bg-secondary/10 transition-colors">
                  <div>
                     <p className="text-sm font-medium leading-none">{tx.bookId?.title}</p>
                     <p className="text-xs text-muted-foreground mt-1">Issued to: {tx.memberId?.name}</p>
                  </div>
                  <div className={`text-xs px-2 py-1 rounded-full ${tx.status === 'returned' ? 'bg-success/20 text-success' : 'bg-warning/20 text-warning'}`}>
                    {tx.status}
                  </div>
                </div>
              ))}
              {recentTransactions.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No recent transactions</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
