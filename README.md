**Live Demo:** [Pit Wall](https://metergames.github.io/f1-pit-wall/)

Pit Wall is a high-performance, responsive web application engineered to track, parse, and visualize complex Formula 1 data. Built from the ground up using React, TypeScript, and Vite, this dashboard consumes external REST APIs to deliver real-time metrics on drivers, races, and historical seasons. The project heavily emphasizes strict type safety, modular component architecture, and optimized routing logic to ensure a seamless and lightning-fast user experience.

**Core Features:**

- **Real-Time Data Pipelines:** Manages asynchronous REST API requests to fetch and display live and historical F1 statistics.

- **Type-Safe Architecture:** Utilizes TypeScript interfaces and types to ensure strict data validation and eliminate runtime errors when handling complex API payloads.

- **Modular UI Components:** Built with reusable React components to maintain a clean codebase and a highly responsive, interactive front-end.

- **Works Through API Outages:** Ships with a saved copy of the 2026 season and switches to it when the API stops responding. Update it with `npm run save-season -- 2026`.

- **Lightning-Fast Builds:** Leverages Vite for an optimized development experience and highly performant production builds.

**Tech Stack:** React, TypeScript, Vite, HTML5, CSS3, REST APIs
