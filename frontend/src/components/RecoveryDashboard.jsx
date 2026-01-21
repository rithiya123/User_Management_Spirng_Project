import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    CircularProgress,
    Card,
    CardContent,
    Grid,
    Alert,
    Button,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    LinearProgress,
    Tabs,
    Tab,
    Tooltip,
    alpha,
    useTheme,
    Fade,
    Badge,
    Avatar,
} from '@mui/material';
import {
    CheckCircle as CheckCircleIcon,
    Error as ErrorIcon,
    Warning as WarningIcon,
    Refresh as RefreshIcon,
    SettingsBackupRestore as RecoveryIcon,
    PlayArrow as PlayArrowIcon,
    Visibility as VisibilityIcon,
    Timeline as TimelineIcon,
    Bolt as CircuitIcon,
    Speed as SpeedIcon,
    TrendingUp as TrendingUpIcon,
    TrendingDown as TrendingDownIcon,
    AutoFixHigh as AutoFixHighIcon,
    TimelineOutlined as TimelineOutlinedIcon,
    BarChart as BarChartIcon,
    MoreVert as MoreVertIcon,
} from '@mui/icons-material';
import { recoveryAPI } from '../services/api';
import { toast } from 'react-toastify';
import {
    BarChart,
    Bar,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as RechartsTooltip,
    Legend,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
} from 'recharts';

