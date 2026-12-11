import { describe, test, expect } from '@jest/globals';
import { ApolloClient, InMemoryCache, HttpLink } from '@apollo/client';
import { createApolloClient } from '../client';

describe('Cliente GraphQL (src/graphql/client.js)', () => {
  test('crea una instancia de ApolloClient con configuración por defecto', () => {
    const cliente = createApolloClient();

    expect(cliente).toBeInstanceOf(ApolloClient);
    expect(cliente.cache).toBeInstanceOf(InMemoryCache);
    expect(cliente.link).toBeInstanceOf(HttpLink);
  });

  test('acepta un URI personalizado al crear el cliente', () => {
    const cliente = createApolloClient('/mi-endpoint-graphql');

    expect(cliente).toBeInstanceOf(ApolloClient);
    expect(cliente.link).toBeInstanceOf(HttpLink);
  });
});
