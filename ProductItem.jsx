import React from 'react';
import { Card, CardContent, Typography, Box, Chip, Divider } from '@mui/material';
import StorageIcon from '@mui/icons-material/Storage';

const ProductItem = ({ product, source }) => {
  if (!product) return null;

  return (
    <Card 
      elevation={6} 
      sx={{ 
        mt: 2, 
        borderRadius: 4, 
        background: source === 'MySQL' 
          ? 'rgba(232, 234, 246, 0.9)' 
          : 'rgba(255, 255, 255, 0.9)',
        border: '1px solid',
        borderColor: source === 'MySQL' ? '#e8eaf6' : '#eee',
        boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
        transition: 'transform 0.2s',
        '&:hover': { transform: 'scale(1.02)' }
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Chip 
            icon={<StorageIcon />} 
            label={`Source: ${source}`} 
            color={source === 'MySQL' ? 'primary' : 'secondary'} 
            variant="filled" 
            size="small" 
            sx={{ fontWeight: 600 }}
          />
          <Typography variant="caption" color="text.secondary">
            Product ID: {product.id || product._id.slice(-6)}
          </Typography>
        </Box>
        
        <Typography variant="h5" color="primary" fontWeight={700} gutterBottom>
          {product.product_name}
        </Typography>
        
        <Divider sx={{ my: 1.5 }} />
        
        <Typography variant="h4" color="secondary" fontWeight={800} sx={{ mt: 2 }}>
          ₹{product.price}
        </Typography>
        
        <Typography variant="body1" color="text.secondary" sx={{ mt: 2, fontStyle: 'italic' }}>
          {product.description || 'No description available'}
        </Typography>
      </CardContent>
    </Card>
  );
};

export default ProductItem;
