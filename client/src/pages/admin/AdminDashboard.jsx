import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  ClipboardList,
  FileCheck2,
  FileText,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  applicationApi,
  mentorApi,
  submissionApi,
  taskApi,
} from '../../api/portalApi';
import { getApiErrorMessage } from '../../api/axiosClient';
import { ADMIN_NAV_ITEMS } from '../../utils/navigation';
import { STATUS_BADGE_MAP } from '../../utils/constants';
import { formatDate, formatStatusLabel } from '../../utils/formatters';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/dashboard/StatCard';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Spinner from '../../components/common/Spinner';
import Alert from '../../components/common/Alert';
import EmptyState from '../../components/common/EmptyState';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [counts, setCounts] = useState({
    applications: 0,
    mentors: 0,
    tasks: 0,
    pendingSubmissions: 0,
  });
  const [recentApps, setRecentApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [appsRes, mentorsRes, tasksRes, subsRes] = await Promise.all([
        applicationApi.list({ limit: 5 }),
        mentorApi.list({ limit: 1, isActive: 'true' }),
        taskApi.list({ limit: 1 }),
        submissionApi.list({ limit: 1, status: 'submitted' }),
      ]);
      setCounts({
        applications: appsRes.meta?.total || 0,
        mentors: mentorsRes.meta?.total || 0,
        tasks: tasksRes.meta?.total || 0,
        pendingSubmissions: subsRes.meta?.total || 0,
      });
      setRecentApps(appsRes.data.applications || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load admin overview.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const QUICK_LINKS = [
    {
      title: 'Review Applications',
      description: 'Approve, reject, add notes, and pair interns with mentors.',
      to: '/admin/applications',
      icon: FileText,
    },
    {
      title: 'Manage Mentors',
      description: 'Add mentors by domain, update capacities, and monitor active load.',
      to: '/admin/mentors',
      icon: Users,
    },
    {
      title: 'Assign Tasks',
      description: 'Create milestone tasks for approved interns with due dates and links.',
      to: '/admin/tasks',
      icon: ClipboardList,
    },
    {
      title: 'Review Submissions',
      description: 'Inspect repository links, grade work, and request revisions.',
      to: '/admin/submissions',
      icon: FileCheck2,
    },
  ];

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle="Manage applications, mentors, tasks, and project submissions"
      navItems={ADMIN_NAV_ITEMS}
    >
      {/* Admin Banner */}
      <Card padding="p-6 sm:p-7" className="border-slate-800 bg-slate-900 text-white">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Badge className="border-sky-400/30 bg-sky-500/15 text-sky-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Console
            </Badge>
            <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Hello, {user?.fullName || 'Admin'}
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-slate-300">
              Live database operations are connected. Manage your cohort below or jump
              straight into pending reviews.
            </p>
          </div>
          <Button
            to="/admin/applications"
            className="shrink-0 bg-brand-600 text-white hover:bg-brand-500"
          >
            Review Queue
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </Card>

      {error && (
        <Alert variant="error" className="mt-6">
          {error}
        </Alert>
      )}

      {loading ? (
        <div className="flex min-h-[260px] items-center justify-center">
          <Spinner size="lg" label="Loading portal metrics..." />
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total Applications"
              value={counts.applications}
              subtext="Across all domains"
              icon={FileText}
              accentClass="bg-brand-50 text-brand-600 ring-brand-100"
            />
            <StatCard
              label="Active Mentors"
              value={counts.mentors}
              subtext="Available for allocation"
              icon={Users}
              accentClass="bg-sky-50 text-sky-600 ring-sky-100"
            />
            <StatCard
              label="Assigned Tasks"
              value={counts.tasks}
              subtext="Active milestones"
              icon={ClipboardList}
              accentClass="bg-amber-50 text-amber-600 ring-amber-100"
            />
            <StatCard
              label="Pending Reviews"
              value={counts.pendingSubmissions}
              subtext="Submitted awaiting review"
              icon={FileCheck2}
              accentClass="bg-emerald-50 text-emerald-600 ring-emerald-100"
            />
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {QUICK_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.to} hover padding="p-5" className="flex flex-col">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-800">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-1.5 flex-1 text-sm text-slate-600">
                    {item.description}
                  </p>
                  <div className="mt-4">
                    <Button to={item.to} variant="secondary" size="sm">
                      Open Module
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>

          <Card className="mt-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Recent Applications</h3>
              <Button to="/admin/applications" variant="ghost" size="sm">
                View All
              </Button>
            </div>
            {recentApps.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="No applications yet"
                description="Once interns register and submit their applications, they will appear here."
              />
            ) : (
              <div className="space-y-3">
                {recentApps.map((app) => (
                  <div
                    key={app._id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {app.intern?.fullName || 'Intern'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {app.domain} · {app.college} · {formatDate(app.createdAt)}
                      </p>
                    </div>
                    <Badge variant={STATUS_BADGE_MAP[app.status] || 'slate'}>
                      {formatStatusLabel(app.status)}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </DashboardLayout>
  );
}
