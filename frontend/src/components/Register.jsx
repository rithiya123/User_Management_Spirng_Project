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
    Stepper,
    Step,
    StepLabel,
    Paper,
    Checkbox,
    FormControlLabel,
    Tooltip,
} from '@mui/material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../services/api';
import { toast } from 'react-toastify';
import {
    Visibility,
    VisibilityOff,
    Person as PersonIcon,
    Lock as LockIcon,
    Email as EmailIcon,
    Badge as BadgeIcon,
    ArrowBack as ArrowBackIcon,
    ArrowForward as ArrowForwardIcon,
    CheckCircle as CheckCircleIcon,
    Google as GoogleIcon,
    GitHub as GitHubIcon,
    Security as SecurityIcon,
    HowToReg as RegisterIcon,
} from '@mui/icons-material';

const steps = ['Account Details', 'Personal Info', 'Confirmation'];

const Register = () => {
    const theme = useTheme();
    const { login } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [activeStep, setActiveStep] = useState(0);
    const [isHovered, setIsHovered] = useState(false);
    const [acceptedTerms, setAcceptedTerms] = useState(false);

    const { register, handleSubmit, formState: { errors }, watch, trigger } = useForm();
    const password = watch('password');

    const handleNext = async () => {
        let isValid = false;

        if (activeStep === 0) {
            isValid = await trigger(['username', 'email', 'password', 'confirmPassword']);
        } else if (activeStep === 1) {
            isValid = await trigger(['firstName', 'lastName']);
        }

        if (isValid) {
            setActiveStep((prevStep) => prevStep + 1);
        }
    };

    const handleBack = () => {
        setActiveStep((prevStep) => prevStep - 1);
    };

    const onSubmit = async (data) => {
        if (!acceptedTerms) {
            toast.error('Please accept the terms and conditions');
            return;
        }

        setError('');
        setLoading(true);

        try {
            const response = await authAPI.register(data);
            const { accessToken, refreshToken, user } = response.data;

            login(accessToken, refreshToken, user);
            toast.success('🎉 Welcome aboard! Registration successful.');
            navigate('/dashboard');

        } catch (err) {
            const errorMessage = err.response?.data?.error || 'Registration failed. Please try again.';
            setError(errorMessage);
            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleSocialRegister = (provider) => {
        toast.info(`Sign up with ${provider} coming soon!`);
    };

    const renderStepContent = (step) => {
        switch (step) {
            case 0:
                return (
                    <Box sx={{ mt: 3 }}>
                        <TextField
                            fullWidth
                            label="Username"
                            variant="outlined"
                            margin="normal"
                            autoComplete="username"
                            {...register('username', {
                                required: 'Username is required',
                                minLength: { value: 3, message: 'Must be at least 3 characters' },
                                maxLength: { value: 50, message: 'Must be less than 50 characters' }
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
                            sx={textFieldStyles}
                        />

                        <TextField
                            fullWidth
                            label="Email Address"
                            variant="outlined"
                            margin="normal"
                            type="email"
                            autoComplete="email"
                            {...register('email', {
                                required: 'Email is required',
                                pattern: {
                                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                    message: 'Invalid email address'
                                }
                            })}
                            error={!!errors.email}
                            helperText={errors.email?.message}
                            disabled={loading}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <EmailIcon sx={{ color: theme.palette.text.secondary }} />
                                    </InputAdornment>
                                ),
                            }}
                            sx={textFieldStyles}
                        />

                        <TextField
                            fullWidth
                            label="Password"
                            type={showPassword ? 'text' : 'password'}
                            variant="outlined"
                            margin="normal"
                            autoComplete="new-password"
                            {...register('password', {
                                required: 'Password is required',
                                minLength: { value: 6, message: 'Must be at least 6 characters' },
                                pattern: {
                                    value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                                    message: 'Must include uppercase, lowercase, and number'
                                }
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
                            sx={textFieldStyles}
                        />

                        <TextField
                            fullWidth
                            label="Confirm Password"
                            type={showConfirmPassword ? 'text' : 'password'}
                            variant="outlined"
                            margin="normal"
                            autoComplete="new-password"
                            {...register('confirmPassword', {
                                required: 'Please confirm your password',
                                validate: value => value === password || 'Passwords do not match'
                            })}
                            error={!!errors.confirmPassword}
                            helperText={errors.confirmPassword?.message}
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
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            edge="end"
                                            size="small"
                                        >
                                            {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                            sx={textFieldStyles}
                        />

                        <Box sx={{ mt: 2 }}>
                            <Typography variant="caption" color="text.secondary">
                                Password requirements:
                            </Typography>
                            <ul style={{ margin: '4px 0', paddingLeft: '20px', color: theme.palette.text.secondary }}>
                                <li>At least 6 characters</li>
                                <li>One uppercase letter</li>
                                <li>One lowercase letter</li>
                                <li>One number</li>
                            </ul>
                        </Box>
                    </Box>
                );
            case 1:
                return (
                    <Box sx={{ mt: 3 }}>
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="First Name"
                                    variant="outlined"
                                    autoComplete="given-name"
                                    {...register('firstName', {
                                        maxLength: { value: 50, message: 'Must be less than 50 characters' }
                                    })}
                                    error={!!errors.firstName}
                                    helperText={errors.firstName?.message}
                                    disabled={loading}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <BadgeIcon sx={{ color: theme.palette.text.secondary }} />
                                            </InputAdornment>
                                        ),
                                    }}
                                    sx={textFieldStyles}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Last Name"
                                    variant="outlined"
                                    autoComplete="family-name"
                                    {...register('lastName', {
                                        maxLength: { value: 50, message: 'Must be less than 50 characters' }
                                    })}
                                    error={!!errors.lastName}
                                    helperText={errors.lastName?.message}
                                    disabled={loading}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <BadgeIcon sx={{ color: theme.palette.text.secondary }} />
                                            </InputAdornment>
                                        ),
                                    }}
                                    sx={textFieldStyles}
                                />
                            </Grid>
                        </Grid>

                        <Box sx={{ mt: 3 }}>
                            <Typography variant="h6" sx={{ mb: 2, fontSize: '1rem', color: theme.palette.text.primary }}>
                                Optional Information
                            </Typography>
                            <TextField
                                fullWidth
                                label="Phone Number"
                                variant="outlined"
                                margin="normal"
                                {...register('phone')}
                                disabled={loading}
                                sx={textFieldStyles}
                            />
                        </Box>
                    </Box>
                );
            case 2:
                return (
                    <Box sx={{ mt: 3, textAlign: 'center' }}>
                        <CheckCircleIcon sx={{ fontSize: 80, color: theme.palette.success.main, mb: 2 }} />
                        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                            Almost Done!
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                            Review your information and accept the terms to complete registration
                        </Typography>

                        <Paper
                            elevation={0}
                            sx={{
                                p: 3,
                                bgcolor: alpha(theme.palette.primary.main, 0.05),
                                borderRadius: 2,
                                mb: 3,
                                textAlign: 'left'
                            }}
                        >
                            <Typography variant="body2" sx={{ mb: 1 }}>
                                <strong>Account Details:</strong>
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Username: {watch('username')}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Email: {watch('email')}
                            </Typography>
                        </Paper>

                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={acceptedTerms}
                                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                                    color="primary"
                                />
                            }
                            label={
                                <Typography variant="body2">
                                    I agree to the{' '}
                                    <Link href="#" sx={{ fontWeight: 600 }}>
                                        Terms of Service
                                    </Link>{' '}
                                    and{' '}
                                    <Link href="#" sx={{ fontWeight: 600 }}>
                                        Privacy Policy
                                    </Link>
                                </Typography>
                            }
                            sx={{ mb: 3 }}
                        />
                    </Box>
                );
            default:
                return null;
        }
    };

    const textFieldStyles = {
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
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: `linear-gradient(45deg, ${theme.palette.primary.dark} 0%, ${theme.palette.secondary.dark} 100%)`,
                position: 'relative',
                overflow: 'hidden',
                p: 2,
            }}
        >
            {/* Animated Background Pattern */}
            <Box
                sx={{
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    background: `radial-gradient(circle at 20% 50%, ${alpha(theme.palette.primary.light, 0.1)} 0%, transparent 50%),
                                radial-gradient(circle at 80% 20%, ${alpha(theme.palette.secondary.light, 0.1)} 0%, transparent 50%)`,
                    animation: 'float 20s ease-in-out infinite alternate',
                }}
            />

            <Fade in timeout={800}>
                <Box
                    sx={{
                        width: '100%',
                        maxWidth: '600px',
                        zIndex: 1,
                    }}
                >
                    <Box
                        sx={{
                            background: alpha(theme.palette.background.paper, 0.95),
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
                            <Box
                                sx={{
                                    position: 'absolute',
                                    top: 16,
                                    left: 16,
                                }}
                            >
                                <IconButton
                                    onClick={() => navigate('/login')}
                                    sx={{
                                        color: 'white',
                                        bgcolor: alpha('#000', 0.2),
                                        '&:hover': { bgcolor: alpha('#000', 0.3) }
                                    }}
                                >
                                    <ArrowBackIcon />
                                </IconButton>
                            </Box>
                            <Typography
                                variant="h4"
                                sx={{
                                    fontWeight: 800,
                                    color: 'white',
                                    letterSpacing: '-0.5px',
                                    mb: 1,
                                }}
                            >
                                Join Us Today
                            </Typography>
                            <Typography
                                variant="subtitle1"
                                sx={{
                                    color: alpha('#fff', 0.9),
                                    fontWeight: 400,
                                }}
                            >
                                Create your account in just a few steps
                            </Typography>
                        </Box>

                        {/* Stepper */}
                        <Box sx={{ p: 3 }}>
                            <Stepper activeStep={activeStep} alternativeLabel>
                                {steps.map((label) => (
                                    <Step key={label}>
                                        <StepLabel>{label}</StepLabel>
                                    </Step>
                                ))}
                            </Stepper>
                        </Box>

                        {/* Form Container */}
                        <Box sx={{ p: 4, pt: 2 }}>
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

                            <form onSubmit={handleSubmit(onSubmit)}>
                                {renderStepContent(activeStep)}

                                {/* Navigation Buttons */}
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                                    <Button
                                        onClick={handleBack}
                                        disabled={activeStep === 0 || loading}
                                        startIcon={<ArrowBackIcon />}
                                        sx={{
                                            textTransform: 'none',
                                            fontWeight: 600,
                                            px: 3,
                                            borderRadius: 2,
                                        }}
                                    >
                                        Back
                                    </Button>

                                    {activeStep === steps.length - 1 ? (
                                        <Button
                                            type="submit"
                                            variant="contained"
                                            disabled={loading || !acceptedTerms}
                                            onMouseEnter={() => setIsHovered(true)}
                                            onMouseLeave={() => setIsHovered(false)}
                                            sx={{
                                                px: 4,
                                                py: 1,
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
                                                opacity: acceptedTerms ? 1 : 0.5,
                                            }}
                                            startIcon={!loading && <RegisterIcon />}
                                        >
                                            {loading ? (
                                                <CircularProgress size={24} sx={{ color: 'white' }} />
                                            ) : (
                                                'Complete Registration'
                                            )}
                                        </Button>
                                    ) : (
                                        <Button
                                            variant="contained"
                                            onClick={handleNext}
                                            endIcon={<ArrowForwardIcon />}
                                            sx={{
                                                px: 4,
                                                py: 1,
                                                borderRadius: 2,
                                                fontWeight: 600,
                                                textTransform: 'none',
                                                background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                                            }}
                                        >
                                            Next
                                        </Button>
                                    )}
                                </Box>
                            </form>

                            {/* Social Registration */}
                            {activeStep === 0 && (
                                <>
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
                                            Or sign up with
                                        </Typography>
                                    </Box>

                                    <Grid container spacing={2}>
                                        <Grid item xs={6}>
                                            <Button
                                                fullWidth
                                                variant="outlined"
                                                size="large"
                                                onClick={() => handleSocialRegister('Google')}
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
                                                onClick={() => handleSocialRegister('GitHub')}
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
                                </>
                            )}

                            {/* Sign In Link */}
                            <Box sx={{ textAlign: 'center', mt: 4 }}>
                                <Typography variant="body2" color="text.secondary">
                                    Already have an account?{' '}
                                    <Link
                                        component={RouterLink}
                                        to="/login"
                                        sx={{
                                            color: theme.palette.primary.main,
                                            fontWeight: 600,
                                            textDecoration: 'none',
                                            '&:hover': {
                                                textDecoration: 'underline',
                                            },
                                        }}
                                    >
                                        Sign in here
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
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 1 }}>
                                <SecurityIcon sx={{ fontSize: 16, color: theme.palette.success.main }} />
                                <Typography variant="caption" color="text.secondary">
                                    Your data is protected with enterprise-grade security
                                </Typography>
                            </Box>
                        </Box>
                    </Box>

                    {/* Benefits Section */}
                    <Grid container spacing={2} sx={{ mt: 4 }}>
                        {[
                            { icon: '🚀', title: 'Fast Onboarding', desc: 'Get started in minutes' },
                            { icon: '🛡️', title: 'Secure', desc: 'Bank-level encryption' },
                            { icon: '⚙️', title: 'Powerful Tools', desc: 'Advanced user management' },
                            { icon: '📊', title: 'Analytics', desc: 'Insightful reporting' },
                        ].map((benefit, index) => (
                            <Grid item xs={6} sm={3} key={index}>
                                <Paper
                                    elevation={0}
                                    sx={{
                                        p: 2,
                                        textAlign: 'center',
                                        background: alpha('#fff', 0.1),
                                        backdropFilter: 'blur(10px)',
                                        borderRadius: 2,
                                        border: `1px solid ${alpha('#fff', 0.2)}`,
                                        height: '100%',
                                    }}
                                >
                                    <Typography variant="h5" sx={{ mb: 1 }}>
                                        {benefit.icon}
                                    </Typography>
                                    <Typography variant="caption" fontWeight={600} sx={{ color: alpha('#fff', 0.9), display: 'block', mb: 0.5 }}>
                                        {benefit.title}
                                    </Typography>
                                    <Typography variant="caption" sx={{ color: alpha('#fff', 0.7), fontSize: '0.7rem' }}>
                                        {benefit.desc}
                                    </Typography>
                                </Paper>
                            </Grid>
                        ))}
                    </Grid>
                </Box>
            </Fade>
        </Box>
    );
};

export default Register;