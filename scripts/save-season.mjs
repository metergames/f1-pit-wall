// Saves one full season to public/saved-season.json. Pit Wall falls back to it when f1api.dev is down.
// Usage: npm run save-season -- 2026
import { writeFile } from 'node:fs/promises';

const API = 'https://f1api.dev/api';
const year = Number(process.argv[2]) || new Date().getFullYear();

async function get(path) {
  const response = await fetch(`${API}/${path}`);
  if (!response.ok) throw new Error(`${path} answered ${response.status}`);
  return response.json();
}

const pickDriver = ({ name, surname, nationality, number, shortName }) => ({ name, surname, nationality, number, shortName });
const pickTeam = ({ teamId, teamName }) => ({ teamId, teamName });

const { championships } = await get('seasons');
const season = championships.find((c) => c.year === year);
if (!season) throw new Error(`f1api.dev has no ${year} season`);

const saved = { seasons: { championships: [season] } };

const { races } = await get(`${year}?limit=100`);
saved[`${year}`] = {
  races: races.map(({ round, raceName, circuit, schedule }) => ({
    round,
    raceName,
    circuit: {
      circuitId: circuit.circuitId,
      circuitName: circuit.circuitName,
      country: circuit.country,
      city: circuit.city,
    },
    schedule: { race: schedule.race },
  })),
};

const { drivers_championship: standings } = await get(`${year}/drivers-championship?limit=100`);
saved[`${year}/drivers-championship`] = {
  drivers_championship: standings.map(({ position, points, driverId, teamId, wins, driver, team }) => ({
    position, points, driverId, teamId, wins, driver: pickDriver(driver), team: pickTeam(team),
  })),
};

const today = new Date().toISOString().slice(0, 10);
for (const { round, schedule } of races) {
  if (schedule.race.date >= today) continue;
  const { races: race } = await get(`${year}/${round}/race`);
  saved[`${year}/${round}/race`] = {
    races: {
      results: race.results.map(({ position, points, driver, team }) => ({
        position, points, driver: pickDriver(driver), team: pickTeam(team),
      })),
    },
  };
}

for (const { driverId } of standings) {
  const { results } = await get(`${year}/drivers/${driverId}`);
  saved[`${year}/drivers/${driverId}`] = {
    results: results.map(({ race, result }) => ({
      race: { round: race.round, name: race.name, date: race.date },
      result: {
        finishingPosition: result.finishingPosition,
        retired: result.retired,
        pointsObtained: result.pointsObtained,
      },
    })),
  };
}

await writeFile(new URL('../public/saved-season.json', import.meta.url), JSON.stringify(saved));
console.log(`Saved ${year}: ${Object.keys(saved).length} responses`);
