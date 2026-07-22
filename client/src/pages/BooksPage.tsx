import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search, Plus, Filter, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export const BooksPage = () => {
  const [books, setBooks] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/books?search=${search}`);
      setBooks(res.data.books);
    } catch (error) {
      toast.error('Failed to fetch books');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [search]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this book?')) return;
    try {
      await api.delete(`/books/${id}`);
      toast.success('Book deleted');
      fetchBooks();
    } catch (error) {
      toast.error('Failed to delete book');
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Books Catalog</h1>
        {user?.role !== 'member' && (
          <Button className="bg-primary hover:bg-primary/90">
            <Plus className="mr-2 h-4 w-4" /> Add Book
          </Button>
        )}
      </div>

      <div className="flex gap-4 items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input 
            placeholder="Search by title, author, or ISBN..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-card/50 border-border"
          />
        </div>
        <Button variant="outline" className="border-border bg-card/50">
          <Filter className="mr-2 h-4 w-4" /> Filters
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 animate-pulse">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="h-64 bg-card/50 rounded-xl border border-border"></div>
          ))}
        </div>
      ) : (
        <motion.div 
          layout
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6 overflow-y-auto pb-6"
        >
          <AnimatePresence>
            {books.map((book) => (
              <motion.div
                key={book._id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="h-full flex flex-col group hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 border-border/50 bg-card/40 backdrop-blur-sm overflow-hidden">
                  <div className="h-48 bg-secondary/10 relative flex items-center justify-center overflow-hidden">
                    {book.coverImage ? (
                      <img src={book.coverImage} alt={book.title} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="text-muted-foreground flex flex-col items-center">
                        <Book className="h-12 w-12 mb-2 opacity-50" />
                        <span className="text-xs uppercase tracking-wider font-semibold">No Cover</span>
                      </div>
                    )}
                    <Badge className="absolute top-2 right-2" variant={book.availableCopies > 0 ? "default" : "destructive"}>
                      {book.availableCopies > 0 ? 'Available' : 'Issued'}
                    </Badge>
                  </div>
                  <CardHeader className="p-4 pb-2">
                    <CardTitle className="line-clamp-1 text-lg" title={book.title}>{book.title}</CardTitle>
                    <p className="text-sm text-muted-foreground line-clamp-1">{book.author}</p>
                  </CardHeader>
                  <CardContent className="p-4 pt-0 flex-1">
                    <div className="flex justify-between items-center text-xs mt-2">
                      <span className="text-muted-foreground bg-secondary/10 px-2 py-1 rounded-md">{book.category}</span>
                      <span className="text-muted-foreground">Copies: {book.availableCopies}/{book.totalCopies}</span>
                    </div>
                  </CardContent>
                  {user?.role !== 'member' && (
                    <CardFooter className="p-4 pt-0 gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="secondary" size="sm" className="w-full">
                        <Edit className="h-4 w-4 mr-1" /> Edit
                      </Button>
                      {user?.role === 'admin' && (
                        <Button variant="destructive" size="sm" onClick={() => handleDelete(book._id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </CardFooter>
                  )}
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
          {books.length === 0 && !loading && (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              No books found matching your criteria.
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};
