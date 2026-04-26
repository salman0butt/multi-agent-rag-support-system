export type { Team, TeamKey, Tool } from './types';
export { TEAMS } from './teams';
export {
    createTeamHandler,
    createTeamToolNode,
    createTeamToolRouter,
    trimTrailingAi,
    wireTeam,
} from './team-factory';
export { frontDeskHandler, routeFromFrontDesk } from './front-desk';
