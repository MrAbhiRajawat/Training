import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { motion } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, 
  AreaChart, Area
} from 'recharts';

export const ReportsPage = () => {
  const [fines, setFines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFines = async () => {
      try {
        const res = await api.get('/fines');
        setFines(res.data.fines);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchFines();
  }, []);

  // Mock data for charts since we didn't implement complex aggregations on the backend for this specifically
  const circulationData = [
    { name: 'Jan', issues: 400, returns: 240 },
    { name: 'Feb', issues: 300, returns: 139 },
    { name: 'Mar', issues: 200, returns: 980 },
    { name: 'Apr', issues: 278, returns: 390 },
    { name: 'May', issues: 189, returns: 480 },
    { name: 'Jun', issues: 239, returns: 380 },
    { name: 'Jul', issues: 349, returns: 430 },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Advanced Reports</h1>

      <div className="grid gap-4 md:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <Card className="border-border/50 bg-card/40 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Circulation Trends</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={circulationData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorIssues" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorReturns" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <RechartsTooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155' }} />
                  <Area type="monotone" dataKey="issues" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorIssues)" />
                  <Area type="monotone" dataKey="returns" stroke="#10b981" fillOpacity={1} fill="url(#colorReturns)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <Card className="border-border/50 bg-card/40 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Fines Collection Overview</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              {loading ? (
                <div className="h-full flex items-center justify-center text-muted-foreground">Loading...</div>
              ) : (
                <div className="overflow-y-auto h-full pr-2 space-y-3">
                  {fines.map(fine => (
                    <div key={fine._id} className="flex justify-between items-center p-3 rounded-lg border border-border/50 bg-secondary/5">
                      <div>
                        <p className="font-medium">₹{fine.amount}</p>
                        <p className="text-xs text-muted-foreground">{fine.memberId?.name}</p>
                      </div>
                      <div className={`px-2 py-1 text-xs rounded-full ${fine.paid ? 'bg-success/20 text-success' : 'bg-destructive/20 text-destructive'}`}>
                        {fine.paid ? 'Paid' : 'Unpaid'}
                      </div>
                    </div>
                  ))}
                  {fines.length === 0 && <div className="text-center text-muted-foreground py-10">No fines recorded</div>}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};
