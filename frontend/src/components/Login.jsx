import React, { useState } from 'react';
import {
    Box,
    TextField,
    Button,
    Typography,
    Alert,
    CircularProgress,
    Link,
    Grid,
    IconButton,
    InputAdornment,
    Divider,
    alpha,
    useTheme,
    Fade,
    Tooltip,
    Snackbar,
} from '@mui/material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../services/api';
import { toast } from 'react-toastify';
import {
    Visibility,
    VisibilityOff,
    Login as LoginIcon,
    Person as PersonIcon,
    Lock as LockIcon,
    Email as EmailIcon,
    Google as GoogleIcon,
    GitHub as GitHubIcon,
    ArrowForward as ArrowForwardIcon,
    ContentCopy as CopyIcon,
} from '@mui/icons-material';

const Login = () => {
    const theme = useTheme();
    const { login } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const [showCopyNotification, setShowCopyNotification] = useState(false);

    const { register, handleSubmit, formState: { errors }, setValue } = useForm();

    const DEMO_CREDENTIALS = {
        username: 'rithya',
        password: 'Yaa112233'
    };

    const onSubmit = async (data) => {
        setError('');
        setLoading(true);

        try {
            const response = await authAPI.login(data);
            const { accessToken, refreshToken, user } = response.data;

            login(accessToken, refreshToken, user);
            toast.success('🎉 Welcome back! Login successful.');
            navigate('/dashboard');

        } catch (err) {
            const errorMessage = err.response?.data?.error || 'Login failed. Please check your credentials.';
            setError(errorMessage);
            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleDemoLogin = () => {
        // Auto-fill the form with demo credentials
        setValue('username', DEMO_CREDENTIALS.username);
        setValue('password', DEMO_CREDENTIALS.password);

        // Submit the form with demo credentials
        onSubmit(DEMO_CREDENTIALS);
    };

    const handleCopyCredentials = () => {
        const credentialsText = `Username: ${DEMO_CREDENTIALS.username}\nPassword: ${DEMO_CREDENTIALS.password}`;
        navigator.clipboard.writeText(credentialsText)
            .then(() => {
                setShowCopyNotification(true);
                toast.info('📋 Demo credentials copied to clipboard!');
            })
            .catch(err => {
                console.error('Failed to copy:', err);
                toast.error('Failed to copy credentials');
            });
    };

    const handleSocialLogin = (provider) => {
        toast.info(`Sign in with ${provider} coming soon!`);
    };

    const handleAutoFill = (field, value) => {
        setValue(field, value);
        toast.success(`✓ ${field === 'username' ? 'Username' : 'Password'} filled!`);
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                position: 'relative',
                overflow: 'hidden',
                p: 2,
            }}
        >
            {/* Animated Background Elements */}
            <Box
                sx={{
                    position: 'absolute',
                    top: '-50%',
                    right: '-30%',
                    width: '800px',
                    height: '800px',
                    borderRadius: '50%',
                    background: `radial-gradient(circle, ${alpha(theme.palette.primary.light, 0.1)} 0%, transparent 70%)`,
                    animation: 'float 20s ease-in-out infinite',
                    '@keyframes float': {
                        '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
                        '50%': { transform: 'translateY(-20px) rotate(180deg)' },
                    },
                }}
            />

            <Fade in timeout={800}>
                <Box
                    sx={{
                        width: '100%',
                        maxWidth: '480px',
                        zIndex: 1,
                    }}
                >
                    <Box
                        sx={{
                            background: alpha(theme.palette.background.paper, 0.9),
                            backdropFilter: 'blur(20px)',
                            borderRadius: 4,
                            overflow: 'hidden',
                            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                        }}
                    >
                        {/* Header */}
                        <Box
                            sx={{
                                background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                                p: 4,
                                textAlign: 'center',
                                position: 'relative',
                            }}
                        >
                            <Typography
                                variant="h4"
                                sx={{
                                    fontWeight: 800,
                                    color: 'white',
                                    letterSpacing: '-0.5px',
                                    mb: 1,
                                }}
                            >
                                Welcome Back
                            </Typography>
                            <Typography
                                variant="subtitle1"
                                sx={{
                                    color: alpha('#fff', 0.9),
                                    fontWeight: 400,
                                }}
                            >
                                Sign in to your account
                            </Typography>

                            {/* Demo Badge */}
                            <Box
                                sx={{
                                    position: 'absolute',
                                    top: 16,
                                    right: 16,
                                    bgcolor: alpha('#000', 0.3),
                                    borderRadius: 20,
                                    px: 2,
                                    py: 0.5,
                                }}
                            >
                                <Typography variant="caption" sx={{ color: 'white', fontWeight: 600 }}>
                                    DEMO AVAILABLE
                                </Typography>
                            </Box>
                        </Box>

                        {/* Form Container */}
                        <Box sx={{ p: 4 }}>
                            {error && (
                                <Alert
                                    severity="error"
                                    sx={{
                                        mb: 3,
                                        borderRadius: 2,
                                        border: `1px solid ${alpha(theme.palette.error.main, 0.2)}`,
                                        background: alpha(theme.palette.error.main, 0.05),
                                    }}
                                >
                                    {error}
                                </Alert>
                            )}

                            {/* Demo Credentials Banner */}
                            <Box
                                sx={{
                                    mb: 3,
                                    p: 2,
                                    borderRadius: 2,
                                    background: `linear-gradient(90deg, ${alpha(theme.palette.info.main, 0.1)} 0%, ${alpha(theme.palette.info.main, 0.05)} 100%)`,
                                    border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`,
                                }}
                            >
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                    <Typography variant="body2" fontWeight={600} color="info.main">
                                        Demo Account Available
                                    </Typography>
                                    <Tooltip title="Copy credentials">
                                        <IconButton size="small" onClick={handleCopyCredentials}>
                                            <CopyIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                </Box>
                                <Grid container spacing={1}>
                                    <Grid item xs={6}>
                                        <Button
                                            fullWidth
                                            variant="outlined"
                                            size="small"
                                            onClick={() => handleAutoFill('username', DEMO_CREDENTIALS.username)}
                                            sx={{
                                                textTransform: 'none',
                                                fontSize: '0.75rem',
                                            }}
                                        >
                                            Use Demo Username
                                        </Button>
                                    </Grid>
                                    <Grid item xs={6}>
                                        <Button
                                            fullWidth
                                            variant="outlined"
                                            size="small"
                                            onClick={() => handleAutoFill('password', DEMO_CREDENTIALS.password)}
                                            sx={{
                                                textTransform: 'none',
                                                fontSize: '0.75rem',
                                            }}
                                        >
                                            Use Demo Password
                                        </Button>
                                    </Grid>
                                </Grid>
                            </Box>

                            <form onSubmit={handleSubmit(onSubmit)}>
                                <TextField
                                    fullWidth
                                    label="Username or Email"
                                    variant="outlined"
                                    margin="normal"
                                    autoComplete="username"
                                    autoFocus
                                    {...register('username', {
                                        required: 'Username or email is required',
                                        minLength: { value: 3, message: 'Must be at least 3 characters' }
                                    })}
                                    error={!!errors.username}
                                    helperText={errors.username?.message}
                                    disabled={loading}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <PersonIcon sx={{ color: theme.palette.text.secondary }} />
                                            </InputAdornment>
                                        ),
                                    }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: 2,
                                            transition: 'all 0.3s ease',
                                            '&:hover': {
                                                boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.2)}`,
                                            },
                                            '&.Mui-focused': {
                                                boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.3)}`,
                                            },
                                        },
                                    }}
                                />

                                <TextField
                                    fullWidth
                                    label="Password"
                                    type={showPassword ? 'text' : 'password'}
                                    variant="outlined"
                                    margin="normal"
                                    autoComplete="current-password"
                                    {...register('password', {
                                        required: 'Password is required',
                                        minLength: { value: 6, message: 'Must be at least 6 characters' }
                                    })}
                                    error={!!errors.password}
                                    helperText={errors.password?.message}
                                    disabled={loading}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <LockIcon sx={{ color: theme.palette.text.secondary }} />
                                            </InputAdornment>
                                        ),
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    edge="end"
                                                    size="small"
                                                >
                                                    {showPassword ? <VisibilityOff /> : <Visibility />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                    sx={{
                                        mt: 2,
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: 2,
                                            transition: 'all 0.3s ease',
                                            '&:hover': {
                                                boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.2)}`,
                                            },
                                            '&.Mui-focused': {
                                                boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.3)}`,
                                            },
                                        },
                                    }}
                                />

                                <Box sx={{ mt: 1, textAlign: 'right' }}>
                                    <Link
                                        component={RouterLink}
                                        to="/forgot-password"
                                        variant="body2"
                                        sx={{
                                            color: theme.palette.text.secondary,
                                            textDecoration: 'none',
                                            '&:hover': {
                                                color: theme.palette.primary.main,
                                            },
                                        }}
                                    >
                                        Forgot password?
                                    </Link>
                                </Box>

                                <Button
                                    type="submit"
                                    fullWidth
                                    variant="contained"
                                    size="large"
                                    disabled={loading}
                                    onMouseEnter={() => setIsHovered(true)}
                                    onMouseLeave={() => setIsHovered(false)}
                                    sx={{
                                        mt: 3,
                                        mb: 2,
                                        py: 1.5,
                                        borderRadius: 2,
                                        fontSize: '1rem',
                                        fontWeight: 600,
                                        textTransform: 'none',
                                        background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                                        boxShadow: isHovered
                                            ? '0 10px 30px rgba(0,0,0,0.3)'
                                            : '0 5px 20px rgba(0,0,0,0.2)',
                                        transform: isHovered ? 'translateY(-2px)' : 'translateY(0)',
                                        transition: 'all 0.3s ease',
                                    }}
                                    startIcon={!loading && <LoginIcon />}
                                >
                                    {loading ? (
                                        <CircularProgress size={24} sx={{ color: 'white' }} />
                                    ) : (
                                        'Sign In'
                                    )}
                                </Button>
                            </form>

                            {/* Demo Login Button - Enhanced */}
                            <Button
                                fullWidth
                                variant="contained"
                                size="large"
                                onClick={handleDemoLogin}
                                disabled={loading}
                                sx={{
                                    mt: 2,
                                    py: 1.5,
                                    borderRadius: 2,
                                    textTransform: 'none',
                                    fontWeight: 600,
                                    background: `linear-gradient(90deg, ${theme.palette.warning.main} 0%, ${theme.palette.warning.dark} 100%)`,
                                    color: 'white',
                                    '&:hover': {
                                        background: `linear-gradient(90deg, ${theme.palette.warning.dark} 0%, ${theme.palette.warning.main} 100%)`,
                                        transform: 'translateY(-2px)',
                                        boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
                                    },
                                    transition: 'all 0.3s ease',
                                }}
                                startIcon={<ArrowForwardIcon />}
                            >
                                Login with Demo Account
                            </Button>

                            <Box sx={{ textAlign: 'center', mt: 1 }}>
                                <Typography variant="caption" color="textSecondary">
                                    Username: <strong>rithya</strong> • Password: <strong>Yaa112233</strong>
                                </Typography>
                            </Box>

                            {/* Divider */}
                            <Box sx={{ position: 'relative', mt: 4, mb: 3 }}>
                                <Divider />
                                <Typography
                                    variant="body2"
                                    sx={{
                                        position: 'absolute',
                                        top: '50%',
                                        left: '50%',
                                        transform: 'translate(-50%, -50%)',
                                        bgcolor: 'background.paper',
                                        px: 2,
                                        color: 'text.secondary',
                                    }}
                                >
                                    Or continue with
                                </Typography>
                            </Box>

                            {/* Social Login */}
                            <Grid container spacing={2} sx={{ mb: 3 }}>
                                <Grid item xs={6}>
                                    <Button
                                        fullWidth
                                        variant="outlined"
                                        size="large"
                                        onClick={() => handleSocialLogin('Google')}
                                        disabled={loading}
                                        sx={{
                                            py: 1.2,
                                            borderRadius: 2,
                                            textTransform: 'none',
                                            fontWeight: 500,
                                        }}
                                        startIcon={<GoogleIcon />}
                                    >
                                        Google
                                    </Button>
                                </Grid>
                                <Grid item xs={6}>
                                    <Button
                                        fullWidth
                                        variant="outlined"
                                        size="large"
                                        onClick={() => handleSocialLogin('GitHub')}
                                        disabled={loading}
                                        sx={{
                                            py: 1.2,
                                            borderRadius: 2,
                                            textTransform: 'none',
                                            fontWeight: 500,
                                        }}
                                        startIcon={<GitHubIcon />}
                                    >
                                        GitHub
                                    </Button>
                                </Grid>
                            </Grid>

                            {/* Sign Up Link */}
                            <Box sx={{ textAlign: 'center', mt: 3 }}>
                                <Typography variant="body2" color="text.secondary">
                                    Don't have an account?{' '}
                                    <Link
                                        component={RouterLink}
                                        to="/register"
                                        sx={{
                                            color: theme.palette.primary.main,
                                            fontWeight: 600,
                                            textDecoration: 'none',
                                            '&:hover': {
                                                textDecoration: 'underline',
                                            },
                                        }}
                                    >
                                        Create one now
                                    </Link>
                                </Typography>
                            </Box>
                        </Box>

                        {/* Footer */}
                        <Box
                            sx={{
                                p: 3,
                                bgcolor: alpha(theme.palette.background.default, 0.5),
                                textAlign: 'center',
                                borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                            }}
                        >
                            <Typography variant="caption" color="textSecondary" display="block" sx={{ mb: 1 }}>
                                <strong>Demo Account Credentials:</strong>
                            </Typography>
                            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 3 }}>
                                <Typography variant="caption" color="textSecondary">
                                    👤 Username: <strong>rithya</strong>
                                </Typography>
                                <Typography variant="caption" color="textSecondary">
                                    🔑 Password: <strong>Yaa112233</strong>
                                </Typography>
                            </Box>
                            <Typography variant="caption" color="textSecondary" display="block" sx={{ mt: 1 }}>
                                Secure authentication with JWT tokens and service recovery patterns
                            </Typography>
                        </Box>
                    </Box>

                    {/* Feature Highlights */}
                    <Grid container spacing={2} sx={{ mt: 4 }}>
                        {[
                            { icon: '👤', text: 'Username: rithya' },
                            { icon: '🔑', text: 'Password: Yaa112233' },
                            { icon: '⚡', text: 'One-Click Login' },
                            { icon: '🔄', text: 'Auto-Fill Option' },
                        ].map((feature, index) => (
                            <Grid item xs={6} key={index}>
                                <Box
                                    sx={{
                                        p: 2,
                                        textAlign: 'center',
                                        background: alpha('#fff', 0.1),
                                        backdropFilter: 'blur(10px)',
                                        borderRadius: 2,
                                        border: `1px solid ${alpha('#fff', 0.2)}`,
                                        cursor: index < 2 ? 'pointer' : 'default',
                                        '&:hover': index < 2 ? {
                                            background: alpha('#fff', 0.2),
                                            transform: 'translateY(-2px)',
                                        } : {},
                                        transition: 'all 0.3s ease',
                                    }}
                                    onClick={index === 0 ? () => handleAutoFill('username', DEMO_CREDENTIALS.username) :
                                        index === 1 ? () => handleAutoFill('password', DEMO_CREDENTIALS.password) : undefined}
                                >
                                    <Typography variant="h5" sx={{ mb: 0.5 }}>
                                        {feature.icon}
                                    </Typography>
                                    <Typography variant="caption" sx={{ color: alpha('#fff', 0.9) }}>
                                        {feature.text}
                                    </Typography>
                                </Box>
                            </Grid>
                        ))}
                    </Grid>

                    {/* Quick Login Instructions */}
                    <Box sx={{ mt: 3, textAlign: 'center' }}>
                        <Typography variant="caption" color={alpha('#fff', 0.8)}>
                            💡 <strong>Tip:</strong> Click "Login with Demo Account" button or use auto-fill buttons above
                        </Typography>
                    </Box>
                </Box>
            </Fade>

            {/* Copy Notification */}
            <Snackbar
                open={showCopyNotification}
                autoHideDuration={3000}
                onClose={() => setShowCopyNotification(false)}
                message="Demo credentials copied to clipboard!"
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            />
        </Box>
    );
};

export default Login;