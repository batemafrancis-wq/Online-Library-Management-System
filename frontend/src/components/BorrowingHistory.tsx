import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Chip,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import axios from 'axios';

interface Borrowing {
  _id: string;
  user: { name: string; email: string };
  book: { title: string; author: string; isbn: string };
  borrowDate: string;
  dueDate: string;
  returnDate?: string;
  fine: number;
  status: string;
}

const BorrowingHistory: React.FC = () => {
  const { enqueueSnackbar } = useSnackbar();
  const [borrowings, setBorrowings] = useState<Borrowing[]>([]);

  useEffect(() => {
    fetchBorrowings();
  }, []);

  const fetchBorrowings = async () => {
    try {
      const response = await axios.get('/api/borrowings');
      setBorrowings(response.data);
    } catch (error) {
      enqueueSnackbar('Failed to fetch borrowing history', { variant: 'error' });
    }
  };

  const handleReturn = async (id: string) => {
    try {
      await axios.put(`/api/borrowings/${id}/return`);
      enqueueSnackbar('Book returned successfully', { variant: 'success' });
      fetchBorrowings();
    } catch (error: any) {
      enqueueSnackbar(error.response?.data?.message || 'Failed to return book', { variant: 'error' });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'borrowed':
        return 'primary';
      case 'returned':
        return 'success';
      case 'overdue':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        My Borrowing History
      </Typography>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Book Title</TableCell>
              <TableCell>Author</TableCell>
              <TableCell>Borrow Date</TableCell>
              <TableCell>Due Date</TableCell>
              <TableCell>Return Date</TableCell>
              <TableCell>Fine</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {borrowings.map((borrowing) => (
              <TableRow key={borrowing._id}>
                <TableCell>{borrowing.book.title}</TableCell>
                <TableCell>{borrowing.book.author}</TableCell>
                <TableCell>{new Date(borrowing.borrowDate).toLocaleDateString()}</TableCell>
                <TableCell>{new Date(borrowing.dueDate).toLocaleDateString()}</TableCell>
                <TableCell>
                  {borrowing.returnDate ? new Date(borrowing.returnDate).toLocaleDateString() : '-'}
                </TableCell>
                <TableCell>${borrowing.fine}</TableCell>
                <TableCell>
                  <Chip
                    label={borrowing.status}
                    color={getStatusColor(borrowing.status) as any}
                  />
                </TableCell>
                <TableCell>
                  {borrowing.status === 'borrowed' && (
                    <Button
                      size="small"
                      variant="contained"
                      color="secondary"
                      onClick={() => handleReturn(borrowing._id)}
                    >
                      Return
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
};

export default BorrowingHistory;