import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { ApolloProvider } from '@apollo/client/react';
import { ApolloClient, InMemoryCache, HttpLink } from '@apollo/client';

function crearClientePrueba(uri = '/graphql') {
  return new ApolloClient({
    link: new HttpLink({ uri }),
    cache: new InMemoryCache(),
  });
}

export function renderConProveedores(
  ui,
  {
    rutaInicial = '/',
    entries = [rutaInicial],
    uriGraphql = '/graphql',
    client,
  } = {},
) {
  const apolloClient = client ?? crearClientePrueba(uriGraphql);

  return {
    ...render(
      <ApolloProvider client={apolloClient}>
        <MemoryRouter initialEntries={entries}>
          {ui}
        </MemoryRouter>
      </ApolloProvider>,
    ),
    client: apolloClient,
  };
}
