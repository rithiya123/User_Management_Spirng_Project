import React, { useState, useEffect } from 'react';
import {
    Box,
    Grid,
    Card,
    CardContent,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    CircularProgress,
    Alert,
    IconButton,
    LinearProgress,
    useTheme,
    alpha,
    Divider,
    Avatar,
    AvatarGroup,
    Tooltip,
} from '@mui/material';
import {
    TrendingUp as TrendingUpIcon,
    People as PeopleIcon,
    CheckCircle as CheckCircleIcon,
    Error as ErrorIcon,
    Warning as WarningIcon,
    Refresh as RefreshIcon,
    MoreVert as MoreVertIcon,
    AccessTime as AccessTimeIcon,
    Security as SecurityIcon,
    Speed as SpeedIcon,
    Storage as StorageIcon,
    NotificationsActive as NotificationsActiveIcon,
    Timeline as TimelineIcon,
    BarChart as BarChartIcon,
} from '@mui/icons-material';
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as RechartsTooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';
import { recoveryAPI, authAPI, profileAPI } from '../services/api';

const Dashboard = () => {
    const theme = useTheme();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalUsers: 0,
        activeUsers: 0,
        recoveryOperations: 0,
        successRate: 0,
    });
    const [recentActivities, setRecentActivities] = useState([]);
    const [failedOperations, setFailedOperations] = useState([]);
    const [systemHealth, setSystemHealth] = useState([]);
    const [chartData, setChartData] = useState([]);
    const [pieData, setPieData] = useState([]);
    const [userGrowth, setUserGrowth] = useState([]);

    const COLORS = [
        theme.palette.primary.main,
        theme.palette.secondary.main,
        theme.palette.success.main,
        theme.palette.warning.main,
        theme.palette.error.main,
    ];

    const fetchDashboardData = async () => {
        try {
            setLoading(true);

            const [
                recoveryStatsResp,
                failedOpsResp,
                recoveryHealthResp,
                profileHealthResp,
                authHealthResp
            ] = await Promise.all([
                recoveryAPI.getStats(),                 // REAL stats
                recoveryAPI.getFailedOperations(),      // REAL failures
                recoveryAPI.getHealth(),                // REAL recovery health
                profileAPI.profileHealth(),             // REAL profile health
                authAPI.health(),                       // REAL auth health
            ]);

            /* ======================
               STATS CARDS
            ====================== */
            setStats({
                totalUsers: recoveryStatsResp.data.totalUsers ?? 0,
                activeUsers: recoveryStatsResp.data.activeUsers ?? 0,
                recoveryOperations: recoveryStatsResp.data.totalRecoveries ?? 0,
                successRate: recoveryStatsResp.data.successRate ?? 0,
            });

            /* ======================
               FAILED OPERATIONS
            ====================== */
            setFailedOperations(failedOpsResp.data.slice(0, 5));

            /* ======================
               SYSTEM HEALTH
            ====================== */
            setSystemHealth([
                authHealthResp.data,
                profileHealthResp.data,
                recoveryHealthResp.data,
            ]);

            /* ======================
               CHART DATA (FROM STATS)
            ====================== */
            setChartData(recoveryStatsResp.data.timeline || []);

            /* ======================
               PIE CHART (REAL)
            ====================== */
            setPieData([
                { name: 'Successful', value: recoveryStatsResp.data.successCount ?? 0 },
                { name: 'Failed', value: recoveryStatsResp.data.failedCount ?? 0 },
                { name: 'Retrying', value: recoveryStatsResp.data.retryingCount ?? 0 },
            ]);

        } catch (error) {
            console.error('Dashboard API error:', error);
        } finally {
            setLoading(false);
        }
    };




    useEffect(() => {
        fetchDashboardData();
        const interval = setInterval(fetchDashboardData, 60000);
        return () => clearInterval(interval);
    }, []);


    const getStatusChip = (status) => {
        const statusConfig = {
            'ACTIVE': { color: 'success', icon: <CheckCircleIcon fontSize="small" /> },
            'PENDING': { color: 'warning', icon: <WarningIcon fontSize="small" /> },
            'RETRYING': { color: 'info', icon: <RefreshIcon fontSize="small" /> },
            'FAILED': { color: 'error', icon: <ErrorIcon fontSize="small" /> },
            'COMPLETED': { color: 'success', icon: <CheckCircleIcon fontSize="small" /> },
        };

        const config = statusConfig[status] || { color: 'default', icon: null };

        return (
            <Chip
                icon={config.icon}
                label={status}
                color={config.color}
                size="small"
                variant="outlined"
                sx={{ fontWeight: 500 }}
            />
        );
    };

    const StatCard = ({ title, value, change, icon, color, progress, subtext }) => (
        <Card sx={{
            height: '100%',
            position: 'relative',
            overflow: 'hidden',
            borderRadius: 3,
            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            background: `linear-gradient(135deg, ${alpha(color, 0.1)} 0%, ${alpha(theme.palette.background.paper, 1)} 100%)`,
            '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: `0 12px 40px ${alpha(color, 0.2)}`,
            },
            transition: 'all 0.3s ease',
        }}>
            <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box>
                        <Typography color="textSecondary" variant="caption" fontWeight={600} textTransform="uppercase">
                            {title}
                        </Typography>
                        <Typography variant="h4" fontWeight={700} sx={{ mt: 1 }}>
                            {typeof value === 'number' ? value.toLocaleString() : value}
                        </Typography>
                        {change && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
                                <TrendingUpIcon sx={{
                                    fontSize: 16,
                                    color: change > 0 ? theme.palette.success.main : theme.palette.error.main
                                }} />
                                <Typography variant="body2" color={change > 0 ? 'success.main' : 'error.main'}>
                                    {change > 0 ? '+' : ''}{change}%
                                </Typography>
                                <Typography variant="caption" color="textSecondary" sx={{ ml: 1 }}>
                                    from last month
                                </Typography>
                            </Box>
                        )}
                        {subtext && (
                            <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mt: 1 }}>
                                {subtext}
                            </Typography>
                        )}
                    </Box>
                    <Box sx={{
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: alpha(color, 0.1),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}>
                        {icon}
                    </Box>
                </Box>
                {progress !== undefined && (
                    <Box sx={{ mt: 2 }}>
                        <LinearProgress
                            variant="determinate"
                            value={progress}
                            sx={{
                                height: 8,
                                borderRadius: 4,
                                bgcolor: alpha(color, 0.2),
                                '& .MuiLinearProgress-bar': {
                                    bgcolor: color,
                                    borderRadius: 4,
                                }
                            }}
                        />
                        <Typography variant="caption" color="textSecondary" sx={{ mt: 1, display: 'block' }}>
                            {progress}% complete
                        </Typography>
                    </Box>
                )}
            </CardContent>
        </Card>
    );

    if (loading) {
        return (
            <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '80vh',
                background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.secondary.main, 0.05)} 100%)`,
            }}>
                <Box sx={{ textAlign: 'center' }}>
                    <CircularProgress size={60} thickness={4} sx={{ color: theme.palette.primary.main, mb: 3 }} />
                    <Typography variant="h6" color="textSecondary">
                        Loading Dashboard...
                    </Typography>
                </Box>
            </Box>
        );
    }

    return (
        <Box sx={{
            p: 3,
            background: `linear-gradient(135deg, ${alpha(theme.palette.background.default, 1)} 0%, ${alpha(theme.palette.background.paper, 1)} 100%)`,
            minHeight: '100vh',
        }}>
            {/* Header */}
            <Box sx={{ mb: 4 }}>
                <Typography variant="h3" fontWeight={800} gutterBottom sx={{
                    background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                }}>
                    Dashboard Overview
                </Typography>
                <Typography variant="body1" color="textSecondary">
                    Real-time monitoring and analytics for your user management system
                </Typography>
            </Box>

            {/* Stats Cards */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Total Users"
                        value={stats.totalUsers}
                        change={12.5}
                        icon={<PeopleIcon sx={{ fontSize: 28, color: theme.palette.primary.main }} />}
                        color={theme.palette.primary.main}
                        subtext="+235 this week"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Active Users"
                        value={stats.activeUsers}
                        change={8.3}
                        icon={<CheckCircleIcon sx={{ fontSize: 28, color: theme.palette.success.main }} />}
                        color={theme.palette.success.main}
                        progress={Math.round((stats.activeUsers / stats.totalUsers) * 100)}
                        subtext="Online now"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Recovery Ops"
                        value={stats.recoveryOperations}
                        change={-5.2}
                        icon={<SecurityIcon sx={{ fontSize: 28, color: theme.palette.warning.main }} />}
                        color={theme.palette.warning.main}
                        subtext="Today"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Success Rate"
                        value={`${stats.successRate}%`}
                        change={1.8}
                        icon={<TrendingUpIcon sx={{ fontSize: 28, color: theme.palette.info.main }} />}
                        color={theme.palette.info.main}
                        progress={stats.successRate}
                        subtext="System uptime"
                    />
                </Grid>
            </Grid>

            {/* Charts Row */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                {/* Requests Chart */}
                <Grid item xs={12} md={8}>
                    <Card sx={{
                        borderRadius: 3,
                        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        height: '100%',
                    }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                                <Box>
                                    <Typography variant="h6" fontWeight={600} gutterBottom>
                                        System Activity Timeline
                                    </Typography>
                                    <Typography variant="body2" color="textSecondary">
                                        Requests, failures, and recoveries by hour
                                    </Typography>
                                </Box>
                                <IconButton>
                                    <MoreVertIcon />
                                </IconButton>
                            </Box>
                            <Box sx={{ height: 300 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={chartData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke={alpha(theme.palette.divider, 0.5)} />
                                        <XAxis
                                            dataKey="hour"
                                            stroke={theme.palette.text.secondary}
                                            tick={{ fill: theme.palette.text.secondary }}
                                        />
                                        <YAxis
                                            stroke={theme.palette.text.secondary}
                                            tick={{ fill: theme.palette.text.secondary }}
                                        />
                                        <RechartsTooltip
                                            contentStyle={{
                                                borderRadius: 8,
                                                border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                                                background: theme.palette.background.paper,
                                            }}
                                        />
                                        <Legend />
                                        <Line
                                            type="monotone"
                                            dataKey="requests"
                                            name="Requests"
                                            stroke={theme.palette.primary.main}
                                            strokeWidth={3}
                                            dot={{ r: 4 }}
                                            activeDot={{ r: 6 }}
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="failures"
                                            name="Failures"
                                            stroke={theme.palette.error.main}
                                            strokeWidth={2}
                                            dot={{ r: 3 }}
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="recovery"
                                            name="Recoveries"
                                            stroke={theme.palette.success.main}
                                            strokeWidth={2}
                                            dot={{ r: 3 }}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Recovery Status Pie Chart */}
                <Grid item xs={12} md={4}>
                    <Card sx={{
                        borderRadius: 3,
                        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        height: '100%',
                    }}>
                        <CardContent>
                            <Typography variant="h6" fontWeight={600} gutterBottom>
                                Recovery Status
                            </Typography>
                            <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
                                Distribution of recovery operations
                            </Typography>
                            <Box sx={{ height: 250 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={pieData}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            label={(entry) => `${entry.name}: ${entry.value}%`}
                                            outerRadius={80}
                                            fill="#8884d8"
                                            dataKey="value"
                                        >
                                            {pieData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <RechartsTooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            </Box>
                            <Grid container spacing={1} sx={{ mt: 2 }}>
                                {pieData.map((item, index) => (
                                    <Grid item xs={6} key={item.name}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <Box sx={{
                                                width: 12,
                                                height: 12,
                                                borderRadius: '50%',
                                                bgcolor: COLORS[index % COLORS.length]
                                            }} />
                                            <Typography variant="caption">
                                                {item.name}: {item.value}%
                                            </Typography>
                                        </Box>
                                    </Grid>
                                ))}
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Bottom Row */}
            <Grid container spacing={3}>
                {/* Recent Activities */}
                <Grid item xs={12} md={6}>
                    <Card sx={{
                        borderRadius: 3,
                        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        height: '100%',
                    }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                                <Box>
                                    <Typography variant="h6" fontWeight={600} gutterBottom>
                                        Recent Activities
                                    </Typography>
                                    <Typography variant="body2" color="textSecondary">
                                        Latest user actions and system events
                                    </Typography>
                                </Box>
                                <IconButton size="small">
                                    <RefreshIcon />
                                </IconButton>
                            </Box>
                            <TableContainer>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>User</TableCell>
                                            <TableCell>Action</TableCell>
                                            <TableCell>Status</TableCell>
                                            <TableCell>Time</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {recentActivities.map((activity, index) => (
                                            <TableRow
                                                key={index}
                                                sx={{
                                                    '&:hover': {
                                                        bgcolor: alpha(theme.palette.primary.main, 0.02)
                                                    }
                                                }}
                                            >
                                                <TableCell>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <Avatar sx={{ width: 32, height: 32, fontSize: 14 }}>
                                                            {activity.user?.charAt(0) || 'U'}
                                                        </Avatar>
                                                        <Typography variant="body2">
                                                            {activity.user || 'System'}
                                                        </Typography>
                                                    </Box>
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="body2">
                                                        {activity.action || 'Unknown Action'}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>
                                                    {getStatusChip(activity.status || 'COMPLETED')}
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="caption" color="textSecondary">
                                                        {activity.time || 'Just now'}
                                                    </Typography>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Failed Operations & Quick Stats */}
                <Grid item xs={12} md={6}>
                    <Grid container spacing={3}>
                        {/* Failed Operations */}
                        <Grid item xs={12}>
                            <Card sx={{
                                borderRadius: 3,
                                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                            }}>
                                <CardContent>
                                    <Typography variant="h6" fontWeight={600} gutterBottom>
                                        Recent Failed Operations
                                    </Typography>
                                    <Box sx={{ maxHeight: 200, overflow: 'auto' }}>
                                        {failedOperations.length > 0 ? (
                                            failedOperations.map((op) => (
                                                <Box
                                                    key={op.id}
                                                    sx={{
                                                        p: 1.5,
                                                        mb: 1,
                                                        borderRadius: 2,
                                                        bgcolor: alpha(theme.palette.error.main, 0.05),
                                                        border: `1px solid ${alpha(theme.palette.error.main, 0.1)}`,
                                                    }}
                                                >
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                        <Typography variant="body2" fontWeight={500}>
                                                            {op.serviceName} - {op.operationType}
                                                        </Typography>
                                                        <Typography variant="caption" color="error">
                                                            {op.retryCount}/{op.maxRetries} retries
                                                        </Typography>
                                                    </Box>
                                                    <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mt: 0.5 }}>
                                                        {op.errorMessage?.substring(0, 60)}...
                                                    </Typography>
                                                </Box>
                                            ))
                                        ) : (
                                            <Alert severity="success" sx={{ mt: 2 }}>
                                                No failed operations in the last 24 hours!
                                            </Alert>
                                        )}
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>

                        {/* Quick Stats */}
                        <Grid item xs={12}>
                            <Card sx={{
                                borderRadius: 3,
                                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                            }}>
                                <CardContent>
                                    <Typography variant="h6" fontWeight={600} gutterBottom>
                                        System Health
                                    </Typography>
                                    <Grid container spacing={2}>
                                        {[
                                            { label: 'API Response Time', value: '42ms', color: 'success' },
                                            { label: 'Database Latency', value: '18ms', color: 'success' },
                                            { label: 'Cache Hit Rate', value: '94%', color: 'success' },
                                            { label: 'Error Rate', value: '0.2%', color: 'warning' },
                                        ].map((item, index) => (
                                            <Grid item xs={6} key={index}>
                                                <Box sx={{
                                                    p: 2,
                                                    borderRadius: 2,
                                                    bgcolor: alpha(theme.palette.background.default, 0.5),
                                                    border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                                                }}>
                                                    <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mb: 0.5 }}>
                                                        {item.label}
                                                    </Typography>
                                                    <Typography variant="h6" fontWeight={600} color={`${item.color}.main`}>
                                                        {item.value}
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                        ))}
                                    </Grid>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>
                </Grid>
            </Grid>

            {/* Last Updated */}
            <Box sx={{ mt: 4, textAlign: 'center' }}>
                <Typography variant="caption" color="textSecondary">
                    Last updated: {new Date().toLocaleTimeString()} // Data refreshes every 60 seconds
                </Typography>
            </Box>
        </Box>
    );
};

export default Dashboard;