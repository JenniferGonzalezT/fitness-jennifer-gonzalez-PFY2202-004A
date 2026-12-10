import { useParams } from 'react-router';
import ContenidoDetalleEntrenamiento from '../components/ContenidoDetalleEntrenamiento';

export default function DetalleEntrenamiento() {
  const { id } = useParams();
  return <ContenidoDetalleEntrenamiento key={id} id={id} />;
}
