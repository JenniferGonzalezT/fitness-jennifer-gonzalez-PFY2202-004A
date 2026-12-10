import { gql } from '@apollo/client';

export const GET_DETALLE_ENTRENAMIENTO = gql`
  query GetDetalleEntrenamiento($entrenamientoId: ID!) {
    detalleEntrenamiento(entrenamientoId: $entrenamientoId) {
      id
      caloriasQuemadas
      ejercicios {
        id
        nombre
        repeticiones
      }
    }
  }
`;
