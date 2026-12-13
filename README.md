# KSUer

A casual social app for King Saud University students: profiles, a shared feed, and club news, built to help students (especially first-years) meet and connect.

> Unofficial student project. Not affiliated with or endorsed by King Saud University.

**Status:** early development (project setup).

## Tech stack

- **Client:** React + Vite (JavaScript)
- **Server:** Node.js + Express (REST API, JSON)
- **Database:** PostgreSQL

## Architecture

KSUer is a **modular monolith**: one server and one database, organized into feature modules with clear boundaries, so each feature can be understood and changed on its own.

```mermaid
flowchart TB
    subgraph CLIENT["React client (client/src)"]
        direction LR
        CF["features/<br/>profiles · posts · feed · tawasul"]
        CS["shared/<br/>common UI"]
    end

    CLIENT -- "HTTP /api/*" --> INDEX

    subgraph SERVER["Express server: one deployable unit (server/src)"]
        INDEX["index.js<br/>mounts /api/profiles · /api/posts · /api/feed · /api/tawasul"]

        subgraph PROFILES["modules/profiles"]
            direction TB
            PR_R[routes] --> PR_S[service] --> PR_Repo[repository]
        end
        subgraph POSTS["modules/posts"]
            direction TB
            PO_R[routes] --> PO_S[service] --> PO_Repo[repository]
        end
        subgraph FEED["modules/feed"]
            direction TB
            FE_R[routes] --> FE_S[service] --> FE_Repo[repository]
        end
        subgraph TAWASUL["modules/tawasul"]
            direction TB
            TA_R[routes] --> TA_S[service] --> TA_Repo[repository]
        end

        INDEX --> PR_R & PO_R & FE_R & TA_R
        FE_S -. "asks for posts" .-> PO_S

        SHARED["shared/<br/>db connection · auth middleware · error handling"]
    end

    PR_Repo & PO_Repo & FE_Repo & TA_Repo --> SHARED
    SHARED --> DB[("PostgreSQL<br/>database: ksuer · user: ksuer_app<br/>each module owns its own tables")]
```

**Layers**

- **Client:** the React app in the browser. Shows the UI and calls the API.
- **Routes:** the HTTP entry point of a module. Reads the request, validates input, returns the response.
- **Service:** the business rules, such as who may do what and what happens next.
- **Repository:** the only place with SQL for the module's own tables.
- **Shared:** code every module uses: database connection, auth middleware, error handling.
- **Database:** one PostgreSQL database where each module owns its own tables.

**Modules**

- **Profiles:** student and club accounts, profile pages, follows.
- **Posts:** creating, deleting, liking and commenting on posts.
- **Feed:** builds the College and Campus feeds, newest first, using the posts service.
- **Tawasul:** imports university news for Admin review before publishing.

```
server/src/
  index.js              # creates the app and mounts each module's router (/api/posts, ...)
  shared/               # used by all modules: db connection, auth middleware, errors, config
  modules/
    posts/
      posts.routes.js       # HTTP: read request, validate, call service, send response
      posts.service.js      # business rules
      posts.repository.js   # SQL for this module's tables only
    profiles/ ...
    feed/ ...

client/src/
  features/             # one folder per feature: components, hooks, API calls
  shared/               # common UI components and styles
```

Each module owns its database tables. Other modules use its service instead of querying those tables directly.

## Getting started

Requirements: Node.js (LTS) and PostgreSQL.

```bash
# Server
cd server
cp .env.example .env    # then fill in your own values
npm install
npm run dev             # http://localhost:3000/api/health

# Client
cd client
npm install
npm run dev
```
