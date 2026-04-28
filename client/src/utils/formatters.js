export const roleHome = {
  citizen: '/citizen',
  officer: '/officer',
  admin: '/admin',
};

export const issueTypeOptions = [
  { value: 'road', label: 'Road' },
  { value: 'water', label: 'Water' },
  { value: 'garbage', label: 'Garbage' },
  { value: 'sanitation', label: 'Sanitation' },
  { value: 'electricity', label: 'Electricity' },
  { value: 'other', label: 'Other' },
];

export const statusOptions = ['Registered', 'In Progress', 'Resolved', 'Escalated'];

export const formatDate = (value, options = { dateStyle: 'medium' }) => {
  if (!value) {
    return 'Not available';
  }

  return new Intl.DateTimeFormat('en-IN', options).format(new Date(value));
};

export const formatDateTime = (value) =>
  formatDate(value, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

export const formatLabel = (value = '') =>
  value
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

export const summarizeComplaints = (complaints = []) =>
  complaints.reduce(
    (summary, complaint) => {
      summary.total += 1;
      summary.byStatus[complaint.status] = (summary.byStatus[complaint.status] || 0) + 1;
      return summary;
    },
    {
      total: 0,
      byStatus: {
        Registered: 0,
        'In Progress': 0,
        Resolved: 0,
        Escalated: 0,
      },
    }
  );

