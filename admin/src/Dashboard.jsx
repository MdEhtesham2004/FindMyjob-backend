import { Card, CardContent, CardHeader } from '@mui/material';
import { useEffect, useState } from 'react';
import { apiClient } from './providers/authProvider';

export const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            const token = localStorage.getItem('admin_token');
            console.log('Dashboard: Token exists:', !!token);
            console.log('Dashboard: Token preview:', token ? token.substring(0, 50) + '...' : 'null');

            if (!token) {
                setLoading(false);
                return;
            }
            try {
                // Use apiClient which automatically adds auth headers
                const response = await apiClient.get('/admin/stats');
                setStats(response.data);
            } catch (error) {
                console.error('Error fetching stats:', error);
                console.error('Response data:', error.response?.data);
            } finally {
                setLoading(false);
            }
        };

        // Small delay to ensure token is stored after login redirect
        setTimeout(fetchStats, 100);
    }, []);

    if (loading) return <div>Loading...</div>;

    return (
        <div style={{ padding: '20px' }}>
            <h1>Dashboard</h1>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginTop: '20px' }}>
                <Card>
                    <CardHeader title="Jobs" />
                    <CardContent>
                        <h2>{stats?.jobs?.total || 0}</h2>
                        <p>Active: {stats?.jobs?.active || 0}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader title="Users" />
                    <CardContent>
                        <h2>{stats?.users?.total || 0}</h2>
                        <p>Active: {stats?.users?.active || 0}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader title="Applications" />
                    <CardContent>
                        <h2>{stats?.applications?.total || 0}</h2>
                        <p>Pending: {stats?.applications?.pending || 0}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader title="Companies" />
                    <CardContent>
                        <h2>{stats?.companies?.total || 0}</h2>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};
