import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FileText,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { applicationApi, taskApi } from '../../api/portalApi';
import { getApiErrorMessage } from '../../api/axiosClient';
import { INTERN_NAV_ITEMS } from '../../utils/navigation';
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

export default function InternDashboard() {
  const { user } = useAuth();
  const firstName = user?.fullName?.split(' ')[0] || 'Intern';

  const [application, setApplication] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState({
    totalTasks: 0,
    completedTasks: 0,
    progressPercent: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [appRes, taskRes] = await Promise.all([
        applicationApi.getMine(),
        taskApi.getMine(),
      ]);
      setApplication(appRes.data.application);
      setTasks(taskRes.data.tasks || []);
      setSummary(
        taskRes.data.summary || {
          totalTasks: 0,
          completedTasks: 0,
          progressPercent: 0,
        }
      );
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load your dashboard overview.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const appStatusLabel = application
    ? formatStatusLabel(application.status)
    : 'Not Submitted';

  const mentor = application?.assignedMentor || null;

  return (
    <DashboardLayout
      title="Intern Dashboard"
      subtitle="Track your application, mentor allocation, tasks, and progress"
      navItems={INTERN_NAV_ITEMS}
    >
      {/* Welcome Banner */}
      <Card
        padding="p-6 sm:p-7"
        className="border-brand-100 bg-gradient-to-r from-brand-600 to-indigo-700 text-white"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Badge className="border-white/25 bg-white/15 text-white">
              Intern Workspace
            </Badge>
            <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Welcome, {firstName}!
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-brand-100">
              {!application
                ? 'Submit your internship application and choose your preferred domain to get started.'
                : application.status === 'approved'
                  ? `You are enrolled in the ${application.domain} track. Stay on top of your weekly tasks below.`
                  : `Your ${application.domain} application is currently ${appStatusLabel.toLowerCase()}.`}
            </p>
          </div>
          <Button
            to={!application ? '/intern/application' : '/intern/tasks'}
            className="shrink-0 bg-white text-brand-700 hover:bg-brand-50"
          >
            {!application ? 'Submit Application' : 'View My Tasks'}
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
          <Spinner size="lg" label="Loading your portal data..." />
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Application Status"
              value={appStatusLabel}
              subtext={application?.domain || 'Choose a domain to apply'}
              icon={FileText}
              accentClass="bg-amber-50 text-amber-600 ring-amber-100"
            />
            <StatCard
              label="Assigned Mentor"
              value={mentor ? mentor.name : 'Pending'}
              subtext={mentor ? mentor.title : 'Allocated after approval'}
              icon={UserCheck}
              accentClass="bg-sky-50 text-sky-600 ring-sky-100"
            />
            <StatCard
              label="Tasks Completed"
              value={`${summary.completedTasks} / ${summary.totalTasks}`}
              subtext="Approved submissions"
              icon={CheckCircle2}
              accentClass="bg-emerald-50 text-emerald-600 ring-emerald-100"
            />
            <StatCard
              label="Overall Progress"
              value={`${summary.progressPercent}%`}
              subtext="Based on approved tasks"
              icon={TrendingUp}
              accentClass="bg-brand-50 text-brand-600 ring-brand-100"
            />
          </div>

          {/* Progress Bar */}
          {summary.totalTasks > 0 && (
            <Card className="mt-6" padding="p-5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-slate-700">
                  Internship Milestone Progress
                </span>
                <span className="font-bold text-brand-600">
                  {summary.progressPercent}%
                </span>
              </div>
              <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand-600 to-sky-500 transition-all duration-300"
                  style={{ width: `${summary.progressPercent}%` }}
                />
              </div>
            </Card>
          )}

          {/* Details Row */}
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            {/* Tasks Preview */}
            <Card>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">Recent Tasks</h3>
                <Button to="/intern/tasks" variant="ghost" size="sm">
                  View All
                </Button>
              </div>
              {tasks.length === 0 ? (
                <EmptyState
                  icon={ClipboardList}
                  title="No tasks assigned yet"
                  description="Once your application is approved, your assigned domain tasks will appear here."
                />
              ) : (
                <div className="space-y-3">
                  {tasks.slice(0, 4).map((task) => (
                    <div
                      key={task._id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {task.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          Due {formatDate(task.dueDate)}
                        </p>
                      </div>
                      <Badge variant={STATUS_BADGE_MAP[task.status] || 'slate'}>
                        {formatStatusLabel(task.status)}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Mentor Preview */}
            <Card>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">Mentor Allocation</h3>
                <Button to="/intern/mentor" variant="ghost" size="sm">
                  Details
                </Button>
              </div>
              {!mentor ? (
                <EmptyState
                  icon={UserCheck}
                  title="No mentor assigned yet"
                  description={
                    !application
                      ? 'Submit your application first so an admin can review and pair you with a mentor.'
                      : 'An admin will assign a domain mentor once your application is approved.'
                  }
                  actionLabel={!application ? 'Apply Now' : undefined}
                  actionTo={!application ? '/intern/application' : undefined}
                />
              ) : (
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-5">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 font-display text-lg font-bold text-white">
                      {mentor.name?.slice(0, 1).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-base font-bold text-slate-900">{mentor.name}</p>
                      <p className="text-xs text-slate-600">
                        {mentor.title} · {mentor.company}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Badge variant="brand">{mentor.domain}</Badge>
                    <span className="text-xs text-slate-500">{mentor.email}</span>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
