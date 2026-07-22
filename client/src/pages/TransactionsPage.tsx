import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';

export const TransactionsPage = () => {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchTransactions = async (status?: string) => {
    try {
      setLoading(true);
      const url = status && status !== 'all' ? `/transactions?status=${status}` : '/transactions';
      const res = await api.get(url);
      setTransactions(res.data.transactions);
    } catch (error) {
      toast.error('Failed to fetch transactions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleReturn = async (id: string) => {
    if (!window.confirm('Mark this book as returned?')) return;
    try {
      const res = await api.put(`/transactions/return/${id}`);
      if (res.data.fine) {
         toast.warning(`Book returned. A fine of ₹${res.data.fine.amount} was generated for late return.`);
      } else {
         toast.success('Book returned successfully');
      }
      fetchTransactions();
    } catch (error) {
      toast.error('Failed to return book');
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Issue / Return</h1>
        {user?.role !== 'member' && (
          <Button className="bg-primary hover:bg-primary/90">
            <Plus className="mr-2 h-4 w-4" /> Issue Book
          </Button>
        )}
      </div>

      <Tabs defaultValue="all" onValueChange={fetchTransactions} className="w-full">
        <TabsList className="bg-secondary/20">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="issued">Issued</TabsTrigger>
          <TabsTrigger value="returned">Returned</TabsTrigger>
          <TabsTrigger value="overdue">Overdue</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="rounded-md border border-border overflow-hidden bg-card/40 backdrop-blur-sm flex-1">
        <Table>
          <TableHeader className="bg-secondary/10">
            <TableRow>
              <TableHead>Book</TableHead>
              {user?.role !== 'member' && <TableHead>Member</TableHead>}
              <TableHead>Issue Date</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Status</TableHead>
              {user?.role !== 'member' && <TableHead className="text-right">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={user?.role !== 'member' ? 6 : 4} className="text-center py-10">Loading...</TableCell>
              </TableRow>
            ) : transactions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={user?.role !== 'member' ? 6 : 4} className="text-center py-10 text-muted-foreground">No transactions found</TableCell>
              </TableRow>
            ) : (
              transactions.map((tx, index) => (
                <motion.tr 
                  key={tx._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="group hover:bg-secondary/5"
                >
                  <TableCell className="font-medium">
                    <div>{tx.bookId?.title}</div>
                    <div className="text-xs text-muted-foreground">{tx.bookId?.isbn}</div>
                  </TableCell>
                  {user?.role !== 'member' && (
                    <TableCell>
                      <div>{tx.memberId?.name}</div>
                      <div className="text-xs text-muted-foreground">{tx.memberId?.email}</div>
                    </TableCell>
                  )}
                  <TableCell>{format(new Date(tx.issueDate), 'MMM dd, yyyy')}</TableCell>
                  <TableCell className={new Date(tx.dueDate) < new Date() && tx.status === 'issued' ? 'text-destructive font-medium' : ''}>
                    {format(new Date(tx.dueDate), 'MMM dd, yyyy')}
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant={tx.status === 'returned' ? 'default' : (tx.status === 'overdue' || new Date(tx.dueDate) < new Date() ? 'destructive' : 'secondary')}
                      className={tx.status === 'returned' ? 'bg-success hover:bg-success/80' : ''}
                    >
                      {new Date(tx.dueDate) < new Date() && tx.status === 'issued' ? 'overdue' : tx.status}
                    </Badge>
                  </TableCell>
                  {user?.role !== 'member' && (
                    <TableCell className="text-right">
                      {tx.status === 'issued' && (
                        <Button variant="outline" size="sm" onClick={() => handleReturn(tx._id)} className="border-success text-success hover:bg-success/10 hover:text-success">
                          Return
                        </Button>
                      )}
                    </TableCell>
                  )}
                </motion.tr>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};