const RecoveryDashboard = () => {
    const theme = useTheme();
    const [failedOperations, setFailedOperations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [healthStatus, setHealthStatus] = useState(null);
    const [circuitBreakerStates, setCircuitBreakerStates] = useState({});
    const [stats, setStats] = useState({});
    const [selectedOperation, setSelectedOperation] = useState(null);
    const [detailsOpen, setDetailsOpen] = useState(false);
    const [retryDialogOpen, setRetryDialogOpen] = useState(false);
    const [selectedTab, setSelectedTab] = useState(0);
    const [recoveryLogs, setRecoveryLogs] = useState([]);
    const [performanceData, setPerformanceData] = useState([]);

    const fetchData = async () => {
        try {
            setLoading(true);

            const [
                operationsResponse,
                healthResponse,
                circuitResponse,
                statsResponse
            ] = await Promise.all([
                recoveryAPI.getFailedOperations(),
                recoveryAPI.getHealth(),
                recoveryAPI.getCircuitBreakers(),
                recoveryAPI.getStats(),
            ]);

            setFailedOperations(operationsResponse.data);
            setHealthStatus(healthResponse.data);
            setCircuitBreakerStates(circuitResponse.data);
            setStats(statsResponse.data);

            const newPerformanceData = generatePerformanceData();
            setPerformanceData(newPerformanceData);

        } catch (error) {
            console.error('Error fetching recovery data:', error);
            toast.error('Failed to load recovery dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const generatePerformanceData = () => {
        const now = new Date();
        return Array.from({ length: 12 }, (_, i) => ({
            hour: new Date(now.getTime() - (11 - i) * 3600000).getHours(),
            failures: Math.floor(Math.random() * 10),
            recoveries: Math.floor(Math.random() * 8),
            retries: Math.floor(Math.random() * 15),
        }));
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 15000);
        return () => clearInterval(interval);
    }, []);

    const handleRetryOperation = async (operationId) => {
        try {
            await recoveryAPI.retryOperation(operationId);
            toast.success('Retry initiated successfully');
            fetchData();
            setRetryDialogOpen(false);
        } catch (error) {
            toast.error('Failed to initiate retry');
        }
    };

    const handleViewDetails = async (operation) => {
        setSelectedOperation(operation);
        try {
            const logs = await fetchRecoveryLogs(operation.id);
            setRecoveryLogs(logs);
        } catch (error) {
            console.error('Error fetching recovery logs:', error);
        }
        setDetailsOpen(true);
    };

    const fetchRecoveryLogs = async (operationId) => {
        return [
            { id: 1, attemptNumber: 1, status: 'FAILED', errorMessage: 'Connection timeout', timestamp: '10:30 AM' },
            { id: 2, attemptNumber: 2, status: 'SUCCESS', timestamp: '10:35 AM' },
        ];
    };

    const getStatusChip = (status) => {
        const statusConfig = {
            PENDING: { color: 'warning', icon: <WarningIcon />, label: 'Pending' },
            RETRYING: { color: 'info', icon: <RefreshIcon />, label: 'Retrying' },
            COMPLETED: { color: 'success', icon: <CheckCircleIcon />, label: 'Completed' },
            FAILED: { color: 'error', icon: <ErrorIcon />, label: 'Failed' },
        };

        const config = statusConfig[status] || { color: 'default', icon: null, label: status };

        return (
            <Chip
                icon={config.icon}
                label={config.label}
                color={config.color}
                size="small"
                variant="filled"
                sx={{
                    fontWeight: 600,
                    '& .MuiChip-icon': { fontSize: 16 }
                }}
            />
        );
    };

    const getCircuitBreakerChip = (state) => {
        const stateConfig = {
            CLOSED: { color: 'success', icon: <CheckCircleIcon />, label: 'Closed' },
            OPEN: { color: 'error', icon: <ErrorIcon />, label: 'Open' },
            HALF_OPEN: { color: 'warning', icon: <WarningIcon />, label: 'Half-Open' },
        };

        const config = stateConfig[state] || { color: 'default', icon: null, label: state };

        return (
            <Chip
                icon={config.icon}
                label={config.label}
                color={config.color}
                size="small"
                variant="filled"
                sx={{ fontWeight: 600 }}
            />
        );
    };

    if (loading) {
        return (
            <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '80vh',
                background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.secondary.main, 0.05)} 100%)`,
            }}>
                <CircularProgress size={60} thickness={4} sx={{ color: theme.palette.primary.main }} />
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
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box>
                        <Typography variant="h3" fontWeight={800} gutterBottom sx={{
                            background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}>
                            Recovery Dashboard
                        </Typography>
                        <Typography variant="body1" color="textSecondary">
                            Monitor and manage failed operations with automatic recovery patterns
                        </Typography>
                    </Box>
                    <Button
                        variant="contained"
                        startIcon={<RefreshIcon />}
                        onClick={fetchData}
                        disabled={loading}
                        sx={{
                            borderRadius: 2,
                            background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                        }}
                    >
                        Refresh Data
                    </Button>
                </Box>

                {/* Health Status Banner */}
                {healthStatus && (
                    <Alert
                        severity={healthStatus.status === 'OPERATIONAL' ? 'success' : 'error'}
                        icon={<RecoveryIcon />}
                        sx={{
                            borderRadius: 2,
                            border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                            background: alpha(theme.palette.primary.main, 0.05),
                            mb: 3,
                        }}
                    >
                        <Typography fontWeight={600}>
                            {healthStatus.message}
                        </Typography>
                    </Alert>
                )}
            </Box>

            {/* Stats Cards */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                {[
                    {
                        title: 'Total Operations',
                        value: stats.totalOperations || 0,
                        icon: <BarChartIcon />,
                        color: theme.palette.primary.main,
                        change: '+12%',
                        trend: 'up'
                    },
                    {
                        title: 'Pending',
                        value: stats.pendingOperations || 0,
                        icon: <WarningIcon />,
                        color: theme.palette.warning.main,
                        change: '+5%',
                        trend: 'up'
                    },
                    {
                        title: 'Completed',
                        value: stats.completedOperations || 0,
                        icon: <CheckCircleIcon />,
                        color: theme.palette.success.main,
                        change: '+8%',
                        trend: 'up'
                    },
                    {
                        title: 'Success Rate',
                        value: `${stats.successRate?.toFixed(1) || 0}%`,
                        icon: <TrendingUpIcon />,
                        color: theme.palette.info.main,
                        progress: stats.successRate || 0,
                    },
                ].map((stat, index) => (
                    <Grid item xs={12} sm={6} md={3} key={index}>
                        <Card sx={{
                            borderRadius: 3,
                            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                            height: '100%',
                            background: `linear-gradient(135deg, ${alpha(stat.color, 0.1)} 0%, ${alpha(theme.palette.background.paper, 1)} 100%)`,
                        }}>
                            <CardContent>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <Box>
                                        <Typography color="textSecondary" variant="caption" fontWeight={600} textTransform="uppercase">
                                            {stat.title}
                                        </Typography>
                                        <Typography variant="h3" fontWeight={700} sx={{ mt: 1, mb: 1 }}>
                                            {stat.value}
                                        </Typography>
                                        {stat.change && (
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                {stat.trend === 'up' ?
                                                    <TrendingUpIcon sx={{ fontSize: 16, color: theme.palette.success.main }} /> :
                                                    <TrendingDownIcon sx={{ fontSize: 16, color: theme.palette.error.main }} />
                                                }
                                                <Typography variant="caption" color={stat.trend === 'up' ? 'success.main' : 'error.main'}>
                                                    {stat.change}
                                                </Typography>
                                            </Box>
                                        )}
                                    </Box>
                                    <Box sx={{
                                        p: 1.5,
                                        borderRadius: 2,
                                        bgcolor: alpha(stat.color, 0.1),
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}>
                                        {React.cloneElement(stat.icon, { sx: { fontSize: 28, color: stat.color } })}
                                    </Box>
                                </Box>
                                {stat.progress !== undefined && (
                                    <Box sx={{ mt: 2 }}>
                                        <LinearProgress
                                            variant="determinate"
                                            value={stat.progress}
                                            sx={{
                                                height: 8,
                                                borderRadius: 4,
                                                bgcolor: alpha(stat.color, 0.2),
                                                '& .MuiLinearProgress-bar': {
                                                    bgcolor: stat.color,
                                                    borderRadius: 4,
                                                }
                                            }}
                                        />
                                    </Box>
                                )}
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            {/* Tabs Container */}
            <Paper sx={{
                borderRadius: 3,
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                mb: 3,
                overflow: 'hidden',
            }}>
                <Tabs
                    value={selectedTab}
                    onChange={(e, newValue) => setSelectedTab(newValue)}
                    sx={{
                        borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        '& .MuiTab-root': {
                            textTransform: 'none',
                            fontWeight: 600,
                            fontSize: '0.95rem',
                        }
                    }}
                >
                    <Tab icon={<ErrorIcon />} label={`Failed Operations (${failedOperations.length})`} />
                    <Tab icon={<CircuitIcon />} label="Circuit Breakers" />
                    <Tab icon={<TimelineIcon />} label="Performance Analytics" />
                </Tabs>

                <Box sx={{ p: 3 }}>
                    {/* Failed Operations Tab */}
                    {selectedTab === 0 && (
                        <Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                                <Typography variant="h6" fontWeight={600}>
                                    Failed Operations
                                </Typography>
                                <Button
                                    size="medium"
                                    startIcon={<PlayArrowIcon />}
                                    onClick={() => failedOperations.length > 0 && setRetryDialogOpen(true)}
                                    disabled={failedOperations.length === 0}
                                    sx={{
                                        borderRadius: 2,
                                        background: `linear-gradient(90deg, ${theme.palette.warning.main} 0%, ${theme.palette.warning.dark} 100%)`,
                                        color: 'white',
                                    }}
                                >
                                    Retry All Pending
                                </Button>
                            </Box>

                            <TableContainer>
                                <Table>
                                    <TableHead>
                                        <TableRow sx={{
                                            background: alpha(theme.palette.primary.main, 0.05),
                                        }}>
                                            <TableCell sx={{ fontWeight: 600 }}>Service</TableCell>
                                            <TableCell sx={{ fontWeight: 600 }}>Operation</TableCell>
                                            <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                                            <TableCell sx={{ fontWeight: 600 }}>Retry Progress</TableCell>
                                            <TableCell sx={{ fontWeight: 600 }}>Time</TableCell>
                                            <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {failedOperations.map((operation) => (
                                            <TableRow
                                                key={operation.id}
                                                hover
                                                sx={{
                                                    '&:hover': {
                                                        bgcolor: alpha(theme.palette.primary.main, 0.02)
                                                    },
                                                    borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                                                }}
                                            >
                                                <TableCell>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <Avatar sx={{
                                                            width: 32,
                                                            height: 32,
                                                            bgcolor: alpha(theme.palette.primary.main, 0.1),
                                                            fontSize: 14,
                                                        }}>
                                                            {operation.serviceName?.charAt(0)?.toUpperCase() || 'S'}
                                                        </Avatar>
                                                        <Typography variant="body2" fontWeight={500}>
                                                            {operation.serviceName}
                                                        </Typography>
                                                    </Box>
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="body2" fontWeight={500} gutterBottom>
                                                        {operation.operationType}
                                                    </Typography>
                                                    {operation.errorMessage && (
                                                        <Tooltip title={operation.errorMessage}>
                                                            <Typography variant="caption" color="error" noWrap>
                                                                {operation.errorMessage?.substring(0, 40) || ''}...
                                                            </Typography>
                                                        </Tooltip>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {getStatusChip(operation.status)}
                                                </TableCell>
                                                <TableCell>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <Typography variant="body2">
                                                            {operation.retryCount}/{operation.maxRetries || 3}
                                                        </Typography>
                                                        <LinearProgress
                                                            variant="determinate"
                                                            value={(operation.retryCount / (operation.maxRetries || 3)) * 100}
                                                            sx={{
                                                                flex: 1,
                                                                height: 6,
                                                                borderRadius: 3,
                                                                bgcolor: alpha(theme.palette.primary.main, 0.1),
                                                                '& .MuiLinearProgress-bar': {
                                                                    borderRadius: 3,
                                                                }
                                                            }}
                                                        />
                                                    </Box>
                                                </TableCell>
                                                <TableCell>
                                                    <Box>
                                                        <Typography variant="caption" color="textSecondary" display="block">
                                                            Created: {operation.createdAt ? new Date(operation.createdAt).toLocaleDateString() : 'N/A'}
                                                        </Typography>
                                                        <Typography variant="caption" color="textSecondary">
                                                            Next: {operation.nextRetryTime ? new Date(operation.nextRetryTime).toLocaleTimeString() : 'N/A'}
                                                        </Typography>
                                                    </Box>
                                                </TableCell>
                                                <TableCell>
                                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                                        <Tooltip title="View Details">
                                                            <IconButton
                                                                size="small"
                                                                onClick={() => handleViewDetails(operation)}
                                                                sx={{
                                                                    bgcolor: alpha(theme.palette.info.main, 0.1),
                                                                    '&:hover': { bgcolor: alpha(theme.palette.info.main, 0.2) }
                                                                }}
                                                            >
                                                                <VisibilityIcon fontSize="small" />
                                                            </IconButton>
                                                        </Tooltip>
                                                        {operation.status === 'PENDING' && (
                                                            <Tooltip title="Retry Now">
                                                                <IconButton
                                                                    size="small"
                                                                    onClick={() => handleRetryOperation(operation.id)}
                                                                    sx={{
                                                                        bgcolor: alpha(theme.palette.warning.main, 0.1),
                                                                        '&:hover': { bgcolor: alpha(theme.palette.warning.main, 0.2) }
                                                                    }}
                                                                >
                                                                    <PlayArrowIcon fontSize="small" />
                                                                </IconButton>
                                                            </Tooltip>
                                                        )}
                                                    </Box>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
                    )}

                    {/* Circuit Breakers Tab */}
                    {selectedTab === 1 && (
                        <Box>
                            <Typography variant="h6" fontWeight={600} gutterBottom>
                                Circuit Breaker States
                            </Typography>
                            <Grid container spacing={2}>
                                {Object.entries(circuitBreakerStates).map(([service, state]) => (
                                    <Grid item xs={12} md={6} key={service}>
                                        <Card sx={{
                                            borderRadius: 3,
                                            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                                            '&:hover': {
                                                transform: 'translateY(-2px)',
                                                boxShadow: `0 8px 32px ${alpha(theme.palette.primary.main, 0.1)}`,
                                            },
                                            transition: 'all 0.3s ease',
                                        }}>
                                            <CardContent>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <CircuitIcon sx={{
                                                            fontSize: 24,
                                                            color: state.state === 'OPEN' ? theme.palette.error.main :
                                                                state.state === 'HALF_OPEN' ? theme.palette.warning.main :
                                                                    theme.palette.success.main
                                                        }} />
                                                        <Typography variant="subtitle1" fontWeight={600}>
                                                            {service}
                                                        </Typography>
                                                    </Box>
                                                    {getCircuitBreakerChip(state.state)}
                                                </Box>

                                                <Grid container spacing={1} sx={{ mb: 2 }}>
                                                    <Grid item xs={6}>
                                                        <Box sx={{
                                                            p: 1.5,
                                                            borderRadius: 2,
                                                            bgcolor: alpha(theme.palette.background.default, 0.5),
                                                        }}>
                                                            <Typography variant="caption" color="textSecondary" display="block">
                                                                Failures
                                                            </Typography>
                                                            <Typography variant="h6" fontWeight={700}>
                                                                {state.failureCount || 0}
                                                            </Typography>
                                                        </Box>
                                                    </Grid>
                                                    <Grid item xs={6}>
                                                        <Box sx={{
                                                            p: 1.5,
                                                            borderRadius: 2,
                                                            bgcolor: alpha(theme.palette.background.default, 0.5),
                                                        }}>
                                                            <Typography variant="caption" color="textSecondary" display="block">
                                                                Last Change
                                                            </Typography>
                                                            <Typography variant="body2" fontWeight={500}>
                                                                {state.lastStateChange
                                                                    ? new Date(state.lastStateChange).toLocaleTimeString()
                                                                    : 'N/A'
                                                                }
                                                            </Typography>
                                                        </Box>
                                                    </Grid>
                                                </Grid>

                                                <Box sx={{ position: 'relative', height: 8, mb: 1 }}>
                                                    <Box sx={{
                                                        position: 'absolute',
                                                        top: 0,
                                                        left: 0,
                                                        right: 0,
                                                        bottom: 0,
                                                        bgcolor: alpha(theme.palette.divider, 0.2),
                                                        borderRadius: 4,
                                                    }} />
                                                    <Box sx={{
                                                        position: 'absolute',
                                                        top: 0,
                                                        left: 0,
                                                        right: state.state === 'OPEN' ? 0 : state.state === 'HALF_OPEN' ? '50%' : '100%',
                                                        bottom: 0,
                                                        bgcolor: state.state === 'OPEN' ? theme.palette.error.main :
                                                            state.state === 'HALF_OPEN' ? theme.palette.warning.main :
                                                                theme.palette.success.main,
                                                        borderRadius: 4,
                                                        transition: 'all 0.5s ease',
                                                    }} />
                                                </Box>
                                                <Typography variant="caption" color="textSecondary">
                                                    {state.state === 'OPEN' ? 'Circuit Open - Requests blocked' :
                                                        state.state === 'HALF_OPEN' ? 'Testing recovery - Limited requests' :
                                                            'Circuit Closed - Normal operation'}
                                                </Typography>
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                ))}
                            </Grid>
                        </Box>
                    )}

                    {/* Performance Analytics Tab */}
                    {selectedTab === 2 && (
                        <Box>
                            <Typography variant="h6" fontWeight={600} gutterBottom>
                                Recovery Performance Analytics
                            </Typography>

                            <Grid container spacing={3} sx={{ mb: 3 }}>
                                <Grid item xs={12} md={8}>
                                    <Paper sx={{
                                        p: 3,
                                        borderRadius: 3,
                                        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                                        height: '100%',
                                    }}>
                                        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                                            Recovery Trends (Last 12 Hours)
                                        </Typography>
                                        <Box sx={{ height: 300 }}>
                                            <ResponsiveContainer width="100%" height="100%">
                                                <BarChart data={performanceData}>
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
                                                    <Bar
                                                        dataKey="failures"
                                                        name="Failures"
                                                        fill={theme.palette.error.main}
                                                        radius={[4, 4, 0, 0]}
                                                    />
                                                    <Bar
                                                        dataKey="recoveries"
                                                        name="Recoveries"
                                                        fill={theme.palette.success.main}
                                                        radius={[4, 4, 0, 0]}
                                                    />
                                                    <Bar
                                                        dataKey="retries"
                                                        name="Retry Attempts"
                                                        fill={theme.palette.warning.main}
                                                        radius={[4, 4, 0, 0]}
                                                    />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </Box>
                                    </Paper>
                                </Grid>

                                <Grid item xs={12} md={4}>
                                    <Paper sx={{
                                        p: 3,
                                        borderRadius: 3,
                                        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                                        height: '100%',
                                    }}>
                                        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                                            Recovery Distribution
                                        </Typography>
                                        <Box sx={{ height: 300 }}>
                                            <ResponsiveContainer width="100%" height="100%">
                                                <PieChart>
                                                    <Pie
                                                        data={[
                                                            { name: 'Automatic', value: 65, color: theme.palette.success.main },
                                                            { name: 'Manual', value: 25, color: theme.palette.info.main },
                                                            { name: 'Pending', value: 10, color: theme.palette.warning.main },
                                                        ]}
                                                        cx="50%"
                                                        cy="50%"
                                                        innerRadius={60}
                                                        outerRadius={80}
                                                        paddingAngle={5}
                                                        dataKey="value"
                                                    >
                                                        <Cell fill={theme.palette.success.main} />
                                                        <Cell fill={theme.palette.info.main} />
                                                        <Cell fill={theme.palette.warning.main} />
                                                    </Pie>
                                                    <RechartsTooltip />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        </Box>
                                        <Box sx={{ mt: 2 }}>
                                            {['Automatic', 'Manual', 'Pending'].map((item, index) => (
                                                <Box key={item} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                                    <Box sx={{
                                                        width: 12,
                                                        height: 12,
                                                        borderRadius: '50%',
                                                        bgcolor: index === 0 ? theme.palette.success.main :
                                                            index === 1 ? theme.palette.info.main :
                                                                theme.palette.warning.main
                                                    }} />
                                                    <Typography variant="caption">
                                                        {item}: {index === 0 ? '65%' : index === 1 ? '25%' : '10%'}
                                                    </Typography>
                                                </Box>
                                            ))}
                                        </Box>
                                    </Paper>
                                </Grid>
                            </Grid>
                        </Box>
                    )}
                </Box>
            </Paper>

            {/* Operation Details Dialog - Modern */}
            <Dialog
                open={detailsOpen}
                onClose={() => setDetailsOpen(false)}
                maxWidth="md"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: 3,
                        overflow: 'hidden',
                    }
                }}
            >
                <DialogTitle sx={{
                    background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                    color: 'white',
                }}>
                    Operation Details
                    {selectedOperation && (
                        <Typography variant="caption" display="block" color={alpha('#fff', 0.8)}>
                            Service: {selectedOperation.serviceName} • ID: {selectedOperation.id}
                        </Typography>
                    )}
                </DialogTitle>
                <DialogContent sx={{ p: 4 }}>
                    {selectedOperation && (
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={6}>
                                <Box sx={{
                                    p: 3,
                                    borderRadius: 2,
                                    bgcolor: alpha(theme.palette.primary.main, 0.05),
                                    border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                                    height: '100%',
                                }}>
                                    <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                                        Operation Type
                                    </Typography>
                                    <Typography variant="h6" fontWeight={600}>
                                        {selectedOperation.operationType}
                                    </Typography>
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Box sx={{
                                    p: 3,
                                    borderRadius: 2,
                                    bgcolor: alpha(
                                        selectedOperation.status === 'PENDING' ? theme.palette.warning.main :
                                            selectedOperation.status === 'COMPLETED' ? theme.palette.success.main :
                                                theme.palette.error.main,
                                        0.05
                                    ),
                                    border: `1px solid ${alpha(
                                        selectedOperation.status === 'PENDING' ? theme.palette.warning.main :
                                            selectedOperation.status === 'COMPLETED' ? theme.palette.success.main :
                                                theme.palette.error.main,
                                        0.1
                                    )}`,
                                    height: '100%',
                                }}>
                                    <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                                        Status
                                    </Typography>
                                    {getStatusChip(selectedOperation.status)}
                                </Box>
                            </Grid>
                            <Grid item xs={12}>
                                <Alert
                                    severity="error"
                                    sx={{
                                        borderRadius: 2,
                                        border: `1px solid ${alpha(theme.palette.error.main, 0.2)}`,
                                        bgcolor: alpha(theme.palette.error.main, 0.05),
                                    }}
                                >
                                    <Typography fontWeight={600} gutterBottom>
                                        Error Details
                                    </Typography>
                                    <Typography>
                                        {selectedOperation.errorMessage || 'No error message available'}
                                    </Typography>
                                </Alert>
                            </Grid>
                            <Grid item xs={12}>
                                <Paper sx={{
                                    p: 3,
                                    borderRadius: 2,
                                    border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                                }}>
                                    <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                                        Recovery Attempts
                                    </Typography>
                                    <Grid container spacing={2}>
                                        <Grid item xs={4}>
                                            <Box>
                                                <Typography variant="caption" color="textSecondary">
                                                    Retry Count
                                                </Typography>
                                                <Typography variant="h4" fontWeight={700}>
                                                    {selectedOperation.retryCount}/{selectedOperation.maxRetries || 3}
                                                </Typography>
                                            </Box>
                                        </Grid>
                                        <Grid item xs={4}>
                                            <Box>
                                                <Typography variant="caption" color="textSecondary">
                                                    Created
                                                </Typography>
                                                <Typography variant="body1" fontWeight={500}>
                                                    {selectedOperation.createdAt ? new Date(selectedOperation.createdAt).toLocaleString() : 'N/A'}
                                                </Typography>
                                            </Box>
                                        </Grid>
                                        <Grid item xs={4}>
                                            <Box>
                                                <Typography variant="caption" color="textSecondary">
                                                    Next Retry
                                                </Typography>
                                                <Typography variant="body1" fontWeight={500}>
                                                    {selectedOperation.nextRetryTime ? new Date(selectedOperation.nextRetryTime).toLocaleString() : 'N/A'}
                                                </Typography>
                                            </Box>
                                        </Grid>
                                    </Grid>
                                </Paper>
                            </Grid>
                        </Grid>
                    )}
                </DialogContent>
                <DialogActions sx={{ p: 3, pt: 0 }}>
                    <Button
                        onClick={() => setDetailsOpen(false)}
                        variant="outlined"
                        sx={{ borderRadius: 2 }}
                    >
                        Close
                    </Button>
                    {selectedOperation?.status === 'PENDING' && (
                        <Button
                            variant="contained"
                            onClick={() => handleRetryOperation(selectedOperation.id)}
                            startIcon={<PlayArrowIcon />}
                            sx={{
                                borderRadius: 2,
                                background: `linear-gradient(90deg, ${theme.palette.warning.main} 0%, ${theme.palette.warning.dark} 100%)`,
                                color: 'white',
                            }}
                        >
                            Retry Now
                        </Button>
                    )}
                </DialogActions>
            </Dialog>

            {/* Retry All Dialog - Modern */}
            <Dialog
                open={retryDialogOpen}
                onClose={() => setRetryDialogOpen(false)}
                PaperProps={{
                    sx: {
                        borderRadius: 3,
                        overflow: 'hidden',
                    }
                }}
            >
                <DialogTitle sx={{
                    background: `linear-gradient(90deg, ${theme.palette.warning.main} 0%, ${theme.palette.warning.dark} 100%)`,
                    color: 'white',
                }}>
                    Retry All Pending Operations
                </DialogTitle>
                <DialogContent sx={{ p: 4 }}>
                    <Typography variant="body1" gutterBottom>
                        Are you sure you want to retry all {failedOperations.filter(op => op.status === 'PENDING').length} pending operations?
                    </Typography>
                    <Alert severity="warning" sx={{ mt: 2, borderRadius: 2 }}>
                        This action will attempt to recover all failed operations immediately.
                    </Alert>
                </DialogContent>
                <DialogActions sx={{ p: 3, pt: 0 }}>
                    <Button
                        onClick={() => setRetryDialogOpen(false)}
                        variant="outlined"
                        sx={{ borderRadius: 2 }}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        onClick={() => {
                            toast.info('Retry all feature coming soon');
                            setRetryDialogOpen(false);
                        }}
                        sx={{
                            borderRadius: 2,
                            background: `linear-gradient(90deg, ${theme.palette.warning.main} 0%, ${theme.palette.warning.dark} 100%)`,
                            color: 'white',
                        }}
                    >
                        Retry All
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default RecoveryDashboard;