import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FileUpload from '../../components/FileUpload';
import api from '../../services/api';
import { issueTypeOptions } from '../../utils/formatters';

const SubmitComplaint = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    issueType: 'road',
    location: '',
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files?.[0] || null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = new FormData();
      Object.entries(form).forEach(([key, value]) => payload.append(key, value));

      if (selectedFile) {
        payload.append('image', selectedFile);
      }

      const response = await api.post('/complaints', payload, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      navigate(`/citizen/complaints/${response.data._id}`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Complaint submission failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      <div className="panel p-8 md:p-10">
        <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Complaint Intake</p>
        <h1 className="mt-4 page-title">Submit a municipal issue with enough detail to act fast.</h1>
        <p className="mt-4 page-copy">
          Reports are automatically routed for SLA tracking and possible escalation based on issue type.
        </p>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div>
            <label className="label" htmlFor="title">
              Complaint title
            </label>
            <input
              className="input"
              id="title"
              name="title"
              onChange={handleChange}
              placeholder="Brief summary of the issue"
              value={form.title}
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="label" htmlFor="issueType">
                Issue type
              </label>
              <select className="input" id="issueType" name="issueType" onChange={handleChange} value={form.issueType}>
                {issueTypeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label" htmlFor="location">
                Location
              </label>
              <input
                className="input"
                id="location"
                name="location"
                onChange={handleChange}
                placeholder="Street, ward, landmark"
                value={form.location}
              />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="description">
              Description
            </label>
            <textarea
              className="textarea"
              id="description"
              name="description"
              onChange={handleChange}
              placeholder="Explain the issue, how long it has existed, and what residents are facing."
              value={form.description}
            />
          </div>

          <FileUpload onChange={handleFileChange} selectedFile={selectedFile} />

          {error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : null}

          <button className="button-primary" disabled={loading} type="submit">
            {loading ? 'Submitting complaint...' : 'Submit complaint'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SubmitComplaint;

