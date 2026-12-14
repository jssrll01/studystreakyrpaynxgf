import { useNavigate } from 'react-router-dom';
import { Compass } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import Button from '../components/Button';

export default function NotFoundPage() {
  const nav = useNavigate();
  return (
    <div className="page">
      <EmptyState icon={Compass} title="Page not found" text="That page does not exist. Head back and keep your streak going." action={<Button onClick={() => nav('/', { replace: true })}>Go to home</Button>} />
    </div>
  );
}
