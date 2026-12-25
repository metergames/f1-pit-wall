const BASE_URL = "https://f1api.dev/api";
const SAVED_SEASON_URL = `${import.meta.env.BASE_URL}saved-season.json`;
const REQUEST_TIMEOUT_MS = 8000;
const cache = new Map<string, unknown>();

export interface Championship {
    championshipId: string;
    championshipName: string;
    year: number;
    url: string;
}

export interface SeasonsResponse {
    championships: Championship[];
}

export interface Driver {
    name: string;
    surname: string;
    nationality: string;
    number: number;
    shortName: string;
}

export interface DriverStanding {
    position: number;
    points: number;
    driverId: string;
    teamId: string;
    team: { teamId: string; teamName: string };
    wins: number;
    driver: Driver;
}

export interface DriverStandingsResponse {
    drivers_championship: DriverStanding[];
}

export interface Circuit {
    circuitId: string;
    circuitName: string;
    country: string;
    city: string;
}

export interface Race {
    round: number;
    raceName: string;
    circuit: Circuit;
    schedule: {
        race: { date: string; time?: string };
    };
}

export interface RaceResult {
    position: number;
    points: number;
    driver: Driver;
    team: { teamId: string; teamName: string };
}

export interface DriverResult {
    race: {
        round: number;
        name: string;
        date: string;
    };
    result: {
        finishingPosition: number | null;
        retired: string | null;
        pointsObtained: number;
    };
}

export interface DriverDetailResponse {
    results: DriverResult[];
}

function buildUrl(endpoint: string, params: Record<string, string | number> = {}): string {
    const url = new URL(`${BASE_URL}/${endpoint.replace(/^\/+/, "")}`);
    for (const [key, value] of Object.entries(params)) {
        url.searchParams.append(key, String(value));
    }
    return url.toString();
}

// One season is saved with the site (see scripts/save-season.mjs), so the dashboard still works when the API is down.
// After the first failure, everything the saved season covers is read from it until the page is reloaded.
let usingSavedSeason = false;
let savedSeason: Promise<Record<string, unknown>> | undefined;
const listeners = new Set<() => void>();

export function subscribeToSavedSeason(listener: () => void) {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
}

export function isUsingSavedSeason() {
    return usingSavedSeason;
}

async function readSavedSeason(path: string): Promise<unknown> {
    savedSeason ??= fetch(SAVED_SEASON_URL).then(response => response.ok ? response.json() : {}).catch(() => ({}));
    return (await savedSeason)[path];
}

async function getJson<T>(path: string, params: Record<string, string | number> = {}): Promise<T> {
    const url = buildUrl(path, params);
    if (cache.has(url)) return cache.get(url) as T;

    if (usingSavedSeason) {
        const saved = await readSavedSeason(path);
        if (saved) return saved as T;
    }

    try {
        const response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
        if (!response.ok) throw new Error(`API request failed with status ${response.status}`);

        const data = await response.json();
        cache.set(url, data);
        return data;
    } catch (error) {
        const saved = await readSavedSeason(path);
        if (!saved) throw error;

        usingSavedSeason = true;
        listeners.forEach(listener => listener());
        return saved as T;
    }
}

export async function fetchSeasons(): Promise<SeasonsResponse> {
    return getJson<SeasonsResponse>("seasons");
}

export async function fetchDriverStandings(year: number, limit: number = 5, offset: number = 0): Promise<DriverStandingsResponse> {
    const { drivers_championship } = await getJson<DriverStandingsResponse>(`${year}/drivers-championship`, { limit, offset });
    return { drivers_championship: drivers_championship?.slice(0, limit) };
}

export async function fetchSeasonRaces(year: number): Promise<{ races: Race[] }> {
    return getJson<{ races: Race[] }>(`${year}`);
}

export async function fetchRaceResults(year: number, round: number): Promise<{ races: { results: RaceResult[] } }> {
    return getJson<{ races: { results: RaceResult[] } }>(`${year}/${round}/race`);
}

export async function fetchDriverDetail(year: number, driverId: string): Promise<DriverDetailResponse> {
    return getJson<DriverDetailResponse>(`${year}/drivers/${driverId}`);
}