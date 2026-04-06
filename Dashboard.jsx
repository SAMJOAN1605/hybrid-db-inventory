import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Container, 
  Grid, 
  Paper, 
  Typography, 
  TextField, 
  Button, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow,
  CircularProgress,
  Chip
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import InventoryIcon from '@mui/icons-material/Inventory';
import api from '../utils/api';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ProductItem from '../components/ProductItem';

const Dashboard = () => {
  const [products, setProducts] = useState([]);
  const [searchId, setSearchId] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  useEffect(() => {
    const checkUser = async () => {
      const storedUser = JSON.parse(localStorage.getItem('userInfo'));
      if (!storedUser || !storedUser.token) {
        console.warn('❌ Session Missing or Expired. Redirecting...');
        navigate('/');
      } else {
        fetchProducts();
      }
    };
    checkUser();
  }, [navigate]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/products');
      setProducts(data);
      console.log(`✅ MongoDB fetched: ${data.length} products`);
    } catch (err) {
      setError('❌ Could not fetch MongoDB product list');
      console.error(err.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    const cleanId = searchId.trim();
    console.log('🚀 [DEBUG] handleSearch triggered with ID:', cleanId);
    if (!cleanId) {
      console.warn('⚠️ [Search] Empty ID provided!');
      return;
    }
    try {
      setLoading(true);
      setError('');
      setSearchResult(null);
      console.log(`📡 [API Call] Fetching: /products/${cleanId}`);
      const { data } = await api.get(`/products/${cleanId}`);
      console.log('📊 [DEBUG] Search Data Received:', data);
      setSearchResult(data);
      console.log(`✅ MySQL details successfully fetched for ID: ${cleanId}`);
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message;
      setError(`❌ Error: ${errorMsg}`);
      console.error('📊 [DEBUG] MySQL Fetch Error Details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    navigate('/');
  };

  return (
    <Box sx={{ flexGrow: 1, minHeight: '100vh', bgcolor: '#f5f7fa' }}>
      <Navbar userName={userInfo?.name} onLogout={handleLogout} />
      
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Grid container spacing={3}>
          {/* MySQL Search Section */}
          <Grid item xs={12} md={4}>
            <Paper elevation={4} sx={{ p: 4, borderRadius: 3, height: '100%' }}>
              <Typography variant="h6" gutterBottom fontWeight={600} color="secondary">
                MySQL Search (ID Based)
              </Typography>
              <Box component="form" onSubmit={handleSearch} sx={{ mb: 3 }}>
                <TextField 
                  fullWidth 
                  size="small" 
                  label="Enter Product ID" 
                  value={searchId}
                  onChange={(e) => setSearchId(e.target.value)}
                  variant="outlined"
                  sx={{ mb: 2 }}
                />
                <Button 
                  fullWidth 
                  variant="contained" 
                  startIcon={<SearchIcon />}
                  type="submit"
                  disabled={loading}
                  sx={{ py: 1, borderRadius: 2 }}
                >
                  Fetch from MySQL
                </Button>
              </Box>

              {searchResult && <ProductItem product={searchResult} source="MySQL" />}
            </Paper>
          </Grid>

          {/* MongoDB Full List Section */}
          <Grid item xs={12} md={8}>
            <Paper elevation={4} sx={{ p: 4, borderRadius: 3, height: '100%' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <InventoryIcon sx={{ mr: 1, color: '#1a237e' }} />
                <Typography variant="h6" fontWeight={600}>
                  MongoDB Product List
                </Typography>
                <Chip sx={{ ml: 2 }} label={`${products.length} Items`} color="default" size="small" />
              </Box>
              
              {loading && !searchResult && <CircularProgress sx={{ display: 'block', margin: 'auto' }} />}
              
              {!loading && (
                <TableContainer>
                  <Table sx={{ minWidth: 600 }}>
                    <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                      <TableRow>
                        <TableCell><strong>ID (Mongo)</strong></TableCell>
                        <TableCell><strong>Product Name</strong></TableCell>
                        <TableCell align="right"><strong>Price</strong></TableCell>
                        <TableCell><strong>Category</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {products.map((product) => (
                        <TableRow key={product._id} hover>
                          <TableCell sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                            {product._id.substring(18)}...
                          </TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>{product.product_name}</TableCell>
                          <TableCell align="right">₹{product.price}</TableCell>
                          <TableCell>
                            <Chip label={product.category || 'General'} size="small" variant="outlined" />
                          </TableCell>
                        </TableRow>
                      ))}
                      {products.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={4} align="center">No products found in MongoDB</TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default Dashboard;
