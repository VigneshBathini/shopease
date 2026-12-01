import axios from 'axios';
// Axios creates a configured client instance for the shared API layer.
// eslint-disable-next-line import/no-named-as-default-member
const createClient = axios.create.bind(axios);
export const api = createClient({
  baseURL: 'https://dummyjson.com',
  timeout: 12000,
  headers: { Accept: 'application/json' },
});


