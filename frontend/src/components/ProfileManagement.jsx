import React, { useState, useEffect } from 'react';
import {
    Container, Paper, Typography, Box, TextField, Button,
    Grid, Alert, CircularProgress, Card, CardContent,
    Divider, Switch, FormControlLabel, Avatar,
    IconButton, Tab, Tabs, Dialog, DialogTitle,
    DialogContent, DialogActions,
    alpha,
    useTheme,
    Fade,
    Badge,
    Tooltip,
} from '@mui/material';
import {
    Person as PersonIcon, Notifications as NotificationsIcon,
    Security as SecurityIcon, History as HistoryIcon,
    Email as EmailIcon, Phone as PhoneIcon, Cake as CakeIcon,
    Upload as UploadIcon, Edit as EditIcon, Save as SaveIcon,
    Cancel as CancelIcon, CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { useAuth } from '../contexts/AuthContext';
import { authAPI, profileAPI } from '../services/api';
import { toast } from 'react-toastify';

const ProfileManagement = () => {
    const theme = useTheme();
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [profile, setProfile] = useState(null);
    const [preferences, setPreferences] = useState({});
    const [selectedTab, setSelectedTab] = useState(0);
    const [editMode, setEditMode] = useState(false);
    const [imageDialogOpen, setImageDialogOpen] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);

    const { register, handleSubmit, reset, formState: { errors } } = useForm();

    useEffect(() => {
        fetchProfileData();
    }, []);

    const normalizeProfile = (data) => ({
        fullName: data.fullName ?? "",
        email: data.email ?? "",
        phoneNumber: data.phoneNumber ?? "",
        dateOfBirth: data.dateOfBirth ?? "",
        profilePictureUrl: data.profilePictureUrl ?? null,
    });

    const fetchProfileData = async () => {
        if (!user?.id) return;

        try {
            setLoading(true);

            const [profileRes, prefRes] = await Promise.all([
                profileAPI.getProfile(user.id),
                profileAPI.getUserPreferences(user.id)
            ]);

            const profileData = normalizeProfile(profileRes.data);

            setProfile(profileData);
            setPreferences(prefRes.data || {});
            reset(profileData);

        } catch (err) {
            console.error("Error fetching profile data:", err);
        } finally {
            setLoading(false);
        }
    };


    const handleSaveProfile = async (data) => {
        if (!user?.id) return;

        try {
            setSaving(true);

            // Include profilePictureUrl from state
            const dataToSend = {
                ...data,
                profilePictureUrl: profile?.profilePictureUrl || null,
            };

            const res = await profileAPI.updateProfile(user.id, dataToSend);
            const updatedProfile = normalizeProfile(res.data);

            setProfile(updatedProfile);
            reset(updatedProfile);
            setEditMode(false);

            toast.success("Profile updated");

        } catch (err) {
            console.error(err);
            toast.error("Failed to update profile");

            // Optional: log to recovery service
            // logToRecoveryService('profile-service', 'CREATE_UPDATE_PROFILE', data, err);
        } finally {
            setSaving(false);
        }
    };



    const handleSavePreferences = async () => {
        if (!user?.id) return;
        try {
            setSaving(true);
            await profileAPI.updatePreferences(user.id, preferences);
            toast.success('Preferences updated');
        } catch (err) {
            console.error('Error updating preferences:', err);
            toast.error('Failed to update preferences');
        } finally {
            setSaving(false);
        }
    };

    // When user selects a new image
    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onloadend = () => {
            setSelectedImage(reader.result); // preview
            setImageDialogOpen(true);
        };
        reader.readAsDataURL(file);
    };

    const confirmImageUpload = async () => {
        setImageDialogOpen(false);

        try {
            setSaving(true);

            const dataToSend = {
                ...profile,
                profilePictureUrl: selectedImage
            };

            const res = await profileAPI.updateProfile(user.id, dataToSend);
            setProfile(normalizeProfile(res.data));

            toast.success('Profile picture updated');

        } catch (err) {
            console.error(err);
            toast.error('Failed to update profile picture');
        } finally {
            setSaving(false);
        }
    };



    if (loading) return (
        <Box sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '70vh',
            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.secondary.main, 0.05)} 100%)`,
        }}>
            <CircularProgress size={60} thickness={4} sx={{ color: theme.palette.primary.main }} />
        </Box>
    );

    return (
        <Container maxWidth="lg" sx={{ mt: 2, mb: 4 }}>
            {/* Header - Modern Design */}
            <Box sx={{
                mb: 4,
                p: 3,
                borderRadius: 3,
                background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.secondary.main, 0.1)} 100%)`,
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                        <Typography variant="h3" fontWeight={800} sx={{
                            background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            mb: 1,
                        }}>
                            Profile Management
                        </Typography>
                        <Typography variant="subtitle1" color="textSecondary">
                            Manage your personal info and preferences
                        </Typography>
                    </Box>
                    <Button
                        variant={editMode ? "outlined" : "contained"}
                        onClick={() => { setEditMode(!editMode); if (editMode) reset(profile); }}
                        startIcon={editMode ? <CancelIcon /> : <EditIcon />}
                        sx={{
                            borderRadius: 2,
                            textTransform: 'none',
                            fontWeight: 600,
                            px: 3,
                            ...(editMode ? {} : {
                                background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                            })
                        }}
                    >
                        {editMode ? 'Cancel' : 'Edit Profile'}
                    </Button>
                </Box>
            </Box>

            <Grid container spacing={3}>
                {/* Left Column - Modern Card */}
                <Grid item xs={12} md={4}>
                    <Card sx={{
                        borderRadius: 3,
                        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        overflow: 'hidden',
                        boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
                    }}>
                        <CardContent sx={{
                            textAlign: 'center',
                            p: 4,
                            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, transparent 100%)`,
                        }}>
                            <Box sx={{ position: 'relative', display: 'inline-block' }}>
                                <Badge
                                    overlap="circular"
                                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                                    badgeContent={
                                        editMode && (
                                            <Tooltip title="Change profile picture">
                                                <IconButton
                                                    component="label"
                                                    size="small"
                                                    sx={{
                                                        bgcolor: theme.palette.primary.main,
                                                        color: 'white',
                                                        '&:hover': { bgcolor: theme.palette.primary.dark }
                                                    }}
                                                >
                                                    <UploadIcon fontSize="small" />
                                                    <input type="file" hidden accept="image/*" onChange={handleImageUpload} />
                                                </IconButton>
                                            </Tooltip>
                                        )
                                    }
                                >
                                    <Avatar
                                        src={profile?.profilePictureUrl}
                                        sx={{
                                            width: 140,
                                            height: 140,
                                            mb: 3,
                                            border: `4px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                                            fontSize: '2.5rem',
                                        }}
                                    >
                                        {user?.username?.charAt(0).toUpperCase()}
                                    </Avatar>
                                </Badge>
                            </Box>

                            <Typography variant="h5" fontWeight={700} sx={{ mb: 1 }}>
                                {profile?.fullName || user?.username}
                            </Typography>
                            <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                                @{user?.username}
                            </Typography>

                            <Box sx={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 0.5,
                                px: 2,
                                py: 0.5,
                                borderRadius: 20,
                                bgcolor: alpha(theme.palette.success.main, 0.1),
                                border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`,
                            }}>
                                <CheckCircleIcon sx={{ fontSize: 16, color: theme.palette.success.main }} />
                                <Typography variant="caption" color="success.main" fontWeight={500}>
                                    Verified Account
                                </Typography>
                            </Box>

                            <Divider sx={{ my: 3 }} />

                            <Box sx={{ textAlign: 'left' }}>
                                <Typography variant="body2" color="textSecondary" gutterBottom>
                                    Account Information
                                </Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                    <EmailIcon sx={{ fontSize: 16, color: theme.palette.text.secondary }} />
                                    <Typography variant="body2">{profile?.email || user?.email}</Typography>
                                </Box>
                                {profile?.phoneNumber && (
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <PhoneIcon sx={{ fontSize: 16, color: theme.palette.text.secondary }} />
                                        <Typography variant="body2">{profile.phoneNumber}</Typography>
                                    </Box>
                                )}
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Right Column - Modern Tabs */}
                <Grid item xs={12} md={8}>
                    <Paper sx={{
                        borderRadius: 3,
                        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        overflow: 'hidden',
                        boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
                    }}>
                        <Tabs
                            value={selectedTab}
                            onChange={(e, val) => setSelectedTab(val)}
                            sx={{
                                borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                                '& .MuiTab-root': {
                                    textTransform: 'none',
                                    fontWeight: 600,
                                    fontSize: '0.95rem',
                                }
                            }}
                        >
                            <Tab icon={<PersonIcon />} label="Personal Info" />
                            <Tab icon={<NotificationsIcon />} label="Preferences" />
                            <Tab icon={<SecurityIcon />} label="Security" />
                        </Tabs>

                        <Box sx={{ p: 4 }}>
                            {selectedTab === 0 && (
                                <form onSubmit={handleSubmit(handleSaveProfile)}>
                                    <Grid container spacing={3}>
                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label="Full Name"
                                                variant="outlined"
                                                {...register('fullName')}
                                                disabled={!editMode}
                                                InputProps={{
                                                    startAdornment: (
                                                        <PersonIcon sx={{
                                                            color: theme.palette.text.secondary,
                                                            mr: 1,
                                                            fontSize: 20
                                                        }} />
                                                    ),
                                                }}
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        borderRadius: 2,
                                                    }
                                                }}
                                            />
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                label="Phone Number"
                                                fullWidth
                                                disabled={!editMode}
                                                error={!!errors.phoneNumber}
                                                helperText={errors.phoneNumber?.message}
                                                {...register("phoneNumber", {
                                                    setValueAs: (v) => v?.trim() || null,
                                                    pattern: {
                                                        value: /^[+]*[(]{0,1}[0-9]{1,4}[)]{0,1}[-\s./0-9]*$/,
                                                        message: "Invalid phone number format",
                                                    },
                                                })}
                                            />

                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label="Email Address"
                                                variant="outlined"
                                                type="email"
                                                {...register('email')}
                                                disabled={!editMode}
                                                InputProps={{
                                                    startAdornment: (
                                                        <EmailIcon sx={{
                                                            color: theme.palette.text.secondary,
                                                            mr: 1,
                                                            fontSize: 20
                                                        }} />
                                                    ),
                                                }}
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        borderRadius: 2,
                                                    }
                                                }}
                                            />
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label="Date of Birth"
                                                variant="outlined"
                                                type="date"
                                                InputLabelProps={{ shrink: true }}
                                                {...register('dateOfBirth')}
                                                disabled={!editMode}
                                                InputProps={{
                                                    startAdornment: (
                                                        <CakeIcon sx={{
                                                            color: theme.palette.text.secondary,
                                                            mr: 1,
                                                            fontSize: 20
                                                        }} />
                                                    ),
                                                }}
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        borderRadius: 2,
                                                    }
                                                }}
                                            />
                                        </Grid>
                                    </Grid>
                                    {editMode && (
                                        <Fade in={editMode}>
                                            <Box sx={{
                                                mt: 4,
                                                p: 3,
                                                borderRadius: 2,
                                                bgcolor: alpha(theme.palette.primary.main, 0.05),
                                                border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                                            }}>
                                                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                                                    <Button
                                                        onClick={() => { setEditMode(false); reset(profile); }}
                                                        variant="outlined"
                                                        sx={{ borderRadius: 2 }}
                                                    >
                                                        Cancel
                                                    </Button>
                                                    <Button
                                                        type="submit"
                                                        variant="contained"
                                                        disabled={saving}
                                                        startIcon={saving ? <CircularProgress size={20} /> : <SaveIcon />}
                                                        sx={{
                                                            borderRadius: 2,
                                                            background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                                                        }}
                                                    >
                                                        {saving ? 'Saving...' : 'Save Changes'}
                                                    </Button>
                                                </Box>
                                            </Box>
                                        </Fade>
                                    )}
                                </form>
                            )}
                            {selectedTab === 1 && (
                                <Box>
                                    <Typography variant="h6" fontWeight={600} gutterBottom>
                                        Notification Settings
                                    </Typography>
                                    <Paper sx={{
                                        p: 3,
                                        mb: 3,
                                        borderRadius: 2,
                                        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                                    }}>
                                        <FormControlLabel
                                            control={
                                                <Switch
                                                    checked={preferences.emailNotifications ?? true}
                                                    onChange={e => setPreferences({ ...preferences, emailNotifications: e.target.checked })}
                                                    color="primary"
                                                />
                                            }
                                            label={
                                                <Box>
                                                    <Typography fontWeight={500}>Email Notifications</Typography>
                                                    <Typography variant="caption" color="textSecondary">
                                                        Receive updates via email
                                                    </Typography>
                                                </Box>
                                            }
                                            sx={{ mb: 2, width: '100%' }}
                                        />
                                        <Divider sx={{ my: 2 }} />
                                        <FormControlLabel
                                            control={
                                                <Switch
                                                    checked={preferences.smsNotifications ?? false}
                                                    onChange={e => setPreferences({ ...preferences, smsNotifications: e.target.checked })}
                                                    color="primary"
                                                />
                                            }
                                            label={
                                                <Box>
                                                    <Typography fontWeight={500}>SMS Notifications</Typography>
                                                    <Typography variant="caption" color="textSecondary">
                                                        Receive updates via SMS
                                                    </Typography>
                                                </Box>
                                            }
                                            sx={{ width: '100%' }}
                                        />
                                    </Paper>
                                    <Box sx={{ mt: 2 }}>
                                        <Button
                                            variant="contained"
                                            onClick={handleSavePreferences}
                                            disabled={saving}
                                            startIcon={saving ? <CircularProgress size={20} /> : <SaveIcon />}
                                            sx={{
                                                borderRadius: 2,
                                                background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                                            }}
                                        >
                                            {saving ? 'Saving...' : 'Save Preferences'}
                                        </Button>
                                    </Box>
                                </Box>
                            )}
                            {selectedTab === 2 && (
                                <Box>
                                    <Typography variant="h6" fontWeight={600} gutterBottom>
                                        Security Settings
                                    </Typography>
                                    <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
                                        Manage your account security and privacy settings
                                    </Typography>
                                    <Paper sx={{
                                        p: 3,
                                        borderRadius: 2,
                                        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                                    }}>
                                        <Typography variant="body1" fontWeight={500} gutterBottom>
                                            Coming Soon
                                        </Typography>
                                        <Typography variant="body2" color="textSecondary">
                                            Security features including password change, two-factor authentication,
                                            and session management will be available soon.
                                        </Typography>
                                    </Paper>
                                </Box>
                            )}
                        </Box>
                    </Paper>
                </Grid>
            </Grid>

            {/* Image Upload Dialog - Modern */}
            <Dialog
                open={imageDialogOpen}
                onClose={() => setImageDialogOpen(false)}
                maxWidth="sm"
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
                    Confirm Profile Picture
                </DialogTitle>
                <DialogContent sx={{ p: 4, textAlign: 'center' }}>
                    {selectedImage && (
                        <Avatar
                            src={selectedImage}
                            sx={{
                                width: 200,
                                height: 200,
                                mx: 'auto',
                                mb: 3,
                                border: `4px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                            }}
                        />
                    )}
                    <Typography variant="body2" color="textSecondary">
                        This will update your profile picture across all services
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ p: 3, pt: 0 }}>
                    <Button
                        onClick={() => setImageDialogOpen(false)}
                        variant="outlined"
                        sx={{ borderRadius: 2 }}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        onClick={confirmImageUpload}
                        sx={{
                            borderRadius: 2,
                            background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                        }}
                    >
                        Update Picture
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default ProfileManagement;