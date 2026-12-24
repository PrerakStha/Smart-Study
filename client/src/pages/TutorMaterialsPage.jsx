import MaterialList from '../components/tutor/MaterialList';
import MaterialUploadForm from '../components/tutor/MaterialUploadForm';
import { useCourseMaterials } from '../hooks/useCourseMaterials';
import './TutorMaterialsPage.css';

export default function TutorMaterialsPage() {
  const { materials, loading, error, progress, upload, remove } = useCourseMaterials();

  return (
    <main className="tm">
      <h1>Course materials</h1>
      <p className="tm-muted">Share topics, notes, syllabus and curriculum with your students.</p>
      {error && <p className="tm-error" role="alert">{error}</p>}
      <div className="tm-grid">
        <MaterialUploadForm onUpload={upload} progress={progress} />
        <MaterialList materials={materials} loading={loading} onDelete={remove} />
      </div>
    </main>
  );
}