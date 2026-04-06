import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box, IconButton} from '@mui/material';
import InventoryIcon from '@mui/icons-material/Inventory';
import LogoutIcon from '@mui/icons-material/Logout';
import { useNavigate } from 'react-router-dom';

const Navbar = ({ userName, onLogout}) => {
    const navigate = useNavigate();

    return (
        <AppBar position='static' sx={{ background: 'linear-gradient(90deg, #1a237e 0%, #4a148c 100%)', px: 2}}>
            <Toolbar>
                <IconButton 
                size="large"
                edge="start"
                color="inherit"
                aria-label="logo"
                sx={{ mr: 2}}
                onClick={() => navigate('/dashboard')}
                >
                <InventoryIcon />
                </IconButton>

                <Typography variant="h6" component="div" sx={{flexGrow: 1, fontWeight: 700, letterSpacing: 1}}>
                    MERN DUAL-DB
                </Typography>

                <Box sx={{ display: 'flex', alignItems: 'center'}}>
                    {userName && (
                        <Typography variant="body1" sx={{ mr: 3, fontWeight: 500, display: { xs: 'none', md: 'block'}}}>
                            Welcome, {userName}
                        </Typography>
                    )}
                    <Button color="inherit"
                    onClick={onLogout}
                    startIcon={<LogoutIcon />}
                    sx={{
                        textTransform: 'none',
                        fontSize: '1rem',
                        '&:hover': { bgcolor: 'rgba(255,255,255,0.1)'}
                    }} 
                    >
                        Logout
                    </Button>
                </Box>
            </Toolbar>
        </AppBar>
    );
};

export default Navbar;