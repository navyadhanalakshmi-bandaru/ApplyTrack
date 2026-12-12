import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import ApplicationForm from '../components/ApplicationForm';
import { createApplication } from '../services/applicationService';
import { getErrorMessage } from '../services/api';

export default function AddApplication() {
  const navigate = useNavigate();
  const save = async (data) => {
    try {
      const app = await createApplication(data);
      toast.success('Application added');
      navigate(`/applications/${app._id}`);
    } catch (err) { toast.error(getErrorMessage(err)); }
  };
  return (
    <>
      <div className="page-head"><div><h1>Add application</h1><p className="muted">Record a job you have applied to.</p></div></div>
      <ApplicationForm onSubmit={save} submitLabel="Add application" />
    </>
  );
}
