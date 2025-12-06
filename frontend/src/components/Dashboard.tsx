import React from 'react';
import { Container, Typography, Grid, Card, CardContent, Box } from '@mui/material';
import { useAuth } from '../contexts/AuthContext';

const Dashboard: React.FC = () => {
  const { user } = useAuth();

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Welcome to Ken Kindergarten Library, {user?.name}
      </Typography>
      <Typography variant="h6" color="text.secondary" gutterBottom>
        Role: {user?.role}
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6} lg={4}>
          <Card>
            <CardContent>
              <Typography variant="h5" component="div">
                Books
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Browse and manage library books
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6} lg={4}>
          <Card>
            <CardContent>
              <Typography variant="h5" component="div">
                Borrowings
              </Typography>
              <Typography variant="body2" color="text.secondary">
                View your borrowing history
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        {user?.role === 'Admin' && (
          <Grid item xs={12} md={6} lg={4}>
            <Card>
              <CardContent>
                <Typography variant="h5" component="div">
                  User Management
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Manage library users
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
    </Container>
  );
};

export default Dashboard;