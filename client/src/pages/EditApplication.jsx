import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import ApplicationForm from '../components/ApplicationForm';
import Loader from '../components/Loader';
import { getApplication, updateApplication } from '../services/applicationService';
import { getErrorMessage } from '../services/api';

export default function EditApplication() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);

  useEffect(() => {
    getApplication(id).then(setApp).catch((err) => { toast.error(getErrorMessage(err)); navigate('/applications'); });
  }, [id, navigate]);

  const save = async (data) => {
    try {
      await updateApplication(id, data);
      toast.success('Changes saved');
      navigate(`/applications/${id}`);
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  if (!app) return <Loader />;
  return (
    <>
      <div className="page-head"><div><h1>Edit application</h1><p className="muted">{app.jobRole} at {app.companyName}</p></div></div>
      <ApplicationForm initial={app} onSubmit={save} submitLabel="Save changes" />
    </>
  );
}
