import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
    AppBar,
    Box,
    CssBaseline,
    Drawer,
    IconButton,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Toolbar,
    Typography,
    Avatar,
    Menu,
    MenuItem,
    Divider,
    useTheme,
    useMediaQuery,
    alpha,
    Badge,
    styled,
    Tooltip,
} from '@mui/material';
import {
    Menu as MenuIcon,
    Dashboard as DashboardIcon,
    SettingsBackupRestore as RecoveryIcon,
    Person as ProfileIcon,
    Logout as LogoutIcon,
    ChevronLeft as ChevronLeftIcon,
    Notifications as NotificationsIcon,
    Search as SearchIcon,
    LightMode as LightModeIcon,
    DarkMode as DarkModeIcon,
    KeyboardArrowDown as KeyboardArrowDownIcon,
    Security as SecurityIcon,
    Analytics as AnalyticsIcon,
    SettingsBackupRestore as SettingsBackupRestoreIcon,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

const drawerWidth = 280;
const collapsedDrawerWidth = 80;

const StyledDrawer = styled(Drawer)(({ theme }) => ({
    '& .MuiDrawer-paper': {
        background: `linear-gradient(180deg, ${theme.palette.background.default} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`,
        borderRight: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
        backdropFilter: 'blur(10px)',
    },
}));

const StyledAppBar = styled(AppBar)(({ theme }) => ({
    background: alpha(theme.palette.background.paper, 0.9),
    backdropFilter: 'blur(10px)',
    borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
    boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
    color: theme.palette.text.primary,
}));

const Layout = () => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const [mobileOpen, setMobileOpen] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);
    const [notificationsAnchorEl, setNotificationsAnchorEl] = useState(null);
    const [drawerCollapsed, setDrawerCollapsed] = useState(false);
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleDrawerToggle = () => {
        if (isMobile) {
            setMobileOpen(!mobileOpen);
        } else {
            setDrawerCollapsed(!drawerCollapsed);
        }
    };

    const handleMenuOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleNotificationsOpen = (event) => {
        setNotificationsAnchorEl(event.currentTarget);
    };

    const handleNotificationsClose = () => {
        setNotificationsAnchorEl(null);
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
        handleMenuClose();
    };

    const menuItems = [
        { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard', badge: 3 },
        { text: 'Service Recovery', icon: <RecoveryIcon />, path: '/recovery' },
        // { text: 'Analytics', icon: <AnalyticsIcon />, path: '/analytics' },
        // { text: 'Security', icon: <SecurityIcon />, path: '/security' },
        { text: 'Profile', icon: <ProfileIcon />, path: '/profile' },
    ];

    const notifications = [
        { id: 1, text: 'New user registration', time: '5 min ago' },
        { id: 2, text: 'System update completed', time: '1 hour ago' },
        { id: 3, text: 'Security alert resolved', time: '2 hours ago' },
    ];

    const drawer = (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Toolbar sx={{
                minHeight: '80px !important',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                px: 2,
                borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            }}>
                {!drawerCollapsed && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar
                            sx={{
                                width: 36,
                                height: 36,
                                bgcolor: theme.palette.primary.main,
                                fontWeight: 'bold',
                            }}
                        >
                            UM
                        </Avatar>
                        <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1.1rem' }}>
                            UserPro
                        </Typography>
                    </Box>
                )}
                {drawerCollapsed && !isMobile && (
                    <Avatar
                        sx={{
                            width: 36,
                            height: 36,
                            bgcolor: theme.palette.primary.main,
                            fontWeight: 'bold',
                        }}
                    >
                        UM
                    </Avatar>
                )}
                {!isMobile && (
                    <Tooltip title={drawerCollapsed ? "Expand" : "Collapse"}>
                        <IconButton
                            onClick={handleDrawerToggle}
                            size="small"
                            sx={{
                                bgcolor: alpha(theme.palette.primary.main, 0.1),
                                '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.2) }
                            }}
                        >
                            <ChevronLeftIcon sx={{
                                transform: drawerCollapsed ? 'rotate(180deg)' : 'none',
                                transition: 'transform 0.3s'
                            }} />
                        </IconButton>
                    </Tooltip>
                )}
            </Toolbar>

            <Box sx={{ flex: 1, px: 1, py: 2 }}>
                <List>
                    {menuItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <ListItem
                                key={item.text}
                                disablePadding
                                sx={{
                                    mb: 0.5,
                                    borderRadius: 2,
                                    ...(isActive && {
                                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                                        '&:hover': {
                                            bgcolor: alpha(theme.palette.primary.main, 0.15),
                                        }
                                    })
                                }}
                            >
                                <Tooltip title={drawerCollapsed ? item.text : ''} placement="right">
                                    <ListItemButton
                                        onClick={() => {
                                            navigate(item.path);
                                            if (isMobile) setMobileOpen(false);
                                        }}
                                        sx={{
                                            borderRadius: 2,
                                            py: 1.2,
                                            minHeight: '48px',
                                            justifyContent: drawerCollapsed ? 'center' : 'flex-start',
                                        }}
                                    >
                                        <ListItemIcon sx={{
                                            minWidth: drawerCollapsed ? 'auto' : 40,
                                            color: isActive ? theme.palette.primary.main : 'inherit',
                                        }}>
                                            {item.badge ? (
                                                <Badge badgeContent={item.badge} color="error" size="small">
                                                    {item.icon}
                                                </Badge>
                                            ) : item.icon}
                                        </ListItemIcon>
                                        {!drawerCollapsed && (
                                            <ListItemText
                                                primary={item.text}
                                                primaryTypographyProps={{
                                                    fontWeight: isActive ? 600 : 400,
                                                    fontSize: '0.9rem',
                                                }}
                                            />
                                        )}
                                    </ListItemButton>
                                </Tooltip>
                            </ListItem>
                        );
                    })}
                </List>
            </Box>

            {!drawerCollapsed && (
                <Box sx={{ p: 2, borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}` }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                        <Avatar
                            src={user?.avatar}
                            sx={{
                                width: 40,
                                height: 40,
                                border: `2px solid ${alpha(theme.palette.primary.main, 0.2)}`
                            }}
                        >
                            {user?.username?.charAt(0).toUpperCase()}
                        </Avatar>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography variant="body2" fontWeight={600} noWrap>
                                {user?.username}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" noWrap>
                                {user?.role || 'Administrator'}
                            </Typography>
                        </Box>
                    </Box>
                </Box>
            )}
        </Box>
    );

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh' }}>
            <CssBaseline />
            <StyledAppBar
                position="fixed"
                sx={{
                    width: {
                        md: `calc(100% - ${drawerCollapsed ? collapsedDrawerWidth : drawerWidth}px)`
                    },
                    ml: { md: drawerCollapsed ? `${collapsedDrawerWidth}px` : `${drawerWidth}px` },
                    zIndex: theme.zIndex.drawer + 1,
                }}
            >
                <Toolbar sx={{ minHeight: '72px !important', gap: 2 }}>
                    {isMobile && (
                        <IconButton
                            color="inherit"
                            aria-label="open drawer"
                            edge="start"
                            onClick={() => setMobileOpen(true)}
                            sx={{ mr: 1 }}
                        >
                            <MenuIcon />
                        </IconButton>
                    )}

                    <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', gap: 3 }}>
                        <Typography variant="h6" noWrap sx={{
                            fontWeight: 700,
                            fontSize: '1.25rem',
                            background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}>
                            User Management System
                        </Typography>


                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Tooltip title="Notifications">
                            <IconButton
                                onClick={handleNotificationsOpen}
                                sx={{
                                    bgcolor: alpha(theme.palette.action.hover, 0.3),
                                    '&:hover': { bgcolor: alpha(theme.palette.action.hover, 0.5) }
                                }}
                            >
                                <Badge badgeContent={3} color="error">
                                    <NotificationsIcon />
                                </Badge>
                            </IconButton>
                        </Tooltip>

                        <Menu
                            anchorEl={notificationsAnchorEl}
                            open={Boolean(notificationsAnchorEl)}
                            onClose={handleNotificationsClose}
                            PaperProps={{
                                sx: {
                                    width: 320,
                                    maxHeight: 400,
                                    mt: 1.5,
                                }
                            }}
                        >
                            <Typography sx={{ p: 2, fontWeight: 600 }}>Notifications</Typography>
                            <Divider />
                            {notifications.map((notification) => (
                                <MenuItem key={notification.id} sx={{ py: 1.5 }}>
                                    <ListItemText
                                        primary={notification.text}
                                        secondary={notification.time}
                                        primaryTypographyProps={{ fontSize: '0.875rem' }}
                                        secondaryTypographyProps={{ fontSize: '0.75rem' }}
                                    />
                                </MenuItem>
                            ))}
                        </Menu>

                        <Tooltip title="Toggle theme">
                            <IconButton sx={{
                                bgcolor: alpha(theme.palette.action.hover, 0.3),
                                '&:hover': { bgcolor: alpha(theme.palette.action.hover, 0.5) }
                            }}>
                                {theme.palette.mode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
                            </IconButton>
                        </Tooltip>

                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 1 }}>
                            <Avatar
                                src={user?.avatar}
                                sx={{
                                    width: 36,
                                    height: 36,
                                    cursor: 'pointer',
                                    border: `2px solid ${alpha(theme.palette.primary.main, 0.3)}`
                                }}
                                onClick={handleMenuOpen}
                            >
                                {user?.username?.charAt(0).toUpperCase()}
                            </Avatar>
                            <IconButton
                                onClick={handleMenuOpen}
                                size="small"
                                sx={{
                                    display: { xs: 'none', sm: 'inline-flex' },
                                    color: 'text.secondary'
                                }}
                            >
                                <KeyboardArrowDownIcon />
                            </IconButton>
                        </Box>

                        <Menu
                            anchorEl={anchorEl}
                            open={Boolean(anchorEl)}
                            onClose={handleMenuClose}
                            PaperProps={{
                                sx: {
                                    width: 220,
                                    mt: 1.5,
                                }
                            }}
                        >
                            <Box sx={{ p: 2, pb: 1 }}>
                                <Typography variant="subtitle2" fontWeight={600}>
                                    {user?.username}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {user?.email}
                                </Typography>
                            </Box>
                            <Divider />
                            <MenuItem onClick={() => { navigate('/profile'); handleMenuClose(); }}>
                                <ListItemIcon>
                                    <ProfileIcon fontSize="small" />
                                </ListItemIcon>
                                <ListItemText>My Profile</ListItemText>
                            </MenuItem>
                            <MenuItem onClick={() => { navigate('/settings'); handleMenuClose(); }}>
                                <ListItemIcon>
                                    <SettingsBackupRestoreIcon fontSize="small" />
                                </ListItemIcon>
                                <ListItemText>Settings</ListItemText>
                            </MenuItem>
                            <Divider />
                            <MenuItem onClick={handleLogout}>
                                <ListItemIcon>
                                    <LogoutIcon fontSize="small" />
                                </ListItemIcon>
                                <ListItemText>Logout</ListItemText>
                            </MenuItem>
                        </Menu>
                    </Box>
                </Toolbar>
            </StyledAppBar>

            <Box
                component="nav"
                sx={{ width: { md: drawerCollapsed ? collapsedDrawerWidth : drawerWidth } }}
            >
                {isMobile ? (
                    <StyledDrawer
                        variant="temporary"
                        open={mobileOpen}
                        onClose={() => setMobileOpen(false)}
                        ModalProps={{ keepMounted: true }}
                        sx={{
                            '& .MuiDrawer-paper': {
                                boxSizing: 'border-box',
                                width: drawerWidth,
                            },
                        }}
                    >
                        {drawer}
                    </StyledDrawer>
                ) : (
                    <StyledDrawer
                        variant="permanent"
                        sx={{
                            '& .MuiDrawer-paper': {
                                boxSizing: 'border-box',
                                width: drawerCollapsed ? collapsedDrawerWidth : drawerWidth,
                                transition: theme.transitions.create('width', {
                                    easing: theme.transitions.easing.sharp,
                                    duration: theme.transitions.duration.enteringScreen,
                                }),
                            },
                        }}
                        open
                    >
                        {drawer}
                    </StyledDrawer>
                )}
            </Box>

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    width: {
                        md: `calc(100% - ${drawerCollapsed ? collapsedDrawerWidth : drawerWidth}px)`
                    },
                    transition: theme.transitions.create(['width', 'margin'], {
                        easing: theme.transitions.easing.sharp,
                        duration: theme.transitions.duration.leavingScreen,
                    }),
                    bgcolor: 'background.default',
                    minHeight: '100vh',
                }}
            >
                <Toolbar sx={{ minHeight: '72px !important' }} />
                <Box sx={{
                    p: { xs: 2, md: 3 },
                    maxWidth: '100%',
                    overflow: 'auto',
                }}>
                    <Outlet />
                </Box>
            </Box>
        </Box>
    );
};

export default Layout;