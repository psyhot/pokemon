import axios from 'axios';

const api = axios.create({
    baseURL: 'https://pokeapi.co/api/v2',
});

export const getPokemonList = async ({ pageParam = 0 }) => {
    const limit = 20;
    const response = await api.get(`/pokemon?limit=${limit}&offset=${pageParam}`);
    return {
        results: response.data.results,
        nextOffset: response.data.next ? pageParam + limit : null,
    };
};

export const getPokemonDetail = async (name) => {
    const response = await api.get(`/pokemon/${name}`);
    return response.data;
};

export const getPokemonSpecies = async (name) => {
    const response = await api.get(`/pokemon-species/${name}`);
    return response.data;
};

export const getPokemonByGeneration = async (id) => {
    const response = await api.get(`/generation/${id}`);
    return response.data.pokemon_species;
};

export const getPokemonByType = async (type) => {
    const response = await api.get(`/type/${type}`);
    return response.data.pokemon.map(p => p.pokemon);
};

export const getEvolutionChain = async (url) => {
    // The url from species.evolution_chain.url is absolute, e.g. https://pokeapi.co/api/v2/evolution-chain/1/
    // We can use it directly or parse ID. Since axios baseURL is set, we might need to handle absolute URL carefully
    // or just use axios.get(url) directly for absolute paths.
    // However, our `api` instance has baseURL. Let's just extract the path or use a fresh axios call if needed.
    // Simpler: just use the api instance but override baseURL if the url is absolute, OR just parse the ID.
    // PokeAPI returns "https://pokeapi.co/api/v2/evolution-chain/1/"
    const id = url.split('/').filter(Boolean).pop();
    const response = await api.get(`/evolution-chain/${id}`);
    return response.data;
};
